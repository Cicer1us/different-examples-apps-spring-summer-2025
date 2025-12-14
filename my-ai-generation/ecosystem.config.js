module.exports = {
  apps: [
    {
      name: 'python-consumer',
      script: 'main.py',
      autorestart: true,
      watch: true,
      pid: '~/.pm2/pids//file.pid',
      instances: 2,
      max_memory_restart: '1G',
      env: {
        ENV: 'development'
      },
      env_production: {
        ENV: 'production'
      }
    }
  ]
}