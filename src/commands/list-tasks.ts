import TodoistAPI from '../services/todoist-api';
import helpers from '../utils/helpers';
import CacheManager from '../utils/cache-manager';
import { TodoistTask, ListTasksOptions } from '../types';

class ListTasksCommand {
  private api: TodoistAPI;
  private cacheManager: CacheManager;

  constructor() {
    this.api = new TodoistAPI();
    this.cacheManager = new CacheManager();
  }

  async execute(args: string[]): Promise<void> {
    try {
      // Check for help flag first
      if (args.includes('--help') || args.includes('-h') || args.includes('help')) {
        this.showHelp();
        return;
      }

      const options = this.parseArguments(args);
      
      // Check if we should use cached data
      const useCache = !options.refresh && await this.cacheManager.isCacheFresh();
      
      let tasks: TodoistTask[];
      
      if (useCache) {
        console.log(helpers.colorize('📋 Loading tasks from cache...', 'blue'));
        tasks = await this.cacheManager.getCachedTasks();
      } else {
        console.log(helpers.colorize('🔄 Fetching tasks from Todoist...', 'blue'));
        tasks = await this.api.getTasksWithProjects();
        
        // Always save to cache when we fetch fresh data
        await this.cacheManager.saveTaskSnapshot(tasks);
      }
      
      const filteredTasks = this.filterTasks(tasks, options);
      
      if (filteredTasks.length === 0) {
        console.log(helpers.colorize('📭 No tasks found matching your criteria.', 'yellow'));
        return;
      }

      await this.displayTasks(filteredTasks, options);
      
    } catch (error: any) {
      console.error(helpers.colorize(`❌ Error fetching tasks: ${error.message}`, 'red'));
    }
  }

