import { action, internalAction } from "./_generated/server";
import { internal, api } from "./_generated/api";
import { v } from "convex/values";
import type {
    AccountDto,
    MatchDto,
    LeagueEntryDto,
    LeagueListDto,
} from "@workspace/riot-api-types";

const MAX_REQUESTS_PER_RUN = 80; // Buffer under 100/2min limit

export const processJobs = action({
    args: { workerId: v.number() },
    handler: async (ctx, args): Promise<void> => {
        const job = await ctx.runQuery(internal.queries.getNextMatchJob);
        if (!job) return;

        if (!job.discoveryComplete) {
            // Run discovery phase
            await ctx.runAction(api.actions.fetchPlayerMatchIds, {
                workerId: args.workerId,
            });
        } else {
            // Run processing phase
            await ctx.runAction(internal.actions.processMatchJobs, {
                workerId: args.workerId,
            });
        }
    },
});

function getRiotApiKey(workerId: number): string {
    const key = process.env[`RIOT_API_KEY_${workerId}`];
    if (!key) {
        throw new Error(
            `RIOT_API_KEY_${workerId} not found in environment variables`
        );
    }
    return key;
}
function getRegionalBaseUrl(region: "na1" | "euw1" | "kr"): string {
    const regionMap: Record<"na1" | "euw1" | "kr", string> = {
        na1: "https://americas.api.riotgames.com",
        euw1: "https://europe.api.riotgames.com",
        kr: "https://asia.api.riotgames.com",
    };

    return regionMap[region] ?? regionMap.na1;
}

// function getRegionalBaseUrl(region: "na1" | "euw1" | "kr"): string {
//     const regionMap: Record<"na1" | "euw1" | "kr", string> = {
//         na1: "https://americas.api.riotgames.com",
//         euw1: "https://europe.api.riotgames.com",
//         kr: "https://asia.api.riotgames.com",
//     };

//     return regionMap[region] ?? regionMap.na1;
// }

export const fetchPlayerMatchIds = action({
    args: { workerId: v.number() },
    handler: async (ctx, args): Promise<void> => {
        const job = await ctx.runQuery(internal.queries.getNextMatchJob);
        if (!job || job.discoveryComplete) return;

        // Claim the job atomically
        await ctx.runMutation(internal.mutations.claimJob, {
            jobId: job._id,
            workerId: args.workerId,
        });

        // Update worker activity
        await ctx.runMutation(internal.mutations.updateWorkerActivity, {
            workerId: args.workerId,
            jobId: job._id,
        });

        const apiKey = getRiotApiKey(args.workerId);
        const baseUrl = getRegionalBaseUrl(job.region);
        let requestCount = 0;
        const newMatchIds: string[] = [];

        // Season 2025 start: January 9, 2025 (epoch timestamp in seconds)
        const startTime = Math.floor(
            new Date("2025-01-09T00:00:00Z").getTime() / 1000
        );

        while (requestCount < MAX_REQUESTS_PER_RUN) {
            const start = job.allMatchIds.length + newMatchIds.length;
            const url = `${baseUrl}/lol/match/v5/matches/by-puuid/${job.puuid}/ids?queue=420&startTime=${startTime}&count=100&start=${start}&api_key=${apiKey}`;

            const response = await fetch(url);
            requestCount++;

            if (!response.ok) break;

            const batchIds = (await response.json()) as string[];
            if (batchIds.length === 0 || batchIds.length < 100) {
                const allMatchIds = [
                    ...job.allMatchIds,
                    ...newMatchIds,
                    ...batchIds,
                ];
                await ctx.runMutation(internal.mutations.updateJobMatchIds, {
                    jobId: job._id,
                    matchIds: allMatchIds,
                    discoveryComplete: true,
                });

                // Save allMatchIds to players table
                await ctx.runMutation(api.mutations.upsertPlayer, {
                    puuid: job.puuid,
                    allMatchIds: allMatchIds,
                });

                await ctx.scheduler.runAfter(0, api.actions.processJobs, {
                    workerId: args.workerId,
                });
                return;
            }

            newMatchIds.push(...batchIds);
        }

        const updatedMatchIds = [...job.allMatchIds, ...newMatchIds];
        await ctx.runMutation(internal.mutations.updateJobMatchIds, {
            jobId: job._id,
            matchIds: updatedMatchIds,
            discoveryComplete: false,
        });
        await ctx.scheduler.runAfter(120000, api.actions.processJobs, {
            workerId: args.workerId,
        });
    },
});

