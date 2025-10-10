import { internalMutation, mutation } from "./_generated/server";
import { v } from "convex/values";
import type { MatchDto, ParticipantDto } from "@workspace/riot-api-types";

export const updateUserState = mutation({
    args: {
        highlightedRows: v.array(v.object({
            section: v.string(),
            rowLabel: v.string(),
        })),
        scrollToSection: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        // Get the first (and only) user state row
        const existing = await ctx.db.query("userState").first();

        if (existing) {
            // Update existing row
            await ctx.db.patch(existing._id, {
                highlightedRows: args.highlightedRows,
                scrollToSection: args.scrollToSection,
                lastUpdated: Date.now(),
            });
            return existing._id;
        } else {
            // Create new row
            return await ctx.db.insert("userState", {
                highlightedRows: args.highlightedRows,
                scrollToSection: args.scrollToSection,
                lastUpdated: Date.now(),
            });
        }
    },
});

export const placeTurret = mutation({
    args: {
        placed: v.boolean(),
    },
    handler: async (ctx, args) => {
        // Get the first (and only) user state row
        const existing = await ctx.db.query("userState").first();

        if (existing) {
            // Update existing row
            await ctx.db.patch(existing._id, {
                placedTurret: args.placed,
                lastUpdated: Date.now(),
            });
            return existing._id;
        } else {
            // Create new row
            return await ctx.db.insert("userState", {
                highlightedRows: [],
                placedTurret: args.placed,
                lastUpdated: Date.now(),
            });
        }
    },
});

export const upsertMatch = internalMutation({
    args: {
        matchId: v.string(),
        gameMode: v.string(),
        gameVersion: v.string(),
        region: v.string(),
        rawData: v.any(),
    },
    handler: async (ctx, args) => {
        // Check if match already exists
        const existing = await ctx.db
            .query("matches")
            .withIndex("by_matchId", (q) => q.eq("matchId", args.matchId))
            .first();

        if (existing) {
            return existing._id;
        }

        // Insert new match
        return await ctx.db.insert("matches", {
            matchId: args.matchId,
            gameMode: args.gameMode,
            gameVersion: args.gameVersion,
            region: args.region,
            rawData: args.rawData,
        });
    },
});

export const upsertPlayer = mutation({
    args: {
        puuid: v.string(),
        riotIdGameName: v.optional(v.string()),
        riotIdTagline: v.optional(v.string()),
        region: v.optional(v.string()),
        tier: v.optional(v.string()),
        division: v.optional(v.string()),
        allMatchIds: v.optional(v.array(v.string())),
    },
    handler: async (ctx, args) => {
        // Check if player already exists
        const existing = await ctx.db
            .query("players")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        if (existing) {
            // Update only provided fields
            const updateData: any = {
                lastUpdated: Date.now(),
            };

            if (args.riotIdGameName !== undefined) updateData.riotIdGameName = args.riotIdGameName;
            if (args.riotIdTagline !== undefined) updateData.riotIdTagline = args.riotIdTagline;
            if (args.region !== undefined) updateData.region = args.region;
            if (args.tier !== undefined) updateData.tier = args.tier;
            if (args.division !== undefined) updateData.division = args.division;
            if (args.allMatchIds !== undefined) updateData.allMatchIds = args.allMatchIds;

            await ctx.db.patch(existing._id, updateData);
            return existing._id;
        }

        // Insert new player - require all non-optional fields for new inserts
        return await ctx.db.insert("players", {
            puuid: args.puuid,
            riotIdGameName: args.riotIdGameName ?? "",
            riotIdTagline: args.riotIdTagline ?? "",
            region: args.region ?? "",
            lastUpdated: Date.now(),
            tier: args.tier,
            division: args.division,
            allMatchIds: args.allMatchIds,
            status: "processing", // New players start with processing status
        });
    },
});

