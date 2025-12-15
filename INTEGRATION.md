# Integration Guide for LangChain Agents Service

This guide explains how to integrate the LangChain Agents Service with your frontend application.

## Architecture Overview

The service provides async task-based execution with polling:

```
Frontend
  │
  ├─> POST /api/tasks/start
  │   └─> Returns taskId
  │
  ├─> GET /api/tasks/:taskId/poll (repeatedly)
  │   └─> Returns status + results
  │
  └─> POST /api/workflows/orchestrate
      └─> Executes all agents in sequence
```

## Client Implementation Example

```typescript
// agentClient.ts
class AgentClient {
  private baseURL: string = 'http://localhost:3000/api';
  private pollIntervalMs: number = 1000;

  async startTask(input: Record<string, any>, taskType: string): Promise<string> {
    const response = await fetch(`${this.baseURL}/tasks/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input, taskType }),
    });

    if (!response.ok) throw new Error('Failed to start task');
    const data = await response.json();
    return data.taskId;
  }

  async waitForTask(taskId: string): Promise<any> {
    while (true) {
      const response = await fetch(`${this.baseURL}/tasks/${taskId}/poll`);
      const data = await response.json();

      if (data.status === 'completed' || data.status === 'failed') {
        return data.result;
      }

      await new Promise(resolve => setTimeout(resolve, this.pollIntervalMs));
    }
  }

  async orchestrateWorkflow(
    input: Record<string, any>,
    taskTypes?: string[]
  ): Promise<any> {
    const response = await fetch(`${this.baseURL}/workflows/orchestrate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input, taskTypes }),
    });

    if (!response.ok) throw new Error('Failed to orchestrate workflow');
    return response.json();
  }

  async getUsageStats(): Promise<any> {
    const response = await fetch(`${this.baseURL}/models/usage-stats`);
    return response.json();
  }
}

export const agentClient = new AgentClient();
```

## React Hook Example

```typescript
// useAgent.ts
import { useState, useCallback } from 'react';
import { agentClient } from './agentClient';

interface UseAgentOptions {
  autoStart?: boolean;
  taskType?: string;
}

export function useAgent(input: Record<string, any>, options: UseAgentOptions = {}) {
  const [taskId, setTaskId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'completed' | 'error'>('idle');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const startTask = useCallback(async () => {
    try {
      setStatus('loading');
      setError(null);
      const id = await agentClient.startTask(input, options.taskType || 'requirement_parsing');
      setTaskId(id);

      const result = await agentClient.waitForTask(id);
      setResult(result);
      setStatus('completed');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStatus('error');
    }
  }, [input, options.taskType]);

  return { taskId, status, result, error, startTask };
}
```

## Component Example

```typescript
// RequirementParser.tsx
import React, { useState } from 'react';
import { useAgent } from './useAgent';

export function RequirementParser() {
  const [requirements, setRequirements] = useState('');
  const { status, result, error, startTask } = useAgent(
    { requirements, context: 'Web application' },
    { taskType: 'requirement_parsing' }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await startTask();
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <textarea
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="Enter project requirements..."
        />
        <button type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Analyzing...' : 'Analyze Requirements'}
        </button>
      </form>

      {error && <div style={{ color: 'red' }}>{error}</div>}

      {result && (
        <div>
          <h3>Functional Requirements:</h3>
          <ul>
            {result.functional_requirements?.map((req: string, i: number) => (
              <li key={i}>{req}</li>
            ))}
          </ul>

          <h3>Components:</h3>
          <ul>
            {result.components?.map((comp: string, i: number) => (
              <li key={i}>{comp}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
```

## Workflow Orchestration Example

```typescript
// FullWorkflow.tsx
import React, { useState } from 'react';
import { agentClient } from './agentClient';

export function FullWorkflow() {
  const [input, setInput] = useState('');
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleOrchestrate = async () => {
    try {
      setLoading(true);
      const workflowResult = await agentClient.orchestrateWorkflow({
        requirements: input,
        context: 'Web application',
      });
      setResults(workflowResult);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Workflow failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter requirements for full workflow..."
      />
      <button onClick={handleOrchestrate} disabled={loading}>
        {loading ? 'Processing...' : 'Run Full Workflow'}
      </button>

      {results && (
        <div>
          <h2>Workflow Results</h2>
          <p>Success: {results.success ? 'Yes' : 'No'}</p>

          {results.results?.map((result: any, i: number) => (
            <div key={i} style={{ marginTop: '20px', border: '1px solid #ccc', padding: '10px' }}>
              <h3>Task {i + 1}: {result.taskId}</h3>
              <p>Status: {result.success ? 'Completed' : 'Failed'}</p>
              <p>Model: {result.modelUsed}</p>
              <p>Time: {result.executionTime}ms</p>
              {result.output && (
                <pre>{JSON.stringify(result.output, null, 2)}</pre>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

## Model Usage Monitoring

```typescript
// ModelStats.tsx
import React, { useEffect, useState } from 'react';
import { agentClient } from './agentClient';

export function ModelStats() {
  const [stats, setStats] = useState<any>(null);
  const [refreshInterval, setRefreshInterval] = useState(5000);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await agentClient.getUsageStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to load stats:', error);
      }
    };

    loadStats();
    const interval = setInterval(loadStats, refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  return (
    <div>
      <h2>Model Usage Statistics</h2>
      {stats && (
        <>
          <p>Total Calls: {stats.totalCalls}</p>
          <p>Average Latency: {stats.averageLatency.toFixed(2)}ms</p>
          <h3>Calls by Model:</h3>
          <ul>
            {Object.entries(stats.byModel).map(([model, count]) => (
              <li key={model}>
                {model}: {count} calls
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
```

## Convex Integration

To integrate with Convex in your frontend:

```typescript
// convex/client.ts
import { ConvexClient } from 'convex/browser';

export const convex = new ConvexClient(import.meta.env.VITE_CONVEX_URL);
```

```typescript
// hooks/useConvexAgent.ts
import { useMutation, useQuery } from 'convex/react';
import { api } from '../convex/_generated/api';

export function useConvexAgent() {
  const storeTask = useMutation(api.actions.storeAgentTask);
  const getTasks = useQuery(api.queries.getTasksByStatus);

  return { storeTask, getTasks };
}
```

## Error Handling

```typescript
// errorHandler.ts
export type AgentError = 
  | { type: 'network'; message: string }
  | { type: 'timeout'; message: string }
  | { type: 'validation'; message: string }
  | { type: 'server'; message: string };

export function handleAgentError(error: unknown): AgentError {
  if (error instanceof TypeError) {
    return { type: 'network', message: 'Network error occurred' };
  }

  if (error instanceof Error) {
    if (error.message.includes('timeout')) {
      return { type: 'timeout', message: 'Request timed out' };
    }
    if (error.message.includes('validation')) {
      return { type: 'validation', message: error.message };
    }
    return { type: 'server', message: error.message };
  }

  return { type: 'server', message: 'Unknown error occurred' };
}
```

## Best Practices

1. **Polling Strategy**: Don't poll too frequently. 1-2 seconds is reasonable for most tasks.

2. **Error Handling**: Always handle network errors gracefully with retry logic.

3. **User Feedback**: Show clear status updates during task execution.

4. **Caching**: Cache agent results when appropriate to reduce API calls.

5. **Workflow Orchestration**: Use orchestration endpoints for related tasks to maintain context.

6. **Model Selection**: Trust the router to select the best model, but be aware of fallback behavior.

7. **Audit Logging**: Monitor model usage stats to understand costs and performance.

## Performance Tips

- Use orchestration endpoints instead of sequential individual requests
- Batch related tasks when possible
- Set appropriate timeouts based on your use case
- Monitor model usage statistics to optimize costs
- Use local model when possible for faster responses

## Troubleshooting Integration

### Task Never Completes

1. Check server logs for errors
2. Increase `MODEL_TIMEOUT_MS` if models are slow
3. Verify model endpoints are accessible

### Incorrect Results

1. Review agent prompts in orchestrator
2. Check if cloud model is being used (might give different results)
3. Validate input format matches agent expectations

### Performance Issues

1. Monitor model response times
2. Use local model (faster and cheaper)
3. Reduce prompt complexity
4. Increase timeout for complex tasks

## Next Steps

- Deploy service to production
- Set up proper logging and monitoring
- Configure Convex deployment
- Integrate with your CI/CD pipeline
- Monitor model usage for cost optimization
