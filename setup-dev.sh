#!/bin/bash

# AI Productivity Workspace - Development Setup Script
# Run this script to set up the project for local development

set -e  # Exit on error

echo "🚀 Setting up AI Productivity Workspace for development..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version must be 18 or higher. Current: $(node --version)"
    exit 1
fi

echo "✅ Node.js $(node --version)"

# Check MongoDB
if ! command -v mongosh &> /dev/null; then
    echo "⚠️  MongoDB shell (mongosh) not found. Please ensure MongoDB is installed and running."
    echo "   On Ubuntu: sudo apt install mongodb"
    echo "   Or use Docker: docker run -d -p 27017:27017 --name mongo mongo:7-jammy"
else
    echo "✅ MongoDB shell found"
fi

# Setup Backend
echo ""
echo "📦 Installing backend dependencies..."
cd server
npm install
echo "✅ Backend dependencies installed"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating server/.env from .env.example"
    cp .env.example .env
    echo "⚠️  Please edit server/.env and add your OpenRouter API key:"
    echo "   OPENROUTER_API_KEY=sk-or-v1-..."
    echo "   Also update JWT_SECRET and JWT_REFRESH_SECRET for production"
fi

# Create logs directory
mkdir -p logs
mkdir -p uploads

cd ..

# Setup Frontend
echo ""
echo "📦 Installing frontend dependencies..."
cd client
npm install
echo "✅ Frontend dependencies installed"

# Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
    echo "Creating client/.env.local from .env.local.example"
    cp .env.local.example .env.local
fi

cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Start MongoDB (if not running):"
echo "   - Docker: docker run -d -p 27017:27017 --name mongo mongo:7-jammy"
echo "   - Or: sudo systemctl start mongodb"
echo ""
echo "2. Edit server/.env with your OpenRouter API key"
echo ""
echo "3. Run development servers:"
echo "   Terminal 1: cd server && npm run dev"
echo "   Terminal 2: cd client && npm run dev"
echo ""
echo "4. Open http://localhost:3000 in your browser"
echo ""
echo "📖 See README.md and DEPLOYMENT.md for more information"
echo ""
echo "Happy coding! 🎉"
