import { mutation, query } from "convex/server";
import { v } from "convex/values";

// Helper function to validate project membership
async function validateProjectMembership(ctx: any, projectId: string, userId: string, requiredRole?: string) {
  const membership = await ctx.db
    .query("projectMemberships")
    .withIndex("by_project", (q) => q.eq("projectId", projectId))
    .filter((m) => m.userId === userId)
    .first();

  if (!membership) {
    throw new Error("User is not a member of this project");
  }

  if (requiredRole && !hasRequiredRole(membership.role, requiredRole)) {
    throw new Error(`Insufficient permissions. Required: ${requiredRole}, Current: ${membership.role}`);
  }

  return membership;
}

function hasRequiredRole(userRole: string, requiredRole: string): boolean {
  const roleHierarchy = {
    viewer: 1,
    member: 2,
    admin: 3,
    owner: 4,
  };
  
  return roleHierarchy[userRole as keyof typeof roleHierarchy] >= roleHierarchy[requiredRole as keyof typeof roleHierarchy];
}

// Create a new project
export const createProject = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    userId: v.string(), // This would come from auth in a real app
    config: v.object({
      modelProvider: v.union(v.literal("local"), v.literal("cloud")),
      modelEndpoint: v.optional(v.string()),
      modelApiKey: v.optional(v.string()),
      dataRetentionDays: v.number(),
      enableAnalytics: v.boolean(),
    }),
  },
  handler: async (ctx, args) => {
    // Check if slug is already taken
    const existingProject = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (existingProject) {
      throw new Error("Project slug already exists");
    }

    const now = Date.now();
    
    // Create the project
    const projectId = await ctx.db.insert("projects", {
      name: args.name,
      slug: args.slug,
      description: args.description,
      createdAt: now,
      updatedAt: now,
      config: args.config,
    });

    // Create user if doesn't exist
    let userId = args.userId;
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.userId))
      .first();

    if (!existingUser) {
      userId = await ctx.db.insert("users", {
        email: args.userId,
        name: args.userId.split("@")[0], // Simple name extraction
        createdAt: now,
        lastSeenAt: now,
      });
    } else {
      userId = existingUser._id;
    }

    // Add the creator as project owner
    await ctx.db.insert("projectMemberships", {
      projectId,
      userId,
      role: "owner",
      joinedAt: now,
    });

    return projectId;
  },
});

// Get projects for a user
export const getUserProjects = query({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const memberships = await ctx.db
      .query("projectMemberships")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const projectIds = memberships.map(m => m.projectId);
    const projects = await Promise.all(
      projectIds.map(id => ctx.db.get(id))
    );

    return projects.filter(p => p !== null).map((project, index) => ({
      ...project,
      membership: memberships[index],
    }));
  },
});

// Get project details with membership validation
export const getProject = query({
  args: {
    projectId: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const membership = await validateProjectMembership(ctx, args.projectId, args.userId);
    const project = await ctx.db.get(args.projectId);
    
    if (!project) {
      throw new Error("Project not found");
    }

    return {
      ...project,
      membership,
    };
  },
});

// Update project
export const updateProject = mutation({
  args: {
    projectId: v.string(),
    userId: v.string(),
    updates: v.object({
      name: v.optional(v.string()),
      description: v.optional(v.string()),
      config: v.optional(v.object({
        modelProvider: v.union(v.literal("local"), v.literal("cloud")),
        modelEndpoint: v.optional(v.string()),
        modelApiKey: v.optional(v.string()),
        dataRetentionDays: v.number(),
        enableAnalytics: v.boolean(),
      })),
    }),
  },
  handler: async (ctx, args) => {
    await validateProjectMembership(ctx, args.projectId, args.userId, "admin");
    
    const updates: any = {
      updatedAt: Date.now(),
    };

    if (args.updates.name !== undefined) updates.name = args.updates.name;
    if (args.updates.description !== undefined) updates.description = args.updates.description;
    if (args.updates.config !== undefined) updates.config = args.updates.config;

    await ctx.db.patch(args.projectId, updates);
  },
});

// Add user to project
export const addProjectMember = mutation({
  args: {
    projectId: v.string(),
    requesterId: v.string(),
    userEmail: v.string(),
    role: v.union(v.literal("viewer"), v.literal("member"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    // Verify requester has admin role
    await validateProjectMembership(ctx, args.projectId, args.requesterId, "admin");

    // Find or create user
    let user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.userEmail))
      .first();

    if (!user) {
      const now = Date.now();
      const userId = await ctx.db.insert("users", {
        email: args.userEmail,
        name: args.userEmail.split("@")[0],
        createdAt: now,
        lastSeenAt: now,
      });
      user = await ctx.db.get(userId);
    }

    // Check if user is already a member
    const existingMembership = await ctx.db
      .query("projectMemberships")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .filter((m) => m.userId === user!._id)
      .first();

    if (existingMembership) {
      throw new Error("User is already a member of this project");
    }

    // Add membership
    await ctx.db.insert("projectMemberships", {
      projectId: args.projectId,
      userId: user!._id,
      role: args.role,
      joinedAt: Date.now(),
    });
  },
});

// Get project members
export const getProjectMembers = query({
  args: {
    projectId: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    await validateProjectMembership(ctx, args.projectId, args.userId);

    const memberships = await ctx.db
      .query("projectMemberships")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    const users = await Promise.all(
      memberships.map(m => ctx.db.get(m.userId))
    );

    return memberships.map((membership, index) => ({
      ...membership,
      user: users[index],
    }));
  },
});