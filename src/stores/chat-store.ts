import { create } from 'zustand';
import { ChatMessage, TodoistTask, TodoistProject } from '../types';
import { MCPService } from '../services/mcp-service';

interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  mcpService: MCPService | null;
  isConnected: boolean;
  tasks: TodoistTask[];
  projects: TodoistProject[];
  
  // Actions
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  setLoading: (loading: boolean) => void;
  connectMCP: (url: string, token: string) => Promise<void>;
  disconnectMCP: () => void;
  sendMessage: (content: string) => Promise<void>;
  setTasks: (tasks: TodoistTask[]) => void;
  setProjects: (projects: TodoistProject[]) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isLoading: false,
  mcpService: null,
  isConnected: false,
  tasks: [],
  projects: [],

  addMessage: (messageData) => {
    const message: ChatMessage = {
      ...messageData,
      id: Date.now().toString(),
      timestamp: new Date(),
    };
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  setLoading: (loading) => set({ isLoading: loading }),

  connectMCP: async (url: string, token: string) => {
    try {
      const mcpService = new MCPService(url, token);
      await mcpService.connect();
      
      set({ 
        mcpService, 
        isConnected: true 
      });

      // Test connection by listing tools
      const tools = await mcpService.listTools();
      console.log('Available MCP tools:', tools);
      
    } catch (error) {
      console.error('Failed to connect to MCP server:', error);
      throw error;
    }
  },

  disconnectMCP: () => {
    const { mcpService } = get();
    if (mcpService) {
      mcpService.disconnect();
    }
    set({ 
      mcpService: null, 
      isConnected: false 
    });
  },

  sendMessage: async (content: string) => {
    const { mcpService, addMessage, setLoading } = get();
    
    // Add user message
    addMessage({ content, role: 'user' });
    
    if (!mcpService || !get().isConnected) {
      addMessage({ 
        content: 'Not connected to MCP server. Please connect first.', 
        role: 'assistant' 
      });
      return;
    }

    setLoading(true);
    
    try {
      // Add assistant message placeholder
      addMessage({ 
        content: 'Thinking...', 
        role: 'assistant',
        isLoading: true 
      });

      // TODO: Integrate with AI API for natural language processing
      // For now, just echo back
      const response = `I received: "${content}". MCP server is connected and ready.`;
      
      // Update the last message
      set((state) => ({
        messages: state.messages.map((msg, index) => 
          index === state.messages.length - 1 
            ? { ...msg, content: response, isLoading: false }
            : msg
        ),
      }));

    } catch (error) {
      addMessage({ 
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`, 
        role: 'assistant' 
      });
    } finally {
      setLoading(false);
    }
  },

  setTasks: (tasks) => set({ tasks }),
  setProjects: (projects) => set({ projects }),
}));
