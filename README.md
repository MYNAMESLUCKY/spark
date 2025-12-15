# LangChain Agents Service

A Node.js service for multi-agent orchestration using LangChain, featuring intelligent model routing between local (Qwen-480B) and cloud (GPT-OSS 120B) models, with full Convex integration for persistent storage and auditing.

## Features

- **Multi-Agent Orchestration**: Three specialized agents for different tasks
  - RequirementParser: Analyzes and structures project requirements
  - ComponentBuilder: Scaffolds UI components and generates templates
  - ReviewTester: Provides code reviews and generates test cases

- **Intelligent Model Routing**
  - Prefers local Qwen-480B model for cost efficiency
  - Automatic fallback to cloud GPT-OSS 120B when needed
  - Configurable routing preferences
  - Comprehensive model usage logging and auditing

- **Standardized Tool Interfaces**
  - Filesystem operations (create, read, list, delete files)
  - Convex storage integration for persistent data
  - Website builder hooks (component scaffolding, validation, preview)

- **REST API with Async Task Management**
  - `/api/tasks/start` - Start new agent tasks
  - `/api/tasks/:taskId/poll` - Poll task status and results
  - `/api/workflows/orchestrate` - Execute multi-agent workflows
  - `/api/tasks` - List all tasks
  - `/api/models/usage-stats` - View model usage statistics
  - `/api/health` - Health check endpoint

- **Convex Integration**
  - Persistent storage for task results
  - Model usage logging and audit trails
  - Component definition repository
  - Workflow execution history

## Architecture

```
┌─────────────┐
│   Frontend  │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────┐
│      Express REST API Server        │
│  (/api/tasks, /api/workflows, etc)  │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│      Agent Orchestrator             │
│  ┌──────────────────────────────┐   │
│  │  Requirement Parser Agent    │   │
│  │  Component Builder Agent     │   │
│  │  Review Tester Agent         │   │
│  └──────────────────────────────┘   │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│      Model Router                   │
│  ┌──────────────┐  ┌────────────┐   │
│  │ Local Qwen   │  │Cloud GPT-OS│   │
│  │  480B REST   │  │  120B API  │   │
│  └──────────────┘  └────────────┘   │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│      Convex Backend                 │
│  (Persistent Storage & Auditing)    │
└─────────────────────────────────────┘
```

## Setup

### Prerequisites

- Node.js 16+
- npm or yarn
- (Optional) Local Qwen-480B endpoint
- (Required for cloud fallback) GPT-OSS API credentials

### Installation

```bash
npm install
npm run build
```

### Configuration

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Update the following variables:

```env
# Local Model (Qwen-480B) - REST/gRPC endpoint
LOCAL_MODEL_ENDPOINT=http://localhost:8000
LOCAL_MODEL_TYPE=qwen

# Cloud Model (GPT-OSS 120B)
CLOUD_MODEL_API_KEY=your-api-key-here
CLOUD_MODEL_ENDPOINT=https://api.gpt-oss.example.com
CLOUD_MODEL_TYPE=gpt-oss

# Model Routing
PREFER_LOCAL_MODEL=true
MODEL_TIMEOUT_MS=30000

# Service Configuration
PORT=3000
NODE_ENV=development

# Convex Configuration
CONVEX_DEPLOYMENT=your-deployment-id

# Logging
LOG_LEVEL=info
AUDIT_LOG_ENABLED=true
```

## Usage

### Development

```bash
npm run dev
```

The server will start on `http://localhost:3000`

### Production

```bash
npm run build
npm start
```

### Mock Run (Demonstration)

```bash
npm run test:mock
```

This runs a comprehensive demonstration of all three agents working together.

## API Examples

### Start a Task

```bash
curl -X POST http://localhost:3000/api/tasks/start \
  -H "Content-Type: application/json" \
  -d '{
    "input": {
      "requirements": "Build a user dashboard",
      "context": "SaaS platform"
    },
    "taskType": "requirement_parsing"
  }'
```

Response:
```json
{
  "taskId": "task-1702650000000-abc123",
  "status": "in_progress",
  "message": "Task started"
}
```

### Poll Task Status

```bash
curl http://localhost:3000/api/tasks/task-1702650000000-abc123/poll
```

Response:
```json
{
  "taskId": "task-1702650000000-abc123",
  "status": "completed",
  "createdAt": "2024-12-15T12:00:00.000Z",
  "updatedAt": "2024-12-15T12:00:30.000Z",
  "result": {
    "taskId": "task-1702650000000-abc123",
    "success": true,
    "output": {
      "functional_requirements": [...],
      "non_functional_requirements": [...]
    },
    "modelUsed": "qwen-480b",
    "executionTime": 5000
  }
}
```

### Execute Full Workflow

```bash
curl -X POST http://localhost:3000/api/workflows/orchestrate \
  -H "Content-Type: application/json" \
  -d '{
    "input": {
      "requirements": "Build a user dashboard...",
      "context": "SaaS platform"
    },
    "taskTypes": ["requirement_parsing", "component_scaffolding", "review_testing"]
  }'
```

