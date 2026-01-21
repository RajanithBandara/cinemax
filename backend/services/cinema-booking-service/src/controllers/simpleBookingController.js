const SimpleBooking = require('../models/SimpleBooking');

class SimpleBookingController {
  async createSimpleBooking(req, res) {
    try {
      const bookingData = req.body;

      console.log('📥 Received simple booking request:', bookingData);

      // Validate required fields
      const requiredFields = ['bookingNumber', 'userId', 'userName', 'userEmail', 'movieTitle', 'seats'];
      const missingFields = requiredFields.filter(field => !bookingData[field]);

      if (missingFields.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Missing required fields: ${missingFields.join(', ')}`
        });
      }

      // Check if booking already exists
      const existingBooking = await SimpleBooking.findOne({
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

      // Create the booking with ONLY the user's booked seats
      const booking = await SimpleBooking.create({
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
        seats: bookingData.seats, // Only the booked seats array
        totalSeats: bookingData.totalSeats || bookingData.seats.length,
        totalAmount: bookingData.totalAmount || 0,
        paymentMethod: bookingData.paymentMethod || 'credit_card',
        paymentStatus: bookingData.paymentStatus || 'completed',
        bookingStatus: 'confirmed',
        bookingDate: bookingData.bookingDate || new Date()
      });

      console.log('✅ Simple booking created successfully:', booking.bookingNumber);

      res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        data: booking
      });
    } catch (error) {
      console.error('❌ Error creating simple booking:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create booking'
      });
    }
  }

  // Get booking by booking number
  async getBookingByNumber(req, res) {
    try {
      const { bookingNumber } = req.params;

      const booking = await SimpleBooking.findOne({
        bookingNumber,
        isActive: true
      });

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      res.status(200).json({
        success: true,
        data: booking
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get user bookings
  async getUserBookings(req, res) {
    try {
      const { userId } = req.params;

      const bookings = await SimpleBooking.find({
        userId,
        isActive: true
      }).sort({ bookingDate: -1 });

      res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get all bookings (admin)
  async getAllBookings(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      const bookings = await SimpleBooking.find({ isActive: true })
        .sort({ bookingDate: -1 })
        .skip(skip)
        .limit(limit);

      const total = await SimpleBooking.countDocuments({ isActive: true });

      res.status(200).json({
        success: true,
        count: bookings.length,
        total,
        page,
        totalPages: Math.ceil(total / limit),
        data: bookings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Cancel booking
  async cancelBooking(req, res) {
    try {
      const { bookingNumber } = req.params;

      const booking = await SimpleBooking.findOne({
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

      res.status(200).json({
        success: true,
        message: 'Booking cancelled successfully',
        data: booking
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new SimpleBookingController();
