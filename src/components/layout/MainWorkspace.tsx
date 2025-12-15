'use client';

import React, { useState } from 'react';
import { PromptInput } from '../workspace/PromptInput';
import { ConversationHistory } from '../workspace/ConversationHistory';
import { AgentStatus } from '../workspace/AgentStatus';
import { PreviewPane } from '../workspace/PreviewPane';
import { Project } from '@/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Code, 
  MessageSquare, 
  Settings, 
  Download,
  Play,
  Pause
} from 'lucide-react';

interface MainWorkspaceProps {
  selectedProject: Project | null;
}

export const MainWorkspace: React.FC<MainWorkspaceProps> = ({ selectedProject }) => {
  const [activeTab, setActiveTab] = useState('chat');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePromptSubmit = async (prompt: string) => {
    setIsProcessing(true);
    // Simulate API call to Convex mutation
    console.log('Submitting prompt:', prompt, 'for project:', selectedProject?.name);
    
    // Mock processing delay
    setTimeout(() => {
      setIsProcessing(false);
    }, 3000);
  };

  if (!selectedProject) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <Settings className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Project Selected</h3>
          <p className="text-muted-foreground">
            Choose a project from the sidebar to start working with AI assistance.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-background">
      {/* Top Bar */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div>
          <h2 className="text-lg font-semibold">{selectedProject.name}</h2>
          <p className="text-sm text-muted-foreground">{selectedProject.description}</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" disabled={isProcessing}>
            {isProcessing ? (
              <>
                <Pause className="h-4 w-4 mr-2" />
                Processing
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Run
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - Chat & Input */}
        <div className="w-1/2 flex flex-col border-r border-border">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="mx-4 mt-4">
              <TabsTrigger value="chat" className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4" />
                <span>Conversation</span>
              </TabsTrigger>
              <TabsTrigger value="status" className="flex items-center space-x-2">
                <Settings className="h-4 w-4" />
                <span>Agent Status</span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="chat" className="flex-1 flex flex-col mx-4 mb-4">
              <ConversationHistory className="flex-1" />
              <div className="mt-4">
                <PromptInput 
                  onSubmit={handlePromptSubmit}
                  disabled={isProcessing}
                  placeholder={`Ask AI about ${selectedProject.name}...`}
                />
              </div>
            </TabsContent>
            
            <TabsContent value="status" className="flex-1 mx-4 mb-4">
              <AgentStatus />
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Panel - Preview */}
        <div className="w-1/2 flex flex-col">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold flex items-center">
              <Code className="h-4 w-4 mr-2" />
              Preview
            </h3>
          </div>
          <div className="flex-1">
            <PreviewPane />
          </div>
        </div>
      </div>
    </div>
  );
};