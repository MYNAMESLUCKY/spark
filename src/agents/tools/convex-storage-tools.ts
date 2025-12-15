import { BaseTool } from './base-tool.js';
import { ToolInput, ToolOutput } from '../../types/index.js';
import { z } from 'zod';

export class ConvexStorageTool extends BaseTool {
  name = 'convex_storage';
  description = 'Stores structured JSON data in Convex storage';
  schema = z.object({
    key: z.string().describe('The storage key'),
    data: z.record(z.any()).describe('The data to store'),
    collection: z.string().optional().describe('The collection name'),
  });

  private mockStorage: Record<string, Record<string, any>> = {};

  async execute(input: ToolInput): Promise<ToolOutput> {
    try {
      const { key, data, collection = 'default' } = input;

      if (!this.mockStorage[collection]) {
        this.mockStorage[collection] = {};
      }

      this.mockStorage[collection][key] = {
        ...data,
        _storedAt: new Date().toISOString(),
      };

      return {
        success: true,
        data: {
          key,
          collection,
          stored: true,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to store data: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  getStorage(collection?: string): Record<string, any> {
    return this.mockStorage[collection || 'default'] || {};
  }
}

export class ConvexRetrievalTool extends BaseTool {
  name = 'convex_retrieval';
  description = 'Retrieves structured JSON data from Convex storage';
  schema = z.object({
    key: z.string().describe('The storage key'),
    collection: z.string().optional().describe('The collection name'),
  });

  private storageTool = new ConvexStorageTool();

  async execute(input: ToolInput): Promise<ToolOutput> {
    try {
      const { key, collection = 'default' } = input;
      const storage = this.storageTool.getStorage(collection);
      const data = storage[key];

      if (!data) {
        return { success: false, error: `Key not found: ${key}` };
      }

      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        error: `Failed to retrieve data: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }
}
