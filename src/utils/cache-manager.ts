import * as fs from 'fs';
import * as path from 'path';
import helpers from './helpers';

interface CacheData {
  lastUpdated: string;
  totalTasks: number;
  overdueTasks: number;
  completedTasks: number;
  taskHistory: TaskHistory[];
  analysis: TaskAnalysis;
  progress: ProgressData;
}

interface TaskHistory {
  id: string;
  content: string;
  project: string;
  priority: number;
  dueDate?: string;
  completedAt?: string;
  status: 'completed' | 'overdue' | 'pending';
}

interface TaskAnalysis {
  projects: { [key: string]: number };
  priorities: { [key: string]: number };
  overdueByProject: { [key: string]: number };
  recurrentTasks: string[];
  quickWins: string[];
  needsResearch: string[];
}

interface ProgressData {
  tasksCompletedToday: number;
  tasksCompletedThisWeek: number;
  overdueReduction: number;
  streakDays: number;
}

class CacheManager {
  private cacheDir: string;
  private cacheFile: string;
  private historyFile: string;

  constructor() {
    this.cacheDir = path.join(process.cwd(), 'data', 'cache');
    this.cacheFile = path.join(this.cacheDir, 'task-cache.json');
    this.historyFile = path.join(this.cacheDir, 'task-history.json');
    this.ensureCacheDirectory();
  }

  private ensureCacheDirectory(): void {
    if (!fs.existsSync(this.cacheDir)) {
      fs.mkdirSync(this.cacheDir, { recursive: true });
    }
  }

  async saveTaskSnapshot(tasks: any[]): Promise<void> {
    const cacheData: CacheData = {
      lastUpdated: new Date().toISOString(),
      totalTasks: tasks.length,
      overdueTasks: tasks.filter(t => helpers.isOverdue(t.due)).length,
      completedTasks: tasks.filter(t => t.completed).length,
      taskHistory: tasks.map(task => ({
        id: task.id,
        content: task.content,
        project: task.project_id?.toString() || task.project_name || 'Inbox',
        priority: task.priority,
        dueDate: task.due?.date,
        completedAt: task.completed_at,
        status: task.completed ? 'completed' : helpers.isOverdue(task.due) ? 'overdue' : 'pending'
      })),
      analysis: this.analyzeTasks(tasks),
      progress: await this.calculateProgress()
    };

    fs.writeFileSync(this.cacheFile, JSON.stringify(cacheData, null, 2));
    await this.updateHistory(cacheData);
  }

  private analyzeTasks(tasks: any[]): TaskAnalysis {
    const analysis: TaskAnalysis = {
      projects: {},
      priorities: {},
      overdueByProject: {},
      recurrentTasks: [],
      quickWins: [],
      needsResearch: []
    };

    tasks.forEach(task => {
      // Count by project
      const project = task.project_id?.toString() || task.project_name || 'Inbox';
      analysis.projects[project] = (analysis.projects[project] || 0) + 1;

      // Count by priority
      const priority = task.priority;
      analysis.priorities[priority] = (analysis.priorities[priority] || 0) + 1;

      // Count overdue by project
      if (helpers.isOverdue(task.due)) {
        analysis.overdueByProject[project] = (analysis.overdueByProject[project] || 0) + 1;
      }

      // Identify recurrent tasks
      if (task.content.includes('🔁') || task.content.toLowerCase().includes('recurrent')) {
        analysis.recurrentTasks.push(task.content);
      }

      // Identify quick wins (simple tasks)
      if (task.content.length < 50 && !task.content.includes('research') && !task.content.includes('call')) {
        analysis.quickWins.push(task.content);
      }

      // Identify tasks needing research
      if (task.content.toLowerCase().includes('research') || 
          task.content.toLowerCase().includes('setup') ||
          task.content.toLowerCase().includes('find') ||
          task.content.toLowerCase().includes('compare')) {
        analysis.needsResearch.push(task.content);
      }
    });

    return analysis;
  }

  private async calculateProgress(): Promise<ProgressData> {
    const history = await this.loadHistory();
    const today = new Date().toDateString();
    const thisWeek = this.getWeekStart();

    const tasksCompletedToday = history.filter(h => 
      h.completedAt && new Date(h.completedAt).toDateString() === today
    ).length;

    const tasksCompletedThisWeek = history.filter(h => 
      h.completedAt && new Date(h.completedAt) >= thisWeek
    ).length;

    const overdueReduction = history.filter(h => 
      h.status === 'completed' && h.dueDate && helpers.isOverdue({ date: h.dueDate } as any)
    ).length;

    const streakDays = this.calculateStreak(history);

    return {
      tasksCompletedToday,
      tasksCompletedThisWeek,
      overdueReduction,
      streakDays
    };
  }

