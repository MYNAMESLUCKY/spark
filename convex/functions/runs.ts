import { mutation, query } from "convex/server";
import { v } from "convex/values";
import { validateProjectMembership } from "./projects";

// Create a new AI run
export const createRun = mutation({
  args: {
    projectId: v.string(),
    userId: v.string(),
    input: v.string(),
    modelUsed: v.string(),
  },
  handler: async (ctx, args) => {
    // Validate project membership
    await validateProjectMembership(ctx, args.projectId, args.userId);

    const now = Date.now();
    
    // Get project configuration to determine model settings
    const project = await ctx.db.get(args.projectId);
    if (!project) {
      throw new Error("Project not found");
    }

    // Create the run record
    const runId = await ctx.db.insert("runs", {
      projectId: args.projectId,
      userId: args.userId,
      input: args.input,
      modelUsed: args.modelUsed,
      status: "pending",
      createdAt: now,
    });

    // In a real implementation, you would:
    // 1. Queue the run for processing
    // 2. Call the appropriate AI model service
    // 3. Update the run with results

    return runId;
  },
});

// Get runs for a project with pagination
export const getProjectRuns = query({
  args: {
    projectId: v.string(),
    userId: v.string(),
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()), // For pagination
  },
  handler: async (ctx, args) => {
    await validateProjectMembership(ctx, args.projectId, args.userId);

    let runsQuery = ctx.db
      .query("runs")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc");

    if (args.cursor) {
      // Handle pagination cursor
      // This would need to be implemented based on Convex's pagination API
    }

    const runs = await runsQuery.collect();
    
    // Get user information for each run
    const users = await Promise.all(
      runs.map(run => ctx.db.get(run.userId))
    );

    return runs.map((run, index) => ({
      ...run,
      user: users[index],
    }));
  },
});

// Get a specific run with validation
export const getRun = query({
  args: {
    runId: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const run = await ctx.db.get(args.runId);
    if (!run) {
      throw new Error("Run not found");
    }

    // Validate project membership
    await validateProjectMembership(ctx, run.projectId, args.userId);

    // Get user info
    const user = await ctx.db.get(run.userId);

    return {
      ...run,
      user,
    };
  },
});

// Update run status (for AI model callbacks)
export const updateRunStatus = mutation({
  args: {
    runId: v.string(),
    status: v.union(v.literal("running"), v.literal("completed"), v.literal("failed")),
    output: v.optional(v.string()),
    tokensUsed: v.optional(v.number()),
    cost: v.optional(v.number()),
    error: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const updates: any = {
      status: args.status,
    };

    if (args.output !== undefined) updates.output = args.output;
    if (args.tokensUsed !== undefined) updates.tokensUsed = args.tokensUsed;
    if (args.cost !== undefined) updates.cost = args.cost;
    if (args.error !== undefined) updates.error = args.error;

    if (args.status === "completed") {
      updates.completedAt = Date.now();
    }

    await ctx.db.patch(args.runId, updates);
  },
});

// Get run statistics for a project
export const getProjectRunStats = query({
  args: {
    projectId: v.string(),
    userId: v.string(),
    days: v.optional(v.number()), // Number of days to look back
  },
  handler: async (ctx, args) => {
    await validateProjectMembership(ctx, args.projectId, args.userId);

    const daysBack = args.days || 30;
    const cutoffDate = Date.now() - (daysBack * 24 * 60 * 60 * 1000);

    const runs = await ctx.db
      .query("runs")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .withIndex("by_created", (q) => q.gte("createdAt", cutoffDate))
      .collect();

    // Calculate statistics
    const stats = {
      totalRuns: runs.length,
      completedRuns: runs.filter(r => r.status === "completed").length,
      failedRuns: runs.filter(r => r.status === "failed").length,
      totalTokens: runs.reduce((sum, r) => sum + (r.tokensUsed || 0), 0),
      totalCost: runs.reduce((sum, r) => sum + (r.cost || 0), 0),
      averageCost: 0,
      averageTokens: 0,
      runsByModel: {} as Record<string, number>,
      runsByDay: {} as Record<string, number>,
    };

    if (stats.completedRuns > 0) {
      stats.averageCost = stats.totalCost / stats.completedRuns;
      stats.averageTokens = stats.totalTokens / stats.completedRuns;
    }

    // Group by model
    runs.forEach(run => {
      stats.runsByModel[run.modelUsed] = (stats.runsByModel[run.modelUsed] || 0) + 1;
    });

    // Group by day
    runs.forEach(run => {
      const day = new Date(run.createdAt).toISOString().split('T')[0];
      stats.runsByDay[day] = (stats.runsByDay[day] || 0) + 1;
    });

    return stats;
  },
});

// Delete old runs (for data retention)
export const cleanupOldRuns = mutation({
  args: {
    projectId: v.string(),
    userId: v.string(),
    daysToKeep: v.number(),
  },
  handler: async (ctx, args) => {
    await validateProjectMembership(ctx, args.projectId, args.userId, "admin");

    const cutoffDate = Date.now() - (args.daysToKeep * 24 * 60 * 60 * 1000);

    const oldRuns = await ctx.db
      .query("runs")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .withIndex("by_created", (q) => q.lt("createdAt", cutoffDate))
      .collect();

    // Delete old runs
    const deletionPromises = oldRuns.map(run => ctx.db.delete(run._id));
    await Promise.all(deletionPromises);

    return {
      deletedCount: oldRuns.length,
    };
  },
});