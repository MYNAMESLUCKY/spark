# Deployment Guide

This guide covers deploying the LangChain Agents Service to various platforms.

## Local Development

### Quick Start

```bash
make install
make dev
```

Server starts on `http://localhost:3000`

### With Docker

```bash
make docker-run
```

## Cloud Deployment

### AWS EC2/ECS

#### Prerequisites
- AWS Account
- AWS CLI configured
- Docker Hub account (for image registry)

#### 1. Build and Push Docker Image

```bash
docker build -t your-docker-hub/agent-service:latest .
docker push your-docker-hub/agent-service:latest
```

#### 2. Create ECS Task Definition

```json
{
  "family": "agent-service",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",
  "memory": "2048",
  "containerDefinitions": [
    {
      "name": "agent-service",
      "image": "your-docker-hub/agent-service:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "hostPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "PORT",
          "value": "3000"
        },
        {
          "name": "NODE_ENV",
          "value": "production"
        },
        {
          "name": "LOG_LEVEL",
          "value": "info"
        }
      ],
      "secrets": [
        {
          "name": "CLOUD_MODEL_API_KEY",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:agent-service/api-key"
        },
        {
          "name": "LOCAL_MODEL_ENDPOINT",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:agent-service/local-endpoint"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/agent-service",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

#### 3. Register Task Definition

```bash
aws ecs register-task-definition --cli-input-json file://task-definition.json
```

#### 4. Create ECS Service

```bash
aws ecs create-service \
  --cluster agent-cluster \
  --service-name agent-service \
  --task-definition agent-service:1 \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx],securityGroups=[sg-xxx],assignPublicIp=ENABLED}"
```

### GCP Cloud Run

#### 1. Build Docker Image

```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/agent-service:latest
```

#### 2. Deploy to Cloud Run

```bash
gcloud run deploy agent-service \
  --image gcr.io/PROJECT_ID/agent-service:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars="NODE_ENV=production,LOG_LEVEL=info" \
  --set-cloudsql-instances=PROJECT_ID:REGION:INSTANCE_NAME \
  --service-account agent-service-sa@PROJECT_ID.iam.gserviceaccount.com
```

#### 3. Set Secrets

```bash
gcloud secrets create agent-service-api-key --replication-policy="automatic"
echo -n "your-api-key" | gcloud secrets versions add agent-service-api-key --data-file=-

gcloud run services update agent-service \
  --set-env-vars="CLOUD_MODEL_API_KEY=SECRET_REF"
```

### Azure Container Instances

#### 1. Create Container Registry

```bash
az acr create --resource-group agent-rg --name agentacr --sku Basic
```

#### 2. Build and Push Image

```bash
az acr build --registry agentacr --image agent-service:latest .
```

#### 3. Deploy Container Instance

```bash
az container create \
  --resource-group agent-rg \
  --name agent-service \
  --image agentacr.azurecr.io/agent-service:latest \
  --cpu 2 \
  --memory 4 \
  --environment-variables \
    NODE_ENV=production \
    LOG_LEVEL=info \
  --ports 3000 \
  --registry-login-server agentacr.azurecr.io \
  --registry-username agentacr \
  --registry-password <PASSWORD>
```

### Kubernetes

#### 1. Create Namespace

```bash
kubectl create namespace agent-service
```

#### 2. Create Secrets

```bash
kubectl create secret generic agent-secrets \
  --from-literal=CLOUD_MODEL_API_KEY=your-api-key \
  -n agent-service
```

#### 3. Deploy Application

```bash
kubectl apply -f - <<EOF
apiVersion: apps/v1
kind: Deployment
metadata:
  name: agent-service
  namespace: agent-service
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
        image: your-registry/agent-service:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: production
        - name: LOG_LEVEL
          value: info
        - name: CLOUD_MODEL_API_KEY
          valueFrom:
            secretKeyRef:
              name: agent-secrets
              key: CLOUD_MODEL_API_KEY
        livenessProbe:
          httpGet:
            path: /api/health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "2000m"
---
apiVersion: v1
kind: Service
metadata:
  name: agent-service
  namespace: agent-service
spec:
  type: LoadBalancer
  ports:
  - port: 80
    targetPort: 3000
  selector:
    app: agent-service
