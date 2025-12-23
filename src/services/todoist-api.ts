import axios, { AxiosInstance } from 'axios';
import config from '../utils/config';
import helpers from '../utils/helpers';
import { 
  TodoistTask, 
  TodoistProject, 
  TodoistUser, 
  ProjectStats, 
  TaskData, 
  TaskUpdate, 
  BulkUpdateResult, 
  BulkCloseResult, 
  ConnectionTestResult 
} from '../types';

class TodoistAPI {
  private baseURL: string;
  private token: string;
  private client: AxiosInstance;

  constructor() {
    this.baseURL = 'https://api.todoist.com/rest/v2';
    this.token = config.getApiToken();
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });
  }

  // Test API connection
  async testConnection(): Promise<ConnectionTestResult> {
    try {
      // Try to get user info first
      const response = await this.client.get<TodoistUser>('/user');
      return {
        success: true,
        user: response.data
      };
    } catch (error: any) {
      // If user endpoint fails, try tasks endpoint as fallback
      try {
        await this.client.get<TodoistTask[]>('/tasks');
        return {
          success: true,
          user: { id: 'unknown', name: 'User', email: 'unknown@example.com' }
        };
      } catch (fallbackError: any) {
        return {
          success: false,
          error: `User endpoint: ${error.message}, Tasks endpoint: ${fallbackError.message}`
        };
      }
    }
  }

  // Task operations
  async getTasks(): Promise<TodoistTask[]> {
    try {
      const response = await this.client.get<TodoistTask[]>('/tasks');
      return response.data;
    } catch (error: any) {
      console.error('Error fetching tasks:', error.message);
      throw error;
    }
  }

  async createTask(taskData: TaskData): Promise<TodoistTask> {
    try {
      const errors = helpers.validateTaskData(taskData);
      if (errors.length > 0) {
        throw new Error(`Validation errors: ${errors.join(', ')}`);
      }

      const response = await this.client.post<TodoistTask>('/tasks', taskData);
      return response.data;
    } catch (error: any) {
      console.error('Error creating task:', error.message);
      throw error;
    }
  }

  async updateTask(taskId: string, updates: Partial<TaskData>): Promise<TodoistTask> {
    try {
      const response = await this.client.post<TodoistTask>(`/tasks/${taskId}`, updates);
      return response.data;
    } catch (error: any) {
      console.error('Error updating task:', error.message);
      throw error;
    }
  }

  async closeTask(taskId: string): Promise<{ success: boolean }> {
    try {
      await this.client.post(`/tasks/${taskId}/close`);
      return { success: true };
    } catch (error: any) {
      console.error('Error closing task:', error.message);
      throw error;
    }
  }

  async deleteTask(taskId: string): Promise<{ success: boolean }> {
    try {
      await this.client.delete(`/tasks/${taskId}`);
      return { success: true };
    } catch (error: any) {
      console.error('Error deleting task:', error.message);
      throw error;
    }
  }

  // Project operations
  async getProjects(): Promise<TodoistProject[]> {
    try {
      const response = await this.client.get<TodoistProject[]>('/projects');
      return response.data;
    } catch (error: any) {
      console.error('Error fetching projects:', error.message);
      throw error;
    }
  }

  async createProject(projectData: { name: string; color?: string }): Promise<TodoistProject> {
    try {
      if (!projectData.name) {
        throw new Error('Project name is required');
      }

      const response = await this.client.post<TodoistProject>('/projects', projectData);
      return response.data;
    } catch (error: any) {
      console.error('Error creating project:', error.message);
      throw error;
    }
  }

  async updateProject(projectId: string, updates: Partial<TodoistProject>): Promise<TodoistProject> {
    try {
      const response = await this.client.post<TodoistProject>(`/projects/${projectId}`, updates);
      return response.data;
    } catch (error: any) {
      console.error('Error updating project:', error.message);
      throw error;
    }
  }

  async deleteProject(projectId: string): Promise<{ success: boolean }> {
    try {
      await this.client.delete(`/projects/${projectId}`);
      return { success: true };
    } catch (error: any) {
      console.error('Error deleting project:', error.message);
      throw error;
    }
  }

  // Bulk operations
  async bulkUpdateTasks(taskUpdates: TaskUpdate[]): Promise<BulkUpdateResult[]> {
    const results: BulkUpdateResult[] = [];
    
    for (const update of taskUpdates) {
      try {
        const result = await this.updateTask(update.id, update.changes);
        results.push({ success: true, taskId: update.id, data: result });
      } catch (error: any) {
        results.push({ success: false, taskId: update.id, error: error.message });
      }
    }
    
    return results;
  }

  async bulkCloseTasks(taskIds: string[]): Promise<BulkCloseResult[]> {
    const results: BulkCloseResult[] = [];
    
    for (const taskId of taskIds) {
      try {
        await this.closeTask(taskId);
        results.push({ success: true, taskId });
      } catch (error: any) {
        results.push({ success: false, taskId, error: error.message });
      }
    }
    
    return results;
  }

  // Search and filtering
  async searchTasks(query: string): Promise<TodoistTask[]> {
    try {
      const response = await this.client.get<TodoistTask[]>('/tasks', {
        params: { q: query }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error searching tasks:', error.message);
      throw error;
    }
  }

  // Get tasks with project information
  async getTasksWithProjects(): Promise<TodoistTask[]> {
    try {
      const [tasks, projects] = await Promise.all([
        this.getTasks(),
        this.getProjects()
      ]);

      // Create a map of project IDs to names
      const projectMap: { [key: string]: string } = {};
      projects.forEach(project => {
        projectMap[project.id] = project.name;
      });

      // Add project names to tasks
      const tasksWithProjects = tasks.map(task => ({
        ...task,
        project_name: projectMap[task.project_id || ''] || 'Unknown Project'
      }));

      return tasksWithProjects;
    } catch (error: any) {
      console.error('Error fetching tasks with projects:', error.message);
      throw error;
    }
  }

  // Get project statistics
  async getProjectStats(): Promise<ProjectStats[]> {
    try {
      const tasksWithProjects = await this.getTasksWithProjects();
      const projects = await this.getProjects();
      
      const stats: ProjectStats[] = projects.map(project => {
        const projectTasks = tasksWithProjects.filter(task => task.project_id === project.id);
        const completedTasks = projectTasks.filter(task => task.is_completed);
        const progress = helpers.calculateProgress(projectTasks);
        
        return {
          id: project.id,
          name: project.name,
          total_tasks: projectTasks.length,
          completed_tasks: completedTasks.length,
          progress: progress,
          tasks: projectTasks
        };
      });

      return stats;
    } catch (error: any) {
      console.error('Error fetching project stats:', error.message);
      throw error;
    }
  }
}

export default TodoistAPI; 