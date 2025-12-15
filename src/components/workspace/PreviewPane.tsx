'use client';

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Code, 
  Globe, 
  FileText, 
  ExternalLink, 
  Download, 
  Copy,
  Eye,
  Settings,
  Maximize2
} from 'lucide-react';

interface MockCodeFile {
  id: string;
  name: string;
  language: string;
  content: string;
  type: 'component' | 'style' | 'config' | 'test';
}

interface MockWebsite {
  id: string;
  name: string;
  url: string;
  type: 'component' | 'full-page' | 'prototype';
}

export const PreviewPane: React.FC = () => {
  const [activeTab, setActiveTab] = useState('code');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  const mockFiles: MockCodeFile[] = [
    {
      id: '1',
      name: 'NavigationBar.tsx',
      language: 'typescript',
      type: 'component',
      content: `import React, { useState, useEffect } from 'react';
import { Menu, X, ShoppingCart, User, Search, Sun, Moon } from 'lucide-react';

const NavigationBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setIsDark(savedTheme === 'dark');
    } else {
      setIsDark(window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return (
    <nav className={\`transition-colors duration-200 \${isDark ? 'bg-gray-900 shadow-gray-800' : 'bg-white shadow-gray-200'}\`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <img className="h-8 w-auto" src="/logo.svg" alt="Logo" />
          </div>

          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {['Home', 'Products', 'About', 'Contact'].map((item) => (
                <a 
                  key={item}
                  href="#" 
                  className={\`transition-colors duration-200 px-3 py-2 rounded-md text-sm font-medium \${
                    isDark 
                      ? 'text-gray-300 hover:text-white hover:bg-gray-800' 
                      : 'text-gray-700 hover:text-blue-600 hover:bg-gray-100'
                  }\`}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <button 
              className={\`transition-colors duration-200 \${
                isDark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-blue-600'
              }\`}
              onClick={() => setIsDark(!isDark)}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button className={\`transition-colors duration-200 \${
              isDark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-blue-600'
            }\`}>
              <Search className="h-5 w-5" />
            </button>
            <button className={\`transition-colors duration-200 relative \${
              isDark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-blue-600'
            }\`}>
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                3
              </span>
            </button>
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={\`transition-colors duration-200 \${
                isDark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-blue-600'
              }\`}
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden">
          <div className={\`px-2 pt-2 pb-3 space-y-1 sm:px-3 \${
            isDark ? 'bg-gray-800' : 'bg-gray-50'
          }\`}>
            {['Home', 'Products', 'About', 'Contact'].map((item) => (
              <a 
                key={item}
                href="#" 
                className={\`transition-colors duration-200 block px-3 py-2 rounded-md text-base font-medium \${
                  isDark 
                    ? 'text-gray-300 hover:text-white hover:bg-gray-700' 
                    : 'text-gray-700 hover:text-blue-600 hover:bg-gray-100'
                }\`}
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavigationBar;`
    },
    {
      id: '2',
      name: 'NavigationBar.css',
      language: 'css',
      type: 'style',
      content: `/* Navigation Bar Styles */
.nav-container {
  transition: all 0.2s ease-in-out;
}

.nav-link {
  position: relative;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-weight: 500;
  transition: all 0.2s ease-in-out;
}

.nav-link:hover {
  transform: translateY(-1px);
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 4px;
  background-color: currentColor;
  border-radius: 50%;
}

.icon-button {
  position: relative;
  padding: 0.5rem;
  border-radius: 0.375rem;
  transition: all 0.2s ease-in-out;
}

.icon-button:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.badge {
  position: absolute;
  top: -0.25rem;
  right: -0.25rem;
  min-width: 1.25rem;
  height: 1.25rem;
  border-radius: 9999px;
  background-color: #ef4444;
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .icon-button:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
}`
    },
    {
      id: '3',
      name: 'package.json',
      language: 'json',
      type: 'config',
      content: `{
  "name": "ecommerce-navigation",
  "version": "1.0.0",
  "description": "Responsive navigation bar with dark mode support",
  "main": "src/index.ts",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "jest",
    "test:watch": "jest --watch",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "next": "^14.0.0",
    "lucide-react": "^0.294.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "@testing-library/react": "^13.4.0",
    "@testing-library/jest-dom": "^6.0.0",
    "jest": "^29.0.0",
    "jest-environment-jsdom": "^29.0.0"
  },
  "keywords": [
    "react",
    "navigation",
    "responsive",
    "dark-mode",
    "typescript",
    "tailwind"
  ],
  "author": "AI Assistant",
  "license": "MIT"
}`
    }
  ];

  const mockWebsites: MockWebsite[] = [
    {
      id: '1',
      name: 'Navigation Preview',
      url: '/preview/navbar',
      type: 'component'
    },
    {
      id: '2',
      name: 'Full Page Demo',
      url: '/preview/full-page',
      type: 'full-page'
    },
    {
      id: '3',
      name: 'Interactive Prototype',
      url: '/preview/prototype',
      type: 'prototype'
    }
  ];

  const copyToClipboard = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      // Could add toast notification here
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const getFileIcon = (type: MockCodeFile['type']) => {
    switch (type) {
      case 'component':
        return <Code className="h-4 w-4" />;
      case 'style':
        return <FileText className="h-4 w-4" />;
      case 'config':
        return <Settings className="h-4 w-4" />;
      case 'test':
        return <Eye className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getFileBadgeVariant = (type: MockCodeFile['type']) => {
    switch (type) {
      case 'component':
        return 'default';
      case 'style':
        return 'secondary';
      case 'config':
        return 'outline';
      case 'test':
        return 'success';
      default:
        return 'outline';
    }
  };

  const selectedFileData = selectedFile 
    ? mockFiles.find(f => f.id === selectedFile) 
    : mockFiles[0];

  return (
    <div className="h-full flex flex-col">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="border-b border-border">
          <TabsList className="ml-4 mt-4">
            <TabsTrigger value="code" className="flex items-center space-x-2">
              <Code className="h-4 w-4" />
              <span>Code Files</span>
            </TabsTrigger>
            <TabsTrigger value="website" className="flex items-center space-x-2">
              <Globe className="h-4 w-4" />
              <span>Website Preview</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="code" className="flex-1 flex mt-0">
          {/* File Tree */}
          <div className="w-64 border-r border-border bg-muted/20">
            <div className="p-4 border-b border-border">
              <h3 className="font-semibold text-sm">Project Files</h3>
            </div>
            <div className="p-2">
              {mockFiles.map((file) => (
                <div
                  key={file.id}
                  className={`flex items-center space-x-2 p-2 rounded cursor-pointer hover:bg-accent transition-colors ${
                    selectedFileData?.id === file.id ? 'bg-accent' : ''
                  }`}
                  onClick={() => setSelectedFile(file.id)}
                >
                  {getFileIcon(file.type)}
                  <span className="text-sm truncate">{file.name}</span>
                  <Badge 
                    variant={getFileBadgeVariant(file.type)}
                    className="ml-auto text-xs"
                  >
                    {file.language}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Code Viewer */}
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center space-x-2">
                <Code className="h-4 w-4" />
                <span className="font-medium">{selectedFileData?.name}</span>
                <Badge variant="outline">{selectedFileData?.language}</Badge>
              </div>
              <div className="flex items-center space-x-1">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => copyToClipboard(selectedFileData?.content || '')}
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Download className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="flex-1 p-4 bg-muted/10 overflow-auto">
              <pre className="text-sm font-mono whitespace-pre-wrap">
                <code>{selectedFileData?.content}</code>
              </pre>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="website" className="flex-1 mt-0">
          <div className="h-full flex">
            {/* Website List */}
            <div className="w-64 border-r border-border bg-muted/20">
              <div className="p-4 border-b border-border">
                <h3 className="font-semibold text-sm">Generated Sites</h3>
              </div>
              <div className="p-2">
                {mockWebsites.map((site) => (
                  <div
                    key={site.id}
                    className="flex items-center space-x-2 p-2 rounded cursor-pointer hover:bg-accent transition-colors"
                  >
                    <Globe className="h-4 w-4" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{site.name}</p>
                      <Badge variant="outline" className="text-xs mt-1">
                        {site.type}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Website Preview */}
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center space-x-2">
                  <Globe className="h-4 w-4" />
                  <span className="font-medium">{mockWebsites[0].name}</span>
                  <Badge variant="success">Live</Badge>
                </div>
                <div className="flex items-center space-x-1">
                  <Button variant="ghost" size="sm">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="flex-1 bg-muted/10 p-4">
                <div className="h-full bg-white rounded border-2 border-dashed border-gray-200 flex items-center justify-center">
                  <div className="text-center">
                    <Globe className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Website Preview</h3>
                    <p className="text-muted-foreground mb-4">
                      Generated website would render here
                    </p>
                    <div className="space-y-2">
                      <p className="text-sm">📱 Responsive design</p>
                      <p className="text-sm">🎨 Dark mode support</p>
                      <p className="text-sm">⚡ Interactive components</p>
                      <p className="text-sm">♿ Accessibility features</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};