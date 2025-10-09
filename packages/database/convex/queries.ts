import { internalQuery, query } from "./_generated/server";
import { v } from "convex/values";

export const getNextFetchJob = internalQuery({
    args: {},
    handler: async (ctx) => {
        const CLAIM_TIMEOUT = 5 * 60 * 1000; // 5 minutes
        const now = Date.now();

        // Try discovering jobs first (unclaimed or expired)
        const discovering = await ctx.db
            .query("fetchJobs")
            .withIndex("by_status", (q) => q.eq("status", "discovering"))
            .filter((q) =>
                q.or(
                    q.eq(q.field("claimedBy"), undefined),
                    q.lt(q.field("claimedAt"), now - CLAIM_TIMEOUT)
                )
            )
            .first();

        if (discovering) return discovering;

        // Then processing jobs (unclaimed or expired)
        const processing = await ctx.db
            .query("fetchJobs")
            .withIndex("by_status", (q) => q.eq("status", "processing"))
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

export const getFetchJobByPuuid = query({
    args: {
        puuid: v.string(),
    },
    handler: async (ctx, args) => {
        const job = await ctx.db
            .query("fetchJobs")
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