### Get Model Usage Statistics

```bash
curl http://localhost:3000/api/models/usage-stats
```

Response:
```json
{
  "totalCalls": 5,
  "byModel": {
    "qwen-480b": 3,
    "gpt-oss-120b": 2
  },
  "averageLatency": 2500
}
```

## Agents

### RequirementParserAgent

Analyzes project requirements and produces structured output:
- Functional requirements breakdown
- Non-functional requirements
- Component list
- Data models needed
- API endpoints required
- Implementation priority

### ComponentBuilderAgent

Scaffolds React/Vue components based on requirements:
- Component definitions with types
- Props interfaces
- Template generation
- Styling specifications
- Validation rules

### ReviewTesterAgent

Generates comprehensive reviews and test cases:
- Code review feedback
- Unit test cases (Jest/Vitest format)
- Integration test scenarios
- Edge case identification
- Performance considerations
- Accessibility checks

## Tools

### Filesystem Tools

- `CreateFileTool`: Create new files with content
- `ReadFileTool`: Read file contents
- `ListFilesTool`: List directory contents
- `DeleteFileTool`: Delete files

### Convex Storage Tools

- `ConvexStorageTool`: Store structured JSON data
- `ConvexRetrievalTool`: Retrieve stored data

### Website Builder Tools

- `ScaffoldComponentTool`: Generate component scaffolding
- `ValidateComponentTool`: Validate component structure
- `RenderPreviewTool`: Generate HTML preview of components

## Model Routing Logic

The model router implements intelligent routing:

1. **Default Behavior** (when `PREFER_LOCAL_MODEL=true`):
   - First attempts to use local Qwen-480B model
   - If local model is unavailable, falls back to cloud GPT-OSS 120B
   - If cloud endpoint is also unavailable, returns error

2. **Forced Cloud** (when prompt explicitly requires cloud):
   - Routes directly to GPT-OSS 120B
   - Falls back to local if cloud fails

3. **Audit Logging**:
   - All model invocations are logged with:
     - Model name
     - Task ID and type
     - Tokens used
     - Latency
     - Fallback reasons (if any)

## Configuration Toggles

### Local vs Cloud Models

Environment variable: `PREFER_LOCAL_MODEL`
- `true`: Prefer local model (default)
- `false`: Prefer cloud model

### Audit Logging

Environment variable: `AUDIT_LOG_ENABLED`
- `true`: Enable audit logging (default)
- `false`: Disable audit logging

### Model Timeout

Environment variable: `MODEL_TIMEOUT_MS`
- Default: 30000 (30 seconds)
- Minimum: 1000 (1 second)

### Log Level

Environment variable: `LOG_LEVEL`
- Options: `debug`, `info`, `warn`, `error`
- Default: `info`

## Testing

### Run All Tests

```bash
npm test
```

### Run Specific Test Suite

```bash
npm test -- agents.test.ts
npm test -- tools.test.ts
```

### Test Coverage

```bash
npm test -- --coverage
```

## Convex Integration

### Tables

- **agentTasks**: Stores all agent task executions
- **modelUsageLogs**: Audit trail of model usage
- **workflowResults**: Stores workflow execution results
- **componentDefinitions**: Repository of generated components

### Actions

- `storeAgentTask`: Store new task execution
- `storeTaskResult`: Update task with result
- `logModelUsage`: Log model usage for auditing
- `storeComponentDefinition`: Store component definition

### Queries

- `getTaskById`: Retrieve task by ID
- `getTasksByStatus`: Query tasks by status
- `getModelUsageLogs`: Get model usage audit logs
- `getComponentDefinitions`: Query stored components
- `getWorkflowResults`: Get workflow results

## Performance Considerations

- Local model (Qwen-480B) is significantly faster and cheaper
- Cloud model (GPT-OSS 120B) provides higher accuracy for complex tasks
- Default configuration prefers local for cost efficiency
- Automatic fallback ensures reliability

## Security

- API keys for cloud models should never be committed
- Use environment variables for all credentials
- Audit logs track all model usage for compliance
- Convex provides backend security and data isolation

## Troubleshooting

### Local Model Connection Issues

If you see `Local model failed` errors:
1. Verify `LOCAL_MODEL_ENDPOINT` is correct
2. Ensure the local Qwen server is running
3. Check network connectivity
4. Verify firewall rules

### Cloud Model Issues

If you see `Cloud model failed` errors:
1. Verify `CLOUD_MODEL_ENDPOINT` and `CLOUD_MODEL_API_KEY`
2. Check API key validity
3. Ensure you have sufficient API quota
4. Check rate limiting

### Task Timeout

If tasks timeout:
1. Increase `MODEL_TIMEOUT_MS`
2. Check model server performance
3. Reduce prompt complexity
4. Reduce `max_tokens` in requests

## License

MIT

## Support

For issues and questions, please open an issue on the repository.
