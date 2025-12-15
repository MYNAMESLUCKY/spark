import { NextRequest, NextResponse } from 'next/server';
import { Artifact } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const promptId = searchParams.get('promptId');

    let mockArtifacts: Artifact[] = [];

    if (promptId) {
      // Get artifacts for a specific prompt
      mockArtifacts = [
        {
          id: `art-${promptId}-1`,
          type: 'code',
          language: 'typescript',
          filename: 'NavigationBar.tsx',
          content: `import React from 'react';
import { Menu, X } from 'lucide-react';

const NavigationBar = () => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <img className="h-8 w-auto" src="/logo.svg" alt="Logo" />
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {['Home', 'Products', 'About', 'Contact'].map((item) => (
                <a key={item} href="#" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                  {item}
                </a>
              ))}
            </div>
          </div>
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavigationBar;`
        },
        {
          id: `art-${promptId}-2`,
          type: 'code',
          language: 'css',
          filename: 'navigation.css',
          content: `/* Navigation Styles */
.nav-container {
  transition: all 0.2s ease-in-out;
}

.nav-link {
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-weight: 500;
  transition: all 0.2s ease-in-out;
}

.nav-link:hover {
  background-color: rgba(59, 130, 246, 0.1);
  color: rgb(59, 130, 246);
}`
        },
        {
          id: `art-${promptId}-3`,
          type: 'website',
          filename: 'Live Navigation Preview',
          previewUrl: `/preview/navbar-${promptId}`
        }
      ];
    } else if (projectId) {
      // Get all artifacts for a project
      mockArtifacts = [
        {
          id: 'art-1',
          type: 'code',
          language: 'typescript',
          filename: 'components/NavigationBar.tsx',
          content: '// Navigation component...'
        },
        {
          id: 'art-2',
          type: 'code',
          language: 'css',
          filename: 'styles/navigation.css',
          content: '/* Navigation styles... */'
        },
        {
          id: 'art-3',
          type: 'website',
          filename: 'Homepage Preview',
          previewUrl: '/preview/homepage'
        }
      ];
    }

    // In a real Convex setup, this would be:
    // const artifacts = await ctx.queries.getArtifacts({ projectId, promptId });

    return NextResponse.json({
      success: true,
      data: mockArtifacts
    });

  } catch (error) {
    console.error('Error fetching artifacts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch artifacts' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, language, filename, content, projectId } = body;

    if (!type || !content) {
      return NextResponse.json(
        { error: 'Missing required fields: type, content' },
        { status: 400 }
      );
    }

    // Simulate Convex mutation - create a new artifact
    const newArtifact: Artifact = {
      id: `art-${Date.now()}`,
      type,
      language,
      filename,
      content,
      projectId,
      previewUrl: type === 'website' ? `/preview/${Date.now()}` : undefined
    };

    // In a real Convex setup, this would be:
    // const artifactId = await ctx.mutations.createArtifact({ type, language, filename, content, projectId, promptId });

    return NextResponse.json({
      success: true,
      data: newArtifact,
      message: 'Artifact created successfully'
    });

  } catch (error) {
    console.error('Error creating artifact:', error);
    return NextResponse.json(
      { error: 'Failed to create artifact' },
      { status: 500 }
    );
  }
}