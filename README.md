# Todoist MCP Server

A production-ready Model Context Protocol (MCP) server that provides LLMs with direct access to Todoist task management via WebSocket Secure (WSS) connections.

## 🚀 Quick Start

```bash
# Clone and setup
git clone <your-repo>
cd todoist-mcp-server
npm install

# Configure environment
cp env.example .env
# Edit .env with your Todoist API token and MCP settings

# Build and run
npm run build
npm start
```

## 📖 Documentation

- **[Deployment & Operations](.cursor/DEPLOYMENT.md)** - Complete deployment guide, architecture, SSL setup, and project status
- **[API Reference](.cursor/API_REFERENCE.md)** - MCP tools, endpoints, and technical details

## 🏗️ Architecture

- **MCP Server**: WebSocket Secure (WSS) protocol server
- **Todoist Integration**: REST API client with natural language date parsing
- **Process Management**: PM2 for production deployment
- **TypeScript**: Full type safety and modern ES modules
- **SSL**: Let's Encrypt certificates for secure connections
- **Domain**: Custom domain (whitetower.app) with DNS management

## 🔧 Available Tools

- `todoist.create_task` - Create new tasks with natural language dates
- `todoist.list_tasks` - List all tasks with filtering
- `todoist.complete_task` - Mark tasks as complete
- `todoist.list_projects` - List all projects
- `todoist.search_tasks` - Search tasks by content

## 🌐 Production Access

**Domain**: `whitetower.app`  
**MCP Endpoint**: `wss://whitetower.app:3000/ws` (SSL in progress)  
**Status**: ✅ Deployed and Running  
**SSL**: 🔄 Let's Encrypt setup in progress

## 🔐 Security Features

- **SSL/TLS**: Let's Encrypt certificates for domain
- **Authentication**: Bearer token for MCP server access
- **Network Security**: UFW firewall with minimal open ports
- **Process Security**: PM2 process isolation and monitoring

## 📝 License

ISC License 