export const processMatchJobs = internalAction({
    args: { workerId: v.number() },
    handler: async (ctx, args): Promise<void> => {
        const job = await ctx.runQuery(internal.queries.getNextMatchJob);
        if (!job?.discoveryComplete) return;

        // Claim the job atomically
        await ctx.runMutation(internal.mutations.claimJob, {
            jobId: job._id,
            workerId: args.workerId,
        });

        // Update worker activity
        await ctx.runMutation(internal.mutations.updateWorkerActivity, {
            workerId: args.workerId,
            jobId: job._id,
        });

        const apiKey = getRiotApiKey(args.workerId);
        const baseUrl = getRegionalBaseUrl(job.region);
        let requestCount = 0;
        let currentIndex = job.currentMatchIndex;

        for (let i = currentIndex; i < job.allMatchIds.length; i++) {
            if (requestCount >= MAX_REQUESTS_PER_RUN) break;

            const matchId = job.allMatchIds[i];
            if (!matchId) continue;

            // Check if match already exists
            const existingMatch = await ctx.runQuery(
                internal.queries.getMatchById,
                {
                    matchId,
                }
            );
            if (existingMatch) {
                currentIndex++;
                continue;
            }

            const response = await fetch(
                `${baseUrl}/lol/match/v5/matches/${matchId}?api_key=${apiKey}`
            );
            requestCount++;

            if (!response.ok) {
                console.error(
                    `Failed to fetch match ${matchId}: ${response.statusText}`
                );
                break;
            }

            const matchData = (await response.json()) as MatchDto;

            await ctx.runMutation(internal.mutations.upsertMatch, {
                matchId: matchData.metadata.matchId,
                gameMode: matchData.info.gameMode,
                gameVersion: matchData.info.gameVersion,
                region: job.region,
                rawData: matchData,
            });

            currentIndex++;
        }

        const isCompleted = currentIndex >= job.allMatchIds.length;

        if (isCompleted) {
            // Delete the job when processing is complete
            await ctx.runMutation(internal.mutations.deleteMatchJob, {
                jobId: job._id,
                puuid: job.puuid,
            });

            // Schedule player stats aggregation
            await ctx.scheduler.runAfter(0, api.actions.aggregatePlayerStats, {
                puuid: job.puuid,
            });
        } else {
            // Update progress if still processing
            await ctx.runMutation(internal.mutations.updateJobProgress, {
                jobId: job._id,
                currentMatchIndex: currentIndex,
            });
        }

        const nextJob = await ctx.runQuery(internal.queries.getNextMatchJob);
        if (nextJob) {
            await ctx.scheduler.runAfter(120000, api.actions.processJobs, {
                workerId: args.workerId,
            });
        }
    },
});

function getLeagueUrl(
    platformUrl: string,
    tier: string,
    division: string | undefined,
    queue: string
): string {
    const highEloMap: Record<string, string> = {
        MASTER: "masterleagues",
        GRANDMASTER: "grandmasterleagues",
        CHALLENGER: "challengerleagues",
    };

    if (highEloMap[tier]) {
        return `${platformUrl}/lol/league/v4/${highEloMap[tier]}/by-queue/${queue}`;
    }

    return `${platformUrl}/lol/league/v4/entries/${queue}/${tier}/${division}`;
}

