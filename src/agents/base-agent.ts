import { AgentTask, AgentExecutionResult } from '../types/index.js';
import { ModelRouter } from '../models/model-router.js';
import { BaseTool } from './tools/base-tool.js';
import { Logger } from '../utils/logger.js';

const logger = Logger.getInstance();

export abstract class BaseAgent {
  name: string;
  description: string;
  tools: BaseTool[] = [];
  protected modelRouter: ModelRouter;

  constructor(name: string, description: string, modelRouter: ModelRouter) {
    this.name = name;
    this.description = description;
    this.modelRouter = modelRouter;
  }

  abstract buildPrompt(task: AgentTask): string;

  async execute(task: AgentTask): Promise<AgentExecutionResult> {
    const startTime = Date.now();
    try {
      logger.info(`Executing ${this.name} for task ${task.id}`, {
        taskType: task.type,
        agent: this.name,
      });

      const prompt = this.buildPrompt(task);
      const response = await this.modelRouter.route(
        prompt,
        task.id,
        task.type,
        { temperature: 0.5, maxTokens: 2000 }
      );

      const output = this.parseResponse(response.content);

      const executionTime = Date.now() - startTime;
      logger.info(`${this.name} completed for task ${task.id}`, {
        agent: this.name,
        executionTime,
        modelUsed: response.model,
      });

      return {
        taskId: task.id,
        success: true,
        output,
        modelUsed: response.model,
        executionTime,
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      const errorMsg = error instanceof Error ? error.message : String(error);
      logger.error(`${this.name} failed for task ${task.id}: ${errorMsg}`, {
        agent: this.name,
        executionTime,
      });

      return {
        taskId: task.id,
        success: false,
        error: errorMsg,
        modelUsed: 'unknown',
        executionTime,
      };
    }
  }

  protected parseResponse(content: string): Record<string, any> {
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch {
      // Fall through to default parsing
    }

    return {
      raw_response: content,
      parsed: false,
    };
  }

  registerTool(tool: BaseTool): void {
    this.tools.push(tool);
  }

  getTools(): BaseTool[] {
    return this.tools;
  }
}
