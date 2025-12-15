import { action } from './_generated/server.js';
import { v } from 'convex/values';

export const storeAgentTask = action({
  args: {
    taskId: v.string(),
    taskType: v.string(),
    input: v.any(),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    return {
      stored: true,
      taskId: args.taskId,
      timestamp: new Date().toISOString(),
    };
  },
});

export const storeTaskResult = action({
  args: {
    taskId: v.string(),
    result: v.any(),
  },
  handler: async (ctx, args) => {
    return {
      stored: true,
      taskId: args.taskId,
      timestamp: new Date().toISOString(),
    };
  },
});

export const logModelUsage = action({
  args: {
    model: v.string(),
    taskId: v.string(),
    taskType: v.string(),
    latency: v.number(),
    tokensUsed: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return {
      logged: true,
      timestamp: new Date().toISOString(),
    };
  },
});

export const storeComponentDefinition = action({
  args: {
    componentName: v.string(),
    componentType: v.string(),
    props: v.any(),
    template: v.string(),
    metadata: v.any(),
  },
  handler: async (ctx, args) => {
    return {
      stored: true,
      componentName: args.componentName,
      timestamp: new Date().toISOString(),
    };
  },
});
