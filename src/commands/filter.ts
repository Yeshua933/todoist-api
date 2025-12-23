import TodoistAPI from '../services/todoist-api';
import ProjectFilter from '../utils/project-filter';
import helpers from '../utils/helpers';

class FilterCommand {
  private api: TodoistAPI;
  private projectFilter: ProjectFilter;

  constructor() {
    this.api = new TodoistAPI();
    this.projectFilter = new ProjectFilter();
  }

  async execute(args: string[]): Promise<void> {
    if (args.length === 0) {
      this.showHelp();
      return;
    }

    const action = args[0].toLowerCase();

    switch (action) {
      case 'hide':
        await this.hideProjects(args.slice(1));
        break;
      case 'show':
        await this.showProjects(args.slice(1));
        break;
      case 'seasonal':
        await this.toggleSeasonal();
        break;
      case 'config':
        this.showConfig();
        break;
      case 'list':
        await this.listFilteredTasks();
        break;
      case 'cache':
        await this.updateCacheWithFilter();
        break;
      default:
        console.log('❌ Unknown action. Use: hide, show, seasonal, config, list, or cache');
        this.showHelp();
    }
  }

  private async hideProjects(projects: string[]): Promise<void> {
    if (projects.length === 0) {
      console.log('❌ Please specify projects to hide');
      console.log('Example: node dist/index.js filter hide "Christmas" "Thanksgiving"');
      return;
    }

    this.projectFilter.hideProjects(projects);
    
    console.log('\n📊 Impact on your task count:');
    await this.showTaskCountImpact();
  }

  private async showProjects(projects: string[]): Promise<void> {
    if (projects.length === 0) {
      console.log('❌ Please specify projects to show');
      console.log('Example: node dist/index.js filter show "Christmas"');
      return;
    }

    this.projectFilter.showProjects(projects);
    
    console.log('\n📊 Impact on your task count:');
    await this.showTaskCountImpact();
  }

  private async toggleSeasonal(): Promise<void> {
    this.projectFilter.toggleSeasonalProjects();
    
    console.log('\n📊 Impact on your task count:');
    await this.showTaskCountImpact();
  }

  private showConfig(): void {
    this.projectFilter.showConfig();
  }

  private async listFilteredTasks(): Promise<void> {
    try {
      console.log('🔄 Fetching tasks with current filters...');
      const allTasks = await this.api.getTasksWithProjects();
      
      // Debug: Show what we're filtering
      const hiddenProjectIds = this.projectFilter.getHiddenProjectIds() || [];
      const projectMappings = this.projectFilter.getProjectMappings() || {};
      console.log('🔍 Debug: Hidden project IDs:', hiddenProjectIds);
      console.log('🔍 Debug: Project mappings:', projectMappings);
      
      // Debug: Show all unique project names in tasks
      const allProjectNames = [...new Set(allTasks.map(task => task.project_name || 'Inbox'))];
      console.log('🔍 Debug: All project names found:', allProjectNames);
      
      // Count tasks that should be hidden using project IDs
      const tasksToHide = allTasks.filter(task => {
        const projectId = task.project_id?.toString();
        return projectId ? hiddenProjectIds.includes(projectId) : false;
      });
      console.log(`🔍 Debug: Tasks that should be hidden: ${tasksToHide.length}`);
      console.log(`🔍 Debug: Hidden project IDs:`, hiddenProjectIds);
      
      // Debug: Show some examples of tasks that should be hidden
      if (tasksToHide.length > 0) {
        console.log('🔍 Debug: Examples of tasks that should be hidden:');
        tasksToHide.slice(0, 3).forEach(task => {
          console.log(`   - ${task.content} [${task.project_name || 'Inbox'}] (ID: ${task.project_id})`);
        });
      }
      
      const filteredTasks = this.projectFilter.filterTasks(allTasks);
      console.log(`🔍 Debug: Tasks after filtering: ${filteredTasks.length}`);
      
      console.log(`\n📋 FILTERED TASKS (${filteredTasks.length} of ${allTasks.length} total)`);
      console.log('────────────────────────────────────────────');
      
      if (filteredTasks.length === 0) {
        console.log('📭 No tasks visible with current filters');
        console.log('💡 Try: node dist/index.js filter show "project_name"');
        return;
      }

      filteredTasks.slice(0, 20).forEach((task, index) => {
        const status = task.completed ? '✅' : helpers.isOverdue(task.due) ? '🚨' : '⏳';
        const priority = this.getPriorityEmoji(task.priority);
        const project = task.project_name || 'Inbox';
        const dueInfo = task.due?.date ? ` (${task.due.date})` : '';
        
        console.log(`${index + 1}. ${status} ${priority} ${task.content} [${project}]${dueInfo}`);
      });

      if (filteredTasks.length > 20) {
        console.log(`\n... and ${filteredTasks.length - 20} more tasks`);
      }

      // Show project breakdown
      const projectCounts: { [key: string]: number } = {};
      filteredTasks.forEach(task => {
        const project = task.project_name || 'Inbox';
        projectCounts[project] = (projectCounts[project] || 0) + 1;
      });

      console.log('\n📊 VISIBLE PROJECTS:');
      Object.entries(projectCounts)
        .sort(([,a], [,b]) => b - a)
        .forEach(([project, count]) => {
          console.log(`   ${project}: ${count} tasks`);
        });

      // Show what was hidden
      if (tasksToHide.length > 0) {
        console.log('\n🚫 HIDDEN PROJECTS:');
        const hiddenProjectCounts: { [key: string]: number } = {};
        tasksToHide.forEach(task => {
          const project = task.project_name || 'Inbox';
          hiddenProjectCounts[project] = (hiddenProjectCounts[project] || 0) + 1;
        });
        
        Object.entries(hiddenProjectCounts)
          .sort(([,a], [,b]) => b - a)
          .forEach(([project, count]) => {
            console.log(`   ${project}: ${count} tasks (hidden)`);
          });
      }

    } catch (error: any) {
      console.error('❌ Error listing filtered tasks:', error.message);
    }
  }

