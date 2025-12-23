import { TodoistAPI } from '../services/todoist-api.js';
import { DateParser } from '../utils/date-parser.js';
import { MCPTool, CreateTaskRequest, Priority, PRIORITY_MAP } from '../types/index.js';

export class TodoistTools {
  private todoist: TodoistAPI;
  private dateParser: DateParser;

  constructor(todoistToken: string) {
    this.todoist = new TodoistAPI(todoistToken);
    this.dateParser = new DateParser();
  }

  /**
   * Get all available MCP tools
   */
  getTools(): MCPTool[] {
    return [
      this.createTaskTool(),
      this.listTasksTool(),
      this.completeTaskTool(),
      this.updateTaskTool(),
      this.deleteTaskTool(),
      this.listProjectsTool(),
      this.createProjectTool(),
      this.searchTasksTool(),
      this.getTaskTool()
    ];
  }

  private createTaskTool(): MCPTool {
    return {
      name: 'todoist.create_task',
      description: 'Create a new task in Todoist with content, due date, project, priority, and labels',
      inputSchema: {
        type: 'object',
        properties: {
          content: { type: 'string', description: 'Task content/description' },
          due: { type: 'string', description: 'Due date (natural language like "tomorrow 5pm" or "next Friday")' },
          project: { type: 'string', description: 'Project name (will be fuzzy matched)' },
          priority: { type: 'string', description: 'Priority: urgent, high, normal, or low' },
          labels: { type: 'array', items: { type: 'string' }, description: 'Array of label names' },
          description: { type: 'string', description: 'Additional task description' },
          section: { type: 'string', description: 'Section name within the project' }
        },
        required: ['content']
      },
      handler: async (params: any) => {
        try {
          const taskData: CreateTaskRequest = {
            content: params.content
          };

          // Handle due date
          if (params.due) {
            const parsedDate = this.dateParser.parseDate(params.due);
            if (parsedDate.isRecurring) {
              taskData.due_string = parsedDate.recurringPattern;
            } else {
              taskData.due_datetime = parsedDate.iso;
            }
          }

          // Handle project
          if (params.project) {
            const project = await this.todoist.findProjectByName(params.project);
            if (project) {
              taskData.project_id = project.id;
            } else {
              throw new Error(`Project "${params.project}" not found`);
            }
          }

          // Handle priority
          if (params.priority) {
            const priority = params.priority.toLowerCase() as Priority;
            if (PRIORITY_MAP[priority]) {
              taskData.priority = PRIORITY_MAP[priority];
            } else {
              throw new Error(`Invalid priority: ${params.priority}. Use: urgent, high, normal, or low`);
            }
          }

          // Handle labels
          if (params.labels && Array.isArray(params.labels)) {
            taskData.labels = params.labels.map((label: string) => 
              label.toLowerCase().replace(/\s+/g, '-')
            );
          }

          // Handle description
          if (params.description) {
            taskData.description = params.description;
          }

          // Handle section
          if (params.section && taskData.project_id) {
            const sections = await this.todoist.getSections(taskData.project_id);
            const section = sections.find(s => 
              s.name.toLowerCase().includes(params.section.toLowerCase())
            );
            if (section) {
              taskData.section_id = section.id;
            }
          }

          const task = await this.todoist.createTask(taskData);
          
          // Format response
          const projectName = taskData.project_id ? 
            (await this.todoist.getProject(taskData.project_id)).name : 'Inbox';
          
          const priorityText = task.priority === 1 ? 'P1' : 
                             task.priority === 2 ? 'P2' : 
                             task.priority === 3 ? 'P3' : 'P4';

          const dueText = params.due ? 
            `(due: ${this.dateParser.formatDisplayDate(task.due_datetime || task.due_date || '')})` : '';

          return {
            success: true,
            task: {
              id: task.id,
              content: task.content,
              project: projectName,
              priority: priorityText,
              due: dueText,
              labels: task.labels
            },
            message: `Added: "${task.content}" ${dueText} [${priorityText}] #${projectName}`
          };
        } catch (error) {
          throw new Error(`Failed to create task: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    };
  }

  private listTasksTool(): MCPTool {
    return {
      name: 'todoist.list_tasks',
      description: 'List tasks with optional filtering by project, due date, or search query',
      inputSchema: {
        type: 'object',
        properties: {
          filter: { type: 'string', description: 'Todoist filter string (e.g., "##ProjectName", "due: today")' },
          project: { type: 'string', description: 'Project name to filter by' },
          limit: { type: 'number', description: 'Maximum number of tasks to return', default: 25 }
        }
      },
      handler: async (params: any) => {
        try {
          let filter = params.filter || '';
          
          if (params.project && !filter.includes('##')) {
            const project = await this.todoist.findProjectByName(params.project);
            if (project) {
              filter = filter ? `${filter} & ##${project.name}` : `##${project.name}`;
            }
          }

          const tasks = await this.todoist.getTasks(filter);
          const limitedTasks = params.limit ? tasks.slice(0, params.limit) : tasks;

          const formattedTasks = await Promise.all(
            limitedTasks.map(async (task) => {
              const project = task.project_id ? 
                (await this.todoist.getProject(task.project_id)).name : 'Inbox';
              
              const priority = task.priority === 1 ? 'P1' : 
                             task.priority === 2 ? 'P2' : 
                             task.priority === 3 ? 'P3' : 'P4';

              const due = task.due_datetime || task.due_date ? 
                `(due: ${this.dateParser.formatDisplayDate(task.due_datetime || task.due_date || '')})` : '';

              return {
                id: task.id,
                content: task.content,
                project,
                priority,
                due,
                labels: task.labels
              };
            })
          );

          return {
            success: true,
            tasks: formattedTasks,
            count: formattedTasks.length,
            total: tasks.length
          };
        } catch (error) {
          throw new Error(`Failed to list tasks: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    };
  }

  private completeTaskTool(): MCPTool {
    return {
      name: 'todoist.complete_task',
      description: 'Mark a task as completed by ID or search for it by content',
      inputSchema: {
        type: 'object',
        properties: {
          task_id: { type: 'string', description: 'Task ID to complete' },
          content: { type: 'string', description: 'Task content to search for (if task_id not provided)' },
          project: { type: 'string', description: 'Project name to narrow search (optional)' }
        },
        oneOf: [
          { required: ['task_id'] },
          { required: ['content'] }
        ]
      },
      handler: async (params: any) => {
        try {
          let taskId = params.task_id;

          if (!taskId && params.content) {
            // Search for task by content
            const tasks = await this.todoist.findTaskByContent(
              params.content, 
              params.project ? (await this.todoist.findProjectByName(params.project))?.id : undefined
            );

            if (tasks.length === 0) {
              throw new Error(`No task found matching "${params.content}"`);
            }

            if (tasks.length > 1) {
              return {
                success: false,
                error: 'Multiple tasks found',
                tasks: tasks.slice(0, 3).map(t => ({
                  id: t.id,
                  content: t.content,
                  project: t.project_id ? 'Unknown' : 'Unknown'
                })),
                message: 'Multiple tasks found. Please specify which one or provide the task ID.'
              };
            }

            taskId = tasks[0].id;
          }

          await this.todoist.closeTask(taskId);
          const task = await this.todoist.getTask(taskId);

          return {
            success: true,
            message: `Completed: "${task.content}"`,
            task: {
              id: task.id,
              content: task.content
            }
          };
        } catch (error) {
          throw new Error(`Failed to complete task: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    };
  }

  private updateTaskTool(): MCPTool {
    return {
      name: 'todoist.update_task',
      description: 'Update an existing task with new content, due date, priority, or other fields',
      inputSchema: {
        type: 'object',
        properties: {
          task_id: { type: 'string', description: 'Task ID to update' },
          content: { type: 'string', description: 'New task content' },
          due: { type: 'string', description: 'New due date (natural language)' },
          priority: { type: 'string', description: 'New priority: urgent, high, normal, or low' },
          labels: { type: 'array', items: { type: 'string' }, description: 'New array of label names' },
          description: { type: 'string', description: 'New task description' }
        },
        required: ['task_id']
      },
      handler: async (params: any) => {
        try {
          const updates: any = {};

          if (params.content) updates.content = params.content;
          if (params.description) updates.description = params.description;
          if (params.labels) {
            updates.labels = params.labels.map((label: string) => 
              label.toLowerCase().replace(/\s+/g, '-')
            );
          }
          if (params.priority) {
            const priority = params.priority.toLowerCase() as Priority;
            if (PRIORITY_MAP[priority]) {
              updates.priority = PRIORITY_MAP[priority];
            } else {
              throw new Error(`Invalid priority: ${params.priority}`);
            }
          }
          if (params.due) {
            const parsedDate = this.dateParser.parseDate(params.due);
            if (parsedDate.isRecurring) {
              updates.due_string = parsedDate.recurringPattern;
            } else {
              updates.due_datetime = parsedDate.iso;
            }
          }

          const updatedTask = await this.todoist.updateTask(params.task_id, updates);
          
          const priorityText = updatedTask.priority === 1 ? 'P1' : 
                             updatedTask.priority === 2 ? 'P2' : 
                             updatedTask.priority === 3 ? 'P3' : 'P4';

          const dueText = params.due ? 
            `(due: ${this.dateParser.formatDisplayDate(updatedTask.due_datetime || updatedTask.due_date || '')})` : '';

          return {
            success: true,
            message: `Updated: "${updatedTask.content}" ${dueText} [${priorityText}]`,
            task: {
              id: updatedTask.id,
              content: updatedTask.content,
              priority: priorityText,
              due: dueText
            }
          };
        } catch (error) {
          throw new Error(`Failed to update task: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    };
  }

  private deleteTaskTool(): MCPTool {
    return {
      name: 'todoist.delete_task',
      description: 'Delete a task by ID',
      inputSchema: {
        type: 'object',
        properties: {
          task_id: { type: 'string', description: 'Task ID to delete' }
        },
        required: ['task_id']
      },
      handler: async (params: any) => {
        try {
          const task = await this.todoist.getTask(params.task_id);
          await this.todoist.deleteTask(params.task_id);

          return {
            success: true,
            message: `Deleted: "${task.content}"`,
            task: {
              id: task.id,
              content: task.content
            }
          };
        } catch (error) {
          throw new Error(`Failed to delete task: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    };
  }

  private listProjectsTool(): MCPTool {
    return {
      name: 'todoist.list_projects',
      description: 'List all projects in Todoist',
      inputSchema: {
        type: 'object',
        properties: {}
      },
      handler: async () => {
        try {
          const projects = await this.todoist.getProjects();
          
          return {
            success: true,
            projects: projects.map(p => ({
              id: p.id,
              name: p.name,
              color: p.color,
              is_inbox: p.is_inbox_project,
              is_favorite: p.is_favorite
            })),
            count: projects.length
          };
        } catch (error) {
          throw new Error(`Failed to list projects: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    };
  }

  private createProjectTool(): MCPTool {
    return {
      name: 'todoist.create_project',
      description: 'Create a new project in Todoist',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Project name' },
          color: { type: 'string', description: 'Project color (hex code)' },
          parent: { type: 'string', description: 'Parent project name (optional)' }
        },
        required: ['name']
      },
      handler: async (params: any) => {
        try {
          let parentId: string | undefined;
          
          if (params.parent) {
            const parentProject = await this.todoist.findProjectByName(params.parent);
            if (parentProject) {
              parentId = parentProject.id;
            }
          }

          const project = await this.todoist.createProject(params.name, params.color, parentId);

          return {
            success: true,
            message: `Created project: "${project.name}"`,
            project: {
              id: project.id,
              name: project.name,
              color: project.color,
              parent_id: project.parent_id
            }
          };
        } catch (error) {
          throw new Error(`Failed to create project: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    };
  }

  private searchTasksTool(): MCPTool {
    return {
      name: 'todoist.search_tasks',
      description: 'Search tasks using Todoist search query',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query string' },
          limit: { type: 'number', description: 'Maximum number of results', default: 25 }
        },
        required: ['query']
      },
      handler: async (params: any) => {
        try {
          const tasks = await this.todoist.searchTasks(params.query);
          const limitedTasks = params.limit ? tasks.slice(0, params.limit) : tasks;

          const formattedTasks = await Promise.all(
            limitedTasks.map(async (task) => {
              const project = task.project_id ? 
                (await this.todoist.getProject(task.project_id)).name : 'Inbox';
              
              const priority = task.priority === 1 ? 'P1' : 
                             task.priority === 2 ? 'P2' : 
                             task.priority === 3 ? 'P3' : 'P4';

              const due = task.due_datetime || task.due_date ? 
                `(due: ${this.dateParser.formatDisplayDate(task.due_datetime || task.due_date || '')})` : '';

              return {
                id: task.id,
                content: task.content,
                project,
                priority,
                due,
                labels: task.labels
              };
            })
          );

          return {
            success: true,
            tasks: formattedTasks,
            count: formattedTasks.length,
            total: tasks.length,
            query: params.query
          };
        } catch (error) {
          throw new Error(`Failed to search tasks: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    };
  }

  private getTaskTool(): MCPTool {
    return {
      name: 'todoist.get_task',
      description: 'Get detailed information about a specific task by ID',
      inputSchema: {
        type: 'object',
        properties: {
          task_id: { type: 'string', description: 'Task ID to retrieve' }
        },
        required: ['task_id']
      },
      handler: async (params: any) => {
        try {
          const task = await this.todoist.getTask(params.task_id);
          const project = task.project_id ? 
            (await this.todoist.getProject(task.project_id)).name : 'Inbox';
          
          const priority = task.priority === 1 ? 'P1' : 
                         task.priority === 2 ? 'P2' : 
                         task.priority === 3 ? 'P3' : 'P4';

          const due = task.due_datetime || task.due_date ? 
            `(due: ${this.dateParser.formatDisplayDate(task.due_datetime || task.due_date || '')})` : '';

          return {
            success: true,
            task: {
              id: task.id,
              content: task.content,
              description: task.description,
              project,
              priority,
              due,
              labels: task.labels,
              created_at: task.created_at,
              updated_at: task.updated_at,
              url: task.url
            }
          };
        } catch (error) {
          throw new Error(`Failed to get task: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    };
  }
}
