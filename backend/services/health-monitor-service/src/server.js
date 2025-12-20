const app = require('./app');
const HealthChecker = require('./services/health-checker');
const servicesConfig = require('./config/services.config');

const PORT = process.env.PORT || 3007;

// Start server
const server = app.listen(PORT, () => {
  console.log(`✅ Health Monitor Service running on http://localhost:${PORT}`);
  console.log(`📊 Monitoring ${servicesConfig.services.length} services`);
  console.log(`🔍 Check interval: ${servicesConfig.checkInterval / 1000}s`);
  console.log('\n📋 Available Endpoints:');
  console.log(`   - GET http://localhost:${PORT}/`);
  console.log(`   - GET http://localhost:${PORT}/api/monitor/health`);
  console.log(`   - GET http://localhost:${PORT}/api/monitor/services`);
  console.log(`   - GET http://localhost:${PORT}/api/monitor/services/cache`);
  console.log(`   - GET http://localhost:${PORT}/api/monitor/services/:serviceName`);
  console.log('\n🔄 Starting periodic health checks...\n');
});

// Periodic health checks (optional background monitoring)
const healthChecker = new HealthChecker(servicesConfig.timeout);
let checkCount = 0;

const performPeriodicCheck = async () => {
  checkCount++;
  console.log(`[${new Date().toISOString()}] Running health check #${checkCount}...`);

  const results = await healthChecker.checkAllServices(servicesConfig.services);

  console.log(`Status: ${results.overall.status.toUpperCase()} | ` +
              `Healthy: ${results.overall.healthy}/${results.overall.totalServices} | ` +
              `Down: ${results.overall.down} | ` +
              `Timeout: ${results.overall.timeout}`);

  // Log any issues
  const issues = results.services.filter(s => s.status !== 'healthy');
  if (issues.length > 0) {
    console.log('⚠️  Issues detected:');
    issues.forEach(issue => {
      console.log(`   - ${issue.name}: ${issue.status} (${issue.message})`);
    });
  }
  console.log('');
};

// Run initial check after 5 seconds
setTimeout(performPeriodicCheck, 5000);

// Then run periodically
const intervalId = setInterval(performPeriodicCheck, servicesConfig.checkInterval);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 SIGTERM received, shutting down gracefully...');
  clearInterval(intervalId);
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT received, shutting down gracefully...');
  clearInterval(intervalId);
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

module.exports = server;

