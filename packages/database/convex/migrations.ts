import { internalMutation } from "./_generated/server";

export const renameFetchJobsToMatchJobs = internalMutation({
  args: {},
  handler: async (ctx) => {
    console.log("Starting migration: renameFetchJobsToMatchJobs");

    // Get all documents from fetchJobs
    const fetchJobs = await ctx.db.query("fetchJobs").collect();
    console.log(`Found ${fetchJobs.length} jobs to migrate`);

    // Insert into matchJobs
    let migratedCount = 0;
    for (const job of fetchJobs) {
      const { _id, _creationTime, ...data } = job;
      await ctx.db.insert("matchJobs", data);
      migratedCount++;

      if (migratedCount % 100 === 0) {
        console.log(`Migrated ${migratedCount}/${fetchJobs.length} jobs`);
      }
    }
    console.log(`Successfully migrated ${migratedCount} jobs to matchJobs`);

    // Delete all documents from fetchJobs
    let deletedCount = 0;
    for (const job of fetchJobs) {
      await ctx.db.delete(job._id);
      deletedCount++;

      if (deletedCount % 100 === 0) {
        console.log(`Deleted ${deletedCount}/${fetchJobs.length} old jobs`);
      }
    }
    console.log(`Successfully deleted ${deletedCount} jobs from fetchJobs`);

    console.log("Migration completed successfully!");
    return { migratedCount, deletedCount };
  },
});

export const copyAllMatchIdsToPlayers = internalMutation({
  args: {},
  handler: async (ctx) => {
    console.log("Starting migration: copyAllMatchIdsToPlayers");

    // Get all matchJobs
    const matchJobs = await ctx.db.query("matchJobs").collect();
    console.log(`Found ${matchJobs.length} matchJobs to process`);

    let updatedCount = 0;
    let skippedCount = 0;
    let deletedCount = 0;

    for (const job of matchJobs) {
      // Find the player by puuid
      const player = await ctx.db
        .query("players")
        .withIndex("by_puuid", (q) => q.eq("puuid", job.puuid))
        .first();

      if (!player) {
        console.log(`Player not found for puuid: ${job.puuid}`);
        skippedCount++;
        continue;
      }

      // Determine player status based on job completion
      // If job has processed all matches, it's ready; otherwise processing
      const isCompleted = job.discoveryComplete && job.currentMatchIndex >= job.allMatchIds.length;
      const playerStatus = isCompleted ? "ready" : "processing";

      // Update player with allMatchIds and status
      await ctx.db.patch(player._id, {
        allMatchIds: job.allMatchIds,
        status: playerStatus,
        lastUpdated: Date.now(),
      });

      updatedCount++;

      // Delete completed matchJobs
      if (isCompleted) {
        await ctx.db.delete(job._id);
        deletedCount++;
      }

      if (updatedCount % 10 === 0) {
        console.log(`Processed ${updatedCount}/${matchJobs.length} jobs`);
      }
    }

    console.log(`Migration completed!`);
    console.log(`Updated: ${updatedCount} players`);
    console.log(`Deleted: ${deletedCount} completed matchJobs`);
    console.log(`Skipped: ${skippedCount} players (not found)`);

    return { updatedCount, deletedCount, skippedCount };
  },
});

export const addStatusToPlayers = internalMutation({
  args: {},
  handler: async (ctx) => {
    console.log("Starting migration: addStatusToPlayers");

    // Get all players
    const players = await ctx.db.query("players").collect();
    console.log(`Found ${players.length} players to process`);

    let updatedCount = 0;
    let skippedCount = 0;

    for (const player of players) {
      // Skip if player already has a status
      if (player.status) {
        skippedCount++;
        continue;
      }

      // Check if there's an active matchJob for this player
      const matchJob = await ctx.db
        .query("matchJobs")
        .withIndex("by_puuid", (q) => q.eq("puuid", player.puuid))
        .first();

      // Determine status based on matchJob existence
      // If matchJob exists, player is still processing
      let status: "processing" | "ready" = "ready";
      if (matchJob) {
        status = "processing";
      }

      // Update player with status
      await ctx.db.patch(player._id, {
        status: status,
      });

      updatedCount++;

      if (updatedCount % 100 === 0) {
        console.log(`Processed ${updatedCount}/${players.length} players`);
      }
    }

    console.log(`Migration completed!`);
    console.log(`Updated: ${updatedCount} players`);
    console.log(`Skipped: ${skippedCount} players (already had status)`);

    return { updatedCount, skippedCount };
  },
});

export const removeStatusFromMatchJobs = internalMutation({
  args: {},
  handler: async (ctx) => {
    console.log("Starting migration: removeStatusFromMatchJobs");

    // Get all matchJobs
    const matchJobs = await ctx.db.query("matchJobs").collect();
    console.log(`Found ${matchJobs.length} matchJobs to process`);

    let updatedCount = 0;

    for (const job of matchJobs) {
      const jobAny = job as any;
      // Remove status field if it exists
      if ("status" in jobAny) {
        const { status, ...rest } = jobAny;

        await ctx.db.replace(job._id, rest);
        updatedCount++;

        if (updatedCount % 100 === 0) {
          console.log(`Processed ${updatedCount}/${matchJobs.length} jobs`);
        }
      }
    }

    console.log(`Migration completed!`);
    console.log(`Updated: ${updatedCount} matchJobs`);

    return { updatedCount };
  },
});
