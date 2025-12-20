const http = require('http');
const https = require('https');

class HealthChecker {
  constructor(timeout = 5000) {
    this.timeout = timeout;
  }

  /**
   * Check health of a single service
   * @param {Object} service - Service configuration object
   * @returns {Promise<Object>} Health check result
   */
  async checkService(service) {
    const startTime = Date.now();

    return new Promise((resolve) => {
      const url = new URL(service.url);
      const protocol = url.protocol === 'https:' ? https : http;

      const options = {
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: url.pathname,
        method: 'GET',
        timeout: this.timeout
      };

      const req = protocol.request(options, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          const responseTime = Date.now() - startTime;
          const isHealthy = res.statusCode >= 200 && res.statusCode < 300;

          resolve({
            name: service.name,
            url: service.url,
            status: isHealthy ? 'healthy' : 'unhealthy',
            statusCode: res.statusCode,
            responseTime: `${responseTime}ms`,
            timestamp: new Date().toISOString(),
            message: isHealthy ? 'Service is running' : 'Service returned error status',
            data: this.tryParseJSON(data)
          });
        });
      });

      req.on('error', (error) => {
        const responseTime = Date.now() - startTime;
        resolve({
          name: service.name,
          url: service.url,
          status: 'down',
          statusCode: null,
          responseTime: `${responseTime}ms`,
          timestamp: new Date().toISOString(),
          message: error.message,
          error: error.code || 'UNKNOWN_ERROR'
        });
      });

      req.on('timeout', () => {
        req.destroy();
        const responseTime = Date.now() - startTime;
        resolve({
          name: service.name,
          url: service.url,
          status: 'timeout',
          statusCode: null,
          responseTime: `${responseTime}ms`,
          timestamp: new Date().toISOString(),
          message: 'Request timeout',
          error: 'TIMEOUT'
        });
      });

      req.end();
    });
  }

  /**
   * Check health of all services
   * @param {Array} services - Array of service configurations
   * @returns {Promise<Object>} Aggregated health check results
   */
  async checkAllServices(services) {
    const checks = await Promise.all(
      services.map(service => this.checkService(service))
    );

    const healthySvcs = checks.filter(c => c.status === 'healthy');
    const unhealthySvcs = checks.filter(c => c.status === 'unhealthy');
    const downSvcs = checks.filter(c => c.status === 'down');
    const timeoutSvcs = checks.filter(c => c.status === 'timeout');

    return {
      overall: {
        status: downSvcs.length === 0 && timeoutSvcs.length === 0 && unhealthySvcs.length === 0
          ? 'healthy'
          : downSvcs.length === checks.length
          ? 'critical'
          : 'degraded',
        totalServices: checks.length,
        healthy: healthySvcs.length,
        unhealthy: unhealthySvcs.length,
        down: downSvcs.length,
        timeout: timeoutSvcs.length,
        timestamp: new Date().toISOString()
      },
      services: checks
    };
  }

  /**
   * Try to parse JSON, return original string if fails
   */
  tryParseJSON(str) {
    try {
      return JSON.parse(str);
    } catch (e) {
      return str;
    }
  }
}

module.exports = HealthChecker;

