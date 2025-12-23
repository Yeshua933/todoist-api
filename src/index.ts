#!/usr/bin/env node

import AddTaskCommand from './commands/add-task';
import ListTasksCommand from './commands/list-tasks';
import CompleteTaskCommand from './commands/complete-task';
import DailyWorkflowCommand from './commands/daily-workflow';
import CacheReportCommand from './commands/cache-report';
import TrackerCommand from './commands/tracker';
import FilterCommand from './commands/filter';
import ProjectsCommand from './commands/projects';
import TodoistAPI from './services/todoist-api';
import helpers from './utils/helpers';

class TodoistCLI {
  private commands: { [key: string]: any };

  constructor() {
    this.commands = {
      'add': new AddTaskCommand(),
      'list': new ListTasksCommand(),
      'ls': new ListTasksCommand(),
      'complete': new CompleteTaskCommand(),
      'done': new CompleteTaskCommand(),
      'daily': new DailyWorkflowCommand(),
      'cache': new CacheReportCommand(),
      'tracker': new TrackerCommand(),
      'filter': new FilterCommand(),
      'projects': new ProjectsCommand()
    };
  }

  async run(): Promise<void> {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
      this.showWelcome();
      return;
    }

    const command = args[0];
    const commandArgs = args.slice(1);

    if (command === 'help' || command === '--help' || command === '-h') {
      this.showHelp();
      return;
    }

    if (command === 'test') {
      await this.testConnection();
      return;
    }

    if (this.commands[command]) {
      try {
        await this.commands[command].execute(commandArgs);
      } catch (error: any) {
        console.error(helpers.colorize(`❌ Error executing command: ${error.message}`, 'red'));
      }
    } else {
      console.error(helpers.colorize(`❌ Unknown command: ${command}`, 'red'));
      this.showHelp();
    }
  }

  private async testConnection(): Promise<void> {
    console.log(helpers.colorize('🔗 Testing Todoist API connection...', 'blue'));
    
    try {
      const api = new TodoistAPI();
      const result = await api.testConnection();
      
      if (result.success && result.user) {
        console.log(helpers.colorize('✅ Connection successful!', 'green'));
        console.log(`   User: ${result.user.name}`);
        console.log(`   Email: ${result.user.email}`);
      } else {
        console.error(helpers.colorize('❌ Connection failed!', 'red'));
        console.error(`   Error: ${result.error}`);
        console.log('\nPlease check your API token in the .env file.');
      }
    } catch (error: any) {
      console.error(helpers.colorize('❌ Connection test failed!', 'red'));
      console.error(`   Error: ${error.message}`);
    }
  }

  private showWelcome(): void {
    console.log(helpers.colorize('\n🎯 Personal Todoist Project Tracker', 'cyan'));
    console.log('A personal tool to manage your Todoist tasks and projects');
    console.log('');
    console.log(helpers.colorize('Quick Commands:', 'yellow'));
    console.log('  node index.js daily                     Daily workflow overview');
    console.log('  node index.js add "Task description"    Add a new task');
    console.log('  node index.js list --overdue            List overdue tasks');
    console.log('  node index.js complete <task_id>        Complete a task');
    console.log('  node index.js test                      Test API connection');
    console.log('  node index.js help                      Show detailed help');
    console.log('');
    console.log(helpers.colorize('💡 Tip: Create a .env file with your TODOIST_API_TOKEN', 'green'));
  }

  private showHelp(): void {
    console.log(helpers.colorize('\n📚 Todoist CLI Help', 'cyan'));
    console.log('');
    console.log(helpers.colorize('Available Commands:', 'yellow'));
    console.log('');
    console.log('  add <description> [options]     Add a new task');
    console.log('  list [options]                  List tasks');
    console.log('  test                            Test API connection');
    console.log('  help                            Show this help');
    console.log('');
    console.log(helpers.colorize('Command Options:', 'yellow'));
    console.log('');
    console.log('Add Task Options:');
    console.log('  --priority=<1-4> or -p=<1-4>   Set priority (1=High, 2=Medium, 3=Low, 4=No Priority)');
    console.log('  --project=<name> or -pr=<name>  Assign to project');
    console.log('  --due=<date> or -d=<date>       Set due date (YYYY-MM-DD, "today", "tomorrow")');
    console.log('  --labels=<list> or -l=<list>    Add labels (comma-separated)');
    console.log('  --high or -h                    Set high priority');
    console.log('  --medium or -m                  Set medium priority');
    console.log('  --low or -l                     Set low priority');
    console.log('  --today                         Due today');
    console.log('  --tomorrow                      Due tomorrow');
    console.log('');
    console.log('List Tasks Options:');
    console.log('  --today or -t                   Show tasks due today');
    console.log('  --overdue or -o                 Show overdue tasks');
    console.log('  --upcoming or -u                Show upcoming tasks');
    console.log('  --completed or -c               Show completed tasks');
    console.log('  --project=<name> or -p=<name>   Filter by project');
    console.log('  --priority=<1-4> or -pr=<1-4>   Filter by priority');
    console.log('  --limit=<number> or -l=<number>  Limit number of results');
    console.log('');
    console.log(helpers.colorize('Examples:', 'yellow'));
    console.log('');
    console.log('  node index.js add "Review project proposal" --high --project "Work"');
    console.log('  node index.js add "Buy groceries" --due tomorrow --low');
    console.log('  node index.js list --today');
    console.log('  node index.js list --overdue --high');
    console.log('  node index.js list --project "Work" --limit 10');
    console.log('');
    console.log(helpers.colorize('Setup:', 'yellow'));
    console.log('1. Get your API token from https://app.todoist.com/app/settings/account');
    console.log('2. Create a .env file with: TODOIST_API_TOKEN=your_token_here');
    console.log('3. Run: node index.js test');
  }
}

// Run the CLI
const cli = new TodoistCLI();
cli.run().catch(error => {
  console.error(helpers.colorize(`❌ Fatal error: ${error.message}`, 'red'));
  process.exit(1);
}); 