  private async updateCacheWithFilter(): Promise<void> {
    try {
      console.log('🔄 Updating cache with filtered tasks...');
      const allTasks = await this.api.getTasksWithProjects();
      const filteredTasks = this.projectFilter.filterTasks(allTasks);
      
      // Import CacheManager dynamically to avoid circular dependency
      const { default: CacheManager } = await import('../utils/cache-manager');
      const cacheManager = new CacheManager();
      
      await cacheManager.saveTaskSnapshot(filteredTasks);
      
      console.log(`✅ Cache updated with ${filteredTasks.length} filtered tasks`);
      console.log(`📊 Reduced from ${allTasks.length} to ${filteredTasks.length} tasks`);
      
    } catch (error: any) {
      console.error('❌ Error updating cache:', error.message);
    }
  }

  private async showTaskCountImpact(): Promise<void> {
    try {
      const allTasks = await this.api.getTasksWithProjects();
      const filteredTasks = this.projectFilter.filterTasks(allTasks);
      
      const hiddenProjectIds = this.projectFilter.getHiddenProjectIds();
      const hiddenCount = allTasks.filter(task => {
        const projectId = task.project_id?.toString();
        return projectId ? hiddenProjectIds.includes(projectId) : false;
      }).length;
      
      console.log(`📊 Total tasks: ${allTasks.length}`);
      console.log(`👁️  Visible tasks: ${filteredTasks.length}`);
      console.log(`🚫 Hidden tasks: ${hiddenCount}`);
      console.log(`📈 Reduction: ${Math.round((hiddenCount / allTasks.length) * 100)}%`);
      
    } catch (error: any) {
      console.error('❌ Error calculating impact:', error.message);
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
    console.log('\n🔍 FILTER COMMAND HELP');
    console.log('────────────────────────────────────────────');
    console.log('Usage: node dist/index.js filter <action> [projects...]');
    console.log('');
    console.log('Actions:');
    console.log('  hide <projects>     - Hide specific projects from view');
    console.log('  show <projects>     - Show specific projects');
    console.log('  seasonal            - Toggle seasonal projects (Christmas, etc.)');
    console.log('  config              - Show current filter configuration');
    console.log('  list                - List tasks with current filters');
    console.log('  cache               - Update cache with filtered tasks');
    console.log('');
    console.log('Examples:');
    console.log('  node dist/index.js filter hide "Christmas" "Thanksgiving"');
    console.log('  node dist/index.js filter show "Christmas"');
    console.log('  node dist/index.js filter seasonal');
    console.log('  node dist/index.js filter list');
    console.log('  node dist/index.js filter cache');
    console.log('');
    console.log('💡 Perfect for hiding seasonal projects when not relevant!');
  }
}

export default FilterCommand;