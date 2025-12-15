export interface AgentMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AgentTask {
  id: string;
  type: 'requirement_parsing' | 'component_scaffolding' | 'review_testing';
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  input: Record<string, any>;
  output?: Record<string, any>;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
  modelUsed?: string;
}

export interface ModelResponse {
  content: string;
  model: string;
  tokens?: {
    input: number;
    output: number;
  };
  latency?: number;
}

export interface ToolInput {
  [key: string]: any;
}

export interface ToolOutput {
  success: boolean;
  data?: any;
  error?: string;
}

export interface AgentConfig {
  preferLocalModel: boolean;
  localModelEndpoint?: string;
  cloudModelApiKey?: string;
  cloudModelEndpoint?: string;
  modelTimeout: number;
  auditLogging: boolean;
}

export interface ModelUsageLog {
  timestamp: Date;
  model: string;
  taskId: string;
  taskType: string;
  tokensUsed?: number;
  latency: number;
  fallbackReason?: string;
}

export interface AgentExecutionResult {
  taskId: string;
  success: boolean;
  output?: Record<string, any>;
  error?: string;
  modelUsed: string;
  executionTime: number;
}
