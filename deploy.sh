#!/bin/bash
# Deployment script for AI Travel Planner

set -e

echo "🚀 Starting AI Travel Planner Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}📋 Checking prerequisites...${NC}"

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo -e "${RED}❌ Vercel CLI not found. Installing...${NC}"
    npm install -g vercel@latest
fi

# Check if user is logged in
if ! vercel whoami &> /dev/null; then
    echo -e "${YELLOW}⚠️  Not logged in to Vercel. Please login first.${NC}"
    vercel login
fi

echo -e "${GREEN}✅ Prerequisites checked${NC}"

# Build frontend
echo -e "${GREEN}🏗️  Building frontend...${NC}"
cd frontend
npm install
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Frontend build failed${NC}"
    exit 1
fi

cd ..

echo -e "${GREEN}✅ Frontend build successful${NC}"

# Deploy frontend
echo -e "${GREEN}🚀 Deploying frontend to Vercel...${NC}"
cd frontend
vercel --prod

cd ..

# Deploy backend
echo -e "${GREEN}🚀 Deploying backend to Vercel...${NC}"
cd backend
vercel --prod

cd ..

echo -e "${GREEN}✅ Deployment complete!${NC}"
echo ""
echo "🎉 Deployment successful!"
echo ""
echo "📋 Next steps:"
echo "1. Check Vercel dashboard for deployment URLs"
echo "2. Configure environment variables in Vercel dashboard"
echo "3. Test the deployed application"
echo "4. Set up custom domains if needed"
echo ""
echo "📋 Useful commands:"
echo "  vercel logs [deployment-url]  - View deployment logs"
echo "  vercel env ls                 - List environment variables"
echo "  vercel domains                - Manage custom domains"