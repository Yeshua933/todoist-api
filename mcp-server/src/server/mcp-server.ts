import { WebSocketServer, WebSocket } from 'ws';
import { TodoistTools } from '../tools/todoist-tools.js';
import { MCPRequest, MCPResponse, MCPTool } from '../types/index.js';

export class MCPServer {
  private wss: WebSocketServer;
  private todoistTools: TodoistTools;
  private port: number;
  private host: string;
  private tools: Map<string, MCPTool>;

  constructor(port: number, host: string, todoistToken: string) {
    this.port = port;
    this.host = host;
    this.todoistTools = new TodoistTools(todoistToken);
    this.tools = new Map();
    
    // Initialize tools
    this.todoistTools.getTools().forEach(tool => {
      this.tools.set(tool.name, tool);
    });

    this.wss = new WebSocketServer({ port, host });
    this.setupWebSocket();
  }

  private setupWebSocket() {
    this.wss.on('connection', (ws: WebSocket, request) => {
      console.log(`New MCP connection from ${request.socket.remoteAddress}`);

      ws.on('message', async (data: Buffer) => {
        try {
          const message = data.toString();
          const request: MCPRequest = JSON.parse(message);
          
          const response = await this.handleRequest(request);
          ws.send(JSON.stringify(response));
        } catch (error) {
          console.error('Error handling MCP request:', error);
          const errorResponse: MCPResponse = {
            jsonrpc: '2.0',
            id: 'error',
            error: {
              code: -32603,
              message: 'Internal error',
              data: error instanceof Error ? error.message : 'Unknown error'
            }
          };
          ws.send(JSON.stringify(errorResponse));
        }
      });

      ws.on('close', () => {
        console.log('MCP connection closed');
      });

      ws.on('error', (error: Error) => {
        console.error('WebSocket error:', error);
      });
    });

    this.wss.on('listening', () => {
      console.log(`MCP Server listening on ${this.host}:${this.port}`);
    });

    this.wss.on('error', (error: Error) => {
      console.error('MCP Server error:', error);
    });
  }

  private async handleRequest(request: MCPRequest): Promise<MCPResponse> {
    try {
      switch (request.method) {
        case 'tools/list':
          return this.handleToolsList(request);
        
        case 'tools/call':
          return await this.handleToolCall(request);
        
        case 'tools/get':
          return this.handleToolGet(request);
        
        default:
          return {
            jsonrpc: '2.0',
            id: request.id,
            error: {
              code: -32601,
              message: 'Method not found',
              data: `Unknown method: ${request.method}`
            }
          };
      }
    } catch (error) {
      return {
        jsonrpc: '2.0',
        id: request.id,
        error: {
          code: -32603,
          message: 'Internal error',
          data: error instanceof Error ? error.message : 'Unknown error'
        }
      };
    }
  }

  private handleToolsList(request: MCPRequest): MCPResponse {
    const tools = Array.from(this.tools.values()).map(tool => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema
    }));

    return {
      jsonrpc: '2.0',
      id: request.id,
      result: {
        tools
      }
    };
  }

  private async handleToolCall(request: MCPRequest): Promise<MCPResponse> {
    const { name, arguments: args } = request.params || {};
    
    if (!name) {
      return {
        jsonrpc: '2.0',
        id: request.id,
        error: {
          code: -32602,
          message: 'Invalid params',
          data: 'Tool name is required'
        }
      };
    }

    const tool = this.tools.get(name);
    if (!tool) {
      return {
        jsonrpc: '2.0',
        id: request.id,
        error: {
          code: -32601,
          message: 'Tool not found',
          data: `Tool "${name}" not found`
        }
      };
    }

    try {
      const result = await tool.handler(args || {});
      return {
        jsonrpc: '2.0',
        id: request.id,
        result: {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2)
            }
          ]
        }
      };
    } catch (error) {
      return {
        jsonrpc: '2.0',
        id: request.id,
        error: {
          code: -32000,
          message: 'Tool execution failed',
          data: error instanceof Error ? error.message : 'Unknown error'
        }
      };
    }
  }

  private handleToolGet(request: MCPRequest): MCPResponse {
    const { name } = request.params || {};
    
    if (!name) {
      return {
        jsonrpc: '2.0',
        id: request.id,
        error: {
          code: -32602,
          message: 'Invalid params',
          data: 'Tool name is required'
        }
      };
    }

    const tool = this.tools.get(name);
    if (!tool) {
      return {
        jsonrpc: '2.0',
        id: request.id,
        error: {
          code: -32601,
          message: 'Tool not found',
          data: `Tool "${name}" not found`
        }
      };
    }

    return {
      jsonrpc: '2.0',
      id: request.id,
      result: {
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema
      }
    };
  }

  /**
   * Start the MCP server
   */
  start() {
    console.log(`Starting MCP Server on ${this.host}:${this.port}`);
    console.log(`Available tools: ${Array.from(this.tools.keys()).join(', ')}`);
  }

  /**
   * Stop the MCP server
   */
  stop() {
    console.log('Stopping MCP Server...');
    this.wss.close();
  }

  /**
   * Get server status
   */
  getStatus() {
    return {
      running: this.wss.clients !== undefined,
      port: this.port,
      host: this.host,
      connections: this.wss.clients.size,
      tools: Array.from(this.tools.keys())
    };
  }
}
