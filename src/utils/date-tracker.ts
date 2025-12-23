import * as fs from 'fs';
import * as path from 'path';

interface DateTrackerData {
  startDate: string;
  lastCheckDate: string;
  totalTasksAtStart: number;
  overdueTasksAtStart: number;
  progressUpdates: ProgressUpdate[];
}

interface ProgressUpdate {
  date: string;
  totalTasks: number;
  overdueTasks: number;
  completedToday: number;
  notes: string;
}

class DateTracker {
  private trackerFile: string;
  private data: DateTrackerData;

  constructor() {
    this.trackerFile = path.join(process.cwd(), 'data', 'cache', 'date-tracker.json');
    this.data = this.loadData();
  }

  private loadData(): DateTrackerData {
    if (fs.existsSync(this.trackerFile)) {
      try {
        return JSON.parse(fs.readFileSync(this.trackerFile, 'utf8'));
      } catch (error) {
        console.log('⚠️  Error loading date tracker, creating new one...');
      }
    }
    
    // Initialize new tracker
    const today = new Date().toISOString().split('T')[0];
    return {
      startDate: today,
      lastCheckDate: today,
      totalTasksAtStart: 0,
      overdueTasksAtStart: 0,
      progressUpdates: []
    };
  }

  private saveData(): void {
    const dir = path.dirname(this.trackerFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.trackerFile, JSON.stringify(this.data, null, 2));
  }

  initializeTracker(totalTasks: number, overdueTasks: number): void {
    const today = new Date().toISOString().split('T')[0];
    
    this.data.startDate = today;
    this.data.lastCheckDate = today;
    this.data.totalTasksAtStart = totalTasks;
    this.data.overdueTasksAtStart = overdueTasks;
    this.data.progressUpdates = [];
    
    this.saveData();
    console.log(`📅 Date tracker initialized for ${today}`);
    console.log(`   Starting with ${totalTasks} total tasks and ${overdueTasks} overdue tasks`);
  }

  updateProgress(totalTasks: number, overdueTasks: number, completedToday: number = 0, notes: string = ''): void {
    const today = new Date().toISOString().split('T')[0];
    
    const update: ProgressUpdate = {
      date: today,
      totalTasks,
      overdueTasks,
      completedToday,
      notes
    };
    
    this.data.progressUpdates.push(update);
    this.data.lastCheckDate = today;
    
    this.saveData();
    
    console.log(`📊 Progress updated for ${today}:`);
    console.log(`   Total: ${totalTasks} (${totalTasks - this.data.totalTasksAtStart > 0 ? '+' : ''}${totalTasks - this.data.totalTasksAtStart})`);
    console.log(`   Overdue: ${overdueTasks} (${overdueTasks - this.data.overdueTasksAtStart > 0 ? '+' : ''}${overdueTasks - this.data.overdueTasksAtStart})`);
    console.log(`   Completed today: ${completedToday}`);
    if (notes) console.log(`   Notes: ${notes}`);
  }

  showProgressReport(): void {
    console.log('\n📈 DATE TRACKER REPORT');
    console.log('────────────────────────────────────────────');
    
    const daysSinceStart = this.calculateDaysSinceStart();
    const totalCompleted = this.calculateTotalCompleted();
    const overdueReduction = this.data.overdueTasksAtStart - this.getCurrentOverdue();
    
    console.log(`📅 Started: ${this.data.startDate} (${daysSinceStart} days ago)`);
    console.log(`📊 Initial State: ${this.data.totalTasksAtStart} total, ${this.data.overdueTasksAtStart} overdue`);
    console.log(`🎯 Progress: ${totalCompleted} tasks completed, ${overdueReduction} overdue tasks reduced`);
    
    if (this.data.progressUpdates.length > 0) {
      console.log('\n📋 Recent Updates:');
      const recentUpdates = this.data.progressUpdates.slice(-5);
      recentUpdates.forEach(update => {
        const daysAgo = this.calculateDaysAgo(update.date);
        console.log(`   ${update.date} (${daysAgo} days ago): ${update.totalTasks} total, ${update.overdueTasks} overdue, ${update.completedToday} completed`);
        if (update.notes) console.log(`     Notes: ${update.notes}`);
      });
    }
    
    console.log('\n🎯 Current Goals:');
    console.log(`   • Reduce overdue tasks from ${this.data.overdueTasksAtStart} to manageable level`);
    console.log(`   • Complete daily tasks consistently`);
    console.log(`   • Build momentum with quick wins`);
  }

  private calculateDaysSinceStart(): number {
    const start = new Date(this.data.startDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private calculateDaysAgo(dateStr: string): number {
    const date = new Date(dateStr);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - date.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private calculateTotalCompleted(): number {
    return this.data.progressUpdates.reduce((total, update) => total + update.completedToday, 0);
  }

  private getCurrentOverdue(): number {
    if (this.data.progressUpdates.length === 0) return this.data.overdueTasksAtStart;
    return this.data.progressUpdates[this.data.progressUpdates.length - 1].overdueTasks;
  }

  getStartDate(): string {
    return this.data.startDate;
  }

  getDaysSinceStart(): number {
    return this.calculateDaysSinceStart();
  }
}

export default DateTracker; 