// src/services/bookingService.js
const Booking = require('../models/Booking');
const Show = require('../models/Show');
const seatService = require('./seatService');

class BookingService {
  // Generate unique booking number
  async generateBookingNumber() {
    const prefix = process.env.BOOKING_PREFIX || 'BK';
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    
    // Find the last booking for today
    const lastBooking = await Booking.findOne({
      bookingNumber: new RegExp(`^${prefix}${dateStr}`)
    }).sort({ bookingNumber: -1 });

    let sequence = 1;
    if (lastBooking) {
      const lastSequence = parseInt(lastBooking.bookingNumber.slice(-3));
      sequence = lastSequence + 1;
    }

    return `${prefix}${dateStr}${sequence.toString().padStart(3, '0')}`;
  }

  // Create a new booking
  async createBooking(bookingData) {
    const { showId, userId, seatNumbers, userDetails, paymentDetails } = bookingData;

    // Get show details
    const show = await Show.findById(showId);
    if (!show) throw new Error('Show not found');

    // Get seat details with pricing
    const seatsWithPricing = await seatService.getSeatsWithPricing(showId, seatNumbers);
    
    // Calculate total amount
    const totalAmount = seatsWithPricing.reduce((sum, seat) => sum + seat.price, 0);

    // Confirm seat booking
    await seatService.confirmBooking(showId, seatNumbers, userId);

    // Generate booking number
    const bookingNumber = await this.generateBookingNumber();

    // Create booking with embedded data
    const booking = await Booking.create({
      bookingNumber,
      userId,
      userName: userDetails.name,
      userEmail: userDetails.email,
      userPhone: userDetails.phone,
      showId: show._id,
      showDetails: {
        movieTitle: show.movieTitle,
        showDate: show.showDate,
        showTime: show.showTime,
        screenNumber: show.screenNumber,
        format: show.format,
        language: show.language
      },
      selectedSeats: seatsWithPricing.map(seat => ({
        seatNumber: seat.seatNumber,
        type: seat.type,
        price: seat.price
      })),
      totalAmount,
      payment: {
        method: paymentDetails.method,
        transactionId: paymentDetails.transactionId,
        status: 'completed',
        paidAt: new Date()
      },
      bookingStatus: 'confirmed'
    });

    return booking;
  }

  // Get booking by booking number
  async getBookingByNumber(bookingNumber) {
    return await Booking.findOne({ bookingNumber, isActive: true })
      .populate('showId');
  }

  // Get user booking history
  async getUserBookings(userId, filters = {}) {
    const query = { userId, isActive: true };

    if (filters.status) {
      query.bookingStatus = filters.status;
    }

    if (filters.fromDate || filters.toDate) {
      query.bookingDate = {};
      if (filters.fromDate) {
        query.bookingDate.$gte = new Date(filters.fromDate);
      }
      if (filters.toDate) {
        query.bookingDate.$lte = new Date(filters.toDate);
      }
    }

    return await Booking.find(query)
      .sort({ bookingDate: -1 })
      .populate('showId');
  }

  // Cancel booking
  async cancelBooking(bookingNumber, cancellationReason) {
    const booking = await Booking.findOne({ bookingNumber, isActive: true });
    if (!booking) throw new Error('Booking not found');

    if (booking.bookingStatus !== 'confirmed') {
      throw new Error('Only confirmed bookings can be cancelled');
    }

    // Release seats
    const seatNumbers = booking.selectedSeats.map(s => s.seatNumber);
    await seatService.releaseSeats(booking.showId, seatNumbers);

    // Update booking status
    booking.bookingStatus = 'cancelled';
    booking.cancellationReason = cancellationReason || 'Cancelled by user';
    booking.cancelledAt = new Date();
    
    await booking.save();

    return booking;
  }

  // Get bookings by show
  async getBookingsByShow(showId) {
    return await Booking.find({ 
      showId, 
      bookingStatus: 'confirmed',
      isActive: true 
    }).sort({ bookingDate: -1 });
  }

  // Calculate revenue
  async calculateRevenue(filters = {}) {
    const matchQuery = { 
      bookingStatus: 'confirmed',
      'payment.status': 'completed',
      isActive: true 
    };

    if (filters.showId) {
      matchQuery.showId = filters.showId;
    }

    if (filters.movieTitle) {
      matchQuery['showDetails.movieTitle'] = filters.movieTitle;
    }

    if (filters.fromDate || filters.toDate) {
      matchQuery['showDetails.showDate'] = {};
      if (filters.fromDate) {
        matchQuery['showDetails.showDate'].$gte = new Date(filters.fromDate);
      }
      if (filters.toDate) {
        matchQuery['showDetails.showDate'].$lte = new Date(filters.toDate);
      }
    }

    const bookings = await Booking.find(matchQuery);
    
    const totalRevenue = bookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
    const totalBookings = bookings.length;
    const totalSeats = bookings.reduce((sum, booking) => sum + booking.selectedSeats.length, 0);

    return {
      totalRevenue,
      totalBookings,
      totalSeats,
      averageBookingValue: totalBookings > 0 ? (totalRevenue / totalBookings).toFixed(2) : 0,
      bookings
    };
  }

  // Get booking statistics
  async getBookingStats(showId) {
    const bookings = await Booking.find({ 
      showId, 
      bookingStatus: 'confirmed',
      isActive: true 
    });

    const seatTypeCount = {
      standard: 0,
      premium: 0,
      vip: 0
    };

    let totalRevenue = 0;

    bookings.forEach(booking => {
      totalRevenue += booking.totalAmount;
      booking.selectedSeats.forEach(seat => {
        seatTypeCount[seat.type]++;
      });
    });

    return {
      totalBookings: bookings.length,
      totalSeatsBooked: bookings.reduce((sum, b) => sum + b.selectedSeats.length, 0),
      seatTypeDistribution: seatTypeCount,
      totalRevenue
    };
  }
}

module.exports = new BookingService();