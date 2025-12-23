import TodoistAPI from '../services/todoist-api';
import helpers from '../utils/helpers';
import { TodoistTask } from '../types';

class DailyWorkflowCommand {
  private api: TodoistAPI;

  constructor() {
    this.api = new TodoistAPI();
  }

  async execute(_args: string[]): Promise<void> {
    try {
      console.log(helpers.colorize('\n🌅 Daily Workflow - Task Overview', 'cyan'));
      console.log('─'.repeat(80));

      const tasks = await this.api.getTasksWithProjects();
      
      // Get different task categories
      const overdueTasks = helpers.filterTasksByDate(tasks, 'overdue');
      const todayTasks = helpers.filterTasksByDate(tasks, 'today');
      const highPriorityTasks = helpers.filterTasksByPriority(tasks, 1);
      const workTasks = helpers.filterTasksByProject(tasks, 'Work');
      const cleaningTasks = helpers.filterTasksByProject(tasks, 'Cleaning');

      // Display summary
      this.displaySummary(tasks, overdueTasks, todayTasks, highPriorityTasks);
      
      // Display priority sections
      if (overdueTasks.length > 0) {
        this.displaySection('🚨 OVERDUE TASKS', overdueTasks.slice(0, 5));
      }
      
      if (todayTasks.length > 0) {
        this.displaySection('📅 TODAY\'S TASKS', todayTasks.slice(0, 5));
      }
      
      if (highPriorityTasks.length > 0) {
        this.displaySection('🔴 HIGH PRIORITY', highPriorityTasks.slice(0, 5));
      }
      
      if (workTasks.length > 0) {
        this.displaySection('💼 WORK TASKS', workTasks.slice(0, 5));
      }
      
      if (cleaningTasks.length > 0) {
        this.displaySection('🧹 CLEANING TASKS', cleaningTasks.slice(0, 5));
      }

      // Show quick actions
      this.showQuickActions();
      
    } catch (error: any) {
      console.error(helpers.colorize(`❌ Error in daily workflow: ${error.message}`, 'red'));
    }
  }

  private displaySummary(
    allTasks: TodoistTask[], 
    overdue: TodoistTask[], 
    today: TodoistTask[], 
    highPriority: TodoistTask[]
  ): void {
    console.log(helpers.colorize('\n📊 DAILY SUMMARY:', 'green'));
    console.log(`   Total Tasks: ${allTasks.length}`);
    console.log(`   Overdue: ${overdue.length}`);
    console.log(`   Due Today: ${today.length}`);
    console.log(`   High Priority: ${highPriority.length}`);
    console.log('');
  }

  private displaySection(title: string, tasks: TodoistTask[]): void {
    if (tasks.length === 0) return;
    
    console.log(helpers.colorize(`\n${title} (${tasks.length}):`, 'yellow'));
    console.log('─'.repeat(60));
    
    tasks.forEach((task, index) => {
      const number = helpers.colorize(`${index + 1}.`, 'blue');
      const priority = helpers.formatPriority(task.priority);
      const dueDate = task.due ? helpers.formatDueDate(task.due) : '';
      const project = task.project_name ? `[${task.project_name}]` : '';
      
      console.log(`${number} ${task.content}`);
      console.log(`   ${priority} ${dueDate} ${project} ID: ${task.id}`);
      console.log('');
    });
  }

  private showQuickActions(): void {
    console.log(helpers.colorize('\n⚡ QUICK ACTIONS:', 'cyan'));
    console.log('  node dist/index.js list --overdue --limit 10');
    console.log('  node dist/index.js list --today');
    console.log('  node dist/index.js list --project "Work"');
    console.log('  node dist/index.js add "New task" --high --today');
    console.log('  node dist/index.js complete <task_id>');
    console.log('');
    console.log(helpers.colorize('💡 Focus on overdue tasks first, then today\'s tasks!', 'green'));
  }

  showHelp(): void {
    console.log(helpers.colorize('\n🌅 Daily Workflow Command Usage:', 'cyan'));
    console.log('  node dist/index.js daily');
    console.log('\nThis command provides:');
    console.log('  • Summary of all tasks');
    console.log('  • Overdue tasks (priority)');
    console.log('  • Today\'s tasks');
    console.log('  • High priority tasks');
    console.log('  • Work and cleaning tasks');
    console.log('  • Quick action suggestions');
  }
}

export default DailyWorkflowCommand; 