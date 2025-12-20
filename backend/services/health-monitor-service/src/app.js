const express = require('express');
const healthRoutes = require('./routes/health.routes');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS for development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Routes
app.use('/api/monitor', healthRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'CinemaX Health Monitor Service',
    version: '1.0.0',
    endpoints: {
      selfHealth: '/api/monitor/health',
      allServices: '/api/monitor/services',
      cachedResults: '/api/monitor/services/cache',
      specificService: '/api/monitor/services/:serviceName'
    },
    documentation: 'https://github.com/your-repo/docs'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

module.exports = app;

