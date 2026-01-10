// src/server.js
require('dotenv').config();
const app = require('./app');
const connectDatabase = require('./config/database');

const PORT = process.env.PORT || 4005;

// Connect to database
connectDatabase();

// Start server
const server = app.listen(PORT, () => {
  console.log(`
   Cinema Booking Service                               
   Server is running on port ${PORT}                      
   Environment: ${process.env.NODE_ENV}                          
                                                        
   API Endpoints:                                       
   - Shows: http://localhost:${PORT}/api/shows            
   - Seats: http://localhost:${PORT}/api/seats            
   - Bookings: http://localhost:${PORT}/api/bookings      
                                                        
   Mongo Express UI: http://localhost:8081              
   (Username: admin, Password: admin123)                
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});