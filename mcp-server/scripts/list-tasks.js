#!/usr/bin/env node

/**
 * List all tasks using the MCP server
 */

import WebSocket from 'ws';

const SERVER_URL = 'ws://localhost:3000/ws';

function listTasks() {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(SERVER_URL);
    
    ws.on('open', () => {
      console.log('🔗 Connected to MCP server');
      
      // Request to list all tasks
      const request = {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: 'todoist.list_tasks',
          arguments: {}
        }
      };
      
      console.log('📤 Requesting all tasks...');
      ws.send(JSON.stringify(request));
    });

    ws.on('message', (data) => {
      try {
        const response = JSON.parse(data.toString());
        
        if (response.error) {
          console.error('❌ Error:', response.error.message);
          ws.close();
          reject(new Error(response.error.message));
          return;
        }
        
        if (response.result && response.result.content) {
          const taskData = JSON.parse(response.result.content[0].text);
          
          console.log('\n📋 Your Todoist Tasks:');
          console.log(`Total: ${taskData.count} tasks\n`);
          
          if (taskData.tasks && taskData.tasks.length > 0) {
            taskData.tasks.forEach((task, index) => {
              const dueText = task.due ? ` ${task.due}` : '';
              const priorityText = task.priority ? ` [${task.priority}]` : '';
              const projectText = task.project ? ` #${task.project}` : '';
              const labelsText = task.labels && task.labels.length > 0 ? ` (${task.labels.join(', ')})` : '';
              
              console.log(`${index + 1}. ${task.content}${dueText}${priorityText}${projectText}${labelsText}`);
            });
          } else {
            console.log('No tasks found.');
          }
        }
        
        ws.close();
        resolve();
      } catch (error) {
        console.error('❌ Error parsing response:', error);
        ws.close();
        reject(error);
      }
    });

    ws.on('error', (error) => {
      console.error('❌ WebSocket error:', error.message);
      reject(error);
    });

    ws.on('close', () => {
      console.log('\n🔌 Connection closed');
    });
  });
}

// Run the script
listTasks()
  .then(() => {
    console.log('\n✅ Task listing completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Failed to list tasks:', error.message);
    process.exit(1);
  });
