// MCP Protocol Types
export interface MCPMessage {
  jsonrpc: '2.0';
  id: string | number;
  method: string;
  params?: any;
}

export interface MCPResponse {
  jsonrpc: '2.0';
  id: string | number;
  result?: any;
  error?: {
    code: number;
    message: string;
    data?: any;
  };
}

// Chat Types
export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  isLoading?: boolean;
}

// Todoist Types
export interface TodoistTask {
  id: string;
  content: string;
  priority: number;
  due?: {
    date: string;
    datetime?: string;
  };
  project_id?: string;
  project_name?: string;
}

export interface TodoistProject {
  id: string;
  name: string;
  color: string;
  is_favorite: boolean;
}

export interface TodoistUser {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
} 