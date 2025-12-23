import TodoistAPI from '../services/todoist-api';
import helpers from '../utils/helpers';
import CacheManager from '../utils/cache-manager';

interface ProjectInfo {
  id: string;
  name: string;
  taskCount: number;
  keywords: string[];
}

class ProjectsCommand {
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
      
      let tasks: any[];
      
      if (useCache) {
        console.log(helpers.colorize('📋 Loading projects from cache...', 'blue'));
        tasks = await this.cacheManager.getCachedTasks();
      } else {
        console.log(helpers.colorize('🔄 Fetching projects from Todoist...', 'blue'));
        tasks = await this.api.getTasksWithProjects();
        
        // Save to cache if we fetched fresh data
        if (!options.refresh) {
          await this.cacheManager.saveTaskSnapshot(tasks);
        }
      }

      const projects = this.extractProjectInfo(tasks);
      
      // If we're using cached data and projects only have IDs, fetch project names
      if (useCache && projects.some(p => p.name === p.id)) {
        try {
          const projectList = await this.api.getProjects();
          const projectMap: { [key: string]: string } = {};
          projectList.forEach(project => {
            projectMap[project.id] = project.name;
          });
          
          // Update project names
          projects.forEach(project => {
            if (project.name === project.id && projectMap[project.id]) {
              project.name = projectMap[project.id];
              project.keywords = this.generateKeywords(project.name);
            }
          });
        } catch (error) {
          console.log(helpers.colorize('⚠️  Could not fetch project names, using IDs', 'yellow'));
        }
      }
      
      this.displayProjects(projects, options);
      
    } catch (error: any) {
      console.error(helpers.colorize(`❌ Error fetching projects: ${error.message}`, 'red'));
    }
  }

  private parseArguments(args: string[]): any {
    const options: any = {
      refresh: false,
      sort: 'name',
      limit: 0
    };

    for (const arg of args) {
      if (arg === '--refresh' || arg === '-r') {
        options.refresh = true;
      } else if (arg === '--sort=count' || arg === '-s=count') {
        options.sort = 'count';
      } else if (arg === '--sort=name' || arg === '-s=name') {
        options.sort = 'name';
      } else if (arg.startsWith('--limit=') || arg.startsWith('-l=')) {
        options.limit = parseInt(arg.split('=')[1]);
      }
    }

    return options;
  }

  private extractProjectInfo(tasks: any[]): ProjectInfo[] {
    const projectMap: { [key: string]: ProjectInfo } = {};

    tasks.forEach(task => {
      const projectId = task.project_id?.toString() || 'inbox';
      const projectName = task.project_name || projectId; // Use ID as fallback

      if (!projectMap[projectId]) {
        projectMap[projectId] = {
          id: projectId,
          name: projectName,
          taskCount: 0,
          keywords: this.generateKeywords(projectName)
        };
      }

      projectMap[projectId].taskCount++;
    });

    return Object.values(projectMap);
  }

  private generateKeywords(projectName: string): string[] {
    const keywords: string[] = [];
    
    // Add the project name itself
    keywords.push(projectName.toLowerCase());
    
    // Add common variations
    const words = projectName.toLowerCase().split(/[\s\/\-_]+/);
    keywords.push(...words);
    
    // Add abbreviations
    if (projectName.includes(' ')) {
      const abbreviation = words.map(word => word[0]).join('');
      if (abbreviation.length > 1) {
        keywords.push(abbreviation);
      }
    }
    
    // Add specific mappings for common projects
    const mappings: { [key: string]: string[] } = {
      'Work': ['work', 'job', 'office'],
      'Cleaning': ['clean', 'house', 'home', 'chores'],
      'Meal Planning': ['meal', 'food', 'cooking', 'recipe', 'dinner'],
      'Family/Haleigh/Isa/Friends': ['family', 'friends', 'personal', 'social'],
      'Church': ['church', 'religious', 'spiritual'],
      'Christmas': ['christmas', 'holiday', 'gift'],
      'Inbox': ['inbox', 'general', 'misc'],
      'Recurrent': ['recurrent', 'recurring', 'repeat'],
      'Someday': ['someday', 'future', 'maybe']
    };

    if (mappings[projectName]) {
      keywords.push(...mappings[projectName]);
    }

    return [...new Set(keywords)]; // Remove duplicates
  }

  private displayProjects(projects: ProjectInfo[], options: any): void {
    // Sort projects
    if (options.sort === 'count') {
      projects.sort((a, b) => b.taskCount - a.taskCount);
    } else {
      projects.sort((a, b) => a.name.localeCompare(b.name));
    }

    // Apply limit
    if (options.limit > 0) {
      projects = projects.slice(0, options.limit);
    }

    console.log(helpers.colorize('\n📁 PROJECT DIRECTORY', 'cyan'));
    console.log('─'.repeat(80));
    console.log(helpers.colorize('Use these project names or keywords for filtering:', 'yellow'));
    console.log('');

    projects.forEach((project, index) => {
      const number = helpers.colorize(`${index + 1}.`, 'blue');
      const name = helpers.colorize(project.name, 'green');
      const count = helpers.colorize(`(${project.taskCount} tasks)`, 'blue');
      const id = helpers.colorize(`ID: ${project.id}`, 'blue');
      const keywords = project.keywords.slice(0, 5).join(', '); // Show first 5 keywords
      
      console.log(`${number} ${name} ${count}`);
      console.log(`   ${id} | Keywords: ${keywords}`);
      
      if (project.keywords.length > 5) {
        console.log(`   More keywords: ${project.keywords.slice(5).join(', ')}`);
      }
      console.log('');
    });

    // Show filtering examples
          console.log(helpers.colorize('💡 FILTERING EXAMPLES:', 'yellow'));
      console.log('  node dist/index.js list --project "Work"');
      console.log('  node dist/index.js list --project-id "123456"');
      console.log('  node dist/index.js list --project "Cleaning" --limit 10');
      console.log('  node dist/index.js list --project "Meal Planning" --today');
      console.log('  node dist/index.js list --project "Family/Haleigh/Isa/Friends" --priority 1');
    console.log('');

    // Show summary
    const totalTasks = projects.reduce((sum, p) => sum + p.taskCount, 0);
    console.log(helpers.colorize('📊 SUMMARY:', 'green'));
    console.log(`   Total Projects: ${projects.length}`);
    console.log(`   Total Tasks: ${totalTasks}`);
    console.log(`   Average Tasks per Project: ${Math.round(totalTasks / projects.length)}`);
  }

  showHelp(): void {
    console.log(helpers.colorize('\n📁 Projects Command Usage:', 'cyan'));
    console.log('  node dist/index.js projects [options]');
    console.log('\nOptions:');
    console.log('  --refresh or -r            Force refresh from API (bypass cache)');
    console.log('  --sort=count or -s=count   Sort by task count (descending)');
    console.log('  --sort=name or -s=name     Sort by project name (alphabetical)');
    console.log('  --limit=<number> or -l=<number>  Limit number of projects shown');
    console.log('\nExamples:');
    console.log('  node dist/index.js projects');
    console.log('  node dist/index.js projects --sort=count');
    console.log('  node dist/index.js projects --limit 10');
    console.log('  node dist/index.js projects --refresh');
  }
}

export default ProjectsCommand; 