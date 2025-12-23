# 🎯 Personal Todoist Workflow Guide

Based on your current task load (207 tasks, 62 overdue), here's a practical workflow to help you manage your tasks effectively.

## 🎯 **Priority Management System**

### **Your 4-Level Priority Framework**
- **🔴 Priority 1 (High)** - "Must Do Today/This Week"
  - Critical deadlines, health/safety, financial/legal matters, family emergencies
  - **Command**: `node dist/index.js list --priority 1`
  
- **🟡 Priority 2 (Medium)** - "Should Do Soon"  
  - Important but not urgent, planning tasks, relationship building
  - **Command**: `node dist/index.js list --priority 2`
  
- **🟢 Priority 3 (Low)** - "Nice to Have"
  - Quick wins, maintenance tasks, learning/exploration
  - **Command**: `node dist/index.js list --priority 3`
  
- **⚪ Priority 4 (No Priority)** - "Someday/Maybe"
  - Future projects, wishlist items, tasks that can wait
  - **Command**: `node dist/index.js list --priority 4`

### **Priority-Based Daily Workflow**
```bash
# 1. Start with high priority overdue tasks
node dist/index.js list --overdue --priority 1 --limit 5

# 2. Check today's high priority tasks
node dist/index.js list --today --priority 1 --limit 5

# 3. Review medium priority tasks for the week
node dist/index.js list --priority 2 --limit 10

# 4. Quick wins (low priority, simple tasks)
node dist/index.js list --priority 3 --limit 5
```

### **Daily Workflow Example**
**Morning:**
- Open 🔴 Do Today filter: `node dist/index.js list --today --priority 1 --limit 3`
- Pick 1–3 "Must Do" tasks
- Focus on completing these first

**Afternoon:**
- Clear 🟡 planning tasks if time/energy allows: `node dist/index.js list --priority 2 --limit 5`
- Work on medium priority tasks when you have capacity

**Evening:**
- Do 1 🟢 task (low-effort win): `node dist/index.js list --priority 3 --limit 1`
- End the day with a quick win for momentum

**Weekly (Sunday):**
- Review ⚪ list weekly: `node dist/index.js list --priority 4 --limit 10`
- Clean up and reorganize future tasks

### **Priority Decision Framework**
When adding new tasks, ask yourself:
1. **Is this critical for today/this week?** → Priority 1
2. **Is this important but can wait?** → Priority 2  
3. **Is this nice to have?** → Priority 3
4. **Is this for the future?** → Priority 4

## 🌅 **Daily Morning Routine (5-10 minutes)**

### 1. **Start with Daily Overview**
```bash
node dist/index.js daily
```
This gives you:
- 📊 Summary of all tasks
- 🚨 Overdue tasks (priority focus)
- 📅 Today's tasks
- 🔴 High priority tasks
- 💼 Work tasks
- 🧹 Cleaning tasks

### 2. **Focus on Overdue Tasks First**
```bash
# See all overdue tasks
node dist/index.js list --overdue --limit 10

# Complete an overdue task
node dist/index.js complete "task name or ID"
```

### 3. **Check Today's Priorities**
```bash
# See what's due today
node dist/index.js list --today

# Add urgent tasks for today
node dist/index.js add "Urgent task" --high --today
```

## 📋 **Weekly Planning (Sunday Evening)**

### 1. **Review the Week Ahead**
```bash
# See upcoming tasks
node dist/index.js list --upcoming --limit 20

# Focus on specific projects
node dist/index.js list --project "Work" --limit 10
node dist/index.js list --project "Cleaning" --limit 10
```

### 2. **Plan Your Week**
```bash
# Add weekly planning tasks
node dist/index.js add "Plan meals for week" --high --project "Meal Planning"
node dist/index.js add "Review work priorities" --high --project "Work"
node dist/index.js add "Clean house" --medium --project "Cleaning"
```

## 🎯 **Priority-Based Workflow**

### **High Priority Tasks (Do First)**
```bash
# See all high priority tasks
node dist/index.js list --priority 1 --limit 10

# Complete high priority tasks
node dist/index.js complete <task_id>
```

### **Work Tasks (During Work Hours)**
```bash
# Focus on work tasks
node dist/index.js list --project "Work" --limit 10

# Add new work tasks
node dist/index.js add "New work task" --high --project "Work"

# Exclude non-work tasks to focus
node dist/index.js list --exclude-project "Cleaning" --exclude-project "Personal" --limit 10
```

### **Cleaning Tasks (Weekend Focus)**
```bash
# See cleaning tasks
node dist/index.js list --project "Cleaning" --limit 10

# Add cleaning tasks
node dist/index.js add "Clean kitchen" --medium --project "Cleaning"

# Focus only on cleaning (exclude other projects)
node dist/index.js list --exclude-project "Work" --exclude-project "Personal" --limit 10
```

## ⚡ **Quick Actions Throughout the Day**

