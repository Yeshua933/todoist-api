// MCP Protocol Types
export interface MCPRequest {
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

// Todoist API Types
export interface TodoistTask {
  id: string;
  content: string;
  description?: string;
  project_id?: string;
  section_id?: string;
  parent_id?: string;
  order: number;
  labels: string[];
  priority: number;
  due?: {
    date: string;
    string: string;
    lang: string;
    is_recurring: boolean;
  };
  due_string?: string;
  due_date?: string;
  due_datetime?: string;
  assignee_id?: string;
  comment_count: number;
  created_at: string;
  updated_at: string;
  url: string;
  creator_id: string;
  assignee?: string;
}

export interface TodoistProject {
  id: string;
  name: string;
  comment_count: number;
  order: number;
  color: string;
  is_shared: boolean;
  is_favorite: boolean;
  is_inbox_project: boolean;
  is_team_inbox: boolean;
  view_style: string;
  url: string;
  parent_id?: string;
}

export interface TodoistSection {
  id: string;
  project_id: string;
  order: number;
  name: string;
}

export interface TodoistLabel {
  id: string;
  name: string;
  color: string;
  order: number;
  is_favorite: boolean;
}

export interface CreateTaskRequest {
  content: string;
  description?: string;
  project_id?: string;
  section_id?: string;
  parent_id?: string;
  order?: number;
  labels?: string[];
  priority?: number;
  due_string?: string;
  due_date?: string;
  due_datetime?: string;
  assignee_id?: string;
}

export interface UpdateTaskRequest extends Partial<CreateTaskRequest> {
  id: string;
}

// MCP Tool Definitions
export interface MCPTool {
  name: string;
  description: string;
  inputSchema: any;
  handler: (params: any) => Promise<any>;
}

// Priority mapping
export const PRIORITY_MAP = {
  urgent: 1,
  high: 2,
  normal: 3,
  low: 4
} as const;

export type Priority = keyof typeof PRIORITY_MAP;
export type PriorityNumber = typeof PRIORITY_MAP[Priority];

// Date parsing result
export interface ParsedDate {
  iso: string;
  display: string;
  isRecurring: boolean;
  recurringPattern?: string;
}
