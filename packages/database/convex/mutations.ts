import { internalMutation, mutation } from "./_generated/server";
import { v } from "convex/values";

export const upsertMatch = internalMutation({
    args: {
        matchId: v.string(),
        gameMode: v.string(),
        gameVersion: v.string(),
        region: v.string(),
        rawData: v.any(),
    },
    handler: async (ctx, args) => {
        // Check if match already exists
        const existing = await ctx.db
            .query("matches")
            .withIndex("by_matchId", (q) => q.eq("matchId", args.matchId))
            .first();

        if (existing) {
            return existing._id;
        }

        // Insert new match
        return await ctx.db.insert("matches", {
            matchId: args.matchId,
            gameMode: args.gameMode,
            gameVersion: args.gameVersion,
            region: args.region,
            rawData: args.rawData,
        });
    },
});

export const upsertPlayer = mutation({
    args: {
        puuid: v.string(),
        riotIdGameName: v.string(),
        riotIdTagline: v.string(),
        region: v.string(),
        tier: v.optional(v.string()),
        division: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        // Check if player already exists
        const existing = await ctx.db
            .query("players")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        if (existing) {
            // Update all fields
            await ctx.db.patch(existing._id, {
                riotIdGameName: args.riotIdGameName,
                riotIdTagline: args.riotIdTagline,
                tier: args.tier,
                division: args.division,
                lastUpdated: Date.now(),
            });
            return existing._id;
        }

        // Insert new player
        return await ctx.db.insert("players", {
            puuid: args.puuid,
            riotIdGameName: args.riotIdGameName,
            riotIdTagline: args.riotIdTagline,
            lastUpdated: Date.now(),
            region: args.region,
            tier: args.tier,
            division: args.division,
        });
    },
});

export const createOrGetFetchJob = mutation({
    args: {
        puuid: v.string(),
        region: v.string(),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("fetchJobs")
            .withIndex("by_puuid", (q) => q.eq("puuid", args.puuid))
            .first();

        if (existing) return existing;

        const jobId = await ctx.db.insert("fetchJobs", {
            puuid: args.puuid,
            region: args.region,
            allMatchIds: [],
            discoveryComplete: false,
            currentMatchIndex: 0,
            status: "discovering",
            claimedBy: 0,
            claimedAt: 0,
            createdAt: Date.now(),
            updatedAt: Date.now(),
        });

        return await ctx.db.get(jobId);
    },
});

export const updateJobMatchIds = internalMutation({
    args: {
        jobId: v.id("fetchJobs"),
        matchIds: v.array(v.string()),
        discoveryComplete: v.boolean(),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.jobId, {
            allMatchIds: args.matchIds,
            discoveryComplete: args.discoveryComplete,
            status: args.discoveryComplete ? "processing" : "discovering",
            claimedAt: 0, // Release claim so job can be picked up again
            updatedAt: Date.now(),
        });
    },
});

export const updateJobProgress = internalMutation({
    args: {
        jobId: v.id("fetchJobs"),
        currentMatchIndex: v.number(),
        status: v.union(
            v.literal("discovering"),
            v.literal("processing"),
            v.literal("completed")
        ),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.jobId, {
            currentMatchIndex: args.currentMatchIndex,
            status: args.status,
            claimedAt: 0, // Release claim so job can be picked up again
            updatedAt: Date.now(),
        });
    },
});

export const claimJob = internalMutation({
    args: {
        jobId: v.id("fetchJobs"),
        workerId: v.number(),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.jobId, {
            claimedBy: args.workerId,
            claimedAt: Date.now(),
        });
    },
});

export const releaseJobClaim = internalMutation({
    args: {
        jobId: v.id("fetchJobs"),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.jobId, {
            claimedBy: undefined,
            claimedAt: undefined,
        });
    },
});

export const updateWorkerActivity = internalMutation({
    args: {
        workerId: v.number(),
        jobId: v.id("fetchJobs"),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("workers")
            .withIndex("by_workerId", (q) => q.eq("workerId", args.workerId))
            .first();

        if (existing) {
            await ctx.db.patch(existing._id, {
                lastActiveAt: Date.now(),
                lastJobId: args.jobId,
            });
        } else {
            await ctx.db.insert("workers", {
                workerId: args.workerId,
                lastActiveAt: Date.now(),
                lastJobId: args.jobId,
            });
        }
    },
});
