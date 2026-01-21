const { sendBookingConfirmationEmail } = require('../utils/emailService');
const Payment = require('../models/payment');
const generateInvoicePDF = require('../utils/pdfGenerator');
const generateCinemaTicket = require('../utils/ticketGenerator');

// Send booking confirmation email - FETCH FROM DATABASE
exports.sendConfirmationEmail = async (req, res) => {
    try {
        const { bookingId } = req.params;

        if (!bookingId) {
            return res.status(400).json({ 
                success: false, 
                message: "Booking ID is required" 
            });
        }

        console.log(`📧 Preparing email for booking: ${bookingId}`);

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
                message: `Payment status is ${payment.status}. Cannot send confirmation email.` 
            });
        }

        console.log('✅ Payment data retrieved successfully');

        // Generate Invoice PDF
        let invoicePdfBase64 = null;
        try {
            console.log('📄 Generating invoice PDF...');
            const invoiceData = {
                bookingId: payment.bookingId,
                transactionId: payment.transactionId || payment.ticketId || 'N/A',
                amount: payment.paidAmount || payment.amount,
                currency: payment.currency || 'LKR',
                customerId: payment.customerId,
                customerName: payment.customerName || 'Valued Customer',
                customerEmail: payment.customerEmail || '',
                customerPhone: payment.customerPhone || 'N/A',
                bookingDetails: {
                    movieName: payment.movieName || 'N/A',
                    seatNumbers: payment.seatNumbers || [],
                    showTime: payment.showTime || 'N/A',
                    showDate: payment.showDate || 'N/A',
                    theaterName: payment.theaterName || 'N/A',
                    hallNumber: payment.hallNumber || 'N/A',
                    screenType: payment.screenType || 'Standard',
                    audioSystem: payment.audioSystem || 'Stereo'
                },
                paymentDate: payment.paidAt || payment.updatedAt || payment.createdAt
            };
            invoicePdfBase64 = await generateInvoicePDF(invoiceData);
            console.log('✅ Invoice PDF generated');
        } catch (err) {
            console.error('⚠️ Invoice generation failed:', err);
        }

        // Generate Ticket PDF
        let ticketPdfBase64 = null;
        try {
            console.log('🎫 Generating ticket PDF...');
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
            ticketPdfBase64 = await generateCinemaTicket(ticketData);
            console.log('✅ Ticket PDF generated');
        } catch (err) {
            console.error('⚠️ Ticket generation failed:', err);
        }

        // Prepare email data
        const emailData = {
            customerEmail: payment.customerEmail,
            customerName: payment.customerName || 'Valued Customer',
            bookingId: payment.bookingId,
            transactionId: payment.transactionId || payment.ticketId || 'N/A',
            movieName: payment.movieName || 'Movie',
            theaterName: payment.theaterName || 'CinemaX Theater',
            hallNumber: payment.hallNumber || 1,
            showDate: payment.showDate || 'N/A',
            showTime: payment.showTime || 'N/A',
            seats: Array.isArray(payment.seatNumbers) 
                ? payment.seatNumbers.join(', ') 
                : 'N/A',
            screenType: payment.screenType || 'Standard',
            audioSystem: payment.audioSystem || 'Stereo',
            amount: payment.paidAmount || payment.amount,
            currency: payment.currency || 'LKR',
            invoicePdf: invoicePdfBase64,
            ticketPdf: ticketPdfBase64
        };

        // Send email
        console.log('📧 Sending confirmation email...');
        const emailResult = await sendBookingConfirmationEmail(emailData);

        if (emailResult.success) {
            return res.status(200).json({
                success: true,
                message: 'Booking confirmation email sent successfully',
                data: {
                    bookingId: payment.bookingId,
                    sentTo: payment.customerEmail,
                    messageId: emailResult.messageId
                }
            });
        } else {
            return res.status(500).json({
                success: false,
                message: 'Failed to send email',
                error: emailResult.error
            });
        }

    } catch (error) {
        console.error("❌ Email sending error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Error sending confirmation email",
            error: error.message 
        });
    }
};