export const discoverPlayers = action({
    args: {
        workerId: v.number(),
        region: v.union(v.literal("na1"), v.literal("euw1"), v.literal("kr")),
        tier: v.string(),
        division: v.optional(v.string()),
        count: v.number(),
    },
    handler: async (ctx, args): Promise<number> => {
        const apiKey = getRiotApiKey(args.workerId);
        const platformUrl = getPlatformUrl(args.region);
        const queue = "RANKED_SOLO_5x5";

        const url = getLeagueUrl(platformUrl, args.tier, args.division, queue);
        const response = await fetch(`${url}?page=1&api_key=${apiKey}`);

        if (!response.ok) {
            throw new Error(
                `Failed to fetch ${args.tier} ${args.division || ""}: ${response.statusText}`
            );
        }

        const data = (await response.json()) as
            | LeagueEntryDto[]
            | LeagueListDto;

        // Handle response format - regular tiers return array directly, high elo returns object with entries
        let playersWithPuuid: Array<{ puuid: string }>;

        if (Array.isArray(data)) {
            // Regular tier endpoint: LeagueEntryDto[]
            playersWithPuuid = data;
        } else {
            // High elo endpoint: LeagueListDto with LeagueItemDto[]
            playersWithPuuid = data.entries || [];
        }

        console.log(
            `Fetched ${args.tier} ${args.division || ""}: got ${playersWithPuuid.length} players`
        );

        // Randomly select requested number of players
        const shuffled = [...playersWithPuuid].sort(() => Math.random() - 0.5);
        const selectedPlayers = shuffled.slice(0, args.count);

        console.log(`Selected ${selectedPlayers.length} players to process`);

        let discoveredCount = 0;

        for (const player of selectedPlayers) {
            // Check if job exists
            const existingJob = await ctx.runQuery(
                api.queries.getMatchJobByPuuid,
                {
                    puuid: player.puuid,
                }
            );

            if (existingJob) continue;

            // Fetch account info to get riotId
            const regionalUrl = getRegionalBaseUrl(args.region);
            const accountUrl = `${regionalUrl}/riot/account/v1/accounts/by-puuid/${player.puuid}?api_key=${apiKey}`;
            const accountResponse = await fetch(accountUrl);

            let gameName = "";
            let tagLine = "";

            if (accountResponse.ok) {
                const accountData =
                    (await accountResponse.json()) as AccountDto;
                gameName = accountData.gameName || "";
                tagLine = accountData.tagLine || "";
            }

            // Create player record
            await ctx.runMutation(api.mutations.upsertPlayer, {
                puuid: player.puuid,
                riotIdGameName: gameName,
                riotIdTagline: tagLine,
                region: args.region,
                tier: args.tier,
                division: args.division || "I",
            });

            // Create fetch job
            await ctx.runMutation(api.mutations.createOrGetMatchJob, {
                puuid: player.puuid,
                region: args.region,
            });

            discoveredCount++;
        }

        console.log(
            `Successfully discovered ${discoveredCount} players for ${args.tier} ${args.division || ""}`
        );
        return discoveredCount;
    },
});

function getPlatformUrl(region: "na1" | "euw1" | "kr"): string {
    const platformMap: Record<"na1" | "euw1" | "kr", string> = {
        na1: "https://na1.api.riotgames.com",
        euw1: "https://euw1.api.riotgames.com",
        kr: "https://kr.api.riotgames.com",
    };

    return platformMap[region];
}

