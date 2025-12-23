# Todoist MCP Server Deployment Guide

## Local Setup

### 1. Install Dependencies
```bash
cd mcp-server
npm install
```

### 2. Create Environment File
Create a `.env` file in the `mcp-server` directory:

```bash
# MCP Server Configuration
MCP_SERVER_PORT=3000
MCP_SERVER_HOST=0.0.0.0

# Todoist API Configuration
TODOIST_API_TOKEN=24534550bd9fb871b7ef69fe49d47ca026b777e8

# MCP Authentication (Generate a new secure token)
MCP_BEARER_TOKEN=your_generated_token_here

# Server Configuration
NODE_ENV=production
LOG_LEVEL=info

# Optional Configuration
DEFAULT_PROJECT=Inbox
NOTIFICATION_ENABLED=true
AUTO_SYNC=true
```

### 3. Generate MCP Bearer Token
Run the token generator script:
```bash
node scripts/generate-token.js
```

Copy the generated token and update your `.env` file.

### 4. Test Locally
```bash
npm run dev
```

The server should start on `ws://localhost:3000/ws`

## Linode Deployment

### 1. Create Linode Server
- Choose Ubuntu 22.04 LTS
- Select a plan (Nanode 1GB is sufficient for testing)
- Choose a datacenter close to you
- Set root password

### 2. Connect to Server
```bash
ssh root@your_server_ip
```

### 3. Update System
```bash
apt update && apt upgrade -y
```

### 4. Install Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs
```

### 5. Install PM2 (Process Manager)
```bash
npm install -g pm2
```

### 6. Clone Your Repository
```bash
git clone https://github.com/yourusername/todoist-api.git
cd todoist-api/mcp-server
```

### 7. Install Dependencies
```bash
npm install
npm run build
```

### 8. Set Environment Variables
Create `.env` file with production values:
```bash
nano .env
```

Use the same format as local setup, but set:
- `NODE_ENV=production`
- `MCP_SERVER_HOST=0.0.0.0` (to accept external connections)

### 9. Start with PM2
```bash
pm2 start dist/index.js --name "todoist-mcp"
pm2 startup
pm2 save
```

### 10. Configure Firewall
```bash
ufw allow 3000
ufw enable
```

### 11. Test Connection
From your local machine:
```bash
# Test WebSocket connection
wscat -c ws://your_server_ip:3000/ws
```

## LLM Configuration

### Update Your LLM System Prompt
Replace the placeholders in your system prompt:

```
WSS_ENDPOINT_HERE = wss://your_server_ip:3000/ws
BEARER_TOKEN_HERE = your_generated_mcp_token
```

### Example Connection
```
WSS_ENDPOINT: wss://123.456.789.012:3000/ws
BEARER_TOKEN: a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef12345678
```

## Security Considerations

1. **HTTPS in Production**: Use a reverse proxy (nginx) with Let's Encrypt SSL
2. **Token Rotation**: Regularly rotate your MCP Bearer token
3. **Firewall**: Only expose necessary ports
4. **Monitoring**: Use PM2 monitoring and logs
5. **Backups**: Regular backups of your configuration

## Troubleshooting

### Common Issues

1. **Connection Refused**: Check firewall and port configuration
2. **Authentication Failed**: Verify MCP_BEARER_TOKEN in .env
3. **Todoist API Errors**: Check TODOIST_API_TOKEN validity
4. **Port Already in Use**: Change MCP_SERVER_PORT in .env

### Logs
```bash
# PM2 logs
pm2 logs todoist-mcp

# Real-time logs
pm2 logs todoist-mcp --lines 100 --follow
```

### Restart Service
```bash
pm2 restart todoist-mcp
```

## SSL/HTTPS Setup (Optional)

For production use, set up SSL with nginx:

```bash
# Install nginx
apt install nginx

# Install certbot
apt install certbot python3-certbot-nginx

# Get SSL certificate
certbot --nginx -d yourdomain.com

# Configure nginx reverse proxy
# (See nginx configuration examples)
```

## Monitoring

### PM2 Dashboard
```bash
pm2 monit
```

### System Resources
```bash
htop
df -h
free -h
```

### Network Connections
```bash
netstat -tulpn | grep :3000
```
