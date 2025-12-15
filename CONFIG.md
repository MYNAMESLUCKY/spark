# Configuration Guide

## Environment Variables

### Required Variables

#### At least one model endpoint must be configured:

**Local Model (Qwen-480B)**
```env
LOCAL_MODEL_ENDPOINT=http://localhost:8000
```

**Cloud Model (GPT-OSS 120B)**
```env
CLOUD_MODEL_ENDPOINT=https://api.gpt-oss.example.com
CLOUD_MODEL_API_KEY=your-secret-api-key
```

### Optional Variables

```env
# Model Routing
PREFER_LOCAL_MODEL=true          # Default: true
MODEL_TIMEOUT_MS=30000           # Default: 30000 (30 seconds), min: 1000

# Service
PORT=3000                        # Default: 3000
NODE_ENV=development             # Options: development, production

# Logging
LOG_LEVEL=info                   # Options: debug, info, warn, error (default: info)
AUDIT_LOG_ENABLED=true           # Default: true

# Convex (Optional)
CONVEX_DEPLOYMENT=your-id        # Required for Convex integration
```

## Model Endpoints

### Local Model (Qwen-480B)

The local model should expose a standard OpenAI-compatible API:

```
POST http://localhost:8000/v1/chat/completions
GET  http://localhost:8000/v1/models
```

**Request Format:**
```json
{
  "model": "qwen-480b",
  "messages": [
    {
      "role": "user",
      "content": "Your prompt here"
    }
  ],
  "temperature": 0.7,
  "max_tokens": 2048
}
```

**Response Format:**
```json
{
  "choices": [
    {
      "message": {
        "content": "Response text"
      }
    }
  ],
  "usage": {
    "prompt_tokens": 100,
    "completion_tokens": 50
  }
}
```

### Cloud Model (GPT-OSS 120B)

The cloud model should also be OpenAI-compatible:

```
POST https://api.gpt-oss.example.com/v1/chat/completions
GET  https://api.gpt-oss.example.com/v1/models
Authorization: Bearer {API_KEY}
```

Same request/response format as local model.

## Configuration Presets

### Development (Local Testing)

```env
PREFER_LOCAL_MODEL=true
LOCAL_MODEL_ENDPOINT=http://localhost:8000
MODEL_TIMEOUT_MS=10000
LOG_LEVEL=debug
AUDIT_LOG_ENABLED=true
NODE_ENV=development
PORT=3000
```

### Production (Reliable Cloud Fallback)

```env
PREFER_LOCAL_MODEL=true
LOCAL_MODEL_ENDPOINT=http://internal-qwen:8000
CLOUD_MODEL_ENDPOINT=https://api.gpt-oss.com
CLOUD_MODEL_API_KEY=prod-secret-key
MODEL_TIMEOUT_MS=30000
LOG_LEVEL=info
AUDIT_LOG_ENABLED=true
NODE_ENV=production
PORT=3000
CONVEX_DEPLOYMENT=prod-deployment-id
```

### Cost Optimization (Always Local)

```env
PREFER_LOCAL_MODEL=true
LOCAL_MODEL_ENDPOINT=http://localhost:8000
# No cloud endpoint - will fail if local is down
MODEL_TIMEOUT_MS=60000
LOG_LEVEL=warn
AUDIT_LOG_ENABLED=true
```

### Accuracy Focused (Cloud Primary)

```env
PREFER_LOCAL_MODEL=false
CLOUD_MODEL_ENDPOINT=https://api.gpt-oss.com
CLOUD_MODEL_API_KEY=secret-key
LOCAL_MODEL_ENDPOINT=http://localhost:8000  # Fallback only
MODEL_TIMEOUT_MS=45000
LOG_LEVEL=info
AUDIT_LOG_ENABLED=true
```

## Docker Setup

### Docker Compose Example

```yaml
version: '3.8'

services:
  qwen-local:
    image: qwen-480b:latest
    ports:
      - "8000:8000"
    environment:
      MODEL_NAME: qwen-480b
      GPU_MEMORY: "40GB"

  agent-service:
    build: .
    ports:
      - "3000:3000"
    environment:
      LOCAL_MODEL_ENDPOINT: http://qwen-local:8000
      CLOUD_MODEL_ENDPOINT: https://api.gpt-oss.com
      CLOUD_MODEL_API_KEY: ${CLOUD_MODEL_API_KEY}
      PREFER_LOCAL_MODEL: "true"
      NODE_ENV: production
    depends_on:
      - qwen-local
```