### **Add Tasks Quickly**
```bash
# Quick high priority task
node dist/index.js add "Call client" --high --project "Work"

# Task with due date
node dist/index.js add "Buy groceries" --due tomorrow --project "Personal"

# Task with labels
node dist/index.js add "Review proposal" --high --project "Work" --labels "urgent,review"
```

### **Complete Tasks**
```bash
# Complete by task name
node dist/index.js complete "Call client"

# Complete by task ID (more precise)
node dist/index.js complete 9388300628
```

### **Check Progress**
```bash
# See what you've accomplished
node dist/index.js list --completed --limit 10

# Check specific project progress
node dist/index.js list --project "Work" --limit 10

# See project directory with IDs
node dist/index.js projects

# Use project IDs for precise filtering
node dist/index.js list --project-id "2177125892" --limit 10
```

## 🧹 **Task Management Strategies**

### **For Your 62 Overdue Tasks:**

1. **Start with the Oldest Overdue Tasks**
   ```bash
   node dist/index.js list --overdue --limit 5
   ```

2. **Focus on High Priority Overdue Tasks**
   ```bash
   node dist/index.js list --overdue --priority 1 --limit 10
   ```

3. **Batch Similar Tasks**
   - Complete all cleaning tasks together
   - Handle all work tasks in one session
   - Process all personal tasks together

4. **Exclude Non-Priority Projects**
   ```bash
   # Focus only on work and personal tasks
   node dist/index.js list --overdue --exclude-project "Cleaning" --limit 10
   
   # Focus only on high priority work tasks
   node dist/index.js list --overdue --project "Work" --priority 1 --limit 10
   

   ```

### **For Your 186 High Priority Tasks:**

1. **Use the Daily Workflow Command**
   ```bash
   node dist/index.js daily
   ```

2. **Focus on One Project at a Time**
   ```bash
   # Work tasks
   node dist/index.js list --project "Work" --priority 1
   
   # Cleaning tasks
   node dist/index.js list --project "Cleaning" --priority 1
   ```

3. **Exclude Low Priority Projects**
   ```bash
   # Focus on work and personal only
   node dist/index.js list --priority 1 --exclude-project "Cleaning" --limit 10
   
   # Use project IDs for precise filtering
   node dist/index.js list --project-id "2177125892" --priority 1 --limit 10
   ```

## 📊 **Progress Tracking**

### **Daily Progress Check**
```bash
# See what you completed today
node dist/index.js list --completed --limit 10

# Check remaining high priority tasks
node dist/index.js list --priority 1 --limit 10
```

### **Weekly Review**
```bash
# See all tasks by project
node dist/index.js list --project "Work"
node dist/index.js list --project "Cleaning"
node dist/index.js list --project "Personal"
```

## 🎯 **Recommended Daily Schedule**

### **Morning (15 minutes)**
1. `node dist/index.js daily` - Get overview
2. Complete 2-3 overdue tasks
3. Plan today's priorities

### **Midday (5 minutes)**
1. Check work tasks: `node dist/index.js list --project "Work" --limit 5`
2. Complete 1-2 work tasks
3. Add any new urgent tasks

### **Evening (10 minutes)**
1. Review today's progress
2. Plan tomorrow's priorities
3. Add any new tasks that came up

## 💡 **Pro Tips**

1. **Use Task IDs for Precise Completion**
   - Copy task IDs from the list output
   - Use: `node dist/index.js complete 9388300628`

2. **Batch Similar Tasks**
   - Complete all cleaning tasks together
   - Handle all work tasks in one session

3. **Set Realistic Daily Goals**
   - Aim to complete 5-10 tasks per day
   - Focus on overdue tasks first
   - Don't add too many new tasks

4. **Use the Daily Workflow Command Regularly**
   - Run `node dist/index.js daily` every morning
   - It helps you see the big picture

5. **Keep Task Descriptions Clear**
   - Use specific, actionable language
   - Include context when needed

6. **Use Project IDs for Precise Filtering**
   - Run `node dist/index.js projects` to see all project IDs
   - Use project IDs in filters for exact matches
   - Example: `node dist/index.js list --project-id "2177125892"`

7. **Exclude Non-Essential Projects**
   - Use `--exclude-project` to focus on what matters
   - Combine with other filters for precise results
   - Example: `node dist/index.js list --priority 1 --exclude-project "Cleaning"`


8. **Use Debug Mode for Troubleshooting**
   - Add `--debug` flag to see detailed filtering information
   - Helpful when exclude filters aren't working as expected

## 🚀 **Getting Started**

1. **First Day**: Run `node dist/index.js daily` and focus on overdue tasks
2. **First Week**: Complete 5-10 overdue tasks per day
3. **Ongoing**: Use the daily workflow to maintain momentum

Remember: The goal is progress, not perfection. Start with the overdue tasks and work your way through systematically! 