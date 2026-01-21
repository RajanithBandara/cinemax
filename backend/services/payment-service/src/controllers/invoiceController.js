const generateInvoicePDF = require('../utils/pdfGenerator');
const Payment = require('../models/payment');

// Download invoice by bookingId - FETCH FROM DATABASE
exports.downloadInvoice = async (req, res) => {
    try {
        const { bookingId } = req.params;

        if (!bookingId) {
            return res.status(400).json({ 
                success: false, 
                message: "Booking ID is required" 
            });
        }

        console.log(`📄 Fetching payment data for booking: ${bookingId}`);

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
                message: `Payment status is ${payment.status}. Cannot generate invoice.` 
            });
        }

        console.log('✅ Payment data retrieved successfully');

        // Prepare data for PDF generation
        const pdfData = {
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

        console.log('📄 Generating invoice PDF...');
        const pdfBase64 = await generateInvoicePDF(pdfData);

        // Convert base64 to buffer
        const pdfBuffer = Buffer.from(pdfBase64, 'base64');

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=CinemaX_Invoice_${bookingId}.pdf`);
        res.setHeader('Content-Length', pdfBuffer.length);
        
        console.log('✅ Invoice PDF sent successfully');
        res.send(pdfBuffer);

    } catch (error) {
        console.error("❌ Invoice Download Error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Error generating invoice PDF",
            error: error.message 
        });
    }
};

// Get invoice data as JSON (for preview/debugging)
exports.getInvoiceData = async (req, res) => {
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
                transactionId: payment.transactionId || payment.ticketId,
                amount: payment.paidAmount || payment.amount,
                currency: payment.currency,
                status: payment.status,
                customerName: payment.customerName,
                customerEmail: payment.customerEmail,
                movieName: payment.movieName,
                seatNumbers: payment.seatNumbers,
                showDate: payment.showDate,
                showTime: payment.showTime,
                theaterName: payment.theaterName,
                paidAt: payment.paidAt,
                createdAt: payment.createdAt
            }
        });

    } catch (error) {
        console.error("Error fetching invoice data:", error);
        res.status(500).json({ 
            success: false, 
            message: "Error fetching invoice data",
            error: error.message 
        });
    }
};