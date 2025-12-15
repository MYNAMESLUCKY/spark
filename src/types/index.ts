export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Prompt {
  id: string;
  userId: string;
  projectId: string;
  content: string;
  timestamp: Date;
  status: 'pending' | 'processing' | 'completed' | 'error';
  response?: string;
  artifacts?: Artifact[];
}

export interface Artifact {
  id: string;
  type: 'code' | 'website';
  language?: string;
  filename?: string;
  content?: string;
  previewUrl?: string;
  projectId?: string;
  promptId?: string;
}

export interface AgentStatus {
  id: string;
  name: string;
  status: 'idle' | 'thinking' | 'coding' | 'testing' | 'error';
  progress: number;
  message?: string;
}

export interface ConversationMessage {
  id: string;
  type: 'user' | 'agent';
  content: string;
  timestamp: Date;
  artifacts?: Artifact[];
  status?: 'pending' | 'processing' | 'completed';
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  loading?: boolean;
}