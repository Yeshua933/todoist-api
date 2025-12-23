#!/bin/bash

# Todoist MCP Server Deployment Script for Linode
# This script helps you deploy your MCP server to a Linode server

set -e

echo "🚀 Todoist MCP Server Deployment Script"
echo "======================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: package.json not found. Please run this script from the todoist-mcp-server directory.${NC}"
    exit 1
fi

echo -e "${BLUE}📋 Prerequisites Check:${NC}"
echo "1. Linode server created and accessible via SSH"
echo "2. Server IP address"
echo "3. Root password or SSH key configured"
echo ""

# Get server details
read -p "🌐 Enter your Linode server IP address: " SERVER_IP
read -p "🔑 Enter your SSH username (usually 'root'): " SSH_USER
read -p "📁 Enter the directory on Linode where you want to deploy (e.g., /opt/todoist-mcp): " DEPLOY_PATH

echo ""
echo -e "${YELLOW}⚠️  Important: Make sure you have:${NC}"
echo "   • Created a .env file with your production credentials"
echo "   • Generated a new MCP Bearer token for production"
echo "   • Your Todoist API token ready"
echo ""

read -p "✅ Ready to proceed? (y/N): " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Deployment cancelled.${NC}"
    exit 0
fi

echo -e "${BLUE}🔧 Building production package...${NC}"

# Install dependencies and build
npm install --production
npm run build

echo -e "${GREEN}✅ Build completed!${NC}"

# Create deployment package
echo -e "${BLUE}📦 Creating deployment package...${NC}"
tar -czf todoist-mcp-server.tar.gz \
    --exclude='node_modules' \
    --exclude='.git' \
    --exclude='*.log' \
    --exclude='dist' \
    --exclude='src' \
    --exclude='scripts' \
    --exclude='tsconfig.json' \
    --exclude='env.example' \
    --exclude='README.md' \
    --exclude='DEPLOYMENT.md' \
    --exclude='deploy.sh' \
    .

echo -e "${GREEN}✅ Deployment package created: todoist-mcp-server.tar.gz${NC}"

echo ""
echo -e "${BLUE}📤 Deployment Instructions:${NC}"
echo "======================================"
echo ""
echo "1. Upload the deployment package to your Linode server:"
echo -e "   ${YELLOW}scp todoist-mcp-server.tar.gz ${SSH_USER}@${SERVER_IP}:/tmp/${NC}"
echo ""
echo "2. SSH into your Linode server:"
echo -e "   ${YELLOW}ssh ${SSH_USER}@${SERVER_IP}${NC}"
echo ""
echo "3. Extract and deploy:"
echo -e "   ${YELLOW}cd /tmp${NC}"
echo -e "   ${YELLOW}tar -xzf todoist-mcp-server.tar.gz${NC}"
echo -e "   ${YELLOW}sudo mv todoist-mcp-server ${DEPLOY_PATH}${NC}"
echo -e "   ${YELLOW}cd ${DEPLOY_PATH}${NC}"
echo ""
echo "4. Install dependencies and start:"
echo -e "   ${YELLOW}npm install --production${NC}"
echo -e "   ${YELLOW}npm run build${NC}"
echo -e "   ${YELLOW}pm2 start dist/index.js --name 'todoist-mcp'${NC}"
echo -e "   ${YELLOW}pm2 startup && pm2 save${NC}"
echo ""
echo "5. Configure firewall:"
echo -e "   ${YELLOW}ufw allow 3000${NC}"
echo -e "   ${YELLOW}ufw enable${NC}"
echo ""
echo -e "${GREEN}🎉 Your MCP server will be accessible at:${NC}"
echo -e "   ${YELLOW}WSS_ENDPOINT: wss://${SERVER_IP}:3000/ws${NC}"
echo ""
echo -e "${BLUE}📚 For detailed instructions, see DEPLOYMENT.md${NC}"
echo ""
echo -e "${GREEN}✅ Deployment package ready!${NC}"
