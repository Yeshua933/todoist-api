import axios, { AxiosInstance } from 'axios';
import { 
  TodoistTask, 
  TodoistProject, 
  TodoistSection, 
  TodoistLabel,
  CreateTaskRequest,
  UpdateTaskRequest
} from '../types/index.js';

export class TodoistAPI {
  private client: AxiosInstance;
  private token: string;

  constructor(token: string) {
    this.token = token;
    this.client = axios.create({
      baseURL: 'https://api.todoist.com/rest/v2',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          throw new Error('Authentication failed. Please check your Todoist API token.');
        }
        if (error.response?.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later.');
        }
        throw new Error(`Todoist API error: ${error.response?.data?.error || error.message}`);
      }
    );
  }

  // Task Management
  async createTask(taskData: CreateTaskRequest): Promise<TodoistTask> {
    try {
      const response = await this.client.post('/tasks', taskData);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to create task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getTask(taskId: string): Promise<TodoistTask> {
    try {
      const response = await this.client.get(`/tasks/${taskId}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateTask(taskId: string, updates: Partial<CreateTaskRequest>): Promise<TodoistTask> {
    try {
      const response = await this.client.post(`/tasks/${taskId}`, updates);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to update task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async closeTask(taskId: string): Promise<void> {
    try {
      await this.client.post(`/tasks/${taskId}/close`);
    } catch (error) {
      throw new Error(`Failed to close task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async deleteTask(taskId: string): Promise<void> {
    try {
      await this.client.delete(`/tasks/${taskId}`);
    } catch (error) {
      throw new Error(`Failed to delete task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getTasks(filter?: string): Promise<TodoistTask[]> {
    try {
      const params = filter ? { filter } : {};
      const response = await this.client.get('/tasks', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get tasks: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Project Management
  async getProjects(): Promise<TodoistProject[]> {
    try {
      const response = await this.client.get('/projects');
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get projects: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getProject(projectId: string): Promise<TodoistProject> {
    try {
      const response = await this.client.get(`/projects/${projectId}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get project: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async createProject(name: string, color?: string, parentId?: string): Promise<TodoistProject> {
    try {
      const projectData: any = { name };
      if (color) projectData.color = color;
      if (parentId) projectData.parent_id = parentId;

      const response = await this.client.post('/projects', projectData);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to create project: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Section Management
  async getSections(projectId?: string): Promise<TodoistSection[]> {
    try {
      const params = projectId ? { project_id: projectId } : {};
      const response = await this.client.get('/sections', { params });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get sections: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Label Management
  async getLabels(): Promise<TodoistLabel[]> {
    try {
      const response = await this.client.get('/labels');
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get labels: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Search functionality
  async searchTasks(query: string): Promise<TodoistTask[]> {
    try {
      const response = await this.client.get('/tasks/search', {
        params: { q: query }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to search tasks: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Utility methods
  async getInboxProject(): Promise<TodoistProject | null> {
    try {
      const projects = await this.getProjects();
      return projects.find(p => p.is_inbox_project) || null;
    } catch (error) {
      throw new Error(`Failed to get inbox project: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async findProjectByName(name: string): Promise<TodoistProject | null> {
    try {
      const projects = await this.getProjects();
      const normalizedName = name.toLowerCase().trim();
      return projects.find(p => 
        p.name.toLowerCase().includes(normalizedName) || 
        normalizedName.includes(p.name.toLowerCase())
      ) || null;
    } catch (error) {
      throw new Error(`Failed to find project by name: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async findTaskByContent(content: string, projectId?: string): Promise<TodoistTask[]> {
    try {
      const tasks = await this.getTasks();
      const normalizedContent = content.toLowerCase().trim();
      
      let filteredTasks = tasks.filter(task => 
        task.content.toLowerCase().includes(normalizedContent)
      );

      if (projectId) {
        filteredTasks = filteredTasks.filter(task => task.project_id === projectId);
      }

      return filteredTasks;
    } catch (error) {
      throw new Error(`Failed to find task by content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
