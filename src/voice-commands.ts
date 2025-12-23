import { GoogleGenerativeAI } from '@google/generative-ai';
import TodoistAPI from './services/todoist-api';
import helpers from './utils/helpers';
import * as speech from '@google-cloud/speech';
import record from 'node-record-lpcm16';

interface VoiceCommand {
  action: string;
  parameters: Record<string, any>;
  confidence: number;
}

class VoiceCommandSystem {
  private genAI: GoogleGenerativeAI;
  private todoistAPI: TodoistAPI;
  private speechClient: speech.SpeechClient;


  constructor() {
    // Initialize Google Gemini
    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (!geminiApiKey) {
      console.error(helpers.colorize('❌ GEMINI_API_KEY not found in .env file', 'red'));
      console.log(helpers.colorize('💡 Add your Gemini API key to .env file:', 'yellow'));
      console.log('GEMINI_API_KEY=your_gemini_api_key_here');
      process.exit(1);
    }
    
    this.genAI = new GoogleGenerativeAI(geminiApiKey);
    this.todoistAPI = new TodoistAPI();
    
    // Initialize Speech Recognition (disabled for now)
    this.speechClient = null as any;
  }

  async start(): Promise<void> {
    console.log(helpers.colorize('\n🎤 Voice Command System Started', 'cyan'));
    console.log(helpers.colorize('Say "Hey Todoist" to activate voice commands', 'green'));
    console.log(helpers.colorize('Say "Stop listening" to exit', 'yellow'));
    console.log(helpers.colorize('Or type commands directly', 'blue'));
    console.log('─'.repeat(60));

    // Try voice recognition first, fallback to text
    if (this.speechClient) {
      await this.voiceInterface();
    } else {
      await this.textBasedVoiceInterface();
    }
  }

  private async voiceInterface(): Promise<void> {
    console.log(helpers.colorize('🎤 Voice recognition active! Speak your commands...', 'green'));
    
    const request = {
      config: {
        encoding: 'LINEAR16',
        sampleRateHertz: 16000,
        languageCode: 'en-US',
        model: 'default',
        useEnhanced: true,
      },
      interimResults: false,
    };

    const recognizeStream = this.speechClient
      .streamingRecognize(request)
      .on('error', console.error)
      .on('data', async (data: any) => {
        const transcript = data.results[0].alternatives[0].transcript;
        console.log(helpers.colorize(`🎤 Heard: "${transcript}"`, 'cyan'));
        
        if (transcript.toLowerCase().includes('stop') || transcript.toLowerCase().includes('exit')) {
          console.log(helpers.colorize('👋 Goodbye!', 'green'));
          process.exit(0);
        }

        try {
          const command = await this.parseVoiceCommand(transcript);
          await this.executeVoiceCommand(command);
        } catch (error: any) {
          console.error(helpers.colorize(`❌ Error: ${error.message}`, 'red'));
        }
      });

    // Start recording
    record
      .start({
        sampleRateHertz: 16000,
        threshold: 0,
        verbose: false,
        recordProgram: 'rec',
        silence: '1.0',
      })
      .pipe(recognizeStream);

    console.log(helpers.colorize('🎤 Listening... (Press Ctrl+C to stop)', 'green'));
  }

  private async textBasedVoiceInterface(): Promise<void> {
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const askQuestion = (question: string): Promise<string> => {
      return new Promise((resolve) => {
        rl.question(question, (answer: string) => {
          resolve(answer);
        });
      });
    };

    while (true) {
      const userInput = await askQuestion(helpers.colorize('\n🎤 Say your command: ', 'cyan'));
      
      if (userInput.toLowerCase().includes('stop') || userInput.toLowerCase().includes('exit')) {
        console.log(helpers.colorize('👋 Goodbye!', 'green'));
        break;
      }

      try {
        const command = await this.parseVoiceCommand(userInput);
        await this.executeVoiceCommand(command);
      } catch (error: any) {
        console.error(helpers.colorize(`❌ Error: ${error.message}`, 'red'));
      }
    }

    rl.close();
  }