  private parseArguments(args: string[]): ListTasksOptions {
    const options: ListTasksOptions = {
      filter: 'all',
      completed: false,
      refresh: false
    };



    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      
      if (arg === '--today' || arg === '-t') {
        options.filter = 'today';
      } else if (arg === '--overdue' || arg === '-o') {
        options.filter = 'overdue';
      } else if (arg === '--upcoming' || arg === '-u') {
        options.filter = 'upcoming';
      } else if (arg === '--completed' || arg === '-c') {
        options.completed = true;
      } else if (arg === '--refresh' || arg === '-r') {
        options.refresh = true;
      } else if (arg === '--debug' || arg === '-d') {
        options.debug = true;
      } else if (arg === '--due-this-month' || arg === '-dtm') {
        options.filter = 'due-this-month';
      } else if (arg === '--no-due-date' || arg === '-ndd') {
        options.filter = 'no-due-date';
      } else if (arg === '--include-no-due-date' || arg === '-indd') {
        options.includeNoDueDate = true;
      } else if (arg.startsWith('--project=') || arg.startsWith('-p=')) {
        options.project = arg.split('=')[1];
      } else if (arg.startsWith('--project-id=') || arg.startsWith('-pid=')) {
        options.projectId = arg.split('=')[1];
      } else if (arg === '--project-id' || arg === '-pid') {
        // Handle --project-id value format
        if (i + 1 < args.length) {
          options.projectId = args[i + 1];
          i++; // Skip the next argument since we consumed it
        }
      } else if (arg === '--project' || arg === '-p') {
        // Handle --project value format
        if (i + 1 < args.length) {
          options.project = args[i + 1];
          i++; // Skip the next argument since we consumed it
        }
      } else if (arg.startsWith('--priority=') || arg.startsWith('-pr=')) {
        options.priority = parseInt(arg.split('=')[1]);
      } else if (arg === '--priority' || arg === '-pr') {
        if (i + 1 < args.length) {
          options.priority = parseInt(args[i + 1]);
          i++;
        }
      } else if (arg.startsWith('--limit=') || arg.startsWith('-l=')) {
        options.limit = parseInt(arg.split('=')[1]);
      } else if (arg === '--limit' || arg === '-l') {
        if (i + 1 < args.length) {
          options.limit = parseInt(args[i + 1]);
          i++;
        }
      } else if (arg.startsWith('--exclude-project=') || arg.startsWith('-ep=')) {
        if (!options.exclude) options.exclude = {};
        if (!options.exclude.projects) options.exclude.projects = [];
        const projectName = arg.split('=')[1];
        if (!options.exclude.projects.includes(projectName)) {
          options.exclude.projects.push(projectName);
        }
      } else if (arg === '--exclude-project' || arg === '-ep') {
        // Handle --exclude-project value format
        if (i + 1 < args.length) {
          if (!options.exclude) options.exclude = {};
          if (!options.exclude.projects) options.exclude.projects = [];
          const projectName = args[i + 1];
          if (!options.exclude.projects.includes(projectName)) {
            options.exclude.projects.push(projectName);
          }
          i++; // Skip the next argument since we consumed it
        }
      } else if (arg.startsWith('--exclude-project-id=') || arg.startsWith('-epid=')) {
        if (!options.exclude) options.exclude = {};
        if (!options.exclude.projectIds) options.exclude.projectIds = [];
        const projectId = arg.split('=')[1];
        if (options.debug) {
          console.log(`Parsing exclude project ID: ${projectId}`);
        }
        if (options.exclude && options.exclude.projectIds && !options.exclude.projectIds.includes(projectId)) {
          options.exclude.projectIds.push(projectId);
        }
      } else if (arg === '--exclude-project-id' || arg === '-epid') {
        // Handle --exclude-project-id value format
        if (i + 1 < args.length) {
          if (!options.exclude) options.exclude = {};
          if (!options.exclude.projectIds) options.exclude.projectIds = [];
          const projectId = args[i + 1];
          if (options.debug) {
            console.log(`Parsing exclude project ID: ${projectId}`);
          }
          if (options.exclude && options.exclude.projectIds && !options.exclude.projectIds.includes(projectId)) {
            options.exclude.projectIds.push(projectId);
          }
          i++; // Skip the next argument since we consumed it
        }
      } else if (arg === '--exclude-project-ids' || arg === '-epids') {
        // Handle --exclude-project-ids with CSV format
        if (i + 1 < args.length) {
          if (!options.exclude) options.exclude = {};
          if (!options.exclude.projectIds) options.exclude.projectIds = [];
          const projectIds = args[i + 1];
          // Handle CSV format
          const ids = projectIds.split(',').map(id => id.trim());
          ids.forEach(projectId => {
            if (options.debug) {
              console.log(`Parsing exclude project ID: ${projectId}`);
            }
            if (options.exclude && options.exclude.projectIds && !options.exclude.projectIds.includes(projectId)) {
              options.exclude.projectIds.push(projectId);
            }
          });
          i++; // Skip the next argument since we consumed it
        }
      } else if (arg.startsWith('--exclude-priority=') || arg.startsWith('-epr=')) {
        if (!options.exclude) options.exclude = {};
        if (!options.exclude.priorities) options.exclude.priorities = [];
        const priority = parseInt(arg.split('=')[1]);
        if (!options.exclude.priorities.includes(priority)) {
          options.exclude.priorities.push(priority);
        }
      } else if (arg === '--exclude-priority' || arg === '-epr') {
        // Handle --exclude-priority value format
        if (i + 1 < args.length) {
          if (!options.exclude) options.exclude = {};
          if (!options.exclude.priorities) options.exclude.priorities = [];
          const priority = parseInt(args[i + 1]);
          if (!options.exclude.priorities.includes(priority)) {
            options.exclude.priorities.push(priority);
          }
          i++; // Skip the next argument since we consumed it
        }
      } else if (arg.startsWith('--exclude-keyword=') || arg.startsWith('-ek=')) {
        if (!options.exclude) options.exclude = {};
        if (!options.exclude.keywords) options.exclude.keywords = [];
        const keyword = arg.split('=')[1];
        if (!options.exclude.keywords.includes(keyword)) {
          options.exclude.keywords.push(keyword);
        }
      } else if (arg === '--exclude-keyword' || arg === '-ek') {
        // Handle --exclude-keyword value format
        if (i + 1 < args.length) {
          if (!options.exclude) options.exclude = {};
          if (!options.exclude.keywords) options.exclude.keywords = [];
          const keyword = args[i + 1];
          if (!options.exclude.keywords.includes(keyword)) {
            options.exclude.keywords.push(keyword);
          }
          i++; // Skip the next argument since we consumed it
        }
      }
    }