export const aggregatePlayerStats = action({
    args: { puuid: v.string() },
    handler: async (ctx, args): Promise<void> => {
        console.log(`Starting aggregation for player ${args.puuid}`);

        // Check if playerStats already exists
        const existingStats = await ctx.runQuery(
            api.queries.getPlayerStatsByPuuid,
            { puuid: args.puuid }
        );

        if (existingStats) {
            console.log(`Player stats already exist - skipping aggregation`);
            return;
        }

        let completed = false;
        let iterations = 0;
        const MAX_ITERATIONS = 60; // 60 * 50 = 3000 matches

        while (!completed && iterations < MAX_ITERATIONS) {
            const result = await ctx.runMutation(
                internal.mutations.processPlayerMatchBatch,
                { puuid: args.puuid }
            );

            console.log(
                `Processed ${result.matchesProcessedInBatch} matches (${result.totalMatchesProcessed} total)`
            );

            completed = result.completed;
            iterations++;
        }

        if (!completed) {
            console.log(
                `Stopped after ${MAX_ITERATIONS} iterations - not all matches processed yet`
            );
            return;
        }

        const finalResult = await ctx.runMutation(
            internal.mutations.finalizePlayerStats,
            { puuid: args.puuid }
        );

        console.log(
            `Aggregation complete: ${finalResult.gamesProcessed} games processed`
        );
    },
});

export const backfillRiotIds = action({
    args: {},
    handler: async (ctx): Promise<void> => {
        console.log("Starting RiotID backfill action");

        const apiKey = process.env.RIOT_API_KEY_1;
        if (!apiKey) {
            throw new Error("RIOT_API_KEY_1 environment variable not set");
        }

        // Get all players with empty riotIdGameName
        const players = await ctx.runQuery(api.queries.getPlayersWithoutRiotId);

        console.log(`Found ${players.length} players with empty RiotIDs`);

        if (players.length === 0) {
            console.log("Nothing to backfill!");
            return;
        }

        let updatedCount = 0;
        let errorCount = 0;

        for (let i = 0; i < players.length; i++) {
            const player = players[i];
            if (!player) continue;
            console.log(
                `Processing ${i + 1}/${players.length}: ${player.puuid}`
            );

            try {
                // Fetch account info from Riot API
                const regionalUrl = getRegionalBaseUrl(player.region);
                const accountUrl = `${regionalUrl}/riot/account/v1/accounts/by-puuid/${player.puuid}?api_key=${apiKey}`;

                const accountResponse = await fetch(accountUrl);

                if (!accountResponse.ok) {
                    const errorText = await accountResponse.text();
                    console.log(
                        `Failed to fetch account for ${player.puuid}: ${accountResponse.status} - ${errorText}`
                    );
                    errorCount++;
                    continue;
                }

                const accountData =
                    (await accountResponse.json()) as AccountDto;

                console.log(
                    `Fetched: gameName="${accountData.gameName}", tagLine="${accountData.tagLine}"`
                );

                // Update the player record
                await ctx.runMutation(api.mutations.upsertPlayer, {
                    puuid: player.puuid,
                    riotIdGameName: accountData.gameName,
                    riotIdTagline: accountData.tagLine,
                });

                updatedCount++;

                if (updatedCount % 10 === 0) {
                    console.log(
                        `Updated ${updatedCount}/${players.length} players...`
                    );
                }
            } catch (error) {
                console.log(`Error processing ${player.puuid}:`, error);
                errorCount++;
            }
        }

        console.log(`\nBackfill completed!`);
        console.log(`Updated: ${updatedCount} players`);
        console.log(`Errors: ${errorCount}`);
    },
});

export const removeByChampionField = action({
    args: {},
    handler: async (ctx): Promise<void> => {
        console.log("Removing byChampion field from playerStats");

        let totalProcessed = 0;
        let cursor: string | undefined = undefined;
        let isDone = false;

        while (!isDone) {
            const result: {
                processedCount: number;
                isDone: boolean;
                continueCursor: string;
            } = await ctx.runMutation(
                internal.mutations.removeByChampionFieldBatch,
                { cursor }
            );

            totalProcessed += result.processedCount;
            isDone = result.isDone;
            cursor = result.continueCursor;

            console.log(`Progress: ${totalProcessed} records processed`);
        }

        console.log(`\nCleanup completed!`);
        console.log(`Total processed: ${totalProcessed} records`);
    },
});
