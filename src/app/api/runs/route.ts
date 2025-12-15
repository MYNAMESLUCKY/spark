import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { promptId } = body;

    if (!promptId) {
      return NextResponse.json(
        { error: 'promptId is required' },
        { status: 400 }
      );
    }

    // Simulate starting a new run
    const runId = `run-${Date.now()}`;
    
    // Simulate Convex mutation - create a new run
    const mockRun = {
      id: runId,
      promptId,
      status: 'pending' as const,
      progress: 0,
      createdAt: new Date(),
      steps: [
        { id: '1', name: 'Analyzing prompt', status: 'pending' },
        { id: '2', name: 'Generating code', status: 'pending' },
        { id: '3', name: 'Running tests', status: 'pending' },
        { id: '4', name: 'Creating preview', status: 'pending' }
      ]
    };

    return NextResponse.json({
      success: true,
      data: mockRun,
      message: 'Run started successfully'
    });

  } catch (error) {
    console.error('Error starting run:', error);
    return NextResponse.json(
      { error: 'Failed to start run' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const runId = searchParams.get('runId');

    if (!runId) {
      return NextResponse.json(
        { error: 'runId is required' },
        { status: 400 }
      );
    }

    // Simulate Convex query - get run status
    const mockRunStatus = {
      id: runId,
      status: 'running' as const,
      progress: Math.floor(Math.random() * 100),
      currentStep: 'Generating code...',
      logs: [
        { timestamp: new Date(), level: 'info', message: 'Started processing prompt' },
        { timestamp: new Date(), level: 'info', message: 'Analyzing requirements' },
        { timestamp: new Date(), level: 'info', message: 'Generating React components' }
      ]
    };

    // In a real implementation, this would poll the Convex backend
    // and return the actual run status

    return NextResponse.json({
      success: true,
      data: mockRunStatus
    });

  } catch (error) {
    console.error('Error fetching run status:', error);
    return NextResponse.json(
      { error: 'Failed to fetch run status' },
      { status: 500 }
    );
  }
}