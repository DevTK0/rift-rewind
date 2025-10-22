import { internalQuery, query } from "./_generated/server";
import { v } from "convex/values";

export const getNextMatchJob = internalQuery({
    args: {},
    handler: async (ctx) => {
        const CLAIM_TIMEOUT = 5 * 60 * 1000; // 5 minutes
        const now = Date.now();

        // Try discovering jobs first (unclaimed or expired)
        const discovering = await ctx.db
            .query("matchJobs")
            .withIndex("by_discoveryComplete", (q) => q.eq("discoveryComplete", false))
            .filter((q) =>
                q.or(
                    q.eq(q.field("claimedBy"), undefined),
                    q.lt(q.field("claimedAt"), now - CLAIM_TIMEOUT)
                )
            )
            .first();

        if (discovering) return discovering;

        // Then processing jobs (discoveryComplete but not finished)
        const processing = await ctx.db
            .query("matchJobs")
            .withIndex("by_discoveryComplete", (q) => q.eq("discoveryComplete", true))
            .filter((q) =>
                q.or(
                    q.eq(q.field("claimedBy"), undefined),
                    q.lt(q.field("claimedAt"), now - CLAIM_TIMEOUT)
                )
            )
            .first();

        return processing ?? null;
    },
});

export const getMatchById = internalQuery({
    args: {
        matchId: v.string(),
    },
    handler: async (ctx, args) => {
        const match = await ctx.db
            .query("matches")
            .withIndex("by_matchId", (q) => q.eq("matchId", args.matchId))
            .first();

        return match ?? null;
    },
});

export const getMatchesByPuuid = internalQuery({
    args: {
        puuid: v.string(),
    },
    handler: async (ctx, args) => {
        // Get all matches and filter by puuid in the rawData
        const allMatches = await ctx.db.query("matches").collect();

        return allMatches.filter((match) => {
            const rawData = match.rawData as any;
            return rawData?.info?.participants?.some((p: any) => p.puuid === args.puuid);
        });
    },
});

export const getMatchJobByPuuid = query({
    args: {
        puuid: v.string(),
    },
    handler: async (ctx, args) => {
        const job = await ctx.db
            .query("matchJobs")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        return job ?? null;
    },
});

export const getPlayersWithoutRiotId = query({
    args: {},
    handler: async (ctx) => {
        const players = await ctx.db
            .query("players")
            .filter((q) =>
                q.or(
                    q.eq(q.field("riotIdGameName"), ""),
                    q.eq(q.field("riotIdGameName"), undefined)
                )
            )
            .collect();

        return players;
    },
});

export const getPlayersReadyForAggregation = query({
    args: {},
    handler: async (ctx) => {
        const players = await ctx.db
            .query("players")
            .withIndex("by_status", (q) => q.eq("status", "ready"))
            .collect();

        return players;
    },
});

export const getPlayerStatsByPuuid = query({
    args: {
        puuid: v.string(),
    },
    handler: async (ctx, args) => {
        const stats = await ctx.db
            .query("playerStats")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        return stats ?? null;
    },
});

export const searchPlayers = query({
    args: {
        searchTerm: v.string(),
    },
    handler: async (ctx, args) => {
        if (!args.searchTerm.trim()) {
            return [];
        }

        return await ctx.db
            .query("players")
            .withSearchIndex("search_players", (q) =>
                q.search("riotIdGameName", args.searchTerm)
            )
            .take(10);
    },
});

export const getPlayersByTier = query({
    args: {
        tier: v.string(),
        division: v.optional(v.string()),
        region: v.string(),
    },
    handler: async (ctx, args) => {
        const players = await ctx.db
            .query("players")
            .withIndex("by_tier", (q) => q.eq("tier", args.tier))
            .filter((q) =>
                args.division
                    ? q.eq(q.field("division"), args.division)
                    : q.eq(q.field("division"), undefined)
            )
            .filter((q) => q.eq(q.field("region"), args.region))
            .collect();

        return players;
    },
});

export const getChampionStatsByPuuid = query({
    args: { puuid: v.string() },
    handler: async (ctx, args) => {
        const championStats = await ctx.db
            .query("championStats")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .collect();

        return championStats;
    },
});

export const getChampionStats = query({
    args: {
        puuid: v.string(),
        championId: v.string(),
    },
    handler: async (ctx, args) => {
        const stats = await ctx.db
            .query("championStats")
            .withIndex("by_puuid_champion", (q) =>
                q.eq("puuid", args.puuid).eq("championId", args.championId)
            )
            .first();

        return stats ?? null;
    },
});

export const getSpecialChampionStatsByPuuid = query({
    args: { puuid: v.string() },
    handler: async (ctx, args) => {
        const championStats = await ctx.db
            .query("specialChampionStats")
            .withIndex("by_puuid", (q) => q.eq("specialPlayerPuuid", args.puuid))
            .collect();

        return championStats;
    },
});

export const getSpecialChampionStats = query({
    args: {
        puuid: v.string(),
        championId: v.string(),
    },
    handler: async (ctx, args) => {
        const stats = await ctx.db
            .query("specialChampionStats")
            .withIndex("by_puuid_champion", (q) =>
                q.eq("specialPlayerPuuid", args.puuid).eq("championId", args.championId)
            )
            .first();

        return stats ?? null;
    },
});

export const getUserState = query({
    args: {},
    handler: async (ctx) => {
        // Get the first (and only) user state row
        const state = await ctx.db.query("userState").first();
        return state ?? null;
    },
});
