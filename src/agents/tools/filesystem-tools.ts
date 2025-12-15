import { BaseTool } from './base-tool.js';
import { ToolInput, ToolOutput } from '../../types/index.js';
import { z } from 'zod';
import * as fs from 'fs/promises';
import * as path from 'path';

export class CreateFileTool extends BaseTool {
  name = 'create_file';
  description = 'Creates a new file with the given content at the specified path';
  schema = z.object({
    filepath: z.string().describe('The file path to create'),
    content: z.string().describe('The content to write to the file'),
    overwrite: z.boolean().optional().describe('Whether to overwrite if file exists'),
  });

  async execute(input: ToolInput): Promise<ToolOutput> {
    try {
      const { filepath, content, overwrite = false } = input;
      const dir = path.dirname(filepath);

      await fs.mkdir(dir, { recursive: true });

      if (!overwrite) {
        try {
          await fs.access(filepath);
          return { success: false, error: `File already exists: ${filepath}` };
        } catch {
          // File doesn't exist, continue
        }
      }

      await fs.writeFile(filepath, content, 'utf-8');
      return { success: true, data: { filepath, bytesWritten: content.length } };
    } catch (error) {
      return {
        success: false,
        error: `Failed to create file: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }
}

export class ReadFileTool extends BaseTool {
  name = 'read_file';
  description = 'Reads and returns the content of a file';
  schema = z.object({
    filepath: z.string().describe('The file path to read'),
  });

  async execute(input: ToolInput): Promise<ToolOutput> {
    try {
      const { filepath } = input;
      const content = await fs.readFile(filepath, 'utf-8');
      return { success: true, data: { filepath, content, length: content.length } };
    } catch (error) {
      return {
        success: false,
        error: `Failed to read file: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }
}

export class ListFilesTool extends BaseTool {
  name = 'list_files';
  description = 'Lists files in a directory';
  schema = z.object({
    dirpath: z.string().describe('The directory path to list'),
    recursive: z.boolean().optional().describe('Whether to list recursively'),
  });

  async execute(input: ToolInput): Promise<ToolOutput> {
    try {
      const { dirpath, recursive = false } = input;
      const files = await this.listDir(dirpath, recursive);
      return { success: true, data: { dirpath, files } };
    } catch (error) {
      return {
        success: false,
        error: `Failed to list files: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  private async listDir(dirpath: string, recursive: boolean, prefix: string = ''): Promise<string[]> {
    const entries = await fs.readdir(dirpath, { withFileTypes: true });
    const files: string[] = [];

    for (const entry of entries) {
      const fullPath = path.join(prefix, entry.name);
      files.push(fullPath);

      if (recursive && entry.isDirectory()) {
        const subFiles = await this.listDir(path.join(dirpath, entry.name), recursive, fullPath);
        files.push(...subFiles);
      }
    }

    return files;
  }
}

export class DeleteFileTool extends BaseTool {
  name = 'delete_file';
  description = 'Deletes a file';
  schema = z.object({
    filepath: z.string().describe('The file path to delete'),
  });

  async execute(input: ToolInput): Promise<ToolOutput> {
    try {
      const { filepath } = input;
      await fs.unlink(filepath);
      return { success: true, data: { filepath, deleted: true } };
    } catch (error) {
      return {
        success: false,
        error: `Failed to delete file: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }
}
