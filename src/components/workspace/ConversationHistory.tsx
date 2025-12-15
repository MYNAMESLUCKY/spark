'use client';

import React, { useState, useEffect } from 'react';
import { ConversationMessage, Artifact } from '@/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  User, 
  Bot, 
  Code, 
  Globe, 
  Copy, 
  Check,
  Clock,
  Download,
  ExternalLink
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ConversationHistoryProps {
  className?: string;
}

export const ConversationHistory: React.FC<ConversationHistoryProps> = ({ className }) => {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Mock conversation data
  useEffect(() => {
    const mockMessages: ConversationMessage[] = [
      {
        id: '1',
        type: 'user',
        content: 'Create a responsive navigation bar for an e-commerce website',
        timestamp: new Date('2024-12-15T09:30:00'),
      },
      {
        id: '2',
        type: 'agent',
        content: 'I\'ll create a responsive navigation bar for your e-commerce platform. This will include a logo, navigation menu, cart icon, and mobile hamburger menu.',
        timestamp: new Date('2024-12-15T09:30:15'),
        artifacts: [
          {
            id: '1',
            type: 'code',
            language: 'jsx',
            filename: 'NavigationBar.tsx',
            content: `import React, { useState } from 'react';
import { Menu, X, ShoppingCart, User, Search } from 'lucide-react';

const NavigationBar = () => {
  const [isOpen, setIsOpen] = useState(false);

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

export default NavigationBar;`,
          },
        ],
        status: 'completed',
      },
      {
        id: '3',
        type: 'user',
        content: 'Great! Now make it work with dark mode',
        timestamp: new Date('2024-12-15T09:32:00'),
      },
      {
        id: '4',
        type: 'agent',
        content: 'I\'ll enhance the navigation bar to support dark mode with proper color schemes and transitions.',
        timestamp: new Date('2024-12-15T09:32:10'),
        artifacts: [
          {
            id: '2',
            type: 'code',
            language: 'jsx',
            filename: 'NavigationBar.tsx',
            content: `import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';

const NavigationBar = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setIsDark(savedTheme === 'dark');
    }
  }, []);

  return (
    <nav className={\`transition-colors duration-200 \${isDark ? 'bg-gray-900' : 'bg-white'}\`}>
      <div className="flex items-center space-x-4">
        <button onClick={() => setIsDark(!isDark)}>
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>
    </nav>
  );
};

export default NavigationBar;`,
          },
          {
            id: '3',
            type: 'website',
            filename: 'Live Preview',
            previewUrl: 'https://example.com/navbar-preview'
          }
        ],
        status: 'completed',
      }
    ];
    
    // Use setTimeout to avoid synchronous state update in effect
    const timer = setTimeout(() => {
      setMessages(mockMessages);
    }, 0);
    
    return () => clearTimeout(timer);
  }, []);

  const copyToClipboard = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(id);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const ArtifactCard: React.FC<{ artifact: Artifact }> = ({ artifact }) => {
    if (artifact.type === 'code') {
      return (
        <Card className="mt-3">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Code className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{artifact.filename}</span>
                <Badge variant="outline">{artifact.language}</Badge>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(artifact.content!, artifact.id)}
              >
                {copiedCode === artifact.id ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </Button>
            </div>
            <div className="bg-muted rounded p-3 text-sm font-mono overflow-auto">
              <pre className="whitespace-pre-wrap">{artifact.content}</pre>
            </div>
          </CardContent>
        </Card>
      );
    }

    if (artifact.type === 'website') {
      return (
        <Card className="mt-3">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{artifact.filename}</span>
                <Badge variant="success">Live</Badge>
              </div>
              <div className="flex items-center space-x-1">
                <Button variant="ghost" size="sm">
                  <Download className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm">
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </div>
            </div>
            <div className="bg-muted rounded p-3 text-center">
              <p className="text-sm text-muted-foreground">
                Website preview will be available here
              </p>
            </div>
          </CardContent>
        </Card>
      );
    }

    return null;
  };

  return (
    <div className={`flex flex-col h-full ${className}`}>
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 ${
                message.type === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {message.type === 'agent' && (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
              )}
              
              <div className={`max-w-[80%] ${message.type === 'user' ? 'order-first' : ''}`}>
                <div
                  className={`rounded-lg px-4 py-2 ${
                    message.type === 'user'
                      ? 'bg-primary text-primary-foreground ml-auto'
                      : 'bg-muted'
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                </div>
                
                <div className="flex items-center space-x-2 mt-1 px-1">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(message.timestamp, { addSuffix: true })}
                  </span>
                  {message.status && (
                    <Badge 
                      variant={message.status === 'completed' ? 'success' : 'outline'} 
                      className="text-xs"
                    >
                      {message.status}
                    </Badge>
                  )}
                </div>

                {/* Render artifacts */}
                {message.artifacts && message.artifacts.length > 0 && (
                  <div>
                    {message.artifacts.map((artifact) => (
                      <ArtifactCard key={artifact.id} artifact={artifact} />
                    ))}
                  </div>
                )}
              </div>

              {message.type === 'user' && (
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};