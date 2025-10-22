import { ConvexHttpClient } from "convex/browser";
import { api } from "@workspace/database/convex/_generated/api";
import dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: "../../.env.local" });

const CONVEX_URL = process.env.CONVEX_URL ?? "";

if (!CONVEX_URL) {
    throw new Error("CONVEX_URL is not set in .env.local");
}

const client = new ConvexHttpClient(CONVEX_URL);

// Parse command line arguments
const args = process.argv.slice(2);
if (args.length < 2) {
    console.error("Usage: pnpm aggregate-tier <region> <tier> [division]");
    console.error("Example: pnpm aggregate-tier na1 DIAMOND II");
    console.error("Example: pnpm aggregate-tier kr MASTER");
    process.exit(1);
}

const region = args[0] as "na1" | "euw1" | "kr";
const tier = args[1];
const division = args[2]; // Optional

async function aggregateTierStats() {
    console.log("🔄 Starting tier/division aggregation (client-side)");
    console.log(`📡 Connecting to Convex at: ${CONVEX_URL}\n`);

    const tierLabel = division ? `${tier} ${division}` : tier;
    console.log(`📊 Aggregating ${region.toUpperCase()} ${tierLabel}...`);

    // Step 1: Get all players in this tier/division/region
    console.log("🔍 Fetching players...");
    const players = await client.query(api.queries.getPlayersByTier, {
        region,
        tier,
        division,
    });

    if (players.length === 0) {
        console.log("⚠️  No players found for this tier/division/region");
        return;
    }

    console.log(`✅ Found ${players.length} players`);

    // Step 2: Fetch player stats (overall + byRole) in batches
    console.log("📥 Fetching player stats (overall + byRole)...");
    const BATCH_SIZE = 50;
    const allPlayerStats = [];

    for (let i = 0; i < players.length; i += BATCH_SIZE) {
        const batch = players.slice(i, i + BATCH_SIZE);
        const statsPromises = batch.map((player) =>
            client.query(api.queries.getPlayerStatsByPuuid, {
                puuid: player.puuid,
            })
        );
        const batchStats = await Promise.all(statsPromises);
        allPlayerStats.push(...batchStats.filter((s) => s !== null));

        console.log(
            `  Fetched ${Math.min(i + BATCH_SIZE, players.length)}/${players.length} player stats...`
        );
    }

    if (allPlayerStats.length === 0) {
        console.log("⚠️  No player stats found");
        return;
    }

    console.log(
        `✅ Loaded stats for ${allPlayerStats.length} players`
    );

    // Step 2b: Fetch champion stats for all players
    console.log("📥 Fetching champion stats...");
    const allChampionStats: Array<{
        puuid: string;
        championId: string;
        stats: any;
    }> = [];

    for (let i = 0; i < players.length; i += BATCH_SIZE) {
        const batch = players.slice(i, i + BATCH_SIZE);
        const championStatsPromises = batch.map((player) =>
            client.query(api.queries.getChampionStatsByPuuid, {
                puuid: player.puuid,
            })
        );
        const batchChampionStats = await Promise.all(championStatsPromises);

        for (const champStats of batchChampionStats) {
            if (champStats) {
                allChampionStats.push(...champStats);
            }
        }

        console.log(
            `  Fetched champion stats for ${Math.min(i + BATCH_SIZE, players.length)}/${players.length} players...`
        );
    }

    console.log(
        `✅ Loaded ${allChampionStats.length} champion stat records\n`
    );

    // Step 3: Aggregate stats client-side
    console.log("🔢 Computing averages...");

    // Overall: simple average (unweighted)
    const summedOverall: Record<string, number> = {};
    for (const stats of allPlayerStats) {
        const overall = stats.overall;
        for (const [key, value] of Object.entries(overall)) {
            if (typeof value === "number") {
                summedOverall[key] = (summedOverall[key] || 0) + value;
            }
        }
    }

    const averagedOverall: Record<string, number> = {};
    for (const key in summedOverall) {
        averagedOverall[key] = summedOverall[key] / allPlayerStats.length;
    }

    // ByChampion: weighted average by _gamesPlayed from separate champion records
    const summedByChampion: Record<string, Record<string, number>> = {};
    const championTotalGames: Record<string, number> = {};

    for (const championRecord of allChampionStats) {
        const championId = championRecord.championId;
        const champStats = championRecord.stats;
        const gamesPlayed = (champStats._gamesPlayed as number) || 0;

        if (!summedByChampion[championId]) {
            summedByChampion[championId] = {};
            championTotalGames[championId] = 0;
        }
        championTotalGames[championId] += gamesPlayed;

        for (const [key, value] of Object.entries(champStats)) {
            if (typeof value === "number" && key !== "_gamesPlayed") {
                summedByChampion[championId][key] =
                    (summedByChampion[championId][key] || 0) +
                    (value as number) * gamesPlayed;
            }
        }
    }

    const averagedByChampion: Record<string, Record<string, number>> = {};
    for (const championId in summedByChampion) {
        averagedByChampion[championId] = {
            _gamesPlayed: championTotalGames[championId],
        };
        for (const key in summedByChampion[championId]) {
            averagedByChampion[championId][key] =
                summedByChampion[championId][key] /
                championTotalGames[championId];
        }
    }

    // ByRole: weighted average by _gamesPlayed
    const summedByRole: Record<string, Record<string, number>> = {};
    const roleTotalGames: Record<string, number> = {};

    for (const stats of allPlayerStats) {
        const byRole = stats.byRole || {};
        for (const [role, roleStats] of Object.entries(byRole)) {
            const roleStatsTyped = roleStats as Record<string, unknown>;
            const gamesPlayed = (roleStatsTyped._gamesPlayed as number) || 0;

            if (!summedByRole[role]) {
                summedByRole[role] = {};
                roleTotalGames[role] = 0;
            }
            roleTotalGames[role] += gamesPlayed;

            for (const [key, value] of Object.entries(roleStatsTyped)) {
                if (typeof value === "number" && key !== "_gamesPlayed") {
                    summedByRole[role][key] =
                        (summedByRole[role][key] || 0) + value * gamesPlayed;
                }
            }
        }
    }

    const averagedByRole: Record<string, Record<string, number>> = {};
    for (const role in summedByRole) {
        averagedByRole[role] = {
            _gamesPlayed: roleTotalGames[role],
        };
        for (const key in summedByRole[role]) {
            averagedByRole[role][key] =
                summedByRole[role][key] / roleTotalGames[role];
        }
    }

    console.log("✅ Aggregation complete\n");

    // Step 4: Save to database
    console.log("💾 Saving player stats to database...");
    const result = await client.mutation(api.mutations.saveSpecialPlayerStats, {
        region,
        tier,
        division,
        overall: averagedOverall,
        byRole: averagedByRole,
    });

    const specialPlayerPuuid = result.specialPlayerPuuid;
    console.log(`✅ Saved special player: ${specialPlayerPuuid}`);

    console.log("💾 Saving champion stats to database...");
    let championCount = 0;
    for (const [championId, stats] of Object.entries(averagedByChampion)) {
        await client.mutation(api.mutations.saveSpecialChampionStats, {
            specialPlayerPuuid,
            championId,
            stats,
        });
        championCount++;
        if (championCount % 10 === 0) {
            console.log(`  Saved ${championCount}/${Object.keys(averagedByChampion).length} champions...`);
        }
    }

    console.log(
        `\n✅ Success! Created special player: "${tierLabel} Average" (${region.toUpperCase()})`
    );
    console.log(`   Players averaged: ${allPlayerStats.length}`);
    console.log(`   Champion records: ${championCount}`);
}

aggregateTierStats()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Aggregation failed:", error);
        process.exit(1);
    });
