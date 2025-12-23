import { MCPMessage, MCPResponse } from "../types";

export class MCPService {
  private ws: WebSocket | null = null;
  private messageId = 0;

  constructor(private url: string, private token: string) {}

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.url);
      
      this.ws.onopen = () => {
        console.log("MCP WebSocket connected");
        resolve();
      };

      this.ws.onerror = (error) => {
        console.error("MCP WebSocket error:", error);
        reject(error);
      };

      this.ws.onclose = () => {
        console.log("MCP WebSocket disconnected");
      };
    });
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  async listTools(): Promise<string[]> {
    const response = await this.sendMessage({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list",
      params: {}
    });

    if (response.error) {
      throw new Error(response.error.message);
    }

    return response.result?.tools?.map((tool: any) => tool.name) || [];
  }

  async callTool(name: string, arguments_: any = {}): Promise<any> {
    const response = await this.sendMessage({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name,
        arguments: arguments_
      }
    });

    if (response.error) {
      throw new Error(response.error.message);
    }

    return response.result;
  }

  private sendMessage(message: MCPMessage): Promise<MCPResponse> {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        reject(new Error("WebSocket not connected"));
        return;
      }

      const messageId = ++this.messageId;
      const messageWithId = { ...message, id: messageId };

      const timeout = setTimeout(() => {
        reject(new Error("MCP request timeout"));
      }, 10000);

      const handleMessage = (event: MessageEvent) => {
        try {
          const response: MCPResponse = JSON.parse(event.data);
          if (response.id === messageId) {
            clearTimeout(timeout);
            this.ws?.removeEventListener("message", handleMessage);
            resolve(response);
          }
        } catch (error) {
          console.error("Failed to parse MCP response:", error);
        }
      };

      this.ws.addEventListener("message", handleMessage);
      this.ws.send(JSON.stringify(messageWithId));
    });
  }
}
