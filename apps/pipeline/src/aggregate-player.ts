import { ConvexHttpClient } from "convex/browser";
import { api } from "@workspace/database/convex/_generated/api";
import dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: "../../.env.local" });

const CONVEX_URL = process.env.CONVEX_URL ?? "";

if (!CONVEX_URL) {
    throw new Error("CONVEX_URL is not set in .env.local");
}

async function main() {
    console.log("🚀 Starting player stats aggregation...");
    console.log(`📡 Connecting to Convex at: ${CONVEX_URL}`);

    const client = new ConvexHttpClient(CONVEX_URL);

    try {
        // Get all players with "ready" status
        console.log("🔍 Fetching players ready for aggregation...");
        const players = await client.query(api.queries.getPlayersReadyForAggregation, {});

        if (players.length === 0) {
            console.log("⚠️  No players found with 'ready' status");
            return;
        }

        console.log(`✅ Found ${players.length} players ready for aggregation`);

        // Process each player
        for (let i = 0; i < players.length; i++) {
            const player = players[i];
            if (!player) continue;

            console.log(`\n📊 [${i + 1}/${players.length}] Processing ${player.riotIdGameName}#${player.riotIdTagline}`);
            console.log(`   PUUID: ${player.puuid}`);

            try {
                await client.action(api.actions.aggregatePlayerStats, {
                    puuid: player.puuid,
                });
                console.log(`   ✅ Aggregation complete for ${player.riotIdGameName}`);
            } catch (error) {
                console.error(`   ❌ Error processing ${player.riotIdGameName}:`, error);
            }
        }

        console.log(`\n🎉 Finished processing all ${players.length} players!`);
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
}

main();
