import { AgentConfig } from '../types/index.js';

export function loadConfig(): AgentConfig {
  return {
    preferLocalModel: process.env.PREFER_LOCAL_MODEL !== 'false',
    localModelEndpoint: process.env.LOCAL_MODEL_ENDPOINT,
    cloudModelApiKey: process.env.CLOUD_MODEL_API_KEY,
    cloudModelEndpoint: process.env.CLOUD_MODEL_ENDPOINT,
    modelTimeout: parseInt(process.env.MODEL_TIMEOUT_MS || '30000', 10),
    auditLogging: process.env.AUDIT_LOG_ENABLED !== 'false',
  };
}

export function validateConfig(config: AgentConfig): string[] {
  const errors: string[] = [];

  if (config.preferLocalModel && !config.localModelEndpoint) {
    errors.push('LOCAL_MODEL_ENDPOINT is required when PREFER_LOCAL_MODEL is true');
  }

  if (!config.localModelEndpoint && !config.cloudModelEndpoint) {
    errors.push('At least one of LOCAL_MODEL_ENDPOINT or CLOUD_MODEL_ENDPOINT must be configured');
  }

  if (config.cloudModelEndpoint && !config.cloudModelApiKey) {
    errors.push('CLOUD_MODEL_API_KEY is required when CLOUD_MODEL_ENDPOINT is configured');
  }

  if (config.modelTimeout < 1000) {
    errors.push('MODEL_TIMEOUT_MS must be at least 1000ms');
  }

  return errors;
}
