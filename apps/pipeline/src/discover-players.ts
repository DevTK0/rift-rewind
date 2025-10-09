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
    console.log("🔍 Starting player discovery...");
    console.log(`📡 Connecting to Convex at: ${CONVEX_URL}`);

    const client = new ConvexHttpClient(CONVEX_URL);

    const region = "americas";
    const workerId = 1;
    const playersPerDivision = 100;

    // Define tiers and divisions
    const regularTiers = [
        { tier: "IRON", division: "IV" },
        { tier: "BRONZE", division: "IV" },
        { tier: "SILVER", division: "IV" },
        { tier: "GOLD", division: "IV" },
        { tier: "PLATINUM", division: "IV" },
        { tier: "EMERALD", division: "IV" },
        { tier: "DIAMOND", division: "IV" },
    ];

    const highEloTiers = [
        { tier: "MASTER" },
        { tier: "GRANDMASTER" },
        { tier: "CHALLENGER" },
    ];

    let totalDiscovered = 0;

    try {
        // Discover regular tier players (Division IV only)
        for (const { tier, division } of regularTiers) {
            console.log(`\n📊 Discovering ${tier} ${division} players...`);

            const count = await client.action(api.actions.discoverPlayers, {
                workerId,
                region,
                tier,
                division,
                count: playersPerDivision,
            });

            console.log(`✅ Discovered ${count} ${tier} ${division} players`);
            totalDiscovered += count;
        }

        // Discover high elo players
        for (const { tier } of highEloTiers) {
            console.log(`\n🏆 Discovering ${tier} players...`);

            const count = await client.action(api.actions.discoverPlayers, {
                workerId,
                region,
                tier,
                count: playersPerDivision,
            });

            console.log(`✅ Discovered ${count} ${tier} players`);
            totalDiscovered += count;
        }

        console.log(`\n🎉 Player discovery complete!`);
        console.log(`📈 Total players discovered: ${totalDiscovered}`);
        console.log(`💼 Total fetch jobs created: ${totalDiscovered}`);
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
}

main();