  private async parseVoiceCommand(userInput: string): Promise<VoiceCommand> {
    const prompt = `
You are a voice command parser for a Todoist task management system. 
Parse the following voice command and return a JSON object with the action and parameters.

Available actions:
- "daily_overview" - Show daily workflow overview
- "add_task" - Add a new task
- "complete_task" - Complete a task
- "list_tasks" - List tasks with filters
- "show_overdue" - Show overdue tasks
- "show_today" - Show today's tasks
- "show_work" - Show work tasks
- "show_cleaning" - Show cleaning tasks

Voice command: "${userInput}"

Return only a JSON object like this:
{
  "action": "action_name",
  "parameters": {
    "task_name": "task description",
    "priority": "high/medium/low",
    "project": "project name",
    "due_date": "today/tomorrow/date",
    "filter": "overdue/today/work/cleaning"
  },
  "confidence": 0.9
}
`;

    try {
      const model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Could not parse command');
      }
      
      const command = JSON.parse(jsonMatch[0]);
      return command;
    } catch (error) {
      // Fallback to simple keyword matching
      return this.fallbackCommandParser(userInput);
    }
  }

  private fallbackCommandParser(userInput: string): VoiceCommand {
    const input = userInput.toLowerCase();
    
    if (input.includes('daily') || input.includes('overview')) {
      return { action: 'daily_overview', parameters: {}, confidence: 0.8 };
    }
    
    if (input.includes('add') || input.includes('create')) {
      const taskMatch = input.match(/(?:add|create)\s+(.+)/);
      return {
        action: 'add_task',
        parameters: { task_name: taskMatch ? taskMatch[1] : 'New task' },
        confidence: 0.7
      };
    }
    
    if (input.includes('complete') || input.includes('done') || input.includes('finish')) {
      const taskMatch = input.match(/(?:complete|done|finish)\s+(.+)/);
      return {
        action: 'complete_task',
        parameters: { task_name: taskMatch ? taskMatch[1] : '' },
        confidence: 0.7
      };
    }
    
    if (input.includes('overdue')) {
      return { action: 'show_overdue', parameters: {}, confidence: 0.9 };
    }
    
    if (input.includes('today')) {
      return { action: 'show_today', parameters: {}, confidence: 0.9 };
    }
    
    if (input.includes('work')) {
      return { action: 'show_work', parameters: {}, confidence: 0.8 };
    }
    
    if (input.includes('clean') || input.includes('cleaning')) {
      return { action: 'show_cleaning', parameters: {}, confidence: 0.8 };
    }
    
    return { action: 'list_tasks', parameters: {}, confidence: 0.5 };
  }

  private async executeVoiceCommand(command: VoiceCommand): Promise<void> {
    console.log(helpers.colorize(`\n🤖 Executing: ${command.action}`, 'blue'));
    
    switch (command.action) {
      case 'daily_overview':
        await this.showDailyOverview();
        break;
        
      case 'add_task':
        await this.addTask(command.parameters);
        break;
        
      case 'complete_task':
        await this.completeTask(command.parameters);
        break;
        
      case 'show_overdue':
        await this.showOverdueTasks();
        break;
        
      case 'show_today':
        await this.showTodayTasks();
        break;
        
      case 'show_work':
        await this.showWorkTasks();
        break;
        
      case 'show_cleaning':
        await this.showCleaningTasks();
        break;
        
      case 'list_tasks':
        await this.listTasks(command.parameters);
        break;
        
      default:
        console.log(helpers.colorize('❓ I didn\'t understand that command', 'red'));
    }
  }

  private async showDailyOverview(): Promise<void> {
    console.log(helpers.colorize('\n🌅 Daily Overview:', 'cyan'));
    const tasks = await this.todoistAPI.getTasksWithProjects();
    
    const overdue = helpers.filterTasksByDate(tasks, 'overdue');
    const today = helpers.filterTasksByDate(tasks, 'today');
    const highPriority = helpers.filterTasksByPriority(tasks, 1);
    
    console.log(`📊 Total Tasks: ${tasks.length}`);
    console.log(`🚨 Overdue: ${overdue.length}`);
    console.log(`📅 Due Today: ${today.length}`);
    console.log(`🔴 High Priority: ${highPriority.length}`);
  }

  private async addTask(params: any): Promise<void> {
    const taskName = params.task_name || 'New task';
    const priority = params.priority === 'high' ? 1 : params.priority === 'medium' ? 2 : 3;
    const project = params.project || '';
    
    console.log(helpers.colorize(`✅ Adding task: ${taskName}`, 'green'));
    
    try {
      await this.todoistAPI.createTask({
        content: taskName,
        priority: priority,
        project_name: project
      });
      console.log(helpers.colorize('✅ Task added successfully!', 'green'));
    } catch (error: any) {
      console.error(helpers.colorize(`❌ Error adding task: ${error.message}`, 'red'));
    }
  }

  private async completeTask(params: any): Promise<void> {
    const taskName = params.task_name;
    if (!taskName) {
      console.log(helpers.colorize('❌ Please specify which task to complete', 'red'));
      return;
    }
    
    try {
      const tasks = await this.todoistAPI.getTasksWithProjects();
      const matchingTasks = tasks.filter(task => 
        task.content.toLowerCase().includes(taskName.toLowerCase())
      );
      
      if (matchingTasks.length === 0) {
        console.log(helpers.colorize('❌ No tasks found matching your search', 'red'));
        return;
      }
      
      if (matchingTasks.length === 1) {
        await this.todoistAPI.closeTask(matchingTasks[0].id);
        console.log(helpers.colorize(`✅ Completed: ${matchingTasks[0].content}`, 'green'));
      } else {
        console.log(helpers.colorize(`📋 Found ${matchingTasks.length} matching tasks:`, 'yellow'));
        matchingTasks.forEach((task, index) => {
          console.log(`${index + 1}. ${task.content} (ID: ${task.id})`);
        });
      }
    } catch (error: any) {
      console.error(helpers.colorize(`❌ Error completing task: ${error.message}`, 'red'));
    }
  }

  private async showOverdueTasks(): Promise<void> {
    console.log(helpers.colorize('\n🚨 Overdue Tasks:', 'red'));
    const tasks = await this.todoistAPI.getTasksWithProjects();
    const overdue = helpers.filterTasksByDate(tasks, 'overdue');
    
    overdue.slice(0, 5).forEach((task, index) => {
      console.log(`${index + 1}. ${task.content}`);
      console.log(`   ${helpers.formatPriority(task.priority)} ${helpers.formatDueDate(task.due)}`);
    });
  }

  private async showTodayTasks(): Promise<void> {
    console.log(helpers.colorize('\n📅 Today\'s Tasks:', 'green'));
    const tasks = await this.todoistAPI.getTasksWithProjects();
    const today = helpers.filterTasksByDate(tasks, 'today');
    
    if (today.length === 0) {
      console.log('No tasks due today! 🎉');
    } else {
      today.slice(0, 5).forEach((task, index) => {
        console.log(`${index + 1}. ${task.content}`);
        console.log(`   ${helpers.formatPriority(task.priority)}`);
      });
    }
  }

  private async showWorkTasks(): Promise<void> {
    console.log(helpers.colorize('\n💼 Work Tasks:', 'blue'));
    const tasks = await this.todoistAPI.getTasksWithProjects();
    const workTasks = helpers.filterTasksByProject(tasks, 'Work');
    
    workTasks.slice(0, 5).forEach((task, index) => {
      console.log(`${index + 1}. ${task.content}`);
      console.log(`   ${helpers.formatPriority(task.priority)} ${helpers.formatDueDate(task.due)}`);
    });
  }

  private async showCleaningTasks(): Promise<void> {
    console.log(helpers.colorize('\n🧹 Cleaning Tasks:', 'yellow'));
    const tasks = await this.todoistAPI.getTasksWithProjects();
    const cleaningTasks = helpers.filterTasksByProject(tasks, 'Cleaning');
    
    cleaningTasks.slice(0, 5).forEach((task, index) => {
      console.log(`${index + 1}. ${task.content}`);
      console.log(`   ${helpers.formatPriority(task.priority)} ${helpers.formatDueDate(task.due)}`);
    });
  }

  private async listTasks(params: any): Promise<void> {
    const filter = params.filter || '';
    const tasks = await this.todoistAPI.getTasksWithProjects();
    
    let filteredTasks = tasks;
    if (filter === 'overdue') {
      filteredTasks = helpers.filterTasksByDate(tasks, 'overdue');
    } else if (filter === 'today') {
      filteredTasks = helpers.filterTasksByDate(tasks, 'today');
    }
    
    console.log(helpers.colorize(`\n📋 Tasks (${filteredTasks.length}):`, 'cyan'));
    filteredTasks.slice(0, 5).forEach((task, index) => {
      console.log(`${index + 1}. ${task.content}`);
      console.log(`   ${helpers.formatPriority(task.priority)} ${helpers.formatDueDate(task.due)}`);
    });
  }
}

export default VoiceCommandSystem; 