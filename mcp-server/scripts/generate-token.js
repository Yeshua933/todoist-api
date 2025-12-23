#!/usr/bin/env node

/**
 * Generate a secure random MCP Bearer token
 * Run this script to generate a new token for your MCP server
 */

import crypto from 'crypto';

function generateToken(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

function generateSecureToken() {
  // Generate a longer token for better security
  const token = generateToken(32);
  
  console.log('\n=== MCP Bearer Token Generator ===\n');
  console.log('Generated MCP Bearer Token:');
  console.log(token);
  console.log('\n=== Add this to your .env file ===\n');
  console.log(`MCP_BEARER_TOKEN=${token}`);
  console.log('\n=== Security Notes ===');
  console.log('• Keep this token secret');
  console.log('• Use HTTPS in production');
  console.log('• Rotate tokens regularly');
  console.log('• Never commit tokens to version control\n');
}

// Run the generator
generateSecureToken();
