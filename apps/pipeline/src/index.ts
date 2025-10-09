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
    console.log("🚀 Starting pipeline runner...");
    console.log(`📡 Connecting to Convex at: ${CONVEX_URL}`);

    const client = new ConvexHttpClient(CONVEX_URL);

    try {
        // Start processing existing fetch jobs with worker 0
        console.log("🔍 Starting job processing with worker 1...");
        await client.action(api.actions.processJobs, { workerId: 1 });

        console.log(
            "✅ Pipeline started! Jobs will run automatically every 2 minutes."
        );
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
}

main();
