import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Regional routing values for Riot API
export const regionType = v.union(
    v.literal("na1"),
    v.literal("euw1"),
    v.literal("kr")
);

const schema = defineSchema(
    {
        // Track discovered players
        players: defineTable({
            puuid: v.string(),
            riotIdGameName: v.string(),
            riotIdTagline: v.string(),
            region: regionType,
            tier: v.optional(v.string()), // e.g., "DIAMOND", "GOLD"
            division: v.optional(v.string()), // e.g., "I", "II", "III", "IV"
            allMatchIds: v.optional(v.array(v.string())), // All ranked match IDs for this player
            status: v.optional(
                v.union(
                    v.literal("processing"), // matchJobs still ongoing
                    v.literal("ready") // matchJobs completed
                )
            ),
            lastUpdated: v.number(),
        })
            .index("by_puuid", ["puuid"])
            .index("by_tier", ["tier"])
            .index("by_status", ["status"])
            .searchIndex("search_players", {
                searchField: "riotIdGameName",
                filterFields: ["region"],
            }),

        specialPlayers: defineTable({
            puuid: v.optional(v.string()),
            riotIdGameName: v.string(),
            riotIdTagline: v.string(),
            region: regionType,
            tier: v.optional(v.string()), // e.g., "DIAMOND", "GOLD"
            division: v.optional(v.string()), // e.g., "I", "II", "III", "IV"
            allMatchIds: v.optional(v.array(v.string())), // All ranked match IDs for this player
            lastUpdated: v.number(),
        })
            .index("by_puuid", ["puuid"])
            .index("by_tier", ["tier"])
            .searchIndex("search_players", {
                searchField: "riotIdGameName",
                filterFields: ["region"],
            }),

        // Store unique matches with raw API data (RANKED_SOLO_5x5 only)
        matches: defineTable({
            matchId: v.string(),
            gameMode: v.string(),
            gameVersion: v.string(),
            region: regionType,
            rawData: v.any(), // Full match API response
        }).index("by_matchId", ["matchId"]),

        // Track workers and their last activity
        workers: defineTable({
            workerId: v.number(),
            lastActiveAt: v.number(),
            lastJobId: v.id("matchJobs"),
        }).index("by_workerId", ["workerId"]),

        // Track match processing jobs for player match history
        matchJobs: defineTable({
            puuid: v.string(),
            region: regionType,

            // Match ID discovery phase
            allMatchIds: v.array(v.string()), // All ranked match IDs for this player
            discoveryComplete: v.boolean(), // True when we've fetched all match IDs

            // Match data fetch phase
            currentMatchIndex: v.number(), // Index of next match to fetch (0-based)

            // Concurrent processing
            claimedBy: v.optional(v.number()), // Worker ID that claimed this job
            claimedAt: v.optional(v.number()), // When job was claimed

            createdAt: v.number(),
            updatedAt: v.number(),
        })
            .index("by_puuid", ["puuid"])
            .index("by_discoveryComplete", ["discoveryComplete"]),

        // Temporary storage for in-progress stat aggregation jobs
        playerStatJobs: defineTable({
            puuid: v.string(),
            totalMatchesExpected: v.number(),
            processedMatchCount: v.number(),
            processedMatchIds: v.array(v.string()),
            currentOverall: v.any(),
            currentByRole: v.any(),
            createdAt: v.number(),
            lastUpdated: v.number(),
        }).index("by_puuid", ["puuid"]),

        // Per-champion stats during aggregation job
        championStatJobs: defineTable({
            jobId: v.id("playerStatJobs"),
            puuid: v.string(),
            championId: v.string(),
            stats: v.any(), // Accumulating stats for this champion
        })
            .index("by_job", ["jobId"])
            .index("by_puuid_champion", ["puuid", "championId"]),

        // Aggregated player statistics (final, completed)
        playerStats: defineTable({
            puuid: v.string(),
            lastUpdated: v.number(),
            overall: v.any(),
            byRole: v.any(), // { [role: string]: AggregatedStats }
        }).index("by_puuid", ["puuid"]),

        // Per-champion stats for individual players
        championStats: defineTable({
            puuid: v.string(),
            championId: v.string(),
            stats: v.any(), // AggregatedStats for this champion
            lastUpdated: v.number(),
        })
            .index("by_puuid", ["puuid"])
            .index("by_puuid_champion", ["puuid", "championId"]),

        // Per-champion stats for special players (tier averages, etc.)
        specialPlayerStats: defineTable({
            puuid: v.optional(v.string()),
            lastUpdated: v.number(),
            overall: v.any(),
            byRole: v.any(),
        }),

        specialChampionStats: defineTable({
            specialPlayerPuuid: v.string(),
            championId: v.string(),
            stats: v.any(),
            lastUpdated: v.number(),
        })
            .index("by_puuid", ["specialPlayerPuuid"])
            .index("by_puuid_champion", ["specialPlayerPuuid", "championId"]),

        // Track user UI state (single row for now, no user ID)
        userState: defineTable({
            highlightedRows: v.array(
                v.object({
                    section: v.string(), // "farming", "jungle", "gold", "items"
                    rowLabel: v.string(), // The stat label to highlight
                })
            ),
            scrollToSection: v.optional(v.string()), // Section to scroll to
            placedTurret: v.optional(v.boolean()), // Whether turret is placed (when coaching assistant is open)
            lastUpdated: v.number(),
        }),
    },
    {
        strictTableNameTypes: false,
    }
);

export default schema;
