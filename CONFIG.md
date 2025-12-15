# Multi-Tenant AI Platform Configuration Guide

## Architecture Overview

This platform implements a privacy-first, multi-tenant architecture for AI model operations with the following components:

### Core Components

1. **Next.js 14 Frontend** (`apps/web/`)
   - React 19 with TypeScript
   - App Router with server-side rendering
   - Tailwind CSS for styling
   - Convex integration for real-time data

2. **Convex Backend** (`convex/`)
   - Real-time database and serverless functions
   - Multi-tenant data isolation
   - Built-in authentication and authorization
   - Automatic API generation

3. **AI Model Container** (Docker)
   - Mock Qwen-480B container (replaceable with actual model)
   - Configurable model endpoints per project
   - Support for both local and cloud models

### Multi-Tenant Architecture

#### Data Isolation Strategy
- Each project represents a tenant boundary
- Project-level data segregation in Convex schema
- Role-based access control (RBAC) per project
- User memberships link users to projects

#### Security Model
- Project-scoped queries with membership validation
- Row-level security through Convex indexes
- API endpoints validate project membership
- Audit logging for all project operations

## Environment Configuration

### Core Environment Variables

#### Application Settings
```bash
NODE_ENV=development|production
PORT=3000
```

#### Convex Configuration
```bash
CONVEX_URL=http://localhost:3210
NEXT_PUBLIC_CONVEX_URL=http://localhost:3210
CONVEX_DEPLOYMENT=local|cloud
```

#### Model Configuration
```bash
# Per-project configurable
MODEL_PROVIDER=local|cloud
MODEL_ENDPOINT=https://your-model-endpoint.com
MODEL_API_KEY=your-api-key
```

#### Database Configuration (Production)
```bash
DB_HOST=localhost
DB_PORT=5432
DB_NAME=multi_tenant_ai
DB_USER=postgres
DB_PASSWORD=postgres
```

#### Privacy-First Settings
```bash
DATA_RETENTION_DAYS=90
ENABLE_ANALYTICS=false
LOG_LEVEL=info|debug|error
```

### Environment Files

- `.env.local` - Local development overrides
- `.env.example` - Template for environment configuration
- `.env.convex` - Convex-specific environment variables

## Deployment Scenarios

### 1. Local Development

#### Prerequisites
- Node.js 18+
- Docker and Docker Compose
- npm 8+

#### Quick Start
```bash
# Clone and setup
git clone <repository>
cd multi-tenant-ai-platform

# Copy environment file
cp .env.example .env.local

# Start all services
docker compose up
```

#### Individual Component Development
```bash
# Install dependencies
npm install

# Start web frontend only
npm run dev:web

# Start Convex backend only
npm run dev:convex

# Start full stack
npm run dev
```

### 2. Self-Hosted Production

#### System Requirements
- Docker Engine 20.10+
- Docker Compose 2.0+
- Minimum 4GB RAM
- 10GB disk space

#### Production Setup
```bash
# Production environment
export NODE_ENV=production
cp .env.example .env.production

# Configure production values
# - Update all URLs to use your domain
# - Set secure API keys
# - Configure model endpoints

# Build and start
docker compose up -d
```

#### Privacy-First Configuration
```bash
# Disable external analytics
ENABLE_ANALYTICS=false

# Set data retention policies
DATA_RETENTION_DAYS=30

# Use local models when possible
MODEL_PROVIDER=local
MODEL_ENDPOINT=http://qwen-model:8080

# Configure log retention
LOG_LEVEL=info
```

### 3. Hybrid Deployment (Local + Cloud)

#### Architecture
- Local Convex server for data
- Cloud AI models for processing
- Hybrid model configuration per project

#### Configuration
```bash
# Local Convex
CONVEX_DEPLOYMENT=local
CONVEX_URL=http://your-server:3210

# Cloud AI Models
MODEL_PROVIDER=cloud
MODEL_ENDPOINT=https://api.openai.com/v1
MODEL_API_KEY=your-openai-key

# Per-project overrides via Convex config
```

#### Benefits
- Data privacy with local database
- Scalable AI processing in cloud
- Cost optimization through model selection
- Redundancy across deployments

### 4. Kubernetes Deployment

#### Container Images
Build and push custom images:
```bash
# Build web image
docker build -f docker/Dockerfile.web -t your-registry/web:latest .

# Build Convex image  
docker build -f docker/Dockerfile.convex -t your-registry/convex:latest .

# Build model image
docker build -f docker/Dockerfile.qwen -t your-registry/qwen:latest .
```

