import { BaseModel } from './base-model.js';
import { LocalQwenModel } from './local-qwen-model.js';
import { CloudGPTOSSModel } from './cloud-gptoss-model.js';
import { ModelResponse, ModelUsageLog } from '../types/index.js';
import { Logger } from '../utils/logger.js';

const logger = Logger.getInstance();

export class ModelRouter {
  private localModel: BaseModel | null = null;
  private cloudModel: BaseModel | null = null;
  private preferLocalModel: boolean;
  private usageLog: ModelUsageLog[] = [];

  constructor(config: {
    preferLocalModel: boolean;
    localModelEndpoint?: string;
    cloudModelEndpoint?: string;
    cloudModelApiKey?: string;
    modelTimeout: number;
  }) {
    this.preferLocalModel = config.preferLocalModel;

    if (config.localModelEndpoint) {
      this.localModel = new LocalQwenModel(config.localModelEndpoint, config.modelTimeout);
    }

    if (config.cloudModelEndpoint && config.cloudModelApiKey) {
      this.cloudModel = new CloudGPTOSSModel(
        config.cloudModelEndpoint,
        config.cloudModelApiKey,
        config.modelTimeout
      );
    }
  }

  async route(
    prompt: string,
    taskId: string,
    taskType: string,
    options?: {
      forceCloud?: boolean;
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<ModelResponse> {
    const startTime = Date.now();

    if (options?.forceCloud && this.cloudModel) {
      logger.info(`Routing to cloud model for task ${taskId}`);
      try {
        const response = await this.cloudModel.invoke(prompt, options);
        this.logUsage({
          timestamp: new Date(),
          model: response.model,
          taskId,
          taskType,
          tokensUsed: (response.tokens?.input || 0) + (response.tokens?.output || 0),
          latency: response.latency || Date.now() - startTime,
        });
        return response;
      } catch (error) {
        logger.warn(`Cloud model failed: ${error instanceof Error ? error.message : String(error)}`);
        if (!this.localModel) {
          throw error;
        }
        logger.info('Falling back to local model');
      }
    }

    if (this.preferLocalModel && this.localModel) {
      try {
        const isAvailable = await this.localModel.isAvailable();
        if (isAvailable) {
          logger.info(`Using local model for task ${taskId}`);
          const response = await this.localModel.invoke(prompt, options);
          this.logUsage({
            timestamp: new Date(),
            model: response.model,
            taskId,
            taskType,
            tokensUsed: (response.tokens?.input || 0) + (response.tokens?.output || 0),
            latency: response.latency || Date.now() - startTime,
          });
          return response;
        }
      } catch (error) {
        logger.warn(`Local model failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    if (this.cloudModel) {
      logger.info(`Falling back to cloud model for task ${taskId}`);
      try {
        const response = await this.cloudModel.invoke(prompt, options);
        this.logUsage({
          timestamp: new Date(),
          model: response.model,
          taskId,
          taskType,
          tokensUsed: (response.tokens?.input || 0) + (response.tokens?.output || 0),
          latency: response.latency || Date.now() - startTime,
          fallbackReason: 'Local model unavailable',
        });
        return response;
      } catch (error) {
        throw new Error(`All models failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    throw new Error('No models available for routing');
  }

  private logUsage(log: ModelUsageLog): void {
    this.usageLog.push(log);
    logger.info(`Model usage logged: ${log.model} for task ${log.taskId} (${log.latency}ms)`, {
      model: log.model,
      taskType: log.taskType,
      latency: log.latency,
      tokensUsed: log.tokensUsed,
    });
  }

  getUsageLog(): ModelUsageLog[] {
    return this.usageLog;
  }

  getUsageStats(): {
    totalCalls: number;
    byModel: Record<string, number>;
    averageLatency: number;
  } {
    const byModel: Record<string, number> = {};
    let totalLatency = 0;

    this.usageLog.forEach((log) => {
      byModel[log.model] = (byModel[log.model] || 0) + 1;
      totalLatency += log.latency;
    });

    return {
      totalCalls: this.usageLog.length,
      byModel,
      averageLatency: this.usageLog.length > 0 ? totalLatency / this.usageLog.length : 0,
    };
  }
}
