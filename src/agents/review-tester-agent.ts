import { BaseAgent } from './base-agent.js';
import { AgentTask } from '../types/index.js';
import { ModelRouter } from '../models/model-router.js';
import { ReadFileTool, CreateFileTool } from './tools/index.js';

export class ReviewTesterAgent extends BaseAgent {
  constructor(modelRouter: ModelRouter) {
    super(
      'ReviewTester',
      'Reviews components and generates test cases',
      modelRouter
    );

    this.registerTool(new ReadFileTool());
    this.registerTool(new CreateFileTool());
  }

  buildPrompt(task: AgentTask): string {
    const components = task.input.components || [];
    const requirements = task.input.requirements || '';
    const existingTests = task.input.existingTests || '';

    return `You are a code review and testing expert. Review the components and generate comprehensive test cases.

Requirements:
${requirements}

Components to test:
${JSON.stringify(components, null, 2)}

Existing tests:
${existingTests}

Please provide:
1. Code review feedback for each component
2. Unit test cases (Jest/Vitest format)
3. Integration test scenarios
4. Edge cases and error handling
5. Performance considerations
6. Accessibility checks

Return your analysis as a JSON object with keys: review_feedback, unit_tests, integration_tests, edge_cases, performance_notes, accessibility_checks.`;
  }
}
