import {
  ScaffoldComponentTool,
  ValidateComponentTool,
  RenderPreviewTool,
  ConvexStorageTool,
  ConvexRetrievalTool,
} from '../agents/tools/index.js';

describe('Agent Tools', () => {
  describe('ScaffoldComponentTool', () => {
    let tool: ScaffoldComponentTool;

    beforeEach(() => {
      tool = new ScaffoldComponentTool();
    });

    it('should scaffold a button component', async () => {
      const result = await tool.execute({
        componentName: 'PrimaryButton',
        componentType: 'button',
        props: { label: 'Click me' },
      });

      expect(result.success).toBe(true);
      expect(result.data).toHaveProperty('name', 'PrimaryButton');
      expect(result.data).toHaveProperty('type', 'button');
      expect(result.data).toHaveProperty('template');
    });

    it('should generate default template for form', async () => {
      const result = await tool.execute({
        componentName: 'LoginForm',
        componentType: 'form',
      });

      expect(result.success).toBe(true);
      expect(result.data?.template).toContain('form');
      expect(result.data?.template).toContain('input');
    });

    it('should include metadata in scaffolding', async () => {
      const result = await tool.execute({
        componentName: 'Card',
        componentType: 'card',
      });

      expect(result.data).toHaveProperty('metadata');
      expect(result.data?.metadata).toHaveProperty('generatedAt');
      expect(result.data?.metadata).toHaveProperty('version');
    });
  });

  describe('ValidateComponentTool', () => {
    let tool: ValidateComponentTool;

    beforeEach(() => {
      tool = new ValidateComponentTool();
    });

    it('should validate a valid component', async () => {
      const result = await tool.execute({
        component: {
          name: 'Button',
          type: 'button',
        },
      });

      expect(result.success).toBe(true);
      expect(result.data?.valid).toBe(true);
    });

    it('should reject component without name', async () => {
      const result = await tool.execute({
        component: {
          type: 'button',
        },
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('name');
    });

    it('should reject component without type', async () => {
      const result = await tool.execute({
        component: {
          name: 'Button',
        },
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('type');
    });
  });

  describe('RenderPreviewTool', () => {
    let tool: RenderPreviewTool;

    beforeEach(() => {
      tool = new RenderPreviewTool();
    });

    it('should render component preview', async () => {
      const result = await tool.execute({
        component: {
          name: 'Button',
          type: 'button',
          template: '<button>{{ label }}</button>',
        },
        data: { label: 'Click me' },
      });

      expect(result.success).toBe(true);
      expect(result.data?.html).toContain('Click me');
    });

    it('should replace placeholders in template', async () => {
      const result = await tool.execute({
        component: {
          name: 'Card',
          type: 'card',
          template: '<div>{{ title }}: {{ content }}</div>',
        },
        data: { title: 'Hello', content: 'World' },
      });

      expect(result.data?.html).toContain('Hello');
      expect(result.data?.html).toContain('World');
    });

    it('should handle missing data with placeholder', async () => {
      const result = await tool.execute({
        component: {
          name: 'Card',
          type: 'card',
          template: '<div>{{ missing }}</div>',
        },
        data: {},
      });

      expect(result.success).toBe(true);
      expect(result.data?.html).toContain('[placeholder]');
    });
  });

  describe('ConvexStorageTool', () => {
    let tool: ConvexStorageTool;

    beforeEach(() => {
      tool = new ConvexStorageTool();
    });

    it('should store data', async () => {
      const result = await tool.execute({
        key: 'test-key',
        data: { value: 'test' },
      });

      expect(result.success).toBe(true);
      expect(result.data?.stored).toBe(true);
    });

    it('should store data in specified collection', async () => {
      const result = await tool.execute({
        key: 'test-key-2',
        data: { value: 'test2' },
        collection: 'test-collection',
      });

      expect(result.success).toBe(true);
      expect(result.data?.collection).toBe('test-collection');
    });

    it('should add timestamp to stored data', async () => {
      const result = await tool.execute({
        key: 'test-key-3',
        data: { value: 'test3' },
      });

      const storage = tool.getStorage('default');
      expect(storage['test-key-3']).toHaveProperty('_storedAt');
    });
  });

  describe('ConvexRetrievalTool', () => {
    let storageTool: ConvexStorageTool;
    let retrievalTool: ConvexRetrievalTool;

    beforeEach(async () => {
      storageTool = new ConvexStorageTool();
      retrievalTool = new ConvexRetrievalTool();

      await storageTool.execute({
        key: 'stored-data',
        data: { value: 'retrieved' },
      });
    });

    it('should handle retrieval from non-existent key', async () => {
      const result = await retrievalTool.execute({
        key: 'non-existent',
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('not found');
    });
  });
});
