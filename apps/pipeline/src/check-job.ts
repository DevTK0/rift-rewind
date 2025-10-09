import { ConvexHttpClient } from "convex/browser";
import { api } from "@workspace/database/convex/_generated/api";
import dotenv from "dotenv";

dotenv.config({ path: "../../.env.local" });

const CONVEX_URL = process.env.CONVEX_URL ?? "";

if (!CONVEX_URL) {
    throw new Error("CONVEX_URL is not set in .env.local");
}

async function main() {
    const client = new ConvexHttpClient(CONVEX_URL);

    try {
        const testPuuid = "1FaYg8ojb-ZqX1DYM7hTrMBTNjefvWnxlhIuFaLfY4-OEuRH3jUlQ3yBp_qBByIgAUEgCm_p0qUmAw";

        // Query for the job
        const jobs = await client.query(api.queries.getMatchJobByPuuid, {
            puuid: testPuuid,
        });

        console.log("Fetch Job Status:");
        console.log("=================");
        console.log("PUUID:", jobs?.puuid.substring(0, 20) + "...");
        console.log("Status:", jobs?.status);
        console.log("Discovery Complete:", jobs?.discoveryComplete);
        console.log("Total Match IDs:", jobs?.allMatchIds.length);
        console.log("Current Index:", jobs?.currentMatchIndex);
        console.log("Progress:", `${jobs?.currentMatchIndex}/${jobs?.allMatchIds.length}`);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
}

main();