## Kubernetes Deployment

### ConfigMap

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: agent-service-config
data:
  LOCAL_MODEL_ENDPOINT: "http://qwen-service:8000"
  PREFER_LOCAL_MODEL: "true"
  MODEL_TIMEOUT_MS: "30000"
  LOG_LEVEL: "info"
  AUDIT_LOG_ENABLED: "true"
```

### Secret

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: agent-service-secrets
type: Opaque
stringData:
  CLOUD_MODEL_API_KEY: your-api-key-here
  CONVEX_DEPLOYMENT: your-deployment-id
```

### Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: agent-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: agent-service
  template:
    metadata:
      labels:
        app: agent-service
    spec:
      containers:
      - name: agent-service
        image: agent-service:latest
        ports:
        - containerPort: 3000
        envFrom:
        - configMapRef:
            name: agent-service-config
        - secretRef:
            name: agent-service-secrets
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "2000m"
        livenessProbe:
          httpGet:
            path: /api/health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
```

## Environment-Specific Guides

### AWS Deployment

1. Set up local Qwen instance on EC2
2. Use API Gateway for cloud model endpoint
3. Store secrets in AWS Secrets Manager
4. Enable CloudWatch logging

```bash
export LOCAL_MODEL_ENDPOINT=http://qwen-ec2.internal:8000
export CLOUD_MODEL_ENDPOINT=$(aws secretsmanager get-secret-value --secret-id gpt-oss-endpoint --query SecretString --output text)
export CLOUD_MODEL_API_KEY=$(aws secretsmanager get-secret-value --secret-id gpt-oss-api-key --query SecretString --output text)
```

### GCP Deployment

1. Use Compute Engine for local model
2. Use Vertex AI for cloud model
3. Store secrets in Secret Manager
4. Enable Cloud Logging

```bash
export LOCAL_MODEL_ENDPOINT=http://qwen-vm:8000
export CLOUD_MODEL_ENDPOINT=https://vertexai.googleapis.com/v1/projects/PROJECT_ID/locations/us-central1/endpoints/ENDPOINT_ID
export CLOUD_MODEL_API_KEY=$(gcloud secrets versions access latest --secret="gpt-oss-api-key")
```

### Azure Deployment

1. Use Container Instances for models
2. Use Azure OpenAI for cloud model
3. Store secrets in Key Vault
4. Enable Application Insights

```bash
export LOCAL_MODEL_ENDPOINT=http://qwen-container:8000
export CLOUD_MODEL_ENDPOINT=https://resource.openai.azure.com/v1/chat/completions
export CLOUD_MODEL_API_KEY=$(az keyvault secret show --name gpt-oss-api-key --vault-name agent-kv --query value -o tsv)
```

## Validation

To validate your configuration:

```bash
npm run type-check
npm test
npm run test:mock
```

This will:
1. Check TypeScript types
2. Run all unit tests
3. Run a mock workflow with your configuration

## Troubleshooting

### "Configuration validation failed"

Missing required environment variables. Check:
- At least one model endpoint is configured
- API keys are provided for cloud models
- Timeout values are >= 1000ms

### "Local model failed" repeatedly

Check:
- `LOCAL_MODEL_ENDPOINT` is correct and accessible
- Local model server is running
- Network connectivity between services
- Firewall rules allow access

### "All models failed"

Both models are down or unreachable:
- Verify both endpoints are correct
- Restart model services
- Check network connectivity
- Review service logs

### Model timeouts

Models are too slow:
- Increase `MODEL_TIMEOUT_MS`
- Check model server load
- Reduce prompt complexity
- Use local model if available

## Best Practices

1. **Never commit API keys** - Always use environment variables
2. **Use strong API keys** - Rotate keys regularly
3. **Monitor model usage** - Track costs via audit logs
4. **Set appropriate timeouts** - Balance reliability vs responsiveness
5. **Enable audit logging** - Track usage for compliance
6. **Test configuration** - Verify setup with mock run
7. **Document custom endpoints** - Keep API specs updated
8. **Use configuration presets** - Start with templates above
