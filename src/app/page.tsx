'use client';

import React, { useState } from 'react';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { Sidebar } from '@/components/layout/Sidebar';
import { MainWorkspace } from '@/components/layout/MainWorkspace';
import { Project } from '@/types';

export default function Home() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const handleProjectSelect = (project: Project) => {
    setSelectedProject(project);
  };

  const handleCreateProject = () => {
    // In a real app, this would open a modal or navigate to a new page
    console.log('Create new project');
    alert('Create new project functionality would be implemented here');
  };

  return (
    <AuthGuard>
      <div className="h-screen flex bg-background">
        <Sidebar
          selectedProject={selectedProject}
          onProjectSelect={handleProjectSelect}
          onCreateProject={handleCreateProject}
        />
        <MainWorkspace selectedProject={selectedProject} />
      </div>
    </AuthGuard>
  );
}