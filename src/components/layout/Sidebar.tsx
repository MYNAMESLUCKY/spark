'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Project } from '@/types';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  FolderOpen, 
  Plus, 
  MoreHorizontal, 
  Settings, 
  LogOut,
  User,
  Clock
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface SidebarProps {
  selectedProject: Project | null;
  onProjectSelect: (project: Project) => void;
  onCreateProject: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  selectedProject,
  onProjectSelect,
  onCreateProject
}) => {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);

  // Mock projects data
  useEffect(() => {
    const mockProjects: Project[] = [
      {
        id: '1',
        name: 'E-commerce Platform',
        description: 'Next.js storefront with payment integration',
        createdAt: new Date('2024-12-10'),
        updatedAt: new Date('2024-12-14')
      },
      {
        id: '2',
        name: 'Task Management App',
        description: 'React Native mobile app for team collaboration',
        createdAt: new Date('2024-12-08'),
        updatedAt: new Date('2024-12-15')
      },
      {
        id: '3',
        name: 'AI Code Assistant',
        description: 'Machine learning powered coding tool',
        createdAt: new Date('2024-12-05'),
        updatedAt: new Date('2024-12-13')
      }
    ];
    
    // Use setTimeout to avoid synchronous state update in effect
    const timer = setTimeout(() => {
      setProjects(mockProjects);
    }, 0);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-80 bg-card border-r border-border flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold">AI Dev Studio</h1>
          <Button variant="ghost" size="icon">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
        
        {/* User Profile */}
        <div className="flex items-center space-x-3 p-3 rounded-lg bg-muted/50">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={logout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Projects Section */}
      <div className="flex-1 p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Projects
          </h2>
          <Button variant="ghost" size="icon" onClick={onCreateProject}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <ScrollArea className="h-[400px]">
          <div className="space-y-2">
            {projects.map((project) => (
              <Card
                key={project.id}
                className={`cursor-pointer transition-colors hover:bg-accent ${
                  selectedProject?.id === project.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => onProjectSelect(project)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-2 flex-1">
                      <FolderOpen className="h-4 w-4 text-muted-foreground mt-1" />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium truncate">
                          {project.name}
                        </h3>
                        {project.description && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {project.description}
                          </p>
                        )}
                        <div className="flex items-center space-x-2 mt-2">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(project.updatedAt, { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {selectedProject?.id === project.id && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <Badge variant="secondary" className="text-xs">
                        Active Project
                      </Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <div className="text-xs text-muted-foreground text-center">
          AI Dev Studio v1.0
        </div>
      </div>
    </div>
  );
};