#### Kubernetes Manifests
```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: multi-tenant-ai
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - name: web
        image: your-registry/web:latest
        ports:
        - containerPort: 3000
        env:
        - name: CONVEX_URL
          value: "http://convex-service:3210"
```

## Model Configuration

### Local Model Setup
```bash
# Use mock container for development
MODEL_PROVIDER=local
MODEL_ENDPOINT=http://qwen-model:8080

# Replace with actual model serving:
# - vLLM server
# - TensorRT-LLM
# - Triton Inference Server
```

### Cloud Model Integration
```bash
# OpenAI GPT
MODEL_PROVIDER=cloud
MODEL_ENDPOINT=https://api.openai.com/v1
MODEL_API_KEY=sk-...

# Azure OpenAI
MODEL_ENDPOINT=https://your-resource.openai.azure.com/
MODEL_API_KEY=your-azure-key

# Self-hosted OpenAI-compatible
MODEL_ENDPOINT=https://your-model-server.com/v1
MODEL_API_KEY=your-token
```

### Per-Project Model Configuration
Models can be configured per project through the Convex API:
```typescript
// Update project model configuration
await updateProject({
  projectId: "...",
  userId: "...",
  updates: {
    config: {
      modelProvider: "cloud",
      modelEndpoint: "https://api.openai.com/v1",
      modelApiKey: "sk-...",
      dataRetentionDays: 90,
      enableAnalytics: false,
    }
  }
});
```

## Multi-Tenancy Implementation

### Project Creation
```typescript
const projectId = await createProject({
  name: "My AI Project",
  slug: "my-ai-project", 
  userId: "user@example.com",
  config: {
    modelProvider: "cloud",
    modelEndpoint: "https://api.openai.com/v1",
    modelApiKey: "sk-...",
    dataRetentionDays: 30,
    enableAnalytics: true,
  }
});
```

### User Access Control
```typescript
// Add user to project with role
await addProjectMember({
  projectId: "...",
  requesterId: "owner@example.com", 
  userEmail: "user@example.com",
  role: "member", // viewer, member, admin
});
```

### Data Isolation
All queries automatically filter by project membership:
```typescript
// This automatically validates membership
const runs = await getProjectRuns({
  projectId: "...",
  userId: "...",
  limit: 50,
});
```

## Database Schema

### Core Tables
- `projects` - Tenant boundaries
- `users` - Platform users  
- `projectMemberships` - User-project relationships with roles
- `runs` - AI model execution records (project-scoped)
- `projectResources` - Project-specific configurations

### Migration Strategy
Convex automatically handles schema migrations. The schema is defined in:
```bash
convex/schema.ts
```

To apply schema changes:
```bash
npx convex dev --until-success
```

## Security Considerations

### Authentication
- Integrate with NextAuth.js or similar
- JWT tokens for API authentication
- Session-based project membership validation

### Data Privacy
- Local data storage when possible
- Configurable data retention policies
- Audit logging for compliance
- No external analytics by default

### Network Security
- Internal Docker network isolation
- HTTPS/TLS for production
- API rate limiting
- CORS configuration

## Monitoring and Observability

### Health Checks
```bash
# Check service health
curl http://localhost:3000/health
curl http://localhost:3210/health
curl http://localhost:8080/health
```

### Logging
Configure log levels via environment variables:
```bash
LOG_LEVEL=debug  # Development
LOG_LEVEL=info   # Production
```

### Metrics
Monitor key metrics:
- API response times
- Model usage costs
- Database query performance
- Container resource usage

## Troubleshooting

### Common Issues

#### Convex Connection Failed
```bash
# Check if Convex is running
curl http://localhost:3210/health

# Restart Convex
docker compose restart convex
```

#### Model Connection Issues
```bash
# Test model endpoint
curl http://localhost:8080/health

# Check model configuration
docker compose logs qwen-model
```

#### Permission Denied
```bash
# Verify project membership
# Check Convex function logs
npx convex logs
```

### Debug Mode
Enable debug logging:
```bash
LOG_LEVEL=debug
NODE_ENV=development
```

## Performance Optimization

### Caching Strategy
- Redis for session storage
- Model response caching
- Database query optimization

### Scaling Considerations
- Horizontal scaling with load balancer
- Database read replicas
- Model inference optimization
- CDN for static assets

## Compliance and Privacy

### Data Handling
- All data stays within project boundaries
- Configurable retention policies
- Audit logging for all operations
- User consent for data processing

### GDPR Considerations
- Data export capabilities
- Right to deletion
- Privacy by design architecture
- Consent management

For more detailed technical documentation, see the individual component READMEs in their respective directories.
