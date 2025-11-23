# PM2 Setup Guide for Backend Debugging

## Why PM2?

**The Problem**: When running multiple backend microservices, Claude can't see their logs while they're running. You can't just ask "what's wrong with the email service?" - Claude has no visibility.

**The Solution**: PM2 process manager makes logs accessible to Claude and provides excellent service management.

## Benefits

- **Real-time log access**: Claude can read any service's logs anytime
- **Auto-restart**: Services restart automatically on crashes
- **Memory monitoring**: Track memory usage per service
- **Easy management**: Start/stop/restart individual services
- **Better debugging**: Claude can autonomously debug issues

## Installation

### 1. Install PM2 globally

```bash
npm install -g pm2
```

### 2. Create ecosystem configuration

Copy the example configuration:

```bash
cp ~/Developer/claude-pro/examples/pm2-ecosystem.config.js ./ecosystem.config.js
```

### 3. Customize for your project

Edit `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [
    {
      name: 'your-service-name',
      script: 'npm',
      args: 'start',
      cwd: './path/to/service',
      error_file: './path/to/service/logs/error.log',
      out_file: './path/to/service/logs/out.log',
      env: {
        NODE_ENV: 'development',
        PORT: 3001,
      },
    },
    // Add more services...
  ],
};
```

### 4. Create log directories

```bash
# Create logs directory for each service
mkdir -p backend/api/logs
mkdir -p backend/auth/logs
mkdir -p backend/email/logs
# etc...
```

## Basic Usage

### Start all services

```bash
pm2 start ecosystem.config.js
```

### View all services status

```bash
pm2 list
```

or

```bash
pm2 status
```

### View logs for specific service

```bash
pm2 logs api-server
```

### View logs for all services

```bash
pm2 logs
```

### Monitor services (real-time metrics)

```bash
pm2 monit
```

### Restart a service

```bash
pm2 restart api-server
```

### Stop a service

```bash
pm2 stop api-server
```

### Stop all services

```bash
pm2 stop all
```

### Delete a service from PM2

```bash
pm2 delete api-server
```

### Delete all services

```bash
pm2 delete all
```

## Package.json Scripts

Add these scripts to your root `package.json`:

```json
{
  "scripts": {
    "pm2:start": "pm2 start ecosystem.config.js",
    "pm2:stop": "pm2 stop all",
    "pm2:restart": "pm2 restart all",
    "pm2:logs": "pm2 logs",
    "pm2:status": "pm2 status",
    "pm2:monit": "pm2 monit",
    "pm2:delete": "pm2 delete all"
  }
}
```

Now you can use:

```bash
pnpm pm2:start
pnpm pm2:logs
pnpm pm2:status
```

## Claude Debugging Workflow

### Before PM2:

```
You: "The email service is throwing errors"
You: [Manually find terminal running email service]
You: [Copy last 50 lines of logs]
You: [Paste into Claude]
Claude: "Let me analyze this..."
```

### With PM2:

```
You: "The email service is throwing errors"
Claude: [Runs] pm2 logs email-service --lines 200
Claude: [Reads the logs directly]
Claude: "I see the issue - database connection timeout on line 45..."
Claude: [Runs] pm2 restart email-service
Claude: "Restarted the service, monitoring for errors..."
```

Claude can now debug autonomously!

## Configuration Options

### Memory Limits

```javascript
{
  name: 'api-server',
  max_memory_restart: '1G', // Restart if memory exceeds 1GB
}
```

### Watch Mode (Development)

```javascript
{
  name: 'api-server',
  watch: true, // Auto-restart on file changes
  ignore_watch: ['node_modules', 'logs'], // Don't watch these
}
```

### Multiple Instances (Clustering)

```javascript
{
  name: 'api-server',
  instances: 4, // Run 4 instances
  exec_mode: 'cluster', // Cluster mode for load balancing
}
```

### Custom Interpreter

```javascript
{
  name: 'ts-service',
  script: 'src/index.ts',
  interpreter: 'ts-node', // Use ts-node instead of node
}
```

### Environment Variables

