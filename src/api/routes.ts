import express from 'express';
import { AgentOrchestrator } from '../agents/orchestrator.js';
import { TaskManager } from '../services/task-manager.js';
import { Logger } from '../utils/logger.js';

const logger = Logger.getInstance();

export function createRouter(orchestrator: AgentOrchestrator, taskManager: TaskManager): express.Router {
  const router = express.Router();

  router.post('/tasks/start', async (req, res) => {
    try {
      const { input, taskType = 'requirement_parsing' } = req.body;

      if (!input) {
        return res.status(400).json({ error: 'Input is required' });
      }

      const task = taskManager.createTask(input, taskType);
      taskManager.updateTaskStatus(task.id, 'in_progress');

      orchestrator.executeTask(task).then((result) => {
        taskManager.recordResult(task.id, result);
      });

      res.status(202).json({
        taskId: task.id,
        status: 'in_progress',
        message: 'Task started',
      });
    } catch (error) {
      logger.error('Failed to start task', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  });

  router.get('/tasks/:taskId/poll', (req, res) => {
    try {
      const { taskId } = req.params;
      const task = taskManager.getTask(taskId);

      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }

      const result = taskManager.getResult(taskId);

      res.json({
        taskId: task.id,
        status: task.status,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
        result: result || null,
      });
    } catch (error) {
      logger.error('Failed to poll task', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  });

  router.post('/workflows/orchestrate', async (req, res) => {
    try {
      const { input, taskTypes = ['requirement_parsing', 'component_scaffolding', 'review_testing'] } = req.body;

      if (!input) {
        return res.status(400).json({ error: 'Input is required' });
      }

      const results = await orchestrator.orchestrateWorkflow(input, taskTypes);

      res.status(200).json({
        workflowId: `workflow-${Date.now()}`,
        results,
        success: results.every((r) => r.success),
      });
    } catch (error) {
      logger.error('Failed to orchestrate workflow', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  });

  router.get('/tasks', (req, res) => {
    try {
      const tasks = taskManager.getAllTasks();
      res.json({
        total: tasks.length,
        tasks: tasks.map((t) => ({
          id: t.id,
          type: t.type,
          status: t.status,
          createdAt: t.createdAt,
          updatedAt: t.updatedAt,
        })),
      });
    } catch (error) {
      logger.error('Failed to list tasks', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  });

  router.get('/models/usage-stats', (req, res) => {
    try {
      const stats = orchestrator['modelRouter'].getUsageStats();
      res.json(stats);
    } catch (error) {
      logger.error('Failed to get usage stats', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  });

  router.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
