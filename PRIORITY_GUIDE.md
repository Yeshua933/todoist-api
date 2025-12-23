# 🎯 Priority Management Guide

## Your 4-Level Priority System

### 🔴 **Priority 1 (High) - "Must Do Today/This Week"**
**Examples:**
- Critical deadlines
- Health/safety issues  
- Financial/legal matters
- Family emergencies
- Urgent work deliverables

**Commands:**
```bash
# Add high priority task
node dist/index.js add "Urgent client call" --high --project "Work"

# List high priority tasks
node dist/index.js list --priority 1 --limit 10

# List overdue high priority tasks
node dist/index.js list --overdue --priority 1 --limit 5
```

### 🟡 **Priority 2 (Medium) - "Should Do Soon"**
**Examples:**
- Important but not urgent tasks
- Planning tasks
- Relationship building
- Weekly planning
- Project preparation

**Commands:**
```bash
# Add medium priority task
node dist/index.js add "Plan next week's meals" --medium --project "Meal Planning"

# List medium priority tasks
node dist/index.js list --priority 2 --limit 10

# List medium priority work tasks
node dist/index.js list --priority 2 --project "Work" --limit 5
```

### 🟢 **Priority 3 (Low) - "Nice to Have"**
**Examples:**
- Quick wins
- Maintenance tasks
- Learning/exploration
- Personal development
- Hobby tasks

**Commands:**
```bash
# Add low priority task
node dist/index.js add "Read new book chapter" --low --project "Personal"

# List low priority tasks (quick wins)
node dist/index.js list --priority 3 --limit 5

# Find simple tasks for quick wins
node dist/index.js list --priority 3 --limit 3
```

### ⚪ **Priority 4 (No Priority) - "Someday/Maybe"**
**Examples:**
- Future projects
- Wishlist items
- Tasks that can wait
- Long-term goals
- Nice-to-have features

**Commands:**
```bash
# Add no priority task
node dist/index.js add "Learn new programming language" --priority 4 --project "Learning"

# List no priority tasks
node dist/index.js list --priority 4 --limit 10

# Review future projects
node dist/index.js list --priority 4 --project "Future Projects"
```

## 🎯 **Daily Priority Workflow**

### **Morning Routine (5 minutes)**
```bash
# 1. Check high priority overdue tasks
node dist/index.js list --overdue --priority 1 --limit 3

# 2. Review today's high priority tasks
node dist/index.js list --today --priority 1 --limit 5

# 3. Quick wins for momentum
node dist/index.js list --priority 3 --limit 2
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

### **Weekly Planning (Sunday)**
```bash
# 1. Review all high priority tasks
node dist/index.js list --priority 1 --limit 10

# 2. Plan medium priority tasks for the week
node dist/index.js list --priority 2 --limit 15

# 3. Review no priority tasks (future planning)
node dist/index.js list --priority 4 --limit 10
```

## 📊 **Priority Distribution Analysis**

Check your current priority distribution:
```bash
# See priority breakdown
node dist/index.js cache report

# Focus on specific priority levels
node dist/index.js list --priority 1 --limit 20
node dist/index.js list --priority 2 --limit 20
node dist/index.js list --priority 3 --limit 20
node dist/index.js list --priority 4 --limit 20
```

## 🎯 **Priority Decision Framework**

When adding a new task, ask these questions:

1. **Is this critical for today/this week?**
   - Yes → Priority 1 (High)
   - No → Continue to question 2

2. **Is this important but can wait?**
   - Yes → Priority 2 (Medium)
   - No → Continue to question 3

3. **Is this nice to have?**
   - Yes → Priority 3 (Low)
   - No → Priority 4 (No Priority)

## 💡 **Priority Management Tips**

### **For High Priority Tasks:**
- Limit to 3-5 per day
- Focus on one at a time
- Complete before moving to medium priority

### **For Medium Priority Tasks:**
- Batch similar tasks together
- Schedule specific time blocks
- Review weekly progress

### **For Low Priority Tasks:**
- Use as quick wins for momentum
- Batch maintenance tasks
- Don't let them accumulate

### **For No Priority Tasks:**
- Review monthly
- Consider if they're still relevant
- Archive or delete old ones

## 🔄 **Priority Adjustment**

### **When to Upgrade Priority:**
- Task becomes urgent
- Deadline approaching
- Dependencies require it

### **When to Downgrade Priority:**
- Task can wait longer
- Other tasks become more important
- Circumstances change

### **Commands for Priority Changes:**
```bash
# Add task with specific priority
node dist/index.js add "Task name" --priority 1 --project "Work"

# Use shorthand flags
node dist/index.js add "Task name" --high --project "Work"
node dist/index.js add "Task name" --medium --project "Personal"
node dist/index.js add "Task name" --low --project "Learning"
``` 