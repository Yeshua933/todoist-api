import * as fs from 'fs';
import * as path from 'path';

class Config {
  private envPath: string;

  constructor() {
    this.envPath = path.join(process.cwd(), '.env');
    this.loadEnvironment();
  }

  private loadEnvironment(): void {
    // Try to load from .env file
    if (fs.existsSync(this.envPath)) {
      const envContent = fs.readFileSync(this.envPath, 'utf8');
      const lines = envContent.split('\n');
      
      lines.forEach(line => {
        const [key, ...valueParts] = line.split('=');
        if (key && valueParts.length > 0) {
          const value = valueParts.join('=').trim();
          process.env[key.trim()] = value;
        }
      });
    }
  }

  getApiToken(): string {
    const token = process.env.TODOIST_API_TOKEN;
    if (!token) {
      throw new Error('TODOIST_API_TOKEN not found in environment variables. Please create a .env file with your API token.');
    }
    return token;
  }

  getDefaultProject(): string {
    return process.env.DEFAULT_PROJECT || 'Personal';
  }

  getNotificationEnabled(): boolean {
    return process.env.NOTIFICATION_ENABLED === 'true';
  }

  getAutoSync(): boolean {
    return process.env.AUTO_SYNC !== 'false';
  }

  getDataPath(): string {
    return path.join(process.cwd(), 'src', 'data');
  }

  getProjectsFilePath(): string {
    return path.join(this.getDataPath(), 'projects.json');
  }

  getTasksFilePath(): string {
    return path.join(this.getDataPath(), 'tasks.json');
  }
}

export default new Config(); 