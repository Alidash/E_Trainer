// ecosystem.config.cjs - PM2 Configuration for AI Tutor Suite
module.exports = {
  apps: [
    {
      name: 'ai-tutor-suite',
      script: 'npx',
      args: 'wrangler pages dev dist --d1=ai-tutor-suite-production --local --ip 0.0.0.0 --port 3000',
      env: {
        NODE_ENV: 'development',
        PORT: 3000
      },
      watch: false, // Disable PM2 file monitoring
      instances: 1, // Development mode uses only one instance
      exec_mode: 'fork'
    }
  ]
}