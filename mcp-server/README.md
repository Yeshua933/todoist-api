# Todoist MCP Server

A Model Context Protocol (MCP) server that provides LLMs with direct access to Todoist task management capabilities.

## Features

- **Task Management**: Create, read, update, complete, and delete tasks
- **Project Management**: List and create projects
- **Smart Date Parsing**: Natural language date parsing ("tomorrow 5pm", "next Friday")
- **Priority Handling**: Map text priorities to Todoist priority levels
- **Label Management**: Create and manage task labels
- **Search & Filtering**: Advanced task search and filtering capabilities

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Environment Variables
Create a `.env` file:
```bash
cp env.example .env
```

Edit `.env` with your credentials:
```bash
TODOIST_API_TOKEN=your_todoist_token_here
MCP_BEARER_TOKEN=your_generated_mcp_token_here
```

### 3. Generate MCP Bearer Token
```bash
node scripts/generate-token.js
```

Copy the generated token to your `.env` file.

### 4. Build and Run
```bash
npm run build
npm start
```

The server will start on `ws://localhost:3000/ws`

## Available MCP Tools

### Task Management
- `todoist.create_task` - Create new tasks with natural language dates
- `todoist.list_tasks` - List tasks with filtering
- `todoist.get_task` - Get detailed task information
- `todoist.update_task` - Update existing tasks
- `todoist.complete_task` - Mark tasks as completed
- `todoist.delete_task` - Delete tasks

### Project Management
- `todoist.list_projects` - List all projects
- `todoist.create_project` - Create new projects

### Search & Utilities
- `todoist.search_tasks` - Search tasks using Todoist query language

## Usage Examples

### Create a Task
```json
{
  "tool_name": "todoist.create_task",
  "arguments": {
    "content": "Buy groceries",
    "due": "tomorrow 5pm",
    "project": "Personal",
    "priority": "high",
    "labels": ["shopping", "errands"]
  }
}
```

### List Tasks
```json
{
  "tool_name": "todoist.list_tasks",
  "arguments": {
    "project": "Work",
    "limit": 10
  }
}
```

### Complete a Task
```json
{
  "tool_name": "todoist.complete_task",
  "arguments": {
    "content": "Buy groceries"
  }
}
```

## Natural Language Date Parsing

The server supports various date formats:

- **Relative**: "tomorrow", "next week", "next Friday"
- **Time-specific**: "5pm", "9am", "morning", "afternoon"
- **Combined**: "tomorrow 5pm", "next Friday morning"
- **Recurring**: "daily", "every week", "monthly"

## Priority Mapping

- `urgent` → P1 (highest)
- `high` → P2
- `normal` → P3
- `low` → P4 (lowest)

## Development

### Scripts
- `npm run dev` - Start in development mode with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests

### Project Structure
```
src/
├── index.ts              # Main entry point
├── server/
│   └── mcp-server.ts    # MCP protocol server
├── services/
│   └── todoist-api.ts   # Todoist API client
├── tools/
│   └── todoist-tools.ts # MCP tool definitions
├── types/
│   └── index.ts         # TypeScript type definitions
└── utils/
    └── date-parser.ts   # Date parsing utilities
```

## Configuration

### Environment Variables
- `MCP_SERVER_PORT` - Server port (default: 3000)
- `MCP_SERVER_HOST` - Server host (default: 0.0.0.0)
- `TODOIST_API_TOKEN` - Your Todoist API token
- `MCP_BEARER_TOKEN` - Authentication token for MCP clients
- `NODE_ENV` - Environment (development/production)
- `LOG_LEVEL` - Logging level (info/debug/error)

### Todoist API Setup
1. Go to [Todoist Settings](https://app.todoist.com/app/settings/account)
2. Navigate to "API" tab
3. Copy your API token
4. Add to `.env` file

## Security

- **Bearer Token Authentication**: All MCP requests require valid bearer token
- **Input Validation**: All inputs are validated against schemas
- **Error Handling**: Sensitive information is not exposed in error messages
- **Rate Limiting**: Respects Todoist API rate limits

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions to Linode or other cloud providers.

## Troubleshooting

### Common Issues

1. **Connection Refused**
   - Check if port 3000 is available
   - Verify firewall settings

2. **Authentication Failed**
   - Verify `MCP_BEARER_TOKEN` in `.env`
   - Check token format

3. **Todoist API Errors**
   - Verify `TODOIST_API_TOKEN` is valid
   - Check Todoist API status

4. **Build Errors**
   - Ensure Node.js 18+ is installed
   - Run `npm install` to install dependencies

### Logs
Check server logs for detailed error information:
```bash
npm run dev  # Shows logs in development
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

ISC License - see [LICENSE](../LICENSE) file for details.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the deployment guide
3. Open an issue on GitHub
