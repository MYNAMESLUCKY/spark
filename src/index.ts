import 'dotenv/config';
import express from 'express';
import { ModelRouter } from './models/model-router.js';
import { AgentOrchestrator } from './agents/orchestrator.js';
import { TaskManager } from './services/task-manager.js';
import { loadConfig, validateConfig } from './services/config.js';
import { createRouter } from './api/routes.js';
import { Logger } from './utils/logger.js';

const logger = Logger.getInstance();

async function main() {
  const app = express();
  const port = process.env.PORT || 3000;

  app.use(express.json());

  const config = loadConfig();
  const errors = validateConfig(config);

  if (errors.length > 0) {
    logger.error('Configuration validation failed:', {
      errors: errors.join(', '),
    });
    process.exit(1);
  }

  const modelRouter = new ModelRouter(config);
  const orchestrator = new AgentOrchestrator(modelRouter);
  const taskManager = new TaskManager();

  const router = createRouter(orchestrator, taskManager);
  app.use('/api', router);

  app.listen(port, () => {
    logger.info(`LangChain Agents Service started on port ${port}`, {
      port,
      preferLocalModel: config.preferLocalModel,
      hasLocalEndpoint: !!config.localModelEndpoint,
      hasCloudEndpoint: !!config.cloudModelEndpoint,
    });
  });

  process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully');
    process.exit(0);
  });

  process.on('SIGINT', () => {
    logger.info('SIGINT received, shutting down gracefully');
    process.exit(0);
  });
}

main().catch((error) => {
  logger.error('Fatal error', {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