EOF
```

#### 4. Verify Deployment

```bash
kubectl get pods -n agent-service
kubectl logs -n agent-service -l app=agent-service -f
```

### Heroku

#### 1. Login to Heroku

```bash
heroku login
```

#### 2. Create App

```bash
heroku create agent-service
```

#### 3. Add Buildpacks

```bash
heroku buildpacks:add heroku/nodejs
```

#### 4. Set Environment Variables

```bash
heroku config:set NODE_ENV=production
heroku config:set CLOUD_MODEL_API_KEY=your-api-key
heroku config:set LOCAL_MODEL_ENDPOINT=your-endpoint
```

#### 5. Deploy

```bash
git push heroku main
```

#### 6. Scale

```bash
heroku ps:scale web=2
```

### Railway

#### 1. Connect Repository

```bash
railway link
```

#### 2. Deploy

```bash
railway up
```

#### 3. Set Variables

```bash
railway variables set NODE_ENV=production
railway variables set CLOUD_MODEL_API_KEY=your-api-key
```

## Production Checklist

- [ ] Environment variables configured for production
- [ ] API keys secured in secrets manager
- [ ] Logging configured and monitored
- [ ] Health check endpoint working
- [ ] Load balancer/reverse proxy configured
- [ ] SSL/TLS certificates installed
- [ ] Database migrations (if any) executed
- [ ] Monitoring and alerting set up
- [ ] Backup strategy implemented
- [ ] Disaster recovery plan documented
- [ ] Security audit completed
- [ ] Performance testing completed
- [ ] Documentation updated
- [ ] Team trained on deployment process

## Monitoring & Logging

### Application Performance Monitoring (APM)

#### DataDog

```javascript
// In src/index.ts
import tracer from 'dd-trace';
tracer.init();
```

#### New Relic

```javascript
require('newrelic');
```

#### AWS CloudWatch

```bash
npm install aws-sdk
```

### Logging

Logs are sent to stdout by default. Configure cloud logging:

#### AWS CloudWatch Logs

Use ECS/Fargate built-in CloudWatch integration.

#### Google Cloud Logging

```bash
npm install @google-cloud/logging
```

#### Azure Application Insights

```bash
npm install applicationinsights
```

## Scaling Strategy

### Horizontal Scaling

Deploy multiple instances behind a load balancer:

```
Load Balancer
├─ Instance 1
├─ Instance 2
└─ Instance 3
```

### Resource Requirements

- **CPU**: 0.5-1.0 CPU per instance
- **Memory**: 512MB-2GB per instance
- **Storage**: Minimal (only logs)

### Auto-Scaling Rules

Scale up when:
- CPU > 70%
- Memory > 80%
- Request latency > 2 seconds

Scale down when:
- CPU < 20%
- Memory < 30%

## Backup & Recovery

### Configuration Backup

```bash
# Export environment variables
aws secretsmanager get-secret-value \
  --secret-id agent-service-config \
  > backup-config.json
```

### Data Backup

Convex provides automatic backups. Use Convex's backup features:

```bash
npx convex export --url https://your-deployment.convex.cloud
```

### Recovery Procedure

1. Restore configuration from backup
2. Deploy with backed-up environment
3. Restore data using Convex import
4. Verify all systems operational

## Rollback Strategy

### Zero-Downtime Deployment

```bash
# Keep old version running
kubectl set image deployment/agent-service \
  agent-service=your-registry/agent-service:new-version \
  --record

# Monitor deployment
kubectl rollout status deployment/agent-service

# Rollback if needed
kubectl rollout undo deployment/agent-service
```

## Performance Optimization

### Response Time Targets

- Health check: < 100ms
- Task start: < 500ms
- Task polling: < 200ms
- Model routing: < 30s (configurable)

### Optimization Tips

1. Enable HTTP/2 compression
2. Use CDN for static assets
3. Cache frequently used responses
4. Optimize database queries
5. Monitor and tune timeouts

## Troubleshooting Deployment

### Service won't start

```bash
# Check logs
docker logs agent-service

# Verify environment variables
env | grep -E "LOCAL_MODEL|CLOUD_MODEL"

# Test configuration
npm run type-check
```

### High latency

```bash
# Check model endpoint
curl -X GET http://local-model:8000/v1/models

# Monitor CPU/Memory
docker stats agent-service

# Check network connectivity
ping cloud-model-endpoint
```

### Task failures

```bash
# View task logs
kubectl logs -n agent-service pod-name

# Check model routing
curl http://localhost:3000/api/models/usage-stats
```

## Continuous Deployment

### GitHub Actions Example

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '20'
      - run: npm install
      - run: npm run build
      - run: npm test
      - name: Deploy
        run: |
          docker build -t agent-service:latest .
          docker push your-registry/agent-service:latest
```

## Support

For deployment issues:
1. Check logs for error messages
2. Verify all environment variables are set
3. Test model endpoints manually
4. Check network connectivity
5. Review service documentation
