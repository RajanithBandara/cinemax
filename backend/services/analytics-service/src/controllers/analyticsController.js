const axios = require('axios');

// Microservice URLs
const MOVIES_SERVICE_URL = process.env.MOVIES_SERVICE_URL || 'http://localhost:4004';
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:4002';
const BOOKING_SERVICE_URL = process.env.BOOKING_SERVICE_URL || 'http://localhost:4005';
const HALL_SERVICE_URL = process.env.HALL_SERVICE_URL || 'http://localhost:4003';
const REVIEW_RATINGS_SERVICE_URL = process.env.REVIEW_RATINGS_SERVICE_URL || 'http://localhost:4007';

/**
 * Helper function to fetch all bookings (handles pagination)
 */
const getAllBookingsData = async () => {
    try {
        // Fetch with high limit to get all bookings
        const response = await axios.get(`${BOOKING_SERVICE_URL}/api/simple-bookings?limit=10000`);
        return response.data?.bookings || response.data?.data || [];
    } catch (error) {
        console.error('Error fetching all bookings:', error.message);
        return [];
    }
};

/**
 * Get total movie count
 */
const getMovieCount = async () => {
    try {
        const response = await axios.get(`${MOVIES_SERVICE_URL}/api/v1/movies`);
        const movies = response.data?.data || response.data || [];
        return Array.isArray(movies) ? movies.length : 0;
    } catch (error) {
        console.error('Error fetching movie count:', error.message);
        return 0;
    }
};

/**
 * Get total user count
 */
const getUserCount = async () => {
    try {
        const response = await axios.get(`${AUTH_SERVICE_URL}/users/userscount`);
        return response.data?.count || 0;
    } catch (error) {
        console.error('Error fetching user count:', error.message);
        return 0;
    }
};

/**
 * Get total bookings count
 */
const getBookingCount = async () => {
    try {
        const bookings = await getAllBookingsData();
        return bookings.length;
    } catch (error) {
        console.error('Error fetching booking count:', error.message);
        return 0;
    }
};

/**
 * Get total revenue from bookings
 */
const getTotalRevenue = async () => {
    try {
        const bookings = await getAllBookingsData();

        return bookings
            .filter(booking => booking.bookingStatus === 'confirmed')
            .reduce((sum, booking) => sum + (booking.totalAmount || 0), 0);
    } catch (error) {
        console.error('Error fetching total revenue:', error.message);
        return 0;
    }
};

/**
 * Get top movies booked (last week or all time)
 */
const getTopMoviesBooked = async (days = 7) => {
    try {
        const bookings = await getAllBookingsData();

        // Filter bookings from last X days
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        const recentBookings = bookings.filter(booking => {
            const bookingDate = new Date(booking.createdAt || booking.bookingDate);
            return bookingDate >= cutoffDate && booking.bookingStatus === 'confirmed';
        });

        // Count bookings per movie
        const movieCounts = {};
        recentBookings.forEach(booking => {
            const movieId = booking.movieId;
            const movieTitle = booking.movieTitle || 'Unknown Movie';

            if (!movieCounts[movieId]) {
                movieCounts[movieId] = {
                    movieId,
                    movieTitle,
                    bookingCount: 0,
                    totalSeats: 0,
                    totalRevenue: 0
                };
            }

            movieCounts[movieId].bookingCount++;
            movieCounts[movieId].totalSeats += booking.totalSeats || 0;
            movieCounts[movieId].totalRevenue += booking.totalAmount || 0;
        });

        // Convert to array and sort by booking count
        return Object.values(movieCounts)
            .sort((a, b) => b.bookingCount - a.bookingCount)
            .slice(0, 10); // Top 10

    } catch (error) {
        console.error('Error fetching top movies booked:', error.message);
        return [];
    }
};

/**
 * Get top movie genres/categories booked
 */
const getTopGenresBooked = async (days = 7) => {
    try {
        // Get all movies to map genres
        const moviesResponse = await axios.get(`${MOVIES_SERVICE_URL}/api/v1/movies`);
        const movies = moviesResponse.data?.data || moviesResponse.data || [];

        // Get bookings
        const bookings = await getAllBookingsData();

        // Filter bookings from last X days
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        const recentBookings = bookings.filter(booking => {
            const bookingDate = new Date(booking.createdAt || booking.bookingDate);
            return bookingDate >= cutoffDate && booking.bookingStatus === 'confirmed';
        });

        // Create movie lookup map
        const movieMap = {};
        movies.forEach(movie => {
            movieMap[movie._id || movie.id] = movie;
        });

        // Count bookings per genre
        const genreCounts = {};
        recentBookings.forEach(booking => {
            const movie = movieMap[booking.movieId];
            if (!movie || !movie.genre) return;

            const genres = Array.isArray(movie.genre) ? movie.genre : [movie.genre];

            genres.forEach(genre => {
                if (!genreCounts[genre]) {
                    genreCounts[genre] = {
                        genre,
                        bookingCount: 0,
                        totalSeats: 0,
                        totalRevenue: 0
                    };
                }

                genreCounts[genre].bookingCount++;
                genreCounts[genre].totalSeats += booking.totalSeats || 0;
                genreCounts[genre].totalRevenue += booking.totalAmount || 0;
            });
        });

        // Convert to array and sort
        return Object.values(genreCounts)
            .sort((a, b) => b.bookingCount - a.bookingCount)
            .slice(0, 10); // Top 10

    } catch (error) {
        console.error('Error fetching top genres booked:', error.message);
        return [];
    }
};

