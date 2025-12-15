'use client';

import { useState } from 'react';
import { Prompt, ApiResponse } from '@/types';

export const usePrompts = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitPrompt = async (prompt: string, projectId: string, userId: string): Promise<Prompt | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/prompts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, projectId, userId }),
      });

      const result: ApiResponse<Prompt> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to submit prompt');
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

  const getPrompts = async (projectId: string): Promise<Prompt[]> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/prompts?projectId=${projectId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result: ApiResponse<Prompt[]> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch prompts');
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

  return {
    submitPrompt,
    getPrompts,
    loading,
    error,
    setError,
  };
};