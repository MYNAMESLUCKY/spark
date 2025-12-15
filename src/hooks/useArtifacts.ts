'use client';

import { useState } from 'react';
import { Artifact, ApiResponse } from '@/types';

export const useArtifacts = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getArtifacts = async (projectId?: string, promptId?: string): Promise<Artifact[]> => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (projectId) params.append('projectId', projectId);
      if (promptId) params.append('promptId', promptId);
      
      const response = await fetch(`/api/artifacts?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result: ApiResponse<Artifact[]> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch artifacts');
      }

      return result.data || [];
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createArtifact = async (
    type: 'code' | 'website',
    content: string,
    options?: {
      language?: string;
      filename?: string;
      projectId?: string;
      promptId?: string;
    }
  ): Promise<Artifact | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/artifacts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type,
          content,
          ...options,
        }),
      });

      const result: ApiResponse<Artifact> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to create artifact');
      }

      return result.data || null;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    getArtifacts,
    createArtifact,
    loading,
    error,
    setError,
  };
};