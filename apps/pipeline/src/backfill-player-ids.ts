import { ConvexHttpClient } from "convex/browser";
import { api } from "@workspace/database/convex/_generated/api";
import type { AccountDto } from "@workspace/riot-api-types";
import dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: "../../.env.local" });

const MAX_REQUESTS_PER_BATCH = 80; // Buffer under 100/2min rate limit
const BATCH_DELAY_MS = 120000; // 2 minutes between batches

const CONVEX_URL = process.env.CONVEX_URL;
const RIOT_API_KEY_1 = process.env.RIOT_API_KEY_1;

if (!CONVEX_URL) {
    throw new Error("CONVEX_URL is not set in .env.local");
}

if (!RIOT_API_KEY_1) {
    throw new Error("RIOT_API_KEY_1 is not set in .env.local");
}

function getRegionalBaseUrl(region: string): string {
    const regionMap: Record<string, string> = {
        americas: "https://americas.api.riotgames.com",
        europe: "https://europe.api.riotgames.com",
        asia: "https://asia.api.riotgames.com",
        sea: "https://sea.api.riotgames.com",
    };

    return regionMap[region.toLowerCase()] || regionMap.americas;
}

async function main() {
    console.log("🔄 Starting player riotId backfill...");
    console.log(`📡 Connecting to Convex at: ${CONVEX_URL}`);

    const client = new ConvexHttpClient(CONVEX_URL);

    try {
        // Get all players with empty riotIdGameName
        const players = await client.query(api.queries.getPlayersWithoutRiotId);

        if (!players || players.length === 0) {
            console.log("✅ No players need backfilling!");
            return;
        }

        console.log(`📊 Found ${players.length} players to backfill`);
        console.log(
            `⏱️  Processing in batches of ${MAX_REQUESTS_PER_BATCH} with 2-minute delays`
        );

        let updated = 0;
        let failed = 0;
        let batchNumber = 1;

        for (let i = 0; i < players.length; i++) {
            // Check if we need to wait for rate limit
            if (i > 0 && i % MAX_REQUESTS_PER_BATCH === 0) {
                console.log(
                    `\n⏸️  Batch ${batchNumber} complete. Waiting 2 minutes for rate limit...`
                );
                await new Promise((resolve) =>
                    setTimeout(resolve, BATCH_DELAY_MS)
                );
                batchNumber++;
                console.log(`▶️  Starting batch ${batchNumber}...\n`);
            }

            const player = players[i];

            try {
                if (!player) continue;
                const regionalUrl = getRegionalBaseUrl(player.region);
                const accountUrl = `${regionalUrl}/riot/account/v1/accounts/by-puuid/${player.puuid}?api_key=${RIOT_API_KEY_1}`;

                const response = await fetch(accountUrl);

                if (!response.ok) {
                    console.error(
                        `❌ Failed to fetch account for ${player.puuid}: ${response.statusText}`
                    );
                    failed++;
                    continue;
                }

                const accountData = await response.json() as { gameName?: string; tagLine?: string };

                // Update player
                await client.mutation(api.mutations.upsertPlayer, {
                    puuid: player.puuid,
                    riotIdGameName: accountData.gameName || "",
                    riotIdTagline: accountData.tagLine || "",
                    region: player.region,
                    tier: player.tier,
                    division: player.division,
                });

                updated++;
                console.log(
                    `✅ [${updated}/${players.length}] ${accountData.gameName}#${accountData.tagLine}`
                );
            } catch (error) {
                console.error(`❌ Error processing ${player.puuid}:`, error);
                failed++;
            }
        }

        console.log(`\n🎉 Backfill complete!`);
        console.log(`✅ Updated: ${updated}`);
        console.log(`❌ Failed: ${failed}`);
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
}

main();
