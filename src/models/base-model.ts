import { ModelResponse } from '../types/index.js';

export abstract class BaseModel {
  protected timeout: number;

  constructor(timeout: number = 30000) {
    this.timeout = timeout;
  }

  abstract invoke(prompt: string, options?: Record<string, any>): Promise<ModelResponse>;
  abstract isAvailable(): Promise<boolean>;

  protected formatResponse(content: string, model: string, tokens?: { input: number; output: number }): ModelResponse {
    return {
      content,
      model,
      tokens,
      latency: 0,
    };
  }

  protected async withTimeout<T>(promise: Promise<T>, timeoutMs: number = this.timeout): Promise<T> {
    const timeoutPromise = new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs)
    );
    return Promise.race([promise, timeoutPromise]);
  }
}
