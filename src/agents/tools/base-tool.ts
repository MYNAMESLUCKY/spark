import { ToolInput, ToolOutput } from '../../types/index.js';
import { z } from 'zod';

export abstract class BaseTool {
  abstract name: string;
  abstract description: string;
  abstract schema: z.ZodType<any>;

  abstract execute(input: ToolInput): Promise<ToolOutput>;

  validateInput(input: any): input is ToolInput {
    try {
      this.schema.parse(input);
      return true;
    } catch {
      return false;
    }
  }
}