export const createOrGetMatchJob = mutation({
    args: {
        puuid: v.string(),
        region: v.string(),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("matchJobs")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        if (existing) return existing;

        const jobId = await ctx.db.insert("matchJobs", {
            puuid: args.puuid,
            region: args.region,
            allMatchIds: [],
            discoveryComplete: false,
            currentMatchIndex: 0,
            claimedBy: 0,
            claimedAt: 0,
            createdAt: Date.now(),
            updatedAt: Date.now(),
        });

        // Update player status to processing when job is created
        const player = await ctx.db
            .query("players")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        if (player) {
            await ctx.db.patch(player._id, {
                status: "processing",
                lastUpdated: Date.now(),
            });
        }

        return await ctx.db.get(jobId);
    },
});

export const updateJobMatchIds = internalMutation({
    args: {
        jobId: v.id("matchJobs"),
        matchIds: v.array(v.string()),
        discoveryComplete: v.boolean(),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.jobId, {
            allMatchIds: args.matchIds,
            discoveryComplete: args.discoveryComplete,
            claimedAt: 0, // Release claim so job can be picked up again
            updatedAt: Date.now(),
        });
    },
});

export const updateJobProgress = internalMutation({
    args: {
        jobId: v.id("matchJobs"),
        currentMatchIndex: v.number(),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.jobId, {
            currentMatchIndex: args.currentMatchIndex,
            claimedAt: 0, // Release claim so job can be picked up again
            updatedAt: Date.now(),
        });
    },
});

export const claimJob = internalMutation({
    args: {
        jobId: v.id("matchJobs"),
        workerId: v.number(),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.jobId, {
            claimedBy: args.workerId,
            claimedAt: Date.now(),
        });
    },
});

export const releaseJobClaim = internalMutation({
    args: {
        jobId: v.id("matchJobs"),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.jobId, {
            claimedBy: undefined,
            claimedAt: undefined,
        });
    },
});

export const deleteMatchJob = internalMutation({
    args: {
        jobId: v.id("matchJobs"),
        puuid: v.string(),
    },
    handler: async (ctx, args) => {
        await ctx.db.delete(args.jobId);

        // Update player status to ready when job is completed
        const player = await ctx.db
            .query("players")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        if (player) {
            await ctx.db.patch(player._id, {
                status: "ready",
                lastUpdated: Date.now(),
            });
        }
    },
});

export const updateWorkerActivity = internalMutation({
    args: {
        workerId: v.number(),
        jobId: v.id("matchJobs"),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("workers")
            .withIndex("by_workerId", (q) => q.eq("workerId", args.workerId))
            .first();

        if (existing) {
            await ctx.db.patch(existing._id, {
                lastActiveAt: Date.now(),
                lastJobId: args.jobId,
            });
        } else {
            await ctx.db.insert("workers", {
                workerId: args.workerId,
                lastActiveAt: Date.now(),
                lastJobId: args.jobId,
            });
        }
    },
});

// Aggregation helpers
type Role = "TOP" | "JUNGLE" | "MID" | "ADC" | "SUPPORT" | "UNKNOWN";

function shouldIncludeMatch(match: MatchDto): boolean {
    const { info } = match;
    if (info.gameDuration < 600) return false;
    if (info.participants[0].gameEndedInEarlySurrender) return false;
    if (![420, 440].includes(info.queueId)) return false;
    if (info.gameMode !== "CLASSIC") return false;
    return true;
}

function normalizeRole(participant: ParticipantDto): Role {
    const position = participant.individualPosition || participant.teamPosition;
    const roleMap: { [key: string]: Role } = {
        TOP: "TOP",
        JUNGLE: "JUNGLE",
        MIDDLE: "MID",
        BOTTOM: "ADC",
        UTILITY: "SUPPORT",
    };
    return roleMap[position] || "UNKNOWN";
}

