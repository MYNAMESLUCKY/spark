# Multi-Tenant AI Platform

A privacy-first, multi-tenant AI platform built with Next.js 14, Convex (real-time database), TypeScript, and Docker. Supports local AI models, cloud integrations, and hybrid deployments.

## Features

- 🏗️ **Multi-Tenant Architecture** - Complete data isolation per project/tenant
- 🚀 **Real-time Database** - Built on Convex for instant data synchronization
- 🤖 **Flexible AI Integration** - Support for local models (Qwen), OpenAI, Azure, and custom endpoints
- 🔐 **Privacy-First** - Configurable data retention, no external analytics by default
- 🐳 **Docker-Compose Ready** - Complete containerized development and production setup
- 📦 **Type-Safe** - Full TypeScript support across frontend and backend
- ♻️ **Hybrid Deployments** - Local Convex server + cloud AI models combination

## Prerequisites

- Node.js 18+
- Docker and Docker Compose 2.0+
- npm 8+

## Quick Start

### 1. Environment Setup

**IMPORTANT: Never commit secrets to the repository!**

```bash
# Copy environment template
cp .env.example .env.local

# Edit with your local values
nano .env.local
```

The `.env.local` file is automatically excluded from git (see `.gitignore`), so your secrets are safe.

### 2. Local Development

Start all services with Docker Compose:

```bash
# Build and start all services
docker compose up

# In another terminal, initialize the project
npm install

# Start development server (optional, if not using Docker)
npm run dev
```

Access the application:
- **Web UI**: http://localhost:3000
- **Convex**: http://localhost:3210
- **Mock Qwen Model**: http://localhost:8080

### 3. Development Without Docker

If you prefer to run services locally:

```bash
# Install dependencies
npm install

# Start Convex backend (in one terminal)
npx convex dev

# Start Next.js frontend (in another terminal)
npm run dev:web
```

## Environment Variables

### Required for All Deployments

```bash
NODE_ENV=development          # or production
CONVEX_URL=http://localhost:3210
NEXT_PUBLIC_CONVEX_URL=http://localhost:3210
```

### Optional: PostgreSQL (Production)

When using the production profile:

```bash
docker compose --profile production up
```

Then provide in `.env.local`:

```bash
DB_USER=postgres
DB_PASSWORD=your_secure_password_here
```

### Optional: AI Model Configuration

For cloud-based models like OpenAI:

```bash
MODEL_PROVIDER=cloud
MODEL_ENDPOINT=https://api.openai.com/v1
MODEL_API_KEY=sk-your-openai-key
```

For local models (default):

```bash
MODEL_PROVIDER=local
MODEL_ENDPOINT=http://qwen-model:8080
```

### Optional: Development Tools

Enable Redis for caching:

```bash
docker compose --profile dev up
```

## Deployment Scenarios

### Self-Hosted on Your Server

1. **Copy environment file to server (SECURELY)**:
   ```bash
   # Create secure environment file on your server
   sudo nano /opt/app/.env.production
   
   # Set restrictive permissions
   sudo chmod 600 /opt/app/.env.production
   ```

2. **Start with production configuration**:
   ```bash
   docker compose --profile production \
     --env-file /opt/app/.env.production up -d
   ```

3. **Use a secrets manager** for enterprise (AWS Secrets Manager, HashiCorp Vault, Azure Key Vault)

### Hybrid Deployment

Deploy Convex locally with cloud AI models:

```bash
# Start local Convex
docker compose up convex

# Configure cloud AI in .env.local
MODEL_PROVIDER=cloud
MODEL_ENDPOINT=https://api.openai.com/v1
MODEL_API_KEY=sk-...
```

See [CONFIG.md](./CONFIG.md) for detailed deployment guides.

## Secret Management

### During Development

1. **Never commit `.env.local`** - it's in `.gitignore`
2. **Use `.env.example`** as a template for required variables
3. **Unique passwords** - Don't reuse passwords across environments

### Before Committing Code

Use GitGuardian or similar tools to scan for exposed secrets:

```bash
# Scan for secrets
ggshield secret scan pre-commit
detect-secrets scan .
```

### Production Deployments

- Store secrets **outside the repository**
- Use environment variables from your hosting provider
- Implement secrets rotation (quarterly for passwords, monthly for API keys)
- Use a secrets vault (Vault, AWS Secrets Manager, Azure Key Vault)
- Enable audit logging for all secret access

**See [CONFIG.md - Secret Management Best Practices](./CONFIG.md#secret-management-best-practices) for complete guidelines.**

## Docker Compose Profiles

### Development (default)

```bash
docker compose up
```

### With Development Tools (Redis)

```bash
docker compose --profile dev up
```

### Production (with PostgreSQL)

```bash
docker compose --profile production up
```

## Available Commands

```bash
# Development
npm run dev          # Start all services with next
npm run dev:web     # Start just the web frontend
npm run dev:convex  # Start just the Convex backend

# Build for production
npm run build

# Start production server
npm start

# Linting and type checking
npm run lint
npm run type-check
```

## Architecture

```
├── apps/web/              # Next.js 14 frontend
│   ├── app/              # App Router
│   ├── lib/              # Utility functions
│   └── public/           # Static assets
├── convex/                # Convex backend
│   ├── schema.ts         # Database schema
│   └── functions/        # Serverless functions
├── docker/                # Docker configurations
│   ├── Dockerfile.web    # Frontend container
│   ├── Dockerfile.convex # Backend container
│   └── Dockerfile.qwen   # AI model container
├── docker-compose.yml     # Complete stack definition
└── CONFIG.md              # Detailed configuration guide
```

## Troubleshooting

### Port Already in Use

```bash
# Find and stop the process
lsof -i :3000
kill -9 <PID>

# Or use a different port
PORT=3001 npm run dev
```

### Docker Issues

```bash
# Clean up all containers and volumes
docker compose down -v

# Rebuild from scratch
docker compose build --no-cache
docker compose up
```

### Convex Connection Failed

```bash
# Check Convex is running
curl http://localhost:3210/health

# View Convex logs
docker compose logs convex
```

## Security Best Practices

- ✅ No hardcoded secrets in code or configuration
- ✅ All secrets in environment variables
- ✅ `.env.local` excluded from git
- ✅ Use GitGuardian for secret detection
- ✅ Enable pre-commit hooks for development
- ✅ Regular secret rotation schedule
- ✅ Audit logging in production

## Documentation

- **[CONFIG.md](./CONFIG.md)** - Complete configuration guide including:
  - Multi-tenant implementation
  - Deployment scenarios (local, self-hosted, hybrid, Kubernetes)
  - Model configuration
  - Database schema
  - Security considerations
  - Secret management best practices
  - Troubleshooting

- **[Next.js Docs](https://nextjs.org/docs)** - Learn about Next.js features
- **[Convex Docs](https://docs.convex.dev)** - Convex database and functions

## Contributing

When contributing code:

1. Never commit secrets or API keys
2. Use `.env.example` as a template for required variables
3. Test with `.env.local` locally before committing
4. Review [Secret Management Best Practices](./CONFIG.md#secret-management-best-practices) in CONFIG.md

## License

See LICENSE file for details.
