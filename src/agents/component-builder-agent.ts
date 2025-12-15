import { BaseAgent } from './base-agent.js';
import { AgentTask } from '../types/index.js';
import { ModelRouter } from '../models/model-router.js';
import { ScaffoldComponentTool, ValidateComponentTool, RenderPreviewTool } from './tools/index.js';

export class ComponentBuilderAgent extends BaseAgent {
  constructor(modelRouter: ModelRouter) {
    super(
      'ComponentBuilder',
      'Scaffolds and builds UI components based on requirements',
      modelRouter
    );

    this.registerTool(new ScaffoldComponentTool());
    this.registerTool(new ValidateComponentTool());
    this.registerTool(new RenderPreviewTool());
  }

  buildPrompt(task: AgentTask): string {
    const components = task.input.components || [];
    const design = task.input.design || {};
    const requirements = task.input.requirements || '';

    return `You are a UI component scaffolding expert. Based on the requirements and design specifications, scaffold React/Vue components.

Requirements:
${requirements}

Components to build:
${JSON.stringify(components, null, 2)}

Design specifications:
${JSON.stringify(design, null, 2)}

For each component, provide:
1. Component name and type
2. Props interface
3. Default template
4. Styling approach
5. Validation rules

Return your scaffolding plan as a JSON object with key 'components' containing an array of component definitions.`;
  }
}
