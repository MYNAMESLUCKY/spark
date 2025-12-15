import 'dotenv/config';
import { ModelRouter } from '../models/model-router.js';
import { AgentOrchestrator } from '../agents/orchestrator.js';
import { Logger } from '../utils/logger.js';

const logger = Logger.getInstance();

async function mockRun() {
  logger.info('Starting mock agent collaboration run');

  const modelRouter = new ModelRouter({
    preferLocalModel: false,
    cloudModelEndpoint: process.env.CLOUD_MODEL_ENDPOINT,
    cloudModelApiKey: process.env.CLOUD_MODEL_API_KEY,
    modelTimeout: 30000,
  });

  const orchestrator = new AgentOrchestrator(modelRouter);

  const mockInput = {
    requirements: `
      Build a user dashboard with the following features:
      1. User profile section with avatar and bio
      2. Activity feed showing recent actions
      3. Statistics cards showing key metrics
      4. Settings panel for preferences
      5. Notifications center
    `,
    context: 'This is a SaaS platform dashboard for a project management tool',
    design: {
      theme: 'modern',
      colorScheme: 'blue-based',
      responsive: true,
    },
  };

  try {
    logger.info('Executing orchestrated workflow with mock input');

    const results = await orchestrator.orchestrateWorkflow(mockInput, [
      'requirement_parsing',
      'component_scaffolding',
      'review_testing',
    ]);

    logger.info('Workflow completed', {
      totalTasks: results.length,
      successCount: results.filter((r) => r.success).length,
    });

    results.forEach((result, index) => {
      logger.info(`Task ${index + 1} Result:`, {
        taskId: result.taskId,
        success: result.success,
        modelUsed: result.modelUsed,
        executionTime: result.executionTime,
        hasOutput: !!result.output,
      });

      if (result.output) {
        logger.info(`Task ${index + 1} Output:`, {
          output: JSON.stringify(result.output, null, 2).substring(0, 500),
        });
      }

      if (result.error) {
        logger.error(`Task ${index + 1} Error:`, {
          error: result.error,
        });
      }
    });

    const stats = modelRouter.getUsageStats();
    logger.info('Model Usage Statistics:', stats);

    logger.info('Mock run completed successfully');
  } catch (error) {
    logger.error('Mock run failed:', {
      error: error instanceof Error ? error.message : String(error),
    });
    process.exit(1);
  }
}

mockRun();