```javascript
{
  name: 'api-server',
  env: {
    NODE_ENV: 'development',
    PORT: 3001,
    DB_HOST: 'localhost',
  },
  env_production: {
    NODE_ENV: 'production',
    PORT: 3001,
    DB_HOST: 'prod-db-host',
  },
}
```

Start with production env:

```bash
pm2 start ecosystem.config.js --env production
```

## Log Management

### View last N lines

```bash
pm2 logs api-server --lines 100
```

### Clear logs

```bash
pm2 flush
```

### Log rotation (install module)

```bash
pm2 install pm2-logrotate
```

Configure log rotation:

```bash
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true
```

## Process Management

### Save process list (survives reboots)

```bash
pm2 save
```

### Setup startup script

```bash
pm2 startup
```

This will generate a command to run (follow the instructions).

### Resurrect processes after reboot

```bash
pm2 resurrect
```

## Troubleshooting

### Service won't start

1. Check the logs:
   ```bash
   pm2 logs api-server --err
   ```

2. Verify the script path:
   ```bash
   cd ./backend/api && npm start
   ```

3. Check PM2 logs:
   ```bash
   pm2 logs
   ```

### Port already in use

1. Find what's using the port:
   ```bash
   lsof -i :3001
   ```

2. Kill the process:
   ```bash
   kill -9 [PID]
   ```

3. Restart PM2 service:
   ```bash
   pm2 restart api-server
   ```

### Service keeps crashing

1. Check error logs:
   ```bash
   cat backend/api/logs/error.log
   ```

2. Disable auto-restart temporarily:
   ```bash
   pm2 stop api-server
   pm2 start ecosystem.config.js --name api-server --no-autorestart
   ```

3. Debug the issue
4. Re-enable auto-restart:
   ```bash
   pm2 delete api-server
   pm2 start ecosystem.config.js
   ```

## Best Practices

### DO:
- ✅ Use descriptive service names
- ✅ Set appropriate memory limits
- ✅ Configure log rotation
- ✅ Use environment-specific configs
- ✅ Create logs directories before starting
- ✅ Save process list after setup

### DON'T:
- ❌ Run with watch mode in production
- ❌ Set max_memory_restart too low
- ❌ Forget to create log directories
- ❌ Use PM2 for frontend (use vite/webpack dev server)
- ❌ Leave debugging processes running

## Integration with CLAUDE.md

Add this to your project's `CLAUDE.md`:

```markdown
## Backend Services (PM2)

All backend services run via PM2 for better debugging.

### Start services:
\`\`\`bash
pnpm pm2:start
\`\`\`

### View logs:
\`\`\`bash
pm2 logs [service-name]
pm2 logs api-server --lines 200
\`\`\`

### Restart service:
\`\`\`bash
pm2 restart [service-name]
\`\`\`

### Service status:
\`\`\`bash
pm2 status
\`\`\`

### Available services:
- api-server (port 3001)
- auth-service (port 3002)
- email-service (port 3003)
- notification-service (port 3004)
- upload-service (port 3005)
```

## Advanced: Watch Mode with Exceptions

For development, you might want hot-reload but not for all files:

```javascript
{
  name: 'api-server',
  watch: true,
  ignore_watch: [
    'node_modules',
    'logs',
    '*.log',
    'test',
    'coverage',
  ],
  watch_options: {
    followSymlinks: false,
    usePolling: false,
  },
}
```

## PM2 Plus (Optional Monitoring)

For production, consider PM2 Plus for advanced monitoring:

```bash
pm2 plus
```

Features:
- Web dashboard
- Real-time monitoring
- Exception tracking
- Custom metrics
- Notifications

## Alternatives to PM2

If PM2 doesn't fit your needs:

- **nodemon**: Simple, good for single service dev
- **Docker Compose**: Better for containerized services
- **Kubernetes**: For production at scale
- **systemd**: For Linux system services

But for local development with multiple Node services, PM2 is hard to beat.

## Next Steps

1. Install PM2 globally
2. Copy and customize ecosystem.config.js
3. Create log directories
4. Start services with PM2
5. Test debugging workflow with Claude
6. Configure log rotation
7. Set up startup script for development machine

---

**Pro tip**: Once you get used to PM2, you'll wonder how you ever debugged microservices without it!
