import TodoistAPI from '../services/todoist-api';
import DateTracker from '../utils/date-tracker';
import helpers from '../utils/helpers';

class TrackerCommand {
  private api: TodoistAPI;
  private dateTracker: DateTracker;

  constructor() {
    this.api = new TodoistAPI();
    this.dateTracker = new DateTracker();
  }

  async execute(args: string[]): Promise<void> {
    if (args.length === 0) {
      this.showHelp();
      return;
    }

    const action = args[0].toLowerCase();

    switch (action) {
      case 'init':
        await this.initializeTracker();
        break;
      case 'update':
        await this.updateProgress(args);
        break;
      case 'report':
        this.showProgressReport();
        break;
      case 'status':
        await this.showCurrentStatus();
        break;
      default:
        console.log('❌ Unknown action. Use: init, update, report, or status');
        this.showHelp();
    }
  }

  private async initializeTracker(): Promise<void> {
    try {
      console.log('🔄 Fetching current task data...');
      const tasks = await this.api.getTasks();
      const overdueTasks = tasks.filter(task => task.due && helpers.isOverdue(task.due.date));
      
      this.dateTracker.initializeTracker(tasks.length, overdueTasks.length);
      
      console.log('\n✅ Date tracker initialized successfully!');
      console.log('📅 You can now track your progress over time.');
      console.log('💡 Use "tracker update" to record daily progress');
      console.log('💡 Use "tracker report" to see your progress history');
      
    } catch (error: any) {
      console.error('❌ Error initializing tracker:', error.message);
    }
  }

  private async updateProgress(args: string[]): Promise<void> {
    try {
      console.log('🔄 Fetching current task data...');
      const tasks = await this.api.getTasks();
      const overdueTasks = tasks.filter(task => task.due && helpers.isOverdue(task.due.date));
      
      // For now, we'll estimate completed tasks (in a real system, you'd track this)
      const completedToday = 0; // This would be tracked separately
      const notes = args.slice(1).join(' ') || '';
      
      this.dateTracker.updateProgress(tasks.length, overdueTasks.length, completedToday, notes);
      
      console.log('\n✅ Progress updated successfully!');
      
    } catch (error: any) {
      console.error('❌ Error updating progress:', error.message);
    }
  }

  private showProgressReport(): void {
    this.dateTracker.showProgressReport();
  }

  private async showCurrentStatus(): Promise<void> {
    try {
      console.log('🔄 Fetching current status...');
      const tasks = await this.api.getTasks();
      const overdueTasks = tasks.filter(task => task.due && helpers.isOverdue(task.due.date));
      const todayTasks = tasks.filter(task => task.due && helpers.isToday(task.due.date));
      
      console.log('\n📊 CURRENT STATUS');
      console.log('────────────────────────────────────────────');
      console.log(`📅 Date: ${new Date().toISOString().split('T')[0]}`);
      console.log(`📋 Total Tasks: ${tasks.length}`);
      console.log(`🚨 Overdue Tasks: ${overdueTasks.length}`);
      console.log(`📌 Today's Tasks: ${todayTasks.length}`);
      
      if (todayTasks.length > 0) {
        console.log('\n📌 Today\'s Tasks:');
        todayTasks.slice(0, 5).forEach((task, index) => {
          const priority = this.getPriorityEmoji(task.priority);
          console.log(`   ${index + 1}. ${priority} ${task.content}`);
        });
        if (todayTasks.length > 5) {
          console.log(`   ... and ${todayTasks.length - 5} more`);
        }
      }
      
      if (overdueTasks.length > 0) {
        console.log('\n🚨 Most Urgent Overdue:');
        overdueTasks.slice(0, 3).forEach((task, index) => {
          const priority = this.getPriorityEmoji(task.priority);
          const project = task.project_name || 'Inbox';
          console.log(`   ${index + 1}. ${priority} ${task.content} [${project}]`);
        });
        if (overdueTasks.length > 3) {
          console.log(`   ... and ${overdueTasks.length - 3} more overdue`);
        }
      }
      
    } catch (error: any) {
      console.error('❌ Error getting current status:', error.message);
    }
  }

  private getPriorityEmoji(priority: number): string {
    const priorityMap: { [key: number]: string } = {
      1: '🔴',
      2: '🟡', 
      3: '🟢',
      4: '⚪'
    };
    return priorityMap[priority] || '⚪';
  }

  showHelp(): void {
    console.log('\n📅 TRACKER COMMAND HELP');
    console.log('────────────────────────────────────────────');
    console.log('Usage: node dist/index.js tracker <action>');
    console.log('');
    console.log('Actions:');
    console.log('  init     - Initialize the date tracker with current task counts');
    console.log('  update   - Update progress with current task data');
    console.log('  report   - Show progress report and history');
    console.log('  status   - Show current task status');
    console.log('');
    console.log('Examples:');
    console.log('  node dist/index.js tracker init');
    console.log('  node dist/index.js tracker update "Completed 3 tasks today"');
    console.log('  node dist/index.js tracker report');
    console.log('  node dist/index.js tracker status');
  }
}

export default TrackerCommand; 