#!/bin/bash

set -e

echo "LangChain Agents Service - Setup Script"
echo "========================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16 or higher."
    exit 1
fi

echo "✓ Node.js $(node --version) found"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✓ npm $(npm --version) found"

# Install dependencies
echo ""
echo "Installing dependencies..."
npm install

# Build TypeScript
echo ""
echo "Building TypeScript..."
npm run build

# Check for .env file
echo ""
if [ ! -f .env ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠ Please update .env with your configuration"
else
    echo "✓ .env file already exists"
fi

# Run type check
echo ""
echo "Running type check..."
npm run type-check

# Summary
echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update .env with your model endpoints"
echo "2. Start the service: npm run dev"
echo "3. Run tests: npm test"
echo "4. Try mock run: npm run test:mock"
echo ""
