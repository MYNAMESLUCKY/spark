import { RequirementParserAgent } from '../agents/requirement-parser-agent.js';
import { ComponentBuilderAgent } from '../agents/component-builder-agent.js';
import { ReviewTesterAgent } from '../agents/review-tester-agent.js';
import { AgentOrchestrator } from '../agents/orchestrator.js';
import { ModelRouter } from '../models/model-router.js';
import { AgentTask } from '../types/index.js';

describe('LangChain Agents', () => {
  let modelRouter: ModelRouter;
  let orchestrator: AgentOrchestrator;

  beforeEach(() => {
    modelRouter = new ModelRouter({
      preferLocalModel: false,
      cloudModelEndpoint: 'https://mock-api.test',
      cloudModelApiKey: 'mock-key',
      modelTimeout: 5000,
    });

    orchestrator = new AgentOrchestrator(modelRouter);
  });

  describe('RequirementParserAgent', () => {
    it('should create requirement parser agent with tools', () => {
      const agent = orchestrator.getAgent('requirement_parsing');
      expect(agent).toBeDefined();
      expect(agent?.name).toBe('RequirementParser');
      expect(agent?.getTools().length).toBeGreaterThan(0);
    });

    it('should build prompt from task input', () => {
      const agent = new RequirementParserAgent(modelRouter);
      const task: AgentTask = {
        id: 'test-task-1',
        type: 'requirement_parsing',
        status: 'pending',
        input: {
          requirements: 'Build a user dashboard',
          context: 'SaaS platform',
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const prompt = agent.buildPrompt(task);
      expect(prompt).toContain('requirements parsing');
      expect(prompt).toContain('Build a user dashboard');
      expect(prompt).toContain('JSON');
    });
  });

  describe('ComponentBuilderAgent', () => {
    it('should create component builder agent with tools', () => {
      const agent = orchestrator.getAgent('component_scaffolding');
      expect(agent).toBeDefined();
      expect(agent?.name).toBe('ComponentBuilder');
      expect(agent?.getTools().length).toBeGreaterThan(0);
    });

    it('should build prompt with component specifications', () => {
      const agent = new ComponentBuilderAgent(modelRouter);
      const task: AgentTask = {
        id: 'test-task-2',
        type: 'component_scaffolding',
        status: 'pending',
        input: {
          components: ['Button', 'Form', 'Card'],
          design: { theme: 'modern' },
          requirements: 'Build responsive components',
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const prompt = agent.buildPrompt(task);
      expect(prompt).toContain('scaffolding');
      expect(prompt).toContain('Button');
      expect(prompt).toContain('JSON');
    });
  });

  describe('ReviewTesterAgent', () => {
    it('should create review tester agent with tools', () => {
      const agent = orchestrator.getAgent('review_testing');
      expect(agent).toBeDefined();
      expect(agent?.name).toBe('ReviewTester');
      expect(agent?.getTools().length).toBeGreaterThan(0);
    });

    it('should build comprehensive test prompt', () => {
      const agent = new ReviewTesterAgent(modelRouter);
      const task: AgentTask = {
        id: 'test-task-3',
        type: 'review_testing',
        status: 'pending',
        input: {
          components: ['Button', 'Form'],
          requirements: 'Test coverage',
          existingTests: '',
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const prompt = agent.buildPrompt(task);
      expect(prompt).toContain('test');
      expect(prompt).toContain('review');
      expect(prompt).toContain('JSON');
    });
  });

  describe('AgentOrchestrator', () => {
    it('should have all agents initialized', () => {
      expect(orchestrator.getAgent('requirement_parsing')).toBeDefined();
      expect(orchestrator.getAgent('component_scaffolding')).toBeDefined();
      expect(orchestrator.getAgent('review_testing')).toBeDefined();
    });

    it('should handle invalid agent type', async () => {
      const task: AgentTask = {
        id: 'test-invalid',
        type: 'invalid_type' as any,
        status: 'pending',
        input: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await expect(orchestrator.executeTask(task)).rejects.toThrow();
    });
  });

  describe('Model Routing', () => {
    it('should log model usage', async () => {
      const stats = modelRouter.getUsageStats();
      expect(stats.totalCalls).toBe(0);
      expect(stats.byModel).toEqual({});
    });

    it('should track statistics correctly', () => {
      const stats = modelRouter.getUsageStats();
      expect(stats).toHaveProperty('totalCalls');
      expect(stats).toHaveProperty('byModel');
      expect(stats).toHaveProperty('averageLatency');
    });
  });
});
