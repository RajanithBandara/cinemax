const HealthChecker = require('../services/health-checker');
const servicesConfig = require('../config/services.config');

class HealthController {
  constructor() {
    this.healthChecker = new HealthChecker(servicesConfig.timeout);
    this.lastCheck = null;
  }

  /**
   * Get health status of all services
   */
  async getAllServicesHealth(req, res) {
    try {
      const healthStatus = await this.healthChecker.checkAllServices(servicesConfig.services);
      this.lastCheck = healthStatus;

      const statusCode = healthStatus.overall.status === 'healthy' ? 200 :
                        healthStatus.overall.status === 'degraded' ? 207 : 500;

      res.status(statusCode).json(healthStatus);
    } catch (error) {
      res.status(500).json({
        error: 'Health check failed',
        message: error.message
      });
    }
  }

  /**
   * Get health status of a specific service
   */
  async getServiceHealth(req, res) {
    try {
      const serviceName = req.params.serviceName;
      const service = servicesConfig.services.find(
        s => s.name.toLowerCase().replace(/\s+/g, '-') === serviceName.toLowerCase()
      );

      if (!service) {
        return res.status(404).json({
          error: 'Service not found',
          message: `No service found with name: ${serviceName}`
        });
      }

      const healthStatus = await this.healthChecker.checkService(service);
      const statusCode = healthStatus.status === 'healthy' ? 200 : 503;

      res.status(statusCode).json(healthStatus);
    } catch (error) {
      res.status(500).json({
        error: 'Health check failed',
        message: error.message
      });
    }
  }

  /**
   * Get the last cached health check result
   */
  getLastCheck(req, res) {
    if (!this.lastCheck) {
      return res.status(404).json({
        message: 'No health check has been performed yet'
      });
    }

    res.status(200).json(this.lastCheck);
  }

  /**
   * Health check for the monitor service itself
   */
  getSelfHealth(req, res) {
    res.status(200).json({
      status: 'healthy',
      service: 'Health Monitor Service',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage()
    });
  }
}

module.exports = new HealthController();

