import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  agentTasks: defineTable({
    taskId: v.string(),
    taskType: v.string(),
    status: v.union(
      v.literal('pending'),
      v.literal('in_progress'),
      v.literal('completed'),
      v.literal('failed')
    ),
    input: v.any(),
    output: v.optional(v.any()),
    error: v.optional(v.string()),
    modelUsed: v.optional(v.string()),
    createdAt: v.float(),
    updatedAt: v.float(),
  }).index('by_status', ['status']),

  modelUsageLogs: defineTable({
    timestamp: v.float(),
    model: v.string(),
    taskId: v.string(),
    taskType: v.string(),
    tokensUsed: v.optional(v.number()),
    latency: v.number(),
    fallbackReason: v.optional(v.string()),
  }).index('by_model', ['model']),

  workflowResults: defineTable({
    workflowId: v.string(),
    taskResults: v.array(v.any()),
    success: v.boolean(),
    startedAt: v.float(),
    completedAt: v.float(),
  }).index('by_workflow_id', ['workflowId']),

  componentDefinitions: defineTable({
    componentName: v.string(),
    componentType: v.string(),
    props: v.any(),
    template: v.string(),
    metadata: v.any(),
    createdAt: v.float(),
  }).index('by_name', ['componentName']),
});
