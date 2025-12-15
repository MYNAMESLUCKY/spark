import { AgentTask, AgentExecutionResult } from '../types/index.js';
import { Logger } from '../utils/logger.js';

const logger = Logger.getInstance();

export class TaskManager {
  private tasks: Map<string, AgentTask> = new Map();
  private results: Map<string, AgentExecutionResult> = new Map();
  private statusCallbacks: Map<string, ((status: string) => void)[]> = new Map();

  createTask(input: Record<string, any>, taskType: string): AgentTask {
    const task: AgentTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: taskType as any,
      status: 'pending',
      input,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tasks.set(task.id, task);
    logger.info(`Task created: ${task.id}`, { type: taskType });
    return task;
  }

  getTask(taskId: string): AgentTask | undefined {
    return this.tasks.get(taskId);
  }

  updateTaskStatus(taskId: string, status: 'pending' | 'in_progress' | 'completed' | 'failed'): void {
    const task = this.tasks.get(taskId);
    if (task) {
      task.status = status;
      task.updatedAt = new Date();
      logger.info(`Task status updated: ${taskId} -> ${status}`);
      this.notifyStatusChange(taskId, status);
    }
  }

  recordResult(taskId: string, result: AgentExecutionResult): void {
    this.results.set(taskId, result);
    const task = this.tasks.get(taskId);
    if (task) {
      task.output = result.output;
      task.modelUsed = result.modelUsed;
      if (!result.success) {
        task.error = result.error;
      }
      this.updateTaskStatus(taskId, result.success ? 'completed' : 'failed');
    }
  }

  getResult(taskId: string): AgentExecutionResult | undefined {
    return this.results.get(taskId);
  }

  getAllTasks(): AgentTask[] {
    return Array.from(this.tasks.values());
  }

  getTasksByStatus(status: string): AgentTask[] {
    return Array.from(this.tasks.values()).filter((task) => task.status === status);
  }

  onStatusChange(taskId: string, callback: (status: string) => void): void {
    if (!this.statusCallbacks.has(taskId)) {
      this.statusCallbacks.set(taskId, []);
    }
    this.statusCallbacks.get(taskId)?.push(callback);
  }

  private notifyStatusChange(taskId: string, status: string): void {
    const callbacks = this.statusCallbacks.get(taskId);
    if (callbacks) {
      callbacks.forEach((cb) => cb(status));
    }
  }
}
