// Configuration for all services to monitor
module.exports = {
  services: [
    {
      name: 'API Gateway',
      url: 'http://localhost:3000/health',
      port: 3000
    },
    {
      name: 'Auth Service',
      url: 'http://localhost:3001/health',
      port: 3001
    },
    {
      name: 'Movie Service',
      url: 'http://localhost:3002/health',
      port: 3002
    },
    {
      name: 'Cinema Hall Service',
      url: 'http://localhost:3003/health',
      port: 3003
    },
    {
      name: 'Payment Service',
      url: 'http://localhost:3004/health',
      port: 3004
    },
    {
      name: 'Review & Loyalty Service',
      url: 'http://localhost:3005/health',
      port: 3005
    },
    {
      name: 'Analytics Service',
      url: 'http://localhost:3006/health',
      port: 3006
    }
  ],
  checkInterval: 30000, // 30 seconds
  timeout: 5000 // 5 seconds timeout for each health check
};

