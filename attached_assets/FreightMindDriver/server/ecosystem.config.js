module.exports = {
  apps: [
    {
      name: 'freightmind-backend',
      script: 'index.ts',
      interpreter: 'node',
      interpreter_args: '--loader tsx',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 80
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 80
      }
    }
  ]
};