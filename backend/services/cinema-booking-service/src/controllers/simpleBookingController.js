const SeatBooking = require('../models/SimpleBooking');
const { broadcastSeatUpdate } = require('../socket/seatSocket');

class SimpleBookingController {

  // Create simple booking
  async createSimpleBooking(req, res) {
    try {
      const bookingData = req.body;

      console.log('📥 Received simple booking request:', bookingData);

      // Validate required fields
      const requiredFields = ['bookingNumber', 'userId', 'userName', 'userEmail', 'movieTitle', 'seats'];
      const missingFields = requiredFields.filter(field => bookingData[field] === undefined || bookingData[field] === null);

      if (missingFields.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Missing required fields: ${missingFields.join(', ')}`
        });
      }

      // seats must be an array with at least 1 seat
      if (!Array.isArray(bookingData.seats) || bookingData.seats.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'seats must be a non-empty array'
        });
      }

      // Check if booking already exists
      const existingBooking = await SeatBooking.findOne({
        bookingNumber: bookingData.bookingNumber
      });

      if (existingBooking) {
        console.log('ℹ️ Booking already exists:', bookingData.bookingNumber);
        return res.status(200).json({
          success: true,
          message: 'Booking already exists',
          data: existingBooking
        });
      }

      // Create the booking
      const booking = await SeatBooking.create({
        bookingNumber: bookingData.bookingNumber,
        transactionId: bookingData.transactionId || bookingData.bookingNumber,

        userId: bookingData.userId,
        userName: bookingData.userName,
        userEmail: bookingData.userEmail,
        userPhone: bookingData.userPhone || 'N/A',

        movieId: bookingData.movieId || bookingData.bookingNumber,
        movieTitle: bookingData.movieTitle,
        cinemaHall: bookingData.cinemaHall || 'N/A',
        showDate: bookingData.showDate || new Date().toISOString(),
        showTime: bookingData.showTime || '00:00',

        seats: bookingData.seats,
        totalSeats: bookingData.totalSeats || bookingData.seats.length,

        totalAmount: bookingData.totalAmount || 0,
        paymentMethod: bookingData.paymentMethod || 'credit_card',
        paymentStatus: bookingData.paymentStatus || 'completed',

        bookingStatus: 'confirmed',
        bookingDate: bookingData.bookingDate || new Date(),

        isActive: true
      });

      console.log('✅ Simple booking created successfully:', booking.bookingNumber);

      // Broadcast seat update to all connected clients
      const io = req.app.get('io');
      if (io) {
        await broadcastSeatUpdate(io, {
          movieId: booking.movieId,
          cinemaHall: booking.cinemaHall,
          showDate: booking.showDate,
          showTime: booking.showTime
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        data: booking
      });

    } catch (error) {
      console.error('❌ Error creating simple booking:', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to create booking'
      });
    }
  }

  // ✅ Get booked seats for a specific show
  async getBookedSeatsForShow(req, res) {
    try {
      const { movieId, cinemaHall, showDate, showTime } = req.query;

      // Basic validation
      const missing = [];
      if (!movieId) missing.push("movieId");
      if (!cinemaHall) missing.push("cinemaHall");
      if (!showDate) missing.push("showDate");
      if (!showTime) missing.push("showTime");

      if (missing.length) {
        return res.status(400).json({
          success: false,
          message: `Missing query params: ${missing.join(", ")}`
        });
      }

      // Aggregation: unique seats for this show
      const result = await SeatBooking.aggregate([
        {
          $match: {
            movieId,
            cinemaHall,
            showDate,
            showTime,
            bookingStatus: "confirmed",
            isActive: true
          }
        },
        { $unwind: "$seats" },
        { $group: { _id: null, bookedSeats: { $addToSet: "$seats" } } },
        { $project: { _id: 0, bookedSeats: 1 } }
      ]);

      const bookedSeats = result[0]?.bookedSeats ?? [];

      return res.status(200).json({
        success: true,
        movieId,
        cinemaHall,
        showDate,
        showTime,
        count: bookedSeats.length,
        bookedSeats
      });

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get booking by booking number
  async getBookingByNumber(req, res) {
    try {
      const { bookingNumber } = req.params;

      const booking = await SeatBooking.findOne({
        bookingNumber,
        isActive: true
      });

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: booking
      });

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get user bookings
  async getUserBookings(req, res) {
    try {
      const { userId } = req.params;

      const bookings = await SeatBooking.find({
        userId,
        isActive: true
      }).sort({ bookingDate: -1 });

      return res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings
      });

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get all bookings (admin)
  async getAllBookings(req, res) {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 20;
      const skip = (page - 1) * limit;

      const bookings = await SeatBooking.find({ isActive: true })
          .sort({ bookingDate: -1 })
          .skip(skip)
          .limit(limit);

      const total = await SeatBooking.countDocuments({ isActive: true });

      return res.status(200).json({
        success: true,
        count: bookings.length,
        total,
        page,
        totalPages: Math.ceil(total / limit),
        data: bookings
      });

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Cancel booking
  async cancelBooking(req, res) {
    try {
      const { bookingNumber } = req.params;

      const booking = await SeatBooking.findOne({
        bookingNumber,
        isActive: true
      });

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      if (booking.bookingStatus !== 'confirmed') {
        return res.status(400).json({
          success: false,
          message: 'Only confirmed bookings can be cancelled'
        });
      }

      booking.bookingStatus = 'cancelled';
      booking.cancelledAt = new Date();
      await booking.save();

      // Broadcast seat update to all connected clients
      const io = req.app.get('io');
      if (io) {
        await broadcastSeatUpdate(io, {
          movieId: booking.movieId,
          cinemaHall: booking.cinemaHall,
          showDate: booking.showDate,
          showTime: booking.showTime
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Booking cancelled successfully',
        data: booking
      });

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new SimpleBookingController();
