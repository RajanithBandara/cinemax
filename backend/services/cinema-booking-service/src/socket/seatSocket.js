// src/socket/seatSocket.js
const SeatBooking = require('../models/SimpleBooking');

/**
 * Socket.IO handler for real-time seat availability
 * @param {Object} io - Socket.IO server instance
 */
function setupSeatSocket(io) {
  io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);

    /**
     * Join a specific show room for real-time updates
     * Event: 'join-show'
     * Payload: { movieId, cinemaHall, showDate, showTime }
     */
    socket.on('join-show', async (data) => {
      try {
        const { movieId, cinemaHall, showDate, showTime } = data;

        // Validate required fields
        if (!movieId || !cinemaHall || !showDate || !showTime) {
          socket.emit('error', {
            message: 'Missing required fields: movieId, cinemaHall, showDate, showTime'
          });
          return;
        }

        // Create a unique room ID for this show
        const roomId = `show:${movieId}:${cinemaHall}:${showDate}:${showTime}`;

        // Join the room
        socket.join(roomId);
        socket.currentRoom = roomId;

        console.log(`✅ Client ${socket.id} joined room: ${roomId}`);

        // Fetch and send current booked seats
        const bookedSeats = await getBookedSeatsForShow({
          movieId,
          cinemaHall,
          showDate,
          showTime
        });

        socket.emit('seats-update', {
          movieId,
          cinemaHall,
          showDate,
          showTime,
          bookedSeats,
          count: bookedSeats.length,
          timestamp: new Date().toISOString()
        });

      } catch (error) {
        console.error('❌ Error joining show:', error);
        socket.emit('error', {
          message: error.message || 'Failed to join show'
        });
      }
    });

    /**
     * Leave the current show room
     * Event: 'leave-show'
     */
    socket.on('leave-show', () => {
      if (socket.currentRoom) {
        socket.leave(socket.currentRoom);
        console.log(`🚪 Client ${socket.id} left room: ${socket.currentRoom}`);
        socket.currentRoom = null;
      }
    });

    /**
     * Request current seat availability
     * Event: 'request-seats'
     * Payload: { movieId, cinemaHall, showDate, showTime }
     */
    socket.on('request-seats', async (data) => {
      try {
        const { movieId, cinemaHall, showDate, showTime } = data;

        if (!movieId || !cinemaHall || !showDate || !showTime) {
          socket.emit('error', {
            message: 'Missing required fields: movieId, cinemaHall, showDate, showTime'
          });
          return;
        }

        const bookedSeats = await getBookedSeatsForShow({
          movieId,
          cinemaHall,
          showDate,
          showTime
        });

        socket.emit('seats-update', {
          movieId,
          cinemaHall,
          showDate,
          showTime,
          bookedSeats,
          count: bookedSeats.length,
          timestamp: new Date().toISOString()
        });

      } catch (error) {
        console.error('❌ Error fetching seats:', error);
        socket.emit('error', {
          message: error.message || 'Failed to fetch seats'
        });
      }
    });

    /**
     * Handle disconnection
     */
    socket.on('disconnect', () => {
      console.log('🔌 Client disconnected:', socket.id);
      if (socket.currentRoom) {
        socket.leave(socket.currentRoom);
        socket.currentRoom = null;
      }
    });
  });
}

/**
 * Helper function to get booked seats for a specific show
 * @param {Object} params - Show parameters
 * @returns {Promise<Array>} - Array of booked seat labels
 */
async function getBookedSeatsForShow({ movieId, cinemaHall, showDate, showTime }) {
  try {
    const result = await SeatBooking.aggregate([
      {
        $match: {
          movieId,
          cinemaHall,
          showDate,
          showTime,
          bookingStatus: 'confirmed',
          isActive: true
        }
      },
      { $unwind: '$seats' },
      { $group: { _id: null, bookedSeats: { $addToSet: '$seats' } } },
      { $project: { _id: 0, bookedSeats: 1 } }
    ]);

    return result[0]?.bookedSeats || [];
  } catch (error) {
    console.error('Error fetching booked seats:', error);
    throw error;
  }
}

/**
 * Broadcast seat update to all clients in a show room
 * Call this function when a new booking is created
 * @param {Object} io - Socket.IO server instance
 * @param {Object} bookingData - Booking data
 */
async function broadcastSeatUpdate(io, bookingData) {
  try {
    const { movieId, cinemaHall, showDate, showTime } = bookingData;

    if (!movieId || !cinemaHall || !showDate || !showTime) {
      console.warn('⚠️ Missing data for broadcast, skipping');
      return;
    }

    const roomId = `show:${movieId}:${cinemaHall}:${showDate}:${showTime}`;

    // Fetch updated booked seats
    const bookedSeats = await getBookedSeatsForShow({
      movieId,
      cinemaHall,
      showDate,
      showTime
    });

    // Broadcast to all clients in the room
    io.to(roomId).emit('seats-update', {
      movieId,
      cinemaHall,
      showDate,
      showTime,
      bookedSeats,
      count: bookedSeats.length,
      timestamp: new Date().toISOString()
    });

    console.log(`📢 Broadcasted seat update to room: ${roomId}, total booked: ${bookedSeats.length}`);
  } catch (error) {
    console.error('❌ Error broadcasting seat update:', error);
  }
}

module.exports = {
  setupSeatSocket,
  broadcastSeatUpdate
};