  private calculateStreak(history: TaskHistory[]): number {
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();
      
      const completedOnDate = history.filter(h => 
        h.completedAt && new Date(h.completedAt).toDateString() === dateStr
      ).length;
      
      if (completedOnDate > 0) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  }

  private getWeekStart(): Date {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek;
    return new Date(now.setDate(diff));
  }

  private async updateHistory(cacheData: CacheData): Promise<void> {
    let history = await this.loadHistory();
    
    // Add new completed tasks to history
    const newCompletedTasks = cacheData.taskHistory.filter(task => 
      task.status === 'completed' && 
      !history.some(h => h.id === task.id && h.status === 'completed')
    );
    
    history = [...history, ...newCompletedTasks];
    
    // Keep only last 1000 entries
    if (history.length > 1000) {
      history = history.slice(-1000);
    }
    
    fs.writeFileSync(this.historyFile, JSON.stringify(history, null, 2));
  }

  async loadHistory(): Promise<TaskHistory[]> {
    try {
      if (fs.existsSync(this.historyFile)) {
        const data = fs.readFileSync(this.historyFile, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    }
    return [];
  }

  async getCacheData(): Promise<CacheData | null> {
    try {
      if (fs.existsSync(this.cacheFile)) {
        const data = fs.readFileSync(this.cacheFile, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Error loading cache:', error);
    }
    return null;
  }

  async isCacheFresh(): Promise<boolean> {
    try {
      const cache = await this.getCacheData();
      if (!cache) return false;
      
      const lastUpdated = new Date(cache.lastUpdated);
      const today = new Date();
      
      // Check if cache was updated today
      return lastUpdated.toDateString() === today.toDateString();
    } catch (error) {
      return false;
    }
  }

  async getCachedTasks(): Promise<any[]> {
    try {
      const cache = await this.getCacheData();
      if (!cache) return [];
      
      return cache.taskHistory.map(task => ({
        id: task.id,
        content: task.content,
        project_name: null, // We'll fetch project names when displaying
        project_id: task.project,
        priority: task.priority,
        due: task.dueDate ? { date: task.dueDate } : null,
        completed_at: task.completedAt,
        is_completed: task.status === 'completed',
        labels: [] // We'll need to store labels in cache if needed
      }));
    } catch (error) {
      console.error('Error loading cached tasks:', error);
      return [];
    }
  }

  async showCacheReport(): Promise<void> {
    const cache = await this.getCacheData();
    
    if (!cache) {
      console.log(helpers.colorize('❌ No cache data available', 'red'));
      return;
    }

    console.log(helpers.colorize('\n📊 CACHE REPORT', 'cyan'));
    console.log('─'.repeat(60));
    
    console.log(helpers.colorize('\n📈 PROGRESS:', 'green'));
    console.log(`   Last Updated: ${new Date(cache.lastUpdated).toLocaleString()}`);
    console.log(`   Total Tasks: ${cache.totalTasks}`);
    console.log(`   Overdue Tasks: ${cache.overdueTasks}`);
    console.log(`   Completed Today: ${cache.progress.tasksCompletedToday}`);
    console.log(`   Completed This Week: ${cache.progress.tasksCompletedThisWeek}`);
    console.log(`   Streak Days: ${cache.progress.streakDays}`);
    
    console.log(helpers.colorize('\n🏗️ PROJECTS:', 'blue'));
    Object.entries(cache.analysis.projects)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .forEach(([project, count]) => {
        console.log(`   ${project}: ${count} tasks`);
      });
    
    console.log(helpers.colorize('\n🚨 OVERDUE BY PROJECT:', 'red'));
    Object.entries(cache.analysis.overdueByProject)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .forEach(([project, count]) => {
        console.log(`   ${project}: ${count} overdue`);
      });
    
    console.log(helpers.colorize('\n🔄 RECURRENT TASKS:', 'yellow'));
    cache.analysis.recurrentTasks.slice(0, 5).forEach(task => {
      console.log(`   • ${task}`);
    });
    
    console.log(helpers.colorize('\n⚡ QUICK WINS:', 'green'));
    cache.analysis.quickWins.slice(0, 5).forEach(task => {
      console.log(`   • ${task}`);
    });
    
    console.log(helpers.colorize('\n🔍 NEEDS RESEARCH:', 'yellow'));
    cache.analysis.needsResearch.slice(0, 5).forEach(task => {
      console.log(`   • ${task}`);
    });
  }
}

export default CacheManager; 