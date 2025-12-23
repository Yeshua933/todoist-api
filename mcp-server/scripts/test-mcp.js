#!/usr/bin/env node

/**
 * Test script for the MCP server
 * This script tests the WebSocket connection and basic MCP functionality
 */

import WebSocket from 'ws';

// Configuration
const SERVER_URL = 'ws://localhost:3000/ws';
const TEST_TIMEOUT = 10000; // 10 seconds

// Test data
const testRequests = [
  {
    name: 'List Tools',
    request: {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/list'
    }
  },
  {
    name: 'Get Tool Info',
    request: {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/get',
      params: { name: 'todoist.list_projects' }
    }
  },
  {
    name: 'List Projects',
    request: {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: {
        name: 'todoist.list_projects',
        arguments: {}
      }
    }
  }
];

function runTests() {
  console.log('🧪 Testing MCP Server...\n');
  
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(SERVER_URL);
    let testIndex = 0;
    let passedTests = 0;
    let failedTests = 0;

    // Set timeout for connection
    const connectionTimeout = setTimeout(() => {
      ws.close();
      reject(new Error('Connection timeout'));
    }, TEST_TIMEOUT);

    ws.on('open', () => {
      console.log('✅ Connected to MCP server');
      clearTimeout(connectionTimeout);
      
      // Start running tests
      runNextTest();
    });

    ws.on('message', (data) => {
      try {
        const response = JSON.parse(data.toString());
        const currentTest = testRequests[testIndex - 1];
        
        console.log(`\n📨 Response for "${currentTest.name}":`);
        console.log(JSON.stringify(response, null, 2));
        
        if (response.error) {
          console.log(`❌ Test "${currentTest.name}" failed:`, response.error.message);
          failedTests++;
        } else {
          console.log(`✅ Test "${currentTest.name}" passed`);
          passedTests++;
        }
        
        // Run next test or finish
        if (testIndex < testRequests.length) {
          runNextTest();
        } else {
          finishTests();
        }
      } catch (error) {
        console.error('❌ Error parsing response:', error);
        failedTests++;
        runNextTest();
      }
    });

    ws.on('error', (error) => {
      console.error('❌ WebSocket error:', error.message);
      clearTimeout(connectionTimeout);
      reject(error);
    });

    ws.on('close', () => {
      console.log('\n🔌 Connection closed');
    });

    function runNextTest() {
      if (testIndex >= testRequests.length) {
        finishTests();
        return;
      }

      const test = testRequests[testIndex];
      console.log(`\n🧪 Running test: ${test.name}`);
      console.log(`📤 Sending:`, JSON.stringify(test.request, null, 2));
      
      ws.send(JSON.stringify(test.request));
      testIndex++;
    }

    function finishTests() {
      console.log('\n📊 Test Results:');
      console.log(`✅ Passed: ${passedTests}`);
      console.log(`❌ Failed: ${failedTests}`);
      console.log(`📈 Success Rate: ${((passedTests / testRequests.length) * 100).toFixed(1)}%`);
      
      ws.close();
      resolve({ passed: passedTests, failed: failedTests });
    }
  });
}

// Run tests if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests()
    .then((results) => {
      console.log('\n🎉 Testing completed!');
      process.exit(results.failed > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('\n💥 Testing failed:', error.message);
      console.log('\n💡 Make sure the MCP server is running:');
      console.log('   npm run dev');
      process.exit(1);
    });
}

export { runTests };
