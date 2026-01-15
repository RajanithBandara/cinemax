// src/server.js
require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/database');

const PORT = process.env.PORT || 4004;

// Connect to database
connectDB();

// Start server
const server = app.listen(PORT, () => {
  console.log(`

                                                              
   🎬 Movies Management Service Started Successfully 🎬       
                                                               
   Environment: ${process.env.NODE_ENV?.toUpperCase().padEnd(48)}
   Port: ${PORT.toString().padEnd(56)}
  API Version: ${(process.env.API_VERSION || 'v1').padEnd(49)}                                                         
   Base URL: http://localhost:${PORT}/api/${process.env.API_VERSION || 'v1'}/movies${' '.repeat(17)}
   Health: http://localhost:${PORT}/health${' '.repeat(25)}


  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  server.close(() => process.exit(1));
});