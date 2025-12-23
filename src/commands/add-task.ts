import TodoistAPI from '../services/todoist-api';
import helpers from '../utils/helpers';
import { TaskData, TodoistTask } from '../types';

class AddTaskCommand {
  private api: TodoistAPI;

  constructor() {
    this.api = new TodoistAPI();
  }

  async execute(args: string[]): Promise<void> {
    try {
      const taskData = this.parseArguments(args);
      const errors = helpers.validateTaskData(taskData);
      
      if (errors.length > 0) {
        console.error(helpers.colorize('❌ Validation errors:', 'red'));
        errors.forEach(error => console.error(`  - ${error}`));
        return;
      }

      console.log(helpers.colorize('🔄 Creating task...', 'blue'));
      const task = await this.api.createTask(taskData);
      
      console.log(helpers.colorize('✅ Task created successfully!', 'green'));
      this.displayTask(task);
      
    } catch (error: any) {
      console.error(helpers.colorize(`❌ Error creating task: ${error.message}`, 'red'));
    }
  }

  private parseArguments(args: string[]): TaskData {
    const taskData: TaskData = {
      content: '',
      priority: 4,
      project_id: undefined,
      due_date: undefined,
      labels: []
    };

    // Extract content (first argument)
    if (args.length === 0) {
      throw new Error('Task content is required');
    }

    // Handle quoted content
    let contentIndex = 0;
    if (args[0].startsWith('"') && args[0].endsWith('"')) {
      taskData.content = args[0].slice(1, -1);
      contentIndex = 1;
    } else {
      // Find where content ends and options begin
      let contentParts: string[] = [];
      for (let i = 0; i < args.length; i++) {
        if (args[i].startsWith('--') || args[i].startsWith('-')) {
          contentIndex = i;
          break;
        }
        contentParts.push(args[i]);
      }
      taskData.content = contentParts.join(' ');
      if (contentIndex === 0) contentIndex = args.length;
    }

    // Parse additional arguments
    for (let i = contentIndex; i < args.length; i++) {
      const arg = args[i];
      
      if (arg.startsWith('--priority=') || arg.startsWith('-p=')) {
        const priority = parseInt(arg.split('=')[1]);
        if ([1, 2, 3, 4].includes(priority)) {
          taskData.priority = priority;
        } else {
          throw new Error('Priority must be 1 (High), 2 (Medium), 3 (Low), or 4 (No Priority)');
        }
      } else if (arg.startsWith('--project=') || arg.startsWith('-pr=')) {
        taskData.project_name = arg.split('=')[1];
      } else if (arg.startsWith('--due=') || arg.startsWith('-d=')) {
        taskData.due_date = arg.split('=')[1];
      } else if (arg.startsWith('--labels=') || arg.startsWith('-l=')) {
        taskData.labels = arg.split('=')[1].split(',').map(label => label.trim());
      } else if (arg === '--high' || arg === '-h') {
        taskData.priority = 1;
      } else if (arg === '--medium' || arg === '-m') {
        taskData.priority = 2;
      } else if (arg === '--low' || arg === '-l') {
        taskData.priority = 3;
      } else if (arg === '--today') {
        taskData.due_date = 'today';
      } else if (arg === '--tomorrow') {
        taskData.due_date = 'tomorrow';
      }
    }

    return taskData;
  }

  private displayTask(task: TodoistTask): void {
    console.log('\n' + helpers.colorize('📝 Task Details:', 'cyan'));
    console.log(`  Content: ${task.content}`);
    console.log(`  Priority: ${helpers.formatPriority(task.priority)}`);
    console.log(`  Status: ${helpers.formatStatus(task.is_completed)}`);
    
    if (task.due) {
      console.log(`  Due: ${helpers.formatDueDate(task.due)}`);
    }
    
    if (task.project_name) {
      console.log(`  Project: ${task.project_name}`);
    }
    
    if (task.labels && task.labels.length > 0) {
      console.log(`  Labels: ${task.labels.join(', ')}`);
    }
    
    console.log(`  ID: ${task.id}`);
  }

  showHelp(): void {
    console.log(helpers.colorize('\n📝 Add Task Command Usage:', 'cyan'));
    console.log('  node index.js add "Task description" [options]');
    console.log('\nOptions:');
    console.log('  --priority=<1-4> or -p=<1-4>  Set priority (1=High, 2=Medium, 3=Low, 4=No Priority)');
    console.log('  --project=<name> or -pr=<name>  Assign to project');
    console.log('  --due=<date> or -d=<date>      Set due date (YYYY-MM-DD, "today", "tomorrow")');
    console.log('  --labels=<list> or -l=<list>   Add labels (comma-separated)');
    console.log('  --high or -h                   Set high priority');
    console.log('  --medium or -m                 Set medium priority');
    console.log('  --low or -l                    Set low priority');
    console.log('  --today                        Due today');
    console.log('  --tomorrow                     Due tomorrow');
    console.log('\nExamples:');
    console.log('  node index.js add "Review project proposal" --high --project "Work"');
    console.log('  node index.js add "Buy groceries" --due tomorrow --low');
    console.log('  node index.js add "Call mom" --today --labels "personal,urgent"');
  }
}

export default AddTaskCommand; 