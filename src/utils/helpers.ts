import * as fs from 'fs';
import * as path from 'path';
import { TodoistTask } from '../types';

class Helpers {
  // Date formatting utilities
  formatDate(date: string | Date): string {
    if (typeof date === 'string') {
      date = new Date(date);
    }
    return date.toISOString().split('T')[0];
  }

  formatDateTime(date: string | Date): string {
    if (typeof date === 'string') {
      date = new Date(date);
    }
    return date.toISOString();
  }

  isToday(date: string | Date): boolean {
    const today = new Date();
    const checkDate = new Date(date);
    return this.formatDate(today) === this.formatDate(checkDate);
  }

  isOverdue(date: string | Date): boolean {
    const today = new Date();
    const dueDate = new Date(date);
    return dueDate < today && !this.isToday(date);
  }

  // Task filtering utilities
  filterTasksByProject(tasks: TodoistTask[], projectName: string): TodoistTask[] {
    return tasks.filter(task => 
      task.project_name && task.project_name.toLowerCase() === projectName.toLowerCase()
    );
  }

  filterTasksByProjectId(tasks: TodoistTask[], projectId: string): TodoistTask[] {
    return tasks.filter(task => 
      task.project_id && task.project_id.toString() === projectId
    );
  }

  filterTasksByExcludeOptions(tasks: TodoistTask[], excludeOptions: any, debug: boolean = false): TodoistTask[] {
    return tasks.filter(task => {
      // Exclude by project names
      if (excludeOptions.projects && excludeOptions.projects.length > 0) {
        const projectName = task.project_name || '';
        if (excludeOptions.projects.some((p: string) => 
          projectName.toLowerCase() === p.toLowerCase()
        )) {
          if (debug) {
            console.log(`Excluding task "${task.content}" by project name: ${projectName}`);
          }
          return false;
        }
      }

      // Exclude by project IDs
      if (excludeOptions.projectIds && excludeOptions.projectIds.length > 0) {
        const projectId = task.project_id?.toString() || '';
        if (excludeOptions.projectIds.includes(projectId)) {
          if (debug) {
            console.log(`Excluding task "${task.content}" by project ID: ${projectId}`);
          }
          return false;
        }
      }

      // Exclude by priorities
      if (excludeOptions.priorities && excludeOptions.priorities.length > 0) {
        if (excludeOptions.priorities.includes(task.priority)) {
          if (debug) {
            console.log(`Excluding task "${task.content}" by priority: ${task.priority}`);
          }
          return false;
        }
      }

      // Exclude by keywords
      if (excludeOptions.keywords && excludeOptions.keywords.length > 0) {
        const content = task.content.toLowerCase();
        const matchingKeyword = excludeOptions.keywords.find((keyword: string) => 
          content.includes(keyword.toLowerCase())
        );
        if (matchingKeyword) {
          if (debug) {
            console.log(`Excluding task "${task.content}" by keyword: ${matchingKeyword}`);
          }
          return false;
        }
      }

      return true;
    });
  }

  filterTasksByPriority(tasks: TodoistTask[], priority: number): TodoistTask[] {
    return tasks.filter(task => task.priority === priority);
  }

  filterTasksByStatus(tasks: TodoistTask[], completed: boolean = false): TodoistTask[] {
    return tasks.filter(task => task.is_completed === completed);
  }

  filterTasksByDate(tasks: TodoistTask[], dateFilter: 'today' | 'overdue' | 'upcoming' | 'due-this-month' | 'no-due-date'): TodoistTask[] {
    const today = new Date();
    
    switch (dateFilter) {
      case 'today':
        return tasks.filter(task => task.due && this.isToday(task.due.date));
      case 'overdue':
        return tasks.filter(task => task.due && this.isOverdue(task.due.date));
      case 'upcoming':
        return tasks.filter(task => task.due && new Date(task.due.date) > today);
      case 'due-this-month':
        return this.filterTasksByDueThisMonth(tasks);
      case 'no-due-date':
        return tasks.filter(task => !task.due);
      default:
        return tasks;
    }
  }

  filterTasksByDueThisMonth(tasks: TodoistTask[]): TodoistTask[] {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    return tasks.filter(task => {
      if (!task.due) return false; // No due date = not due this month
      
      const dueDate = new Date(task.due.date);
      const dueMonth = dueDate.getMonth();
      const dueYear = dueDate.getFullYear();
      
      // Include tasks due this month OR overdue
      return (dueMonth === currentMonth && dueYear === currentYear) || this.isOverdue(task.due.date);
    });
  }

  // Data persistence utilities
  ensureDataDirectory(): string {
    const dataPath = path.join(process.cwd(), 'src', 'data');
    if (!fs.existsSync(dataPath)) {
      fs.mkdirSync(dataPath, { recursive: true });
    }
    return dataPath;
  }

  saveToFile(filePath: string, data: any): void {
    this.ensureDataDirectory();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  }

  loadFromFile<T>(filePath: string): T | null {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(content);
    }
    return null;
  }

  // Display utilities
  formatPriority(priority: number): string {
    const priorityMap: { [key: number]: string } = {
      1: '🔴 High',
      2: '🟡 Medium', 
      3: '🟢 Low',
      4: '⚪ No Priority'
    };
    return priorityMap[priority] || '⚪ No Priority';
  }

  formatStatus(completed: boolean): string {
    return completed ? '✅' : '⏳';
  }

  formatDueDate(due?: { date: string; string: string; lang: string; is_recurring: boolean }): string {
    if (!due) return 'No due date';
    
    const dueDate = new Date(due.date);
    if (this.isToday(dueDate)) {
      return 'Today';
    } else if (this.isOverdue(dueDate)) {
      return `Overdue (${this.formatDate(dueDate)})`;
    } else {
      return this.formatDate(dueDate);
    }
  }

  // Progress calculation
  calculateProgress(tasks: TodoistTask[]): number {
    if (tasks.length === 0) return 0;
    
    const completed = tasks.filter(task => task.is_completed).length;
    return Math.round((completed / tasks.length) * 100);
  }

  // Color utilities for CLI
  colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
  };

  colorize(text: string, color: keyof typeof this.colors): string {
    return `${this.colors[color]}${text}${this.colors.reset}`;
  }

  // Validation utilities
  validateTaskData(taskData: { content?: string; priority?: number }): string[] {
    const errors: string[] = [];
    
    if (!taskData.content || taskData.content.trim() === '') {
      errors.push('Task content is required');
    }
    
    if (taskData.priority && ![1, 2, 3, 4].includes(taskData.priority)) {
      errors.push('Priority must be 1 (High), 2 (Medium), 3 (Low), or 4 (No Priority)');
    }
    
    return errors;
  }
}

export default new Helpers(); 