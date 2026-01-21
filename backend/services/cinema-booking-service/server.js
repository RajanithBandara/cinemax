// src/server.js
const dotenv = require('dotenv');
dotenv.config();
const app = require('./src/app');
const connectDatabase = require('./src/config/database');
const http = require('http');
const { Server } = require('socket.io');
const { setupSeatSocket } = require('./src/socket/seatSocket');

const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4000';

// Connect to database
connectDatabase();

// Create HTTP server
const server = http.createServer(app);

// Setup Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: FRONTEND_URL,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Setup Socket.IO handlers
setupSeatSocket(io);

// Make io accessible to routes
app.set('io', io);

// Start server
server.listen(PORT, () => {
  console.log(`
   Cinema Booking Service                               
   Server is running on port ${PORT}                      
   Environment: ${process.env.NODE_ENV}
   Socket.IO enabled: ✅                          
                                                        
   API Endpoints:                                       
   - Shows: http://localhost:${PORT}/api/shows            
   - Seats: http://localhost:${PORT}/api/seats            
   - Bookings: http://localhost:${PORT}/api/bookings
   - Simple Bookings: http://localhost:${PORT}/api/simple-bookings
   
   Socket.IO: ws://localhost:${PORT}
                                                        
   Mongo Express UI: http://localhost:8081              
   (Username: admin, Password: admin123)                
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});