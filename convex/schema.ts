import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Multi-tenant schema with project isolation
export default defineSchema({
  // Projects table - each project represents a tenant
  projects: defineTable({
    name: v.string(),
    slug: v.string(), // Unique identifier for the project
    description: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    // Project-specific configuration
    config: v.object({
      // AI model configuration per project
      modelProvider: v.union(v.literal("local"), v.literal("cloud")),
      modelEndpoint: v.optional(v.string()),
      modelApiKey: v.optional(v.string()),
      // Privacy settings
      dataRetentionDays: v.number(),
      enableAnalytics: v.boolean(),
    }),
  }).index("by_slug", ["slug"]),

  // Users table - users can belong to multiple projects
  users: defineTable({
    email: v.string(),
    name: v.string(),
    avatarUrl: v.optional(v.string()),
    createdAt: v.number(),
    // Auth/session metadata
    lastSeenAt: v.number(),
  }).index("by_email", ["email"]),

  // Project memberships - many-to-many relationship
  projectMemberships: defineTable({
    projectId: v.id("projects"),
    userId: v.id("users"),
    role: v.union(v.literal("owner"), v.literal("admin"), v.literal("member"), v.literal("viewer")),
    joinedAt: v.number(),
  }).index("by_project", ["projectId"]).index("by_user", ["userId"]),

  // Runs table - AI model execution records per project
  runs: defineTable({
    projectId: v.id("projects"), // Project context for multi-tenancy
    userId: v.id("users"),
    // Run metadata
    input: v.string(),
    output: v.optional(v.string()),
    modelUsed: v.string(),
    tokensUsed: v.optional(v.number()),
    cost: v.optional(v.number()),
    status: v.union(
      v.literal("pending"),
      v.literal("running"),
      v.literal("completed"),
      v.literal("failed")
    ),
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
    error: v.optional(v.string()),
  }).index("by_project", ["projectId"]).index("by_user", ["userId"]).index("by_created", ["createdAt"]),

  // Project-specific resources or configurations
  projectResources: defineTable({
    projectId: v.id("projects"),
    resourceType: v.union(v.literal("prompt_template"), v.literal("model_config"), v.literal("dataset")),
    resourceKey: v.string(), // Unique key within the project
    resourceData: v.any(), // Flexible data storage
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_project", ["projectId"]).index("by_project_and_type", ["projectId", "resourceType", "resourceKey"]),
});