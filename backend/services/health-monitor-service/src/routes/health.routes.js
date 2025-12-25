const express = require('express');
const router = express.Router();
const healthController = require('../controllers/health.controller');

// Health check for the monitor service itself
router.get('/health', (req, res) => healthController.getSelfHealth(req, res));

// Get all services health status
router.get('/services', (req, res) => healthController.getAllServicesHealth(req, res));

// Get last cached health check
router.get('/services/cache', (req, res) => healthController.getLastCheck(req, res));

// Get specific service health status
router.get('/services/:serviceName', (req, res) => healthController.getServiceHealth(req, res));

module.exports = router;

