import { query, mutation } from "convex/server";
import { v } from "convex/values";
import { validateProjectMembership } from "./projects";

// Initialize project with default resources
export const initializeProjectResources = mutation({
  args: {
    projectId: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    await validateProjectMembership(ctx, args.projectId, args.userId, "admin");

    const now = Date.now();

    // Create default prompt templates
    await ctx.db.insert("projectResources", {
      projectId: args.projectId,
      resourceType: "prompt_template",
      resourceKey: "default_chat",
      resourceData: {
        name: "Default Chat",
        template: "You are a helpful AI assistant. User: {{input}}",
        variables: ["input"],
      },
      createdAt: now,
      updatedAt: now,
    });

    // Create default model configuration
    await ctx.db.insert("projectResources", {
      projectId: args.projectId,
      resourceType: "model_config",
      resourceKey: "default_model",
      resourceData: {
        name: "Default Model Configuration",
        temperature: 0.7,
        maxTokens: 1000,
        topP: 1,
        frequencyPenalty: 0,
        presencePenalty: 0,
      },
      createdAt: now,
      updatedAt: now,
    });

    return true;
  },
});

// Get project resources
export const getProjectResources = query({
  args: {
    projectId: v.string(),
    userId: v.string(),
    resourceType: v.optional(v.union(v.literal("prompt_template"), v.literal("model_config"), v.literal("dataset"))),
  },
  handler: async (ctx, args) => {
    await validateProjectMembership(ctx, args.projectId, args.userId);

    let query = ctx.db
      .query("projectResources")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId));

    if (args.resourceType) {
      query = query.filter(r => r.resourceType === args.resourceType);
    }

    return await query.collect();
  },
});

// Create or update a project resource
export const upsertProjectResource = mutation({
  args: {
    projectId: v.string(),
    userId: v.string(),
    resourceType: v.union(v.literal("prompt_template"), v.literal("model_config"), v.literal("dataset")),
    resourceKey: v.string(),
    resourceData: v.any(),
  },
  handler: async (ctx, args) => {
    await validateProjectMembership(ctx, args.projectId, args.userId, "admin");

    const now = Date.now();

    // Check if resource already exists
    const existingResource = await ctx.db
      .query("projectResources")
      .withIndex("by_project_and_type", (q) => 
        q.eq("projectId", args.projectId)
         .eq("resourceType", args.resourceType)
         .eq("resourceKey", args.resourceKey)
      )
      .first();

    if (existingResource) {
      // Update existing resource
      await ctx.db.patch(existingResource._id, {
        resourceData: args.resourceData,
        updatedAt: now,
      });
      return existingResource._id;
    } else {
      // Create new resource
      return await ctx.db.insert("projectResources", {
        projectId: args.projectId,
        resourceType: args.resourceType,
        resourceKey: args.resourceKey,
        resourceData: args.resourceData,
        createdAt: now,
        updatedAt: now,
      });
    }
  },
});

// Delete a project resource
export const deleteProjectResource = mutation({
  args: {
    projectId: v.string(),
    userId: v.string(),
    resourceType: v.union(v.literal("prompt_template"), v.literal("model_config"), v.literal("dataset")),
    resourceKey: v.string(),
  },
  handler: async (ctx, args) => {
    await validateProjectMembership(ctx, args.projectId, args.userId, "admin");

    const resource = await ctx.db
      .query("projectResources")
      .withIndex("by_project_and_type", (q) => 
        q.eq("projectId", args.projectId)
         .eq("resourceType", args.resourceType)
         .eq("resourceKey", args.resourceKey)
      )
      .first();

    if (!resource) {
      throw new Error("Resource not found");
    }

    await ctx.db.delete(resource._id);
    return true;
  },
});