    return options;
  }

  private filterTasks(tasks: TodoistTask[], options: ListTasksOptions): TodoistTask[] {
    let filteredTasks = tasks;

    // Filter by completion status
    filteredTasks = helpers.filterTasksByStatus(filteredTasks, options.completed || false);

    // Filter by date
    if (options.filter && options.filter !== 'all') {
      filteredTasks = helpers.filterTasksByDate(filteredTasks, options.filter);
    }

    // If both due-this-month and no-due-date are specified, combine them
    if (options.filter === 'due-this-month' && options.includeNoDueDate) {
      const noDueDateTasks = helpers.filterTasksByDate(tasks, 'no-due-date');
      filteredTasks = [...filteredTasks, ...noDueDateTasks];
      // Remove duplicates
      const seen = new Set();
      filteredTasks = filteredTasks.filter(task => {
        const duplicate = seen.has(task.id);
        seen.add(task.id);
        return !duplicate;
      });
    }



    // Filter by project (ID takes precedence over name)
    if (options.projectId) {
      filteredTasks = helpers.filterTasksByProjectId(filteredTasks, options.projectId);
    } else if (options.project) {
      filteredTasks = helpers.filterTasksByProject(filteredTasks, options.project);
    }

    // Filter by priority
    if (options.priority) {
      filteredTasks = helpers.filterTasksByPriority(filteredTasks, options.priority);
    }

    // Apply exclude filters
    if (options.exclude) {
      if (options.debug) {
        console.log('Applying exclude filters:', JSON.stringify(options.exclude, null, 2));
      }
      filteredTasks = helpers.filterTasksByExcludeOptions(filteredTasks, options.exclude, options.debug);
    }

    // Apply limit
    if (options.limit) {
      filteredTasks = filteredTasks.slice(0, options.limit);
    }

    return filteredTasks;
  }

  private async displayTasks(tasks: TodoistTask[], options: ListTasksOptions): Promise<void> {
    const statusText = options.completed ? 'completed' : 'pending';
    const filterText = options.filter !== 'all' ? ` (${options.filter})` : '';
    
    console.log(helpers.colorize(`\n📋 ${tasks.length} ${statusText} tasks${filterText}:`, 'cyan'));
    console.log('─'.repeat(80));

    // Fetch project names if we have project IDs but no names
    let projectMap: { [key: string]: string } = {};
    if (tasks.some(t => t.project_id && !t.project_name)) {
      try {
        const projectList = await this.api.getProjects();
        projectList.forEach(project => {
          projectMap[project.id] = project.name;
        });
      } catch (error) {
        console.log(helpers.colorize('⚠️  Could not fetch project names, using IDs', 'yellow'));
      }
    }

    tasks.forEach((task, index) => {
      const number = helpers.colorize(`${index + 1}.`, 'blue');
      const status = helpers.formatStatus(task.is_completed);
      const priority = helpers.formatPriority(task.priority);
      const dueDate = task.due ? helpers.formatDueDate(task.due) : '';
      
      // Get project name, either from task or from fetched project map
      let projectName = task.project_name;
      if (!projectName && task.project_id && projectMap[task.project_id]) {
        projectName = projectMap[task.project_id];
      }
      
      const project = projectName && task.project_id ? 
        `[${projectName} (${task.project_id})]` : 
        projectName ? `[${projectName}]` : 
        task.project_id ? `[Project ${task.project_id}]` : '';
      
      console.log(`${number} ${status} ${task.content}`);
      console.log(`   ${priority} ${dueDate} ${project}`);
      
      if (task.labels && task.labels.length > 0) {
        console.log(`   Labels: ${task.labels.join(', ')}`);
      }
      
      console.log(`   ID: ${task.id}`);
      console.log('');
    });

    // Show summary
    const completedCount = tasks.filter(t => t.is_completed).length;
    const pendingCount = tasks.length - completedCount;
    
    console.log(helpers.colorize('📊 Summary:', 'green'));
    console.log(`   Total: ${tasks.length}`);
    console.log(`   Completed: ${completedCount}`);
    console.log(`   Pending: ${pendingCount}`);
  }

  showHelp(): void {
    console.log(helpers.colorize('\n📋 List Tasks Command Usage:', 'cyan'));
    console.log('  node index.js list [options]');
    console.log('\nOptions:');
    console.log('  --today or -t              Show tasks due today');
    console.log('  --overdue or -o            Show overdue tasks');
    console.log('  --upcoming or -u           Show upcoming tasks');
    console.log('  --completed or -c          Show completed tasks');
    console.log('  --refresh or -r            Force refresh from API (bypass cache)');
    console.log('  --debug or -d              Enable debug mode (show detailed logs)');
    console.log('  --project=<name> or -p=<name>  Filter by project name');
    console.log('  --project-id=<id> or -pid=<id>  Filter by project ID');
    console.log('  --priority=<1-4> or -pr=<1-4>  Filter by priority');
    console.log('  --limit=<number> or -l=<number>  Limit number of results');
    console.log('\nExclude Options:');
    console.log('  --exclude-project=<name> or -ep=<name>  Exclude project by name');
    console.log('  --exclude-project-id=<id> or -epid=<id>  Exclude project by ID');
    console.log('  --exclude-project-ids <id1,id2,id3> or -epids <id1,id2,id3>  Exclude multiple projects by ID (CSV)');
    console.log('  --exclude-priority=<1-4> or -epr=<1-4>  Exclude priority level');
    console.log('  --exclude-keyword=<word> or -ek=<word>  Exclude tasks containing keyword');
    console.log('\nExamples:');
    console.log('  node index.js list --today');
    console.log('  node index.js list --overdue --high');
    console.log('  node index.js list --project "Work" --limit 10');
    console.log('  node index.js list --project-id "123456" --limit 5');
    console.log('  node index.js list --exclude-project "Work"');
    console.log('  node index.js list --exclude-project-id "2177125892"');
    console.log('  node index.js list --exclude-project-ids "2245504994,2338994121,2177125892"');
    console.log('  node index.js list --exclude-priority 4');
    console.log('  node index.js list --exclude-keyword "research"');
    console.log('  node index.js list --debug --exclude-project-id "2245504994"');
    console.log('  node index.js list --completed');
    console.log('  node index.js list --refresh');
  }
}

export default ListTasksCommand; 