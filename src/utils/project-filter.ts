import * as fs from 'fs';
import * as path from 'path';

interface ProjectFilterConfig {
  hiddenProjectIds: string[];
  seasonalProjectIds: string[];
  activeProjectIds: string[];
  projectIdMappings: { [key: string]: string }; // Map project names to IDs
}

class ProjectFilter {
  private configFile: string;
  private config: ProjectFilterConfig;

  constructor() {
    this.configFile = path.join(process.cwd(), 'data', 'project-filter.json');
    this.config = this.loadConfig();
  }

  private loadConfig(): ProjectFilterConfig {
    if (fs.existsSync(this.configFile)) {
      try {
        return JSON.parse(fs.readFileSync(this.configFile, 'utf8'));
      } catch (error) {
        console.log('⚠️  Error loading project filter config, creating default...');
      }
    }
    
    // Default configuration - we'll populate these with actual project IDs
    return {
      hiddenProjectIds: [], // Will be populated with actual project IDs
      seasonalProjectIds: [], // Will be populated with actual project IDs
      activeProjectIds: [],
      projectIdMappings: {}
    };
  }

  private saveConfig(): void {
    const dir = path.dirname(this.configFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.configFile, JSON.stringify(this.config, null, 2));
  }

  // Update project ID mappings from actual tasks
  updateProjectMappings(tasks: any[]): void {
    const newMappings: { [key: string]: string } = {};
    
    tasks.forEach(task => {
      if (task.project_name && task.project_id) {
        newMappings[task.project_name] = task.project_id.toString();
      }
    });
    
    this.config.projectIdMappings = { ...this.config.projectIdMappings, ...newMappings };
    this.saveConfig();
    console.log(`✅ Updated project mappings: ${Object.keys(newMappings).length} projects`);
  }

  // Hide specific projects by name (converts to IDs)
  hideProjects(projectNames: string[]): void {
    const projectIds: string[] = [];
    
    projectNames.forEach(projectName => {
      const projectId = this.config.projectIdMappings[projectName];
      if (projectId) {
        projectIds.push(projectId);
      } else {
        console.log(`⚠️  Warning: Project "${projectName}" not found in mappings`);
      }
    });
    
    const currentHidden = this.config.hiddenProjectIds || [];
    this.config.hiddenProjectIds = [...new Set([...currentHidden, ...projectIds])];
    this.saveConfig();
    console.log(`✅ Hidden project IDs: ${projectIds.join(', ')}`);
  }

  // Show specific projects (unhide them)
  showProjects(projectNames: string[]): void {
    const projectIds: string[] = [];
    
    projectNames.forEach(projectName => {
      const projectId = this.config.projectIdMappings[projectName];
      if (projectId) {
        projectIds.push(projectId);
      }
    });
    
    const currentHidden = this.config.hiddenProjectIds || [];
    this.config.hiddenProjectIds = currentHidden.filter(id => !projectIds.includes(id));
    this.saveConfig();
    console.log(`✅ Shown project IDs: ${projectIds.join(', ')}`);
  }

  // Set seasonal projects by name (converts to IDs)
  setSeasonalProjects(projectNames: string[]): void {
    const projectIds: string[] = [];
    
    projectNames.forEach(projectName => {
      const projectId = this.config.projectIdMappings[projectName];
      if (projectId) {
        projectIds.push(projectId);
      }
    });
    
    this.config.seasonalProjectIds = projectIds;
    this.saveConfig();
    console.log(`✅ Seasonal project IDs set: ${projectIds.join(', ')}`);
  }

  // Filter tasks based on current configuration using project IDs
  filterTasks(tasks: any[]): any[] {
    // First, update our project mappings
    this.updateProjectMappings(tasks);
    
    const hiddenProjectIds = this.config.hiddenProjectIds || [];
    
    return tasks.filter(task => {
      const projectId = task.project_id?.toString();
      return !hiddenProjectIds.includes(projectId);
    });
  }

  // Get current hidden project IDs
  getHiddenProjectIds(): string[] {
    return this.config.hiddenProjectIds;
  }

  // Get current seasonal project IDs
  getSeasonalProjectIds(): string[] {
    return this.config.seasonalProjectIds;
  }

  // Get project mappings
  getProjectMappings(): { [key: string]: string } {
    return this.config.projectIdMappings;
  }

  // Get hidden project names (for display)
  getHiddenProjectNames(): string[] {
    const hiddenNames: string[] = [];
    Object.entries(this.config.projectIdMappings).forEach(([name, id]) => {
      if (this.config.hiddenProjectIds.includes(id)) {
        hiddenNames.push(name);
      }
    });
    return hiddenNames;
  }

  // Show current configuration
  showConfig(): void {
    console.log('\n📋 PROJECT FILTER CONFIGURATION');
    console.log('────────────────────────────────────────────');
    console.log('🚫 Hidden Project IDs:');
    if (this.config.hiddenProjectIds && this.config.hiddenProjectIds.length > 0) {
      this.config.hiddenProjectIds.forEach(projectId => {
        const projectName = Object.keys(this.config.projectIdMappings).find(name => 
          this.config.projectIdMappings[name] === projectId
        );
        const nameInfo = projectName ? ` (${projectName})` : '';
        console.log(`   • ID: ${projectId}${nameInfo}`);
      });
    } else {
      console.log('   (none)');
    }
    
    console.log('\n🎄 Seasonal Project IDs:');
    if (this.config.seasonalProjectIds && this.config.seasonalProjectIds.length > 0) {
      this.config.seasonalProjectIds.forEach(projectId => {
        const projectName = Object.keys(this.config.projectIdMappings).find(name => 
          this.config.projectIdMappings[name] === projectId
        );
        const nameInfo = projectName ? ` (${projectName})` : '';
        console.log(`   • ID: ${projectId}${nameInfo}`);
      });
    } else {
      console.log('   (none)');
    }
    
    if (this.config.projectIdMappings && Object.keys(this.config.projectIdMappings).length > 0) {
      console.log('\n📊 Project Mappings:');
      Object.entries(this.config.projectIdMappings)
        .sort(([a], [b]) => a.localeCompare(b))
        .forEach(([name, id]) => {
          console.log(`   • ${name} → ID: ${id}`);
        });
    } else {
      console.log('\n📊 Project Mappings: None yet (will be created when you run filter list)');
    }
    
    console.log('\n💡 Commands:');
    console.log('   node dist/index.js filter hide "Christmas" "Thanksgiving"');
    console.log('   node dist/index.js filter show "Christmas"');
    console.log('   node dist/index.js filter seasonal');
    console.log('   node dist/index.js filter config');
  }

  // Toggle seasonal projects (hide/show based on current date)
  toggleSeasonalProjects(): void {
    const currentMonth = new Date().getMonth() + 1;
    const isHolidaySeason = currentMonth === 12 || currentMonth === 2 || currentMonth === 11;
    
    if (isHolidaySeason) {
      // Show seasonal projects during relevant months
      this.config.hiddenProjectIds = this.config.hiddenProjectIds.filter(id => 
        !this.config.seasonalProjectIds.includes(id)
      );
      this.saveConfig();
      console.log('🎄 Seasonal projects are now visible (holiday season)');
    } else {
      // Hide seasonal projects during other months
      this.config.hiddenProjectIds = [...new Set([...this.config.hiddenProjectIds, ...this.config.seasonalProjectIds])];
      this.saveConfig();
      console.log('📅 Seasonal projects are now hidden (off-season)');
    }
  }
}

export default ProjectFilter; 