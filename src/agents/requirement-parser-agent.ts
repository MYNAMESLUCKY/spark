import { BaseAgent } from './base-agent.js';
import { AgentTask } from '../types/index.js';
import { ModelRouter } from '../models/model-router.js';
import { ReadFileTool, CreateFileTool } from './tools/index.js';

export class RequirementParserAgent extends BaseAgent {
  constructor(modelRouter: ModelRouter) {
    super(
      'RequirementParser',
      'Parses requirements and breaks them down into actionable components',
      modelRouter
    );

    this.registerTool(new ReadFileTool());
    this.registerTool(new CreateFileTool());
  }

  buildPrompt(task: AgentTask): string {
    const requirements = task.input.requirements || '';
    const context = task.input.context || '';

    return `You are a requirements parsing expert. Analyze the following requirements and break them down into structured components.

Requirements:
${requirements}

Context:
${context}

Please analyze and provide:
1. A list of functional requirements
2. A list of non-functional requirements
3. Component breakdown
4. Data models needed
5. API endpoints required
6. Implementation priority

Return your analysis as a JSON object with these keys: functional_requirements, non_functional_requirements, components, data_models, api_endpoints, implementation_priority.`;
  }
}
