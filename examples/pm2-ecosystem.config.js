/**
 * PM2 Ecosystem Configuration Example
 *
 * This configuration runs multiple backend microservices with PM2,
 * making it easy for Claude to debug issues by reading service logs.
 *
 * Usage:
 *   pm2 start ecosystem.config.js
 *   pm2 logs [service-name]
 *   pm2 restart [service-name]
 *   pm2 stop all
 *   pm2 monit
 */

module.exports = {
  apps: [
    // Main API Service
    {
      name: 'api-server',
      script: 'npm',
      args: 'start',
      cwd: './backend/api',
      instances: 1,
      autorestart: true,
      watch: false, // Set to true for development hot-reload
      max_memory_restart: '1G',
      error_file: './backend/api/logs/error.log',
      out_file: './backend/api/logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      env: {
        NODE_ENV: 'development',
        PORT: 3001,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
    },

    // Authentication Service
    {
      name: 'auth-service',
      script: 'npm',
      args: 'start',
      cwd: './backend/auth',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      error_file: './backend/auth/logs/error.log',
      out_file: './backend/auth/logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      env: {
        NODE_ENV: 'development',
        PORT: 3002,
      },
    },

    // Email Service
    {
      name: 'email-service',
      script: 'npm',
      args: 'start',
      cwd: './backend/email',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      error_file: './backend/email/logs/error.log',
      out_file: './backend/email/logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      env: {
        NODE_ENV: 'development',
        PORT: 3003,
      },
    },

    // Notification Service
    {
      name: 'notification-service',
      script: 'npm',
      args: 'start',
      cwd: './backend/notifications',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      error_file: './backend/notifications/logs/error.log',
      out_file: './backend/notifications/logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      env: {
        NODE_ENV: 'development',
        PORT: 3004,
      },
    },

    // File Upload Service
    {
      name: 'upload-service',
      script: 'npm',
      args: 'start',
      cwd: './backend/upload',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      error_file: './backend/upload/logs/error.log',
      out_file: './backend/upload/logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      env: {
        NODE_ENV: 'development',
        PORT: 3005,
      },
    },

    // Background Job Worker
    {
      name: 'job-worker',
      script: 'npm',
      args: 'run worker',
      cwd: './backend/workers',
      instances: 2, // Run 2 worker instances
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      error_file: './backend/workers/logs/error.log',
      out_file: './backend/workers/logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      env: {
        NODE_ENV: 'development',
      },
    },

    // Scheduled Tasks
    {
      name: 'scheduler',
      script: 'npm',
      args: 'run scheduler',
      cwd: './backend/scheduler',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      error_file: './backend/scheduler/logs/error.log',
      out_file: './backend/scheduler/logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      env: {
        NODE_ENV: 'development',
      },
    },
  ],
};
