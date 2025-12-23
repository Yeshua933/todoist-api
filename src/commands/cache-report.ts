import TodoistAPI from '../services/todoist-api';
import CacheManager from '../utils/cache-manager';

class CacheReportCommand {
  private api: TodoistAPI;
  private cacheManager: CacheManager;
  constructor() {
    this.api = new TodoistAPI();
    this.cacheManager = new CacheManager();
  }

  async execute(args: string[]): Promise<void> {
    if (args.length === 0) {
      this.showHelp();
      return;
    }

    const action = args[0].toLowerCase();

    switch (action) {
      case 'save':
        await this.saveSnapshot();
        break;
      case 'report':
        await this.showReport();
        break;
      case 'history':
        await this.showHistory();
        break;
      case 'tasks':
        await this.showAllTasks();
        break;
      default:
        console.log('❌ Unknown action. Use: save, report, history, or tasks');
        this.showHelp();
    }
  }

  private async saveSnapshot(): Promise<void> {
    try {
      console.log('📸 Saving task snapshot...');
      const tasks = await this.api.getTasks();
      await this.cacheManager.saveTaskSnapshot(tasks);
      console.log('✅ Task snapshot saved successfully!');
      console.log(`📊 Saved ${tasks.length} tasks to cache`);
    } catch (error: any) {
      console.error('❌ Error saving snapshot:', error.message);
    }
  }

  private async showReport(): Promise<void> {
    try {
      await this.cacheManager.showCacheReport();
    } catch (error: any) {
      console.error('❌ Error showing report:', error.message);
    }
  }

  private async showHistory(): Promise<void> {
    try {
      const history = await this.cacheManager.loadHistory();
      if (history.length === 0) {
        console.log('📋 No task history available yet.');
        console.log('💡 Run "cache save" to create your first snapshot.');
      } else {
        console.log('\n📋 TASK HISTORY');
        console.log('────────────────────────────────────────────');
        history.forEach((task, index) => {
          const status = task.status === 'completed' ? '✅' : task.status === 'overdue' ? '🚨' : '⏳';
          const priority = this.getPriorityEmoji(task.priority);
          const project = task.project || 'Inbox';
          console.log(`${index + 1}. ${status} ${priority} ${task.content} [${project}]`);
          if (task.dueDate) {
            console.log(`   📅 Due: ${task.dueDate}`);
          }
        });
      }
    } catch (error: any) {
      console.error('❌ Error showing history:', error.message);
    }
  }

  private async showAllTasks(): Promise<void> {
    try {
      const cacheData = await this.cacheManager.getCacheData();
      if (!cacheData) {
        console.log('❌ No cache data available.');
        console.log('💡 Run "cache save" to create a snapshot first.');
        return;
      }

      console.log('\n📋 ALL CACHED TASKS');
      console.log('────────────────────────────────────────────');
      console.log(`📊 Total: ${cacheData.totalTasks} tasks`);
      console.log(`🚨 Overdue: ${cacheData.overdueTasks} tasks`);
      console.log(`✅ Completed: ${cacheData.completedTasks} tasks`);
      console.log(`📅 Last Updated: ${new Date(cacheData.lastUpdated).toLocaleString()}`);
      console.log('');

      cacheData.taskHistory.forEach((task, index) => {
        const status = task.status === 'completed' ? '✅' : task.status === 'overdue' ? '🚨' : '⏳';
        const priority = this.getPriorityEmoji(task.priority);
        const project = task.project || 'Inbox';
        const dueInfo = task.dueDate ? ` (${task.dueDate})` : '';
        
        console.log(`${index + 1}. ${status} ${priority} ${task.content} [${project}]${dueInfo}`);
      });

      console.log('\n📊 SUMMARY BY PROJECT:');
      const projectCounts: { [key: string]: number } = {};
      cacheData.taskHistory.forEach(task => {
        const project = task.project || 'Inbox';
        projectCounts[project] = (projectCounts[project] || 0) + 1;
      });

      Object.entries(projectCounts)
        .sort(([,a], [,b]) => b - a)
        .forEach(([project, count]) => {
          console.log(`   ${project}: ${count} tasks`);
        });

    } catch (error: any) {
      console.error('❌ Error showing all tasks:', error.message);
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
    console.log('\n📊 CACHE COMMAND HELP');
    console.log('────────────────────────────────────────────');
    console.log('Usage: node dist/index.js cache <action>');
    console.log('');
    console.log('Actions:');
    console.log('  save     - Save current tasks to cache');
    console.log('  report   - Show analytical report');
    console.log('  history  - Show task history');
    console.log('  tasks    - Show ALL cached tasks (199 tasks)');
    console.log('');
    console.log('Examples:');
    console.log('  node dist/index.js cache save');
    console.log('  node dist/index.js cache report');
    console.log('  node dist/index.js cache tasks');
  }
}

export default CacheReportCommand; 