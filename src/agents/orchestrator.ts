import { AgentTask, AgentExecutionResult } from '../types/index.js';
import { ModelRouter } from '../models/model-router.js';
import { RequirementParserAgent } from './requirement-parser-agent.js';
import { ComponentBuilderAgent } from './component-builder-agent.js';
import { ReviewTesterAgent } from './review-tester-agent.js';
import { BaseAgent } from './base-agent.js';
import { Logger } from '../utils/logger.js';
import { ConvexStorageTool } from './tools/index.js';

const logger = Logger.getInstance();

export class AgentOrchestrator {
  private agents: Map<string, BaseAgent> = new Map();
  private modelRouter: ModelRouter;
  private storageEngine = new ConvexStorageTool();
  private executionHistory: Map<string, AgentExecutionResult[]> = new Map();

  constructor(modelRouter: ModelRouter) {
    this.modelRouter = modelRouter;
    this.initializeAgents();
  }

  private initializeAgents(): void {
    this.agents.set('requirement_parsing', new RequirementParserAgent(this.modelRouter));
    this.agents.set('component_scaffolding', new ComponentBuilderAgent(this.modelRouter));
    this.agents.set('review_testing', new ReviewTesterAgent(this.modelRouter));

    logger.info('Agents initialized', {
      agents: Array.from(this.agents.keys()),
    });
  }

  async executeTask(task: AgentTask): Promise<AgentExecutionResult> {
    const agent = this.agents.get(task.type);
    if (!agent) {
      throw new Error(`No agent found for task type: ${task.type}`);
    }

    const result = await agent.execute(task);

    this.recordExecution(task.id, result);
    await this.persistResult(task.id, result);

    return result;
  }

  async orchestrateWorkflow(
    initialInput: Record<string, any>,
    taskTypes: string[] = ['requirement_parsing', 'component_scaffolding', 'review_testing']
  ): Promise<AgentExecutionResult[]> {
    const results: AgentExecutionResult[] = [];
    let contextData = { ...initialInput };

    logger.info('Starting orchestrated workflow', {
      taskCount: taskTypes.length,
    });

    for (const taskType of taskTypes) {
      const task: AgentTask = {
        id: `${taskType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: taskType as any,
        status: 'pending',
        input: contextData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      try {
        const result = await this.executeTask(task);
        results.push(result);

        if (result.success && result.output) {
          contextData = {
            ...contextData,
            [`${taskType}_output`]: result.output,
          };
        }
      } catch (error) {
        logger.error(`Workflow interrupted at ${taskType}`, {
          error: error instanceof Error ? error.message : String(error),
        });
        results.push({
          taskId: task.id,
          success: false,
          error: error instanceof Error ? error.message : String(error),
          modelUsed: 'unknown',
          executionTime: 0,
        });
        break;
      }
    }

    logger.info('Workflow completed', {
      totalTasks: results.length,
      successCount: results.filter((r) => r.success).length,
    });

    return results;
  }

  private recordExecution(taskId: string, result: AgentExecutionResult): void {
    if (!this.executionHistory.has(taskId)) {
      this.executionHistory.set(taskId, []);
    }
    this.executionHistory.get(taskId)?.push(result);
  }

  private async persistResult(taskId: string, result: AgentExecutionResult): Promise<void> {
    try {
      await this.storageEngine.execute({
        key: taskId,
        data: result,
        collection: 'agent_execution_results',
      });
    } catch (error) {
      logger.warn(`Failed to persist result for task ${taskId}`, {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  getExecutionHistory(taskId: string): AgentExecutionResult[] {
    return this.executionHistory.get(taskId) || [];
  }

  getAgent(agentType: string): BaseAgent | undefined {
    return this.agents.get(agentType);
  }
}
