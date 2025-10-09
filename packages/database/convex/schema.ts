import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const schema = defineSchema(
    {
        // Track discovered players
        players: defineTable({
            puuid: v.string(),
            riotIdGameName: v.string(),
            riotIdTagline: v.string(),
            region: v.string(),
            tier: v.optional(v.string()), // e.g., "DIAMOND", "GOLD"
            division: v.optional(v.string()), // e.g., "I", "II", "III", "IV"
            lastUpdated: v.number(),
        })
            .index("by_puuid", ["puuid"])
            .index("by_tier", ["tier"]),

        // Store unique matches with raw API data (RANKED_SOLO_5x5 only)
        matches: defineTable({
            matchId: v.string(),
            gameMode: v.string(),
            gameVersion: v.string(),
            region: v.string(),
            rawData: v.any(), // Full match API response
        }).index("by_matchId", ["matchId"]),

        // Track workers and their last activity
        workers: defineTable({
            workerId: v.number(),
            lastActiveAt: v.number(),
            lastJobId: v.id("fetchJobs"),
        }).index("by_workerId", ["workerId"]),

        // Track fetch jobs for player match history
        fetchJobs: defineTable({
            puuid: v.string(),
            region: v.string(),

            // Match ID discovery phase
            allMatchIds: v.array(v.string()), // All ranked match IDs for this player
            discoveryComplete: v.boolean(), // True when we've fetched all match IDs

            // Match data fetch phase
            currentMatchIndex: v.number(), // Index of next match to fetch (0-based)

            // Overall status
            status: v.union(
                v.literal("discovering"), // Fetching match IDs
                v.literal("processing"), // Fetching match data
                v.literal("completed") // All done
            ),

            // Concurrent processing
            claimedBy: v.optional(v.number()), // Worker ID that claimed this job
            claimedAt: v.optional(v.number()), // When job was claimed

            createdAt: v.number(),
            updatedAt: v.number(),
        })
            .index("by_puuid", ["puuid"])
            .index("by_status", ["status"]),
    },
    {
        strictTableNameTypes: false,
    }
);

export default schema;
