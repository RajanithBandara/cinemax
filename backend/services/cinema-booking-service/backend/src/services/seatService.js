// src/services/seatService.js
const Seat = require('../models/Seat');
const Show = require('../models/Show');

class SeatService {
  // Get available seats for a show
  async getAvailableSeats(showId) {
    // First, release expired reservations
    await this.releaseExpiredReservations(showId);

    const seats = await Seat.find({ 
      showId, 
      isActive: true 
    }).sort({ row: 1, column: 1 });

    return seats;
  }

  // Get seats by status
  async getSeatsByStatus(showId, status) {
    return await Seat.find({ 
      showId, 
      status, 
      isActive: true 
    }).sort({ row: 1, column: 1 });
  }

  // Reserve seats (10-minute hold)
  async reserveSeats(showId, seatNumbers, userId) {
    // Release expired reservations first
    await this.releaseExpiredReservations(showId);

    const seats = await Seat.find({
      showId,
      seatNumber: { $in: seatNumbers },
      isActive: true
    });

    // Check if all seats exist
    if (seats.length !== seatNumbers.length) {
      throw new Error('One or more seats not found');
    }

    // Check if all seats are available
    const unavailableSeats = seats.filter(s => s.status !== 'available');
    if (unavailableSeats.length > 0) {
      throw new Error(`Seats ${unavailableSeats.map(s => s.seatNumber).join(', ')} are not available`);
    }

    // Reserve seats with 10-minute hold
    const holdDuration = parseInt(process.env.SEAT_HOLD_DURATION_MINUTES) || 10;
    const reservedUntil = new Date(Date.now() + holdDuration * 60 * 1000);

    const updatePromises = seats.map(seat => 
      Seat.findByIdAndUpdate(
        seat._id,
        {
          status: 'reserved',
          reservedUntil,
          reservedBy: userId
        },
        { new: true }
      )
    );

    const reservedSeats = await Promise.all(updatePromises);

    return {
      reservedSeats,
      reservedUntil,
      message: `Seats reserved until ${reservedUntil.toLocaleString()}`
    };
  }

  // Confirm seat booking (convert reserved to booked)
  async confirmBooking(showId, seatNumbers, userId) {
    const seats = await Seat.find({
      showId,
      seatNumber: { $in: seatNumbers },
      status: 'reserved',
      reservedBy: userId,
      isActive: true
    });

    if (seats.length !== seatNumbers.length) {
      throw new Error('Some seats are no longer reserved for this user');
    }

    // Check for expired reservations
    const expiredSeats = seats.filter(s => s.isReservationExpired());
    if (expiredSeats.length > 0) {
      throw new Error('Reservation has expired. Please reserve seats again');
    }

    // Mark seats as booked
    const updatePromises = seats.map(seat =>
      Seat.findByIdAndUpdate(
        seat._id,
        {
          status: 'booked',
          reservedUntil: null,
          reservedBy: null
        },
        { new: true }
      )
    );

    return await Promise.all(updatePromises);
  }

  // Release seats (for cancellation)
  async releaseSeats(showId, seatNumbers) {
    return await Seat.updateMany(
      {
        showId,
        seatNumber: { $in: seatNumbers }
      },
      {
        status: 'available',
        reservedUntil: null,
        reservedBy: null
      }
    );
  }

  // Release expired reservations
  async releaseExpiredReservations(showId = null) {
    const query = {
      status: 'reserved',
      reservedUntil: { $lt: new Date() }
    };

    if (showId) {
      query.showId = showId;
    }

    const result = await Seat.updateMany(
      query,
      {
        status: 'available',
        reservedUntil: null,
        reservedBy: null
      }
    );

    return result;
  }

  // Block/Unblock seats (for maintenance)
  async blockSeats(showId, seatNumbers) {
    return await Seat.updateMany(
      {
        showId,
        seatNumber: { $in: seatNumbers },
        status: 'available'
      },
      { status: 'blocked' }
    );
  }

  async unblockSeats(showId, seatNumbers) {
    return await Seat.updateMany(
      {
        showId,
        seatNumber: { $in: seatNumbers },
        status: 'blocked'
      },
      { status: 'available' }
    );
  }

  // Get seat details with pricing
  async getSeatsWithPricing(showId, seatNumbers) {
    const show = await Show.findById(showId);
    if (!show) throw new Error('Show not found');

    const seats = await Seat.find({
      showId,
      seatNumber: { $in: seatNumbers }
    });

    return seats.map(seat => ({
      seatNumber: seat.seatNumber,
      type: seat.type,
      price: show.pricing[seat.type],
      status: seat.status
    }));
  }
}

module.exports = new SeatService();