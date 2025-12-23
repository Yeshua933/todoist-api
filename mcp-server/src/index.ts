import dotenv from 'dotenv';
import { MCPServer } from './server/mcp-server.js';

// Load environment variables
dotenv.config();

// Configuration
const PORT = parseInt(process.env.MCP_SERVER_PORT || '3000');
const HOST = process.env.MCP_SERVER_HOST || '0.0.0.0';
const TODOIST_TOKEN = process.env.TODOIST_API_TOKEN;
const MCP_BEARER_TOKEN = process.env.MCP_BEARER_TOKEN;

// Validate required environment variables
if (!TODOIST_TOKEN) {
  console.error('ERROR: TODOIST_API_TOKEN is required in environment variables');
  console.error('Please set TODOIST_API_TOKEN in your .env file');
  process.exit(1);
}

if (!MCP_BEARER_TOKEN) {
  console.error('ERROR: MCP_BEARER_TOKEN is required in environment variables');
  console.error('Please set MCP_BEARER_TOKEN in your .env file');
  process.exit(1);
}

// Create and start MCP server
const server = new MCPServer(PORT, HOST, TODOIST_TOKEN);

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nReceived SIGINT, shutting down gracefully...');
  server.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nReceived SIGTERM, shutting down gracefully...');
  server.stop();
  process.exit(0);
});

// Start the server
server.start();

console.log('\n=== Todoist MCP Server ===');
console.log(`Server: ${HOST}:${PORT}`);
console.log(`Todoist API: Connected`);
console.log(`MCP Bearer Token: ${MCP_BEARER_TOKEN.substring(0, 8)}...`);
console.log('\nTo connect your LLM, use:');
console.log(`WSS_ENDPOINT: wss://${HOST}:${PORT}/ws`);
console.log(`BEARER_TOKEN: ${MCP_BEARER_TOKEN}`);
console.log('\nPress Ctrl+C to stop the server');
