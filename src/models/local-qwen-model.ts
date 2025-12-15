import axios, { AxiosInstance } from 'axios';
import { BaseModel } from './base-model.js';
import { ModelResponse } from '../types/index.js';

export class LocalQwenModel extends BaseModel {
  private client: AxiosInstance;
  private endpoint: string;

  constructor(endpoint: string, timeout: number = 30000) {
    super(timeout);
    this.endpoint = endpoint;
    this.client = axios.create({
      baseURL: endpoint,
      timeout,
    });
  }

  async invoke(prompt: string, options?: Record<string, any>): Promise<ModelResponse> {
    const startTime = Date.now();
    try {
      const response = await this.withTimeout(
        this.client.post('/v1/chat/completions', {
          model: 'qwen-480b',
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 2048,
          ...options,
        })
      );

      const content = response.data?.choices?.[0]?.message?.content || '';
      const latency = Date.now() - startTime;

      return {
        content,
        model: 'qwen-480b',
        tokens: {
          input: response.data?.usage?.prompt_tokens || 0,
          output: response.data?.usage?.completion_tokens || 0,
        },
        latency,
      };
    } catch (error) {
      throw new Error(`Qwen model error: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await this.withTimeout(
        this.client.get('/v1/models', { timeout: 5000 })
      );
      return response.status === 200;
    } catch {
      return false;
    }
  }
}
