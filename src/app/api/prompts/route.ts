import { NextRequest, NextResponse } from 'next/server';
import { Prompt } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, projectId, userId } = body;

    if (!prompt || !projectId || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: prompt, projectId, userId' },
        { status: 400 }
      );
    }

    // Simulate Convex mutation - create a new prompt
    const newPrompt: Prompt = {
      id: `prompt-${Date.now()}`,
      userId,
      projectId,
      content: prompt,
      timestamp: new Date(),
      status: 'pending'
    };

    // In a real Convex setup, this would be:
    // const promptId = await ctx.mutations.submitPrompt({ prompt, projectId, userId });

    // Simulate processing delay
    setTimeout(() => {
      console.log(`Processing prompt: ${newPrompt.id}`);
    }, 100);

    return NextResponse.json({
      success: true,
      data: newPrompt,
      message: 'Prompt submitted successfully'
    });

  } catch (error) {
    console.error('Error submitting prompt:', error);
    return NextResponse.json(
      { error: 'Failed to submit prompt' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return NextResponse.json(
        { error: 'projectId is required' },
        { status: 400 }
      );
    }

    // Simulate Convex query - get prompts for project
    const mockPrompts: Prompt[] = [
      {
        id: '1',
        userId: '1',
        projectId,
        content: 'Create a responsive navigation bar',
        timestamp: new Date('2024-12-15T09:30:00'),
        status: 'completed',
        response: 'I\'ve created a responsive navigation bar with dark mode support.',
        artifacts: [
          {
            id: '1',
            type: 'code',
            language: 'jsx',
            filename: 'NavigationBar.tsx',
            content: '// Navigation bar component code here'
          }
        ]
      }
    ];

    // In a real Convex setup, this would be:
    // const prompts = await ctx.queries.getPromptsByProject(projectId);

    return NextResponse.json({
      success: true,
      data: mockPrompts
    });

  } catch (error) {
    console.error('Error fetching prompts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch prompts' },
      { status: 500 }
    );
  }
}