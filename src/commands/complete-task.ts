import TodoistAPI from '../services/todoist-api';
import helpers from '../utils/helpers';
import { TodoistTask } from '../types';

class CompleteTaskCommand {
  private api: TodoistAPI;

  constructor() {
    this.api = new TodoistAPI();
  }

  async execute(args: string[]): Promise<void> {
    try {
      if (args.length === 0) {
        console.error(helpers.colorize('❌ Please provide a task ID or search term', 'red'));
        this.showHelp();
        return;
      }

      const input = args.join(' ');
      
      // Check if input looks like IDs (numbers separated by commas)
      if (this.isTaskIds(input)) {
        await this.completeTasksByIds(input);
        return;
      }

      // Original search functionality
      console.log(helpers.colorize('🔄 Searching for tasks...', 'blue'));
      
      const tasks = await this.api.getTasksWithProjects();
      const matchingTasks = this.findMatchingTasks(tasks, input);
      
      if (matchingTasks.length === 0) {
        console.log(helpers.colorize('❌ No tasks found matching your search', 'red'));
        return;
      }

      if (matchingTasks.length === 1) {
        await this.completeTask(matchingTasks[0]);
      } else {
        await this.showTaskSelection(matchingTasks);
      }
      
    } catch (error: any) {
      console.error(helpers.colorize(`❌ Error completing task: ${error.message}`, 'red'));
    }
  }

  private findMatchingTasks(tasks: TodoistTask[], searchTerm: string): TodoistTask[] {
    const term = searchTerm.toLowerCase();
    return tasks.filter(task => 
      task.content.toLowerCase().includes(term) ||
      (task.project_name && task.project_name.toLowerCase().includes(term))
    );
  }

  private async completeTask(task: TodoistTask): Promise<void> {
    console.log(helpers.colorize(`✅ Completing task: ${task.content}`, 'green'));
    await this.api.closeTask(task.id);
    console.log(helpers.colorize('✅ Task completed successfully!', 'green'));
  }

  private async showTaskSelection(tasks: TodoistTask[]): Promise<void> {
    console.log(helpers.colorize(`\n📋 Found ${tasks.length} matching tasks:`, 'cyan'));
    
    tasks.forEach((task, index) => {
      const number = helpers.colorize(`${index + 1}.`, 'blue');
      const priority = helpers.formatPriority(task.priority);
      const project = task.project_name ? `[${task.project_name}]` : '';
      
      console.log(`${number} ${task.content}`);
      console.log(`   ${priority} ${project} ID: ${task.id}`);
      console.log('');
    });

    console.log(helpers.colorize('💡 Tip: Use the task ID for exact matching', 'yellow'));
    console.log(helpers.colorize('   Example: node dist/index.js complete 9388300628', 'yellow'));
  }

  private isTaskIds(input: string): boolean {
    // Check if input contains only numbers and commas
    const idPattern = /^[\d,\s]+$/;
    return idPattern.test(input);
  }

  private async completeTasksByIds(input: string): Promise<void> {
    const ids = input.split(',').map(id => id.trim()).filter(id => id.length > 0);
    
    if (ids.length === 0) {
      console.log(helpers.colorize('❌ No valid task IDs provided', 'red'));
      return;
    }

    console.log(helpers.colorize(`🔄 Completing ${ids.length} task(s) by ID...`, 'blue'));
    
    const tasks = await this.api.getTasksWithProjects();
    const tasksToComplete = tasks.filter(task => ids.includes(task.id.toString()));
    
    if (tasksToComplete.length === 0) {
      console.log(helpers.colorize('❌ No tasks found with the provided IDs', 'red'));
      return;
    }

    console.log(helpers.colorize(`📋 Found ${tasksToComplete.length} task(s) to complete:`, 'cyan'));
    
    for (const task of tasksToComplete) {
      console.log(helpers.colorize(`✅ Completing: ${task.content}`, 'green'));
      await this.api.closeTask(task.id);
    }
    
    console.log(helpers.colorize(`✅ Successfully completed ${tasksToComplete.length} task(s)!`, 'green'));
  }

  showHelp(): void {
    console.log(helpers.colorize('\n✅ Complete Task Command Usage:', 'cyan'));
    console.log('  node dist/index.js complete <search_term>');
    console.log('  node dist/index.js complete <task_id>');
    console.log('  node dist/index.js complete <id1,id2,id3>');
    console.log('\nExamples:');
    console.log('  node dist/index.js complete "Review project"');
    console.log('  node dist/index.js complete 9388300628');
    console.log('  node dist/index.js complete 9388300628,9388300127,9388299461');
    console.log('  node dist/index.js complete Work');
  }
}

export default CompleteTaskCommand; 