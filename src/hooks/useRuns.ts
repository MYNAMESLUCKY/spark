'use client';

import { useState } from 'react';
import { ApiResponse } from '@/types';

export interface RunStatus {
  id: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  progress: number;
  currentStep: string;
  logs: Array<{ timestamp: Date; level: string; message: string; }>;
}

export const useRuns = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startRun = async (promptId: string): Promise<RunStatus | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/runs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ promptId }),
      });

      const result: ApiResponse<RunStatus> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to start run');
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

  const getRunStatus = async (runId: string): Promise<RunStatus | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/runs?runId=${runId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result: ApiResponse<RunStatus> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch run status');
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
    startRun,
    getRunStatus,
    loading,
    error,
    setError,
  };
};