// src/services/showService.js
const Show = require('../models/Show');
const Seat = require('../models/Seat');

class ShowService {
  // Create a new show with automatic seat generation
  async createShow(showData) {
    const show = await Show.create(showData);
    
    // Generate seats for the show
    await this.generateSeats(show);
    
    return show;
  }

  // Generate seats based on layout configuration
  async generateSeats(show) {
    const seats = [];
    const rows = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const { totalRows, totalColumns } = show.seatLayout;

    for (let rowIndex = 0; rowIndex < totalRows; rowIndex++) {
      const rowLetter = rows[rowIndex];
      
      for (let col = 1; col <= totalColumns; col++) {
        // Define seat type based on row position
        let seatType = 'standard';
        if (rowIndex < 2) {
          seatType = 'vip'; // First 2 rows are VIP
        } else if (rowIndex < 5) {
          seatType = 'premium'; // Rows 3-5 are premium
        }

        seats.push({
          showId: show._id,
          seatNumber: `${rowLetter}${col}`,
          row: rowLetter,
          column: col,
          type: seatType,
          status: 'available'
        });
      }
    }

    await Seat.insertMany(seats);
  }

  // Get show by ID
  async getShowById(showId) {
    return await Show.findById(showId);
  }

  // Get available shows with filters
  async getAvailableShows(filters = {}) {
    const query = { isActive: true, status: { $in: ['scheduled', 'ongoing'] } };

    if (filters.movieId) query.movieId = filters.movieId;
    if (filters.showDate) {
      const date = new Date(filters.showDate);
      const nextDay = new Date(date);
      nextDay.setDate(date.getDate() + 1);
      query.showDate = { $gte: date, $lt: nextDay };
    }
    if (filters.screenNumber) query.screenNumber = filters.screenNumber;
    if (filters.format) query.format = filters.format;
    if (filters.language) query.language = filters.language;

    return await Show.find(query).sort({ showDate: 1, showTime: 1 });
  }

  // Update show status
  async updateShowStatus(showId, status) {
    return await Show.findByIdAndUpdate(
      showId,
      { status },
      { new: true, runValidators: true }
    );
  }

  // Get show occupancy status
  async getShowOccupancy(showId) {
    const show = await Show.findById(showId);
    if (!show) throw new Error('Show not found');

    const seats = await Seat.find({ showId });
    
    const totalSeats = seats.length;
    const availableSeats = seats.filter(s => s.status === 'available').length;
    const bookedSeats = seats.filter(s => s.status === 'booked').length;
    const reservedSeats = seats.filter(s => s.status === 'reserved').length;
    const blockedSeats = seats.filter(s => s.status === 'blocked').length;

    return {
      show,
      occupancy: {
        totalSeats,
        availableSeats,
        bookedSeats,
        reservedSeats,
        blockedSeats,
        occupancyPercentage: ((bookedSeats / totalSeats) * 100).toFixed(2)
      }
    };
  }

  // Delete show (soft delete)
  async deleteShow(showId) {
    return await Show.findByIdAndUpdate(
      showId,
      { isActive: false, status: 'cancelled' },
      { new: true }
    );
  }
}

module.exports = new ShowService();