/**
 * Get most booked seats (last week)
 */
const getTopSeatsBooked = async (days = 7) => {
    try {
        const bookings = await getAllBookingsData();

        // Filter bookings from last X days
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        const recentBookings = bookings.filter(booking => {
            const bookingDate = new Date(booking.createdAt || booking.bookingDate);
            return bookingDate >= cutoffDate && booking.bookingStatus === 'confirmed';
        });

        // Count seat occurrences
        const seatCounts = {};
        recentBookings.forEach(booking => {
            const seats = booking.seats || [];
            const hall = booking.cinemaHall || 'Unknown Hall';

            seats.forEach(seat => {
                const key = `${hall}-${seat}`;
                if (!seatCounts[key]) {
                    seatCounts[key] = {
                        seat,
                        hall,
                        bookingCount: 0
                    };
                }
                seatCounts[key].bookingCount++;
            });
        });

        // Convert to array and sort
        return Object.values(seatCounts)
            .sort((a, b) => b.bookingCount - a.bookingCount)
            .slice(0, 20); // Top 20 seats

    } catch (error) {
        console.error('Error fetching top seats booked:', error.message);
        return [];
    }
};

/**
 * Get bookings trend (daily bookings for last X days)
 */
const getBookingsTrend = async (days = 30) => {
    try {
        const bookings = await getAllBookingsData();

        // Filter bookings from last X days
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        const recentBookings = bookings.filter(booking => {
            const bookingDate = new Date(booking.createdAt || booking.bookingDate);
            return bookingDate >= cutoffDate;
        });

        // Group by date
        const dailyCounts = {};
        recentBookings.forEach(booking => {
            const date = new Date(booking.createdAt || booking.bookingDate).toISOString().split('T')[0];

            if (!dailyCounts[date]) {
                dailyCounts[date] = {
                    date,
                    bookingCount: 0,
                    confirmedCount: 0,
                    cancelledCount: 0,
                    totalRevenue: 0,
                    totalSeats: 0
                };
            }

            dailyCounts[date].bookingCount++;
            if (booking.bookingStatus === 'confirmed') {
                dailyCounts[date].confirmedCount++;
                dailyCounts[date].totalRevenue += booking.totalAmount || 0;
            } else if (booking.bookingStatus === 'cancelled') {
                dailyCounts[date].cancelledCount++;
            }
            dailyCounts[date].totalSeats += booking.totalSeats || 0;
        });

        // Convert to array and sort by date
        return Object.values(dailyCounts)
            .sort((a, b) => new Date(a.date) - new Date(b.date));

    } catch (error) {
        console.error('Error fetching bookings trend:', error.message);
        return [];
    }
};

/**
 * Get hall occupancy statistics
 */
const getHallOccupancy = async () => {
    try {
        const bookings = await getAllBookingsData();

        const hallsResponse = await axios.get(`${HALL_SERVICE_URL}/api/halls`);
        const halls = hallsResponse.data?.items || hallsResponse.data?.data || hallsResponse.data || [];

        if (!Array.isArray(halls)) return [];

        // Filter confirmed bookings
        const confirmedBookings = bookings.filter(b => b.bookingStatus === 'confirmed');

        // Count seats per hall
        const hallStats = {};
        confirmedBookings.forEach(booking => {
            const hall = booking.cinemaHall;
            if (!hallStats[hall]) {
                hallStats[hall] = {
                    hallName: hall,
                    totalBookings: 0,
                    totalSeatsBooked: 0,
                    capacity: 0
                };
            }
            hallStats[hall].totalBookings++;
            hallStats[hall].totalSeatsBooked += booking.totalSeats || 0;
        });

        // Add capacity info from halls data
        halls.forEach(hall => {
            const hallName = hall.hallName || hall.hallId;
            if (hallStats[hallName]) {
                hallStats[hallName].capacity = hall.capacity || 0;
                hallStats[hallName].occupancyRate =
                    hall.capacity > 0
                    ? ((hallStats[hallName].totalSeatsBooked / hall.capacity) * 100).toFixed(2)
                    : 0;
            }
        });

        return Object.values(hallStats)
            .sort((a, b) => b.totalSeatsBooked - a.totalSeatsBooked);

    } catch (error) {
        console.error('Error fetching hall occupancy:', error.message);
        return [];
    }
};

/**
 * Get overview dashboard statistics
 */
const getDashboardOverview = async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 7;

        const [
            movieCount,
            userCount,
            bookingCount,
            totalRevenue,
            topMovies,
            topGenres,
            topSeats,
            bookingsTrend,
            hallOccupancy
        ] = await Promise.all([
            getMovieCount(),
            getUserCount(),
            getBookingCount(),
            getTotalRevenue(),
            getTopMoviesBooked(days),
            getTopGenresBooked(days),
            getTopSeatsBooked(days),
            getBookingsTrend(30),
            getHallOccupancy()
        ]);

        res.status(200).json({
            success: true,
            data: {
                overview: {
                    movieCount,
                    userCount,
                    bookingCount,
                    totalRevenue
                },
                topMovies,
                topGenres,
                topSeats,
                bookingsTrend,
                hallOccupancy,
                period: `Last ${days} days`
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard overview:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard overview',
            error: error.message
        });
    }
};

module.exports = {
    getMovieCount,
    getUserCount,
    getBookingCount,
    getTotalRevenue,
    getTopMoviesBooked,
    getTopGenresBooked,
    getTopSeatsBooked,
    getBookingsTrend,
    getHallOccupancy,
    getDashboardOverview
};
