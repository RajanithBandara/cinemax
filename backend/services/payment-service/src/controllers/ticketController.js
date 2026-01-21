const generateCinemaTicket = require('../utils/ticketGenerator');
const Payment = require('../models/payment');

// Download ticket by bookingId - FETCH FROM DATABASE
exports.downloadTicket = async (req, res) => {
    try {
        const { bookingId } = req.params;

        if (!bookingId) {
            return res.status(400).json({ 
                success: false, 
                message: "Booking ID is required" 
            });
        }

        console.log(`🎫 Fetching payment data for ticket: ${bookingId}`);

        // Fetch payment details from database
        const payment = await Payment.findOne({ bookingId: bookingId });

        if (!payment) {
            return res.status(404).json({ 
                success: false, 
                message: "Payment record not found" 
            });
        }

        // Check if payment is successful
        if (payment.status !== 'success') {
            return res.status(400).json({ 
                success: false, 
                message: `Payment status is ${payment.status}. Cannot generate ticket.` 
            });
        }

        console.log('✅ Payment data retrieved successfully');

        // Prepare data for ticket generation
        const ticketData = {
            bookingId: payment.bookingId,
            ticketId: payment.ticketId || payment.transactionId || `TKT-${Date.now()}`,
            movieName: payment.movieName || 'Movie',
            theaterName: payment.theaterName || 'CinemaX Theater',
            hallNumber: payment.hallNumber || 1,
            showDate: payment.showDate || new Date().toLocaleDateString(),
            showTime: payment.showTime || '00:00',
            seats: Array.isArray(payment.seatNumbers) 
                ? payment.seatNumbers.join(', ') 
                : 'N/A',
            screenType: payment.screenType || 'Standard',
            audioSystem: payment.audioSystem || 'Stereo'
        };

        console.log('🎫 Generating ticket PDF...');
        const ticketBase64 = await generateCinemaTicket(ticketData);

        // Convert base64 to buffer
        const ticketBuffer = Buffer.from(ticketBase64, 'base64');

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=CinemaX_Ticket_${bookingId}.pdf`);
        res.setHeader('Content-Length', ticketBuffer.length);
        
        console.log('✅ Ticket PDF sent successfully');
        res.send(ticketBuffer);

    } catch (error) {
        console.error("❌ Ticket Download Error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Error generating ticket PDF",
            error: error.message 
        });
    }
};

// Get ticket data as JSON (for preview/debugging)
exports.getTicketData = async (req, res) => {
    try {
        const { bookingId } = req.params;

        const payment = await Payment.findOne({ bookingId: bookingId });

        if (!payment) {
            return res.status(404).json({ 
                success: false, 
                message: "Payment record not found" 
            });
        }

        res.status(200).json({
            success: true,
            data: {
                bookingId: payment.bookingId,
                ticketId: payment.ticketId || payment.transactionId,
                movieName: payment.movieName,
                theaterName: payment.theaterName,
                hallNumber: payment.hallNumber,
                showDate: payment.showDate,
                showTime: payment.showTime,
                seats: payment.seatNumbers,
                screenType: payment.screenType,
                audioSystem: payment.audioSystem,
                status: payment.status
            }
        });

    } catch (error) {
        console.error("Error fetching ticket data:", error);
        res.status(500).json({ 
            success: false, 
            message: "Error fetching ticket data",
            error: error.message 
        });
    }
};