// Fields to ignore when aggregating
const IGNORED_FIELDS = new Set([
    "puuid",
    "summonerId",
    "summonerName",
    "summonerLevel",
    "riotIdGameName",
    "riotIdTagline",
    "participantId",
    "teamId",
    "profileIcon",
    "individualPosition",
    "teamPosition",
    "lane",
    "role",
    "championId",
    "championName",
    "championTransform",
    "champLevel",
    "item0",
    "item1",
    "item2",
    "item3",
    "item4",
    "item5",
    "item6",
    "summoner1Id",
    "summoner2Id",
    "perks",
    "win",
    "gameEndedInEarlySurrender",
    "gameEndedInSurrender",
    "teamEarlySurrendered",
    "eligibleForProgression",
    "placement",
    "playerAugment1",
    "playerAugment2",
    "playerAugment3",
    "playerAugment4",
    "playerAugment5",
    "playerAugment6",
    "playerSubteamId",
    "subteamPlacement",
    "missions",
    "PlayerScore0",
    "PlayerScore1",
    "PlayerScore2",
    "PlayerScore3",
    "PlayerScore4",
    "PlayerScore5",
    "PlayerScore6",
    "PlayerScore7",
    "PlayerScore8",
    "PlayerScore9",
    "PlayerScore10",
    "PlayerScore11",
]);

// Special boolean fields to count
const BOOLEAN_COUNT_FIELDS = new Set([
    "firstBloodKill",
    "firstBloodAssist",
    "firstTowerKill",
    "firstTowerAssist",
]);

// Aggregate participant data by summing all numeric fields
function addParticipantToStats(
    aggregated: any,
    participant: ParticipantDto
): void {
    if (!aggregated._gamesPlayed) {
        aggregated._gamesPlayed = 0;
    }
    aggregated._gamesPlayed++;

    // Loop through all keys in participant
    for (const key in participant) {
        // Skip ignored fields
        if (IGNORED_FIELDS.has(key)) continue;

        const value = (participant as any)[key];
        if (value == null) continue;

        // Handle numbers - sum them
        if (typeof value === "number") {
            if (!aggregated[key]) aggregated[key] = 0;
            aggregated[key] += value;
        }
        // Handle special boolean fields - count occurrences
        else if (typeof value === "boolean" && BOOLEAN_COUNT_FIELDS.has(key)) {
            if (!aggregated[key]) aggregated[key] = 0;
            if (value) aggregated[key]++;
        }
        // Handle challenges object - flatten with c_ prefix
        else if (key === "challenges" && typeof value === "object" && !Array.isArray(value)) {
            // Aggregate all numeric fields in challenges with c_ prefix
            for (const challengeKey in value) {
                const challengeValue = value[challengeKey];
                if (challengeValue == null) continue;

                // Only aggregate numeric values, skip arrays
                if (typeof challengeValue === "number") {
                    const flatKey = `c_${challengeKey}`;
                    if (!aggregated[flatKey]) {
                        aggregated[flatKey] = 0;
                    }
                    aggregated[flatKey] += challengeValue;
                }
            }
        }
    }
}

