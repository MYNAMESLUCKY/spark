'use client';

import React, { useState, useEffect } from 'react';
import { AgentStatus as AgentStatusType } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Brain, 
  Code, 
  TestTube, 
  Zap, 
  AlertCircle,
  Activity,
  Clock
} from 'lucide-react';

export const AgentStatus: React.FC = () => {
  const [agents, setAgents] = useState<AgentStatusType[]>([]);

  // Mock agent status data
  useEffect(() => {
    const mockAgents: AgentStatusType[] = [
      {
        id: '1',
        name: 'Frontend Architect',
        status: 'idle',
        progress: 0,
        message: 'Ready to build React components'
      },
      {
        id: '2',
        name: 'Code Reviewer',
        status: 'idle',
        progress: 0,
        message: 'Waiting for code to review'
      },
      {
        id: '3',
        name: 'Test Generator',
        status: 'idle',
        progress: 0,
        message: 'Ready to create test cases'
      },
      {
        id: '4',
        name: 'Performance Analyzer',
        status: 'idle',
        progress: 0,
        message: 'Monitoring performance metrics'
      }
    ];
    
    // Use setTimeout to avoid synchronous state update in effect
    const timer = setTimeout(() => {
      setAgents(mockAgents);
    }, 0);
    
    return () => clearTimeout(timer);

    // Simulate agent activity
    const interval = setInterval(() => {
      setAgents(current => 
        current.map(agent => {
          if (Math.random() < 0.1) { // 10% chance to change status
            const statuses: Array<AgentStatusType['status']> = ['idle', 'thinking', 'coding', 'testing'];
            const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
            const progress = newStatus === 'idle' ? 0 : Math.floor(Math.random() * 100);
            
            const messages = {
              idle: `Ready to work on ${agent.name.toLowerCase()}`,
              thinking: 'Analyzing requirements...',
              coding: 'Writing clean, efficient code...',
              testing: 'Running comprehensive tests...',
              error: 'Something went wrong...'
            };

            return {
              ...agent,
              status: newStatus,
              progress,
              message: messages[newStatus] || agent.message
            };
          }
          return agent;
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: AgentStatusType['status']) => {
    switch (status) {
      case 'thinking':
        return <Brain className="h-4 w-4 text-blue-500" />;
      case 'coding':
        return <Code className="h-4 w-4 text-green-500" />;
      case 'testing':
        return <TestTube className="h-4 w-4 text-orange-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Zap className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: AgentStatusType['status']) => {
    switch (status) {
      case 'thinking':
        return 'default';
      case 'coding':
        return 'success';
      case 'testing':
        return 'warning';
      case 'error':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getStatusText = (status: AgentStatusType['status']) => {
    switch (status) {
      case 'thinking':
        return 'Thinking';
      case 'coding':
        return 'Coding';
      case 'testing':
        return 'Testing';
      case 'error':
        return 'Error';
      default:
        return 'Idle';
    }
  };

  const overallStatus = agents.every(agent => agent.status === 'idle') 
    ? 'idle' 
    : agents.some(agent => agent.status === 'thinking') 
    ? 'thinking' 
    : agents.some(agent => agent.status === 'coding') 
    ? 'coding' 
    : agents.some(agent => agent.status === 'error') 
    ? 'error' 
    : 'testing';

  const totalProgress = agents.length > 0 
    ? agents.reduce((sum, agent) => sum + agent.progress, 0) / agents.length 
    : 0;

  return (
    <div className="space-y-4">
      {/* Overall Status */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-lg">
            <Activity className="h-5 w-5" />
            <span>Overall System Status</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              {getStatusIcon(overallStatus)}
              <span className="font-medium">{getStatusText(overallStatus)}</span>
            </div>
            <Badge variant={getStatusColor(overallStatus)}>
              {Math.round(totalProgress)}% Complete
            </Badge>
          </div>
          <Progress value={totalProgress} className="mb-2" />
          <p className="text-sm text-muted-foreground">
            {overallStatus === 'idle' 
              ? 'All agents are ready and waiting for tasks.'
              : 'Agents are actively working on your project.'
            }
          </p>
        </CardContent>
      </Card>

      {/* Individual Agents */}
      <div className="grid gap-4">
        {agents.map((agent) => (
          <Card key={agent.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(agent.status)}
                  <span className="font-medium">{agent.name}</span>
                  <Badge variant={getStatusColor(agent.status)}>
                    {getStatusText(agent.status)}
                  </Badge>
                </div>
                {agent.status !== 'idle' && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">
                      {agent.progress}%
                    </span>
                    <div className="w-16">
                      <Progress value={agent.progress} className="h-2" />
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>{agent.message}</span>
              </div>

              {/* Status-specific details */}
              {agent.status === 'coding' && (
                <div className="mt-3 p-2 bg-green-50 dark:bg-green-950 rounded text-xs">
                  <strong>Current Task:</strong> Optimizing component performance and accessibility
                </div>
              )}
              
              {agent.status === 'thinking' && (
                <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-950 rounded text-xs">
                  <strong>Analyzing:</strong> Project structure and best practices
                </div>
              )}
              
              {agent.status === 'testing' && (
                <div className="mt-3 p-2 bg-orange-50 dark:bg-orange-950 rounded text-xs">
                  <strong>Running:</strong> Unit tests and integration tests
                </div>
              )}
              
              {agent.status === 'error' && (
                <div className="mt-3 p-2 bg-red-50 dark:bg-red-950 rounded text-xs">
                  <strong>Issue:</strong> Connection timeout - retrying in 5 seconds
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};