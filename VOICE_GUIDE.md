# 🎤 Voice Commands with Google Gemini Integration

Transform your Todoist workflow with voice commands powered by Google Gemini AI! This system allows you to manage your tasks using natural language.

## 🚀 Quick Start

### 1. **Get Your Google Gemini API Key**

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### 2. **Set Up Environment Variables**

Add your Gemini API key to your `.env` file:
```bash
# Add this line to your .env file
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. **Install Dependencies**
```bash
npm install
npm run build
```

### 4. **Start Voice Commands**
```bash
npm run voice
```

## 🎯 Voice Command Examples

### **Daily Overview**
```
🎤 Say your command: show me my daily overview
🤖 Executing: daily_overview
```

### **Add Tasks**
```
🎤 Say your command: add a high priority task to call the client
🤖 Executing: add_task
✅ Adding task: call the client
✅ Task added successfully!
```

### **Complete Tasks**
```
🎤 Say your command: complete the task about calling the client
🤖 Executing: complete_task
✅ Completed: call the client
```

### **Show Specific Tasks**
```
🎤 Say your command: show me my overdue tasks
🤖 Executing: show_overdue
🚨 Overdue Tasks:
1. Go over Mail
   🔴 High Overdue (2025-06-20)
```

## 🗣️ Natural Language Commands

### **Daily Management**
- "Show me my daily overview"
- "What's my task summary today?"
- "Give me a daily summary"

### **Adding Tasks**
- "Add a task to call the client"
- "Create a high priority task for project review"
- "Add a cleaning task for tomorrow"
- "New task: buy groceries"

### **Completing Tasks**
- "Complete the client call task"
- "Mark the grocery shopping as done"
- "Finish the project review task"
- "Done with the cleaning task"

### **Viewing Tasks**
- "Show my overdue tasks"
- "What's due today?"
- "Show my work tasks"
- "List my cleaning tasks"
- "What are my high priority tasks?"
- "Show tasks excluding cleaning"
- "Show work tasks only"
- "Show tasks without low priority"

## 🤖 How It Works

### **1. Natural Language Processing**
The system uses Google Gemini AI to understand your voice commands and convert them into structured actions.

### **2. Command Parsing**
Your natural language is parsed into:
- **Action**: What you want to do (add, complete, show, etc.)
- **Parameters**: Details like task name, priority, project, etc.
- **Confidence**: How sure the AI is about the command

### **3. Task Execution**
The parsed command is executed against your Todoist API to:
- Add new tasks
- Complete existing tasks
- Show filtered task lists
- Display daily overviews

## 🔧 Advanced Features

### **Smart Task Matching**
When completing tasks, the system:
1. Searches for tasks matching your description
2. Shows multiple matches if found
3. Completes the task if only one match exists

### **Fallback Parsing**
If Gemini AI fails to parse your command, the system falls back to keyword matching:
- "add" → Add task
- "complete" → Complete task
- "overdue" → Show overdue tasks
- "today" → Show today's tasks
- "work" → Show work tasks
- "cleaning" → Show cleaning tasks

### **Error Handling**
- Invalid commands are gracefully handled
- API errors are clearly displayed
- Suggestions are provided for better commands

## 📱 Voice Command Examples

### **Morning Routine**
```
🎤 "Show me my daily overview"
🎤 "What are my overdue tasks?"
🎤 "Add a task to review emails"
```

### **Work Session**
```
🎤 "Show my work tasks"
🎤 "Add a high priority task for client meeting"
🎤 "Complete the project review task"
```

### **Home Management**
```
🎤 "Show my cleaning tasks"
🎤 "Add a task to buy groceries"
🎤 "Complete the laundry task"
🎤 "Show tasks excluding cleaning"
🎤 "Show my projects"
```

## 🛠️ Technical Implementation

### **Architecture**
```
Voice Input → Gemini AI → Command Parser → Todoist API → Task Management
```

### **Key Components**
1. **VoiceCommandSystem**: Main orchestrator
2. **GoogleGenerativeAI**: Natural language processing
3. **TodoistAPI**: Task management
4. **Fallback Parser**: Keyword-based command matching

### **Supported Actions**
- `daily_overview`: Show comprehensive daily summary
- `add_task`: Create new tasks
- `complete_task`: Mark tasks as done
- `show_overdue`: Display overdue tasks
- `show_today`: Show today's tasks
- `show_work`: Display work tasks
- `show_cleaning`: Show cleaning tasks
- `list_tasks`: General task listing
- `exclude_projects`: Show tasks excluding specific projects
- `show_projects`: Display project directory with IDs

## 🔒 Security & Privacy

### **API Key Management**
- Store API keys in `.env` file (not committed to git)
- Use environment variables for sensitive data
- Never expose API keys in code

### **Data Privacy**
- Voice commands are processed by Google Gemini
- Task data is managed through Todoist API
- No voice data is stored locally

## 🆕 Enhanced Features

### **Advanced Filtering**
- **Project Exclusion**: "Show tasks excluding cleaning"
- **Multiple Project Exclusion**: "Show tasks excluding work and cleaning"
- **Priority Filtering**: "Show high priority tasks only"
- **Debug Mode**: "Show tasks with debug information"

### **Project Management**
- **Project Directory**: "Show my projects"
- **Project IDs**: "Show project with ID 2177125892"
- **CSV Support**: "Exclude projects 2245504994,2338994121"

### **Cache Management**
- **Force Refresh**: "Refresh my tasks from API"
- **Cache Status**: "Show cached task information"

## 🚀 Future Enhancements

### **Real Voice Recognition**
```bash
# Future implementation could include:
npm install @google-cloud/speech
npm install node-record-lpcm16
```

### **Voice Response**
```bash
# Text-to-speech for responses
npm install @google-cloud/text-to-speech
```

### **Mobile Integration**
- iOS/Android apps
- Smart speaker integration
- Car voice commands

## 🐛 Troubleshooting

### **Gemini API Issues**
```bash
# Check your API key
echo $GEMINI_API_KEY

# Test Gemini connection
curl -H "Authorization: Bearer $GEMINI_API_KEY" \
  https://generativelanguage.googleapis.com/v1beta/models
```

### **Todoist API Issues**
```bash
# Test Todoist connection
node dist/index.js test
```

### **Common Errors**
- **"GEMINI_API_KEY not found"**: Add your API key to `.env`
- **"Could not parse command"**: Try simpler, clearer commands
- **"No tasks found"**: Check task names and spelling

## 💡 Pro Tips

1. **Be Specific**: "Complete the client call task" vs "Complete task"
2. **Use Natural Language**: "Show me my overdue tasks" vs "list overdue"
3. **Include Context**: "Add a high priority work task" vs "add task"
4. **Practice Commands**: Start with simple commands and build up
5. **Use Task Names**: Reference specific task names for completion

## 🎉 Getting Started

1. **Set up your API keys**
2. **Run the voice system**: `npm run voice`
3. **Try simple commands**: "show daily overview"
4. **Add tasks**: "add a task to buy milk"
5. **Complete tasks**: "complete the milk task"

Your voice-controlled Todoist workflow is ready! 🎤✨ 