export const processPlayerMatchBatch = internalMutation({
    args: {
        puuid: v.string(),
        batchSize: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const BATCH_SIZE = args.batchSize || 50;

        // Get player's match IDs
        const player = await ctx.db
            .query("players")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        if (!player || !player.allMatchIds) {
            throw new Error("Player not found or has no match IDs");
        }

        // Get or create job
        let job = await ctx.db
            .query("playerStatJobs")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        let overall: any = {};
        let championStats = new Map<string, any>();
        let roleStats = new Map<Role, any>();
        let processedMatchIds: string[] = [];

        if (job) {
            overall = job.currentOverall;
            championStats = new Map(Object.entries(job.currentByChampion));
            roleStats = new Map(
                Object.entries(job.currentByRole).map(([k, v]) => [k as Role, v])
            );
            processedMatchIds = job.processedMatchIds;
        }

        // Find unprocessed matches
        const processedSet = new Set(processedMatchIds);
        const unprocessedMatchIds = player.allMatchIds.filter(
            (id) => !processedSet.has(id)
        );

        if (unprocessedMatchIds.length === 0) {
            return {
                matchesProcessedInBatch: 0,
                totalMatchesProcessed: processedMatchIds.length,
                completed: true,
            };
        }

        // Take next batch
        const batchMatchIds = unprocessedMatchIds.slice(0, BATCH_SIZE);

        // Fetch and process matches
        for (const matchId of batchMatchIds) {
            // Always mark as processed to avoid infinite loops
            processedMatchIds.push(matchId);

            const match = await ctx.db
                .query("matches")
                .withIndex("by_matchId", (q) => q.eq("matchId", matchId))
                .first();

            if (!match) continue;

            const matchData = match.rawData as MatchDto;
            if (!shouldIncludeMatch(matchData)) continue;

            const participant = matchData.info.participants.find(
                (p) => p.puuid === args.puuid
            );
            if (!participant) continue;

            const role = normalizeRole(participant);
            const championName = participant.championName;

            addParticipantToStats(overall, participant);

            if (!championStats.has(championName)) {
                championStats.set(championName, {});
            }
            addParticipantToStats(championStats.get(championName), participant);

            if (!roleStats.has(role)) {
                roleStats.set(role, {});
            }
            addParticipantToStats(roleStats.get(role), participant);
        }

        // Update or create job
        const jobData = {
            puuid: args.puuid,
            totalMatchesExpected: player.allMatchIds.length,
            processedMatchCount: processedMatchIds.length,
            processedMatchIds,
            currentOverall: overall,
            currentByChampion: Object.fromEntries(championStats),
            currentByRole: Object.fromEntries(roleStats),
            createdAt: job?.createdAt || Date.now(),
            lastUpdated: Date.now(),
        };

        if (job) {
            await ctx.db.patch(job._id, jobData);
        } else {
            await ctx.db.insert("playerStatJobs", jobData);
        }

        const completed = processedMatchIds.length >= player.allMatchIds.length;

        return {
            matchesProcessedInBatch: batchMatchIds.length,
            totalMatchesProcessed: processedMatchIds.length,
            completed,
        };
    },
});

function averageStats(stats: any): any {
    const gamesPlayed = stats._gamesPlayed || 0;
    if (gamesPlayed === 0) return stats;

    const averaged: any = { _gamesPlayed: gamesPlayed };

    for (const key in stats) {
        if (key === "_gamesPlayed") continue;

        const value = stats[key];
        if (typeof value === "number") {
            averaged[key] = value / gamesPlayed;
        }
    }

    return averaged;
}

export const finalizePlayerStats = internalMutation({
    args: {
        puuid: v.string(),
    },
    handler: async (ctx, args) => {
        const job = await ctx.db
            .query("playerStatJobs")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        if (!job) {
            throw new Error("No stat job found for player");
        }

        // Average the stats
        const averagedOverall = averageStats(job.currentOverall);
        const averagedByChampion: any = {};
        const averagedByRole: any = {};

        for (const [championId, stats] of Object.entries(job.currentByChampion)) {
            averagedByChampion[championId] = averageStats(stats);
        }

        for (const [role, stats] of Object.entries(job.currentByRole)) {
            averagedByRole[role] = averageStats(stats);
        }

        const existing = await ctx.db
            .query("playerStats")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        const playerStatsData = {
            puuid: args.puuid,
            lastUpdated: Date.now(),
            overall: averagedOverall,
            byChampion: averagedByChampion,
            byRole: averagedByRole,
        };

        if (existing) {
            await ctx.db.patch(existing._id, playerStatsData);
        } else {
            await ctx.db.insert("playerStats", playerStatsData);
        }

        await ctx.db.delete(job._id);

        return {
            gamesProcessed: job.currentOverall._gamesPlayed || 0,
        };
    },
});
