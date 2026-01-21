const md5 = require('md5');
const crypto = require('crypto');
const axios = require('axios');
const Payment = require('../models/payment');
const generateInvoicePDF = require('../utils/pdfGenerator');
const generateCinemaTicket = require('../utils/ticketGenerator');
const sendInvoiceEmail = require('../utils/emailService');

const BOOKING_SERVICE_URL = process.env.BOOKING_SERVICE_URL || 'http://localhost:4005';


async function markPaymentSuccess({ orderId, paidAmount, ticketId, source, verified }) {
    if (!orderId) throw new Error('orderId is required');

    const amountNumber = paidAmount !== undefined && paidAmount !== null && paidAmount !== ''
        ? Number(paidAmount)
        : undefined;

    // Only update if not already success. This prevents double-processing races.
    const update = {
        $set: {
            status: 'success',
            paidAt: new Date()
        }
    };

    if (ticketId) update.$set.ticketId = ticketId;
    if (!Number.isNaN(amountNumber) && amountNumber !== undefined) update.$set.paidAmount = amountNumber;

    // Only the webhook should typically set verified=true.
    if (verified === true) update.$set.paymentVerified = true;

    const updated = await Payment.findOneAndUpdate(
        { bookingId: orderId, status: { $ne: 'success' } },
        update,
        { new: true, runValidators: false }
    );

    if (updated) {
        console.log(`✅ Payment marked SUCCESS via ${source || 'unknown'}:`, {
            bookingId: updated.bookingId,
            status: updated.status,
            paidAmount: updated.paidAmount,
            paidAt: updated.paidAt,
            ticketId: updated.ticketId,
            paymentVerified: updated.paymentVerified
        });
        return updated;
    }

    // Already success (or not found by conditional update). Fetch current state.
    const existing = await Payment.findOne({ bookingId: orderId });
    if (!existing) return null;

    console.log(`ℹ️ Payment already SUCCESS (no-op) via ${source || 'unknown'}:`, {
        bookingId: existing.bookingId,
        status: existing.status,
        paidAmount: existing.paidAmount,
        paidAt: existing.paidAt,
        ticketId: existing.ticketId,
        paymentVerified: existing.paymentVerified
    });

    return existing;
}

function generateTransactionId() {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const random = crypto.randomBytes(3).toString("hex").toUpperCase();
    return `TXN-${date}-${random}`;
}

function generateBookingId() {
    const timestamp = Date.now();
    const random = crypto.randomBytes(2).toString("hex").toUpperCase();
    return `BK-${timestamp}-${random}`;
}

function generateTicketId() {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const random = crypto.randomBytes(3).toString("hex").toUpperCase();
    return `TICKET-${date}-${random}`;
}

exports.generatePayHereHash = async (req, res) => {
    try {
        const {
            amount,
            customerId,
            customerName,
            customerEmail,
            bookingDetails
        } = req.body;

        // Generate unique booking ID
        const bookingId = generateBookingId();
        const transactionId = generateTransactionId();

        const merchantId = process.env.PAYHERE_MERCHANT_ID;
        const merchantSecret = process.env.PAYHERE_SECRET;
        const currency = 'LKR';

        // Format amount
        const formattedAmount = Number(amount).toLocaleString('en-us', {
            minimumFractionDigits: 2,
            useGrouping: false
        });

        // Generate hash
        const merchantSecretHash = md5(merchantSecret).toUpperCase();
        const mainHash = md5(
            merchantId +
            bookingId +
            formattedAmount +
            currency +
            merchantSecretHash
        ).toUpperCase();

        // Save payment record to MongoDB
        const newPayment = new Payment({
            bookingId,
            customerId,
            amount: Number(amount),
            currency,
            status: 'pending',
            transactionId,
            hash: mainHash,
            customerName,
            customerEmail,
            movieName: bookingDetails?.movieName,
            seatNumbers: bookingDetails?.seatNumbers || [],
            showTime: bookingDetails?.showTime,
            showDate: bookingDetails?.showDate,
            theaterName: bookingDetails?.theaterName,
            hallNumber: bookingDetails?.hallNumber,
            screenType: bookingDetails?.screenType,
            audioSystem: bookingDetails?.audioSystem
        });

        await newPayment.save();
        console.log('✅ Payment record saved to MongoDB:', bookingId);

        res.status(200).json({
            success: true,
            data: {
                merchantId,
                bookingId,
                amount: formattedAmount,
                currency,
                hash: mainHash,
                transactionId,
                customerName,
                customerEmail,
                movieName: bookingDetails?.movieName,
                seatNumbers: bookingDetails?.seatNumbers,
                showTime: bookingDetails?.showTime,
                showDate: bookingDetails?.showDate,
                theaterName: bookingDetails?.theaterName
            }
        });
    } catch (err) {
        console.error("❌ Payment Initiation Error:", err);
        res.status(500).json({
            success: false,
            error: err.message || "Server Error"
        });
    }
};

exports.paymentSuccess = async (req, res) => {
    try {
        const { order_id, payhere_amount } = req.query;

        console.log('🔄 Processing payment success for:', order_id);
        console.log('📋 Query params:', req.query);

        if (!order_id) {
            return res.status(400).send('<h1>Missing order_id</h1>');
        }

        // Find payment record from MongoDB
        const payment = await Payment.findOne({ bookingId: order_id });

        if (!payment) {
            console.error('❌ Booking not found:', order_id);
            const allPayments = await Payment.find({}).select('bookingId status').limit(10);
            console.log('📋 Available bookings in DB:', allPayments);
            return res.status(404).send('<h1>Booking not found</h1>');
        }

        console.log('📋 Found payment:', {
            bookingId: payment.bookingId,
            currentStatus: payment.status,
            customerId: payment.customerId,
            amount: payment.amount
        });

        // Generate ticket ID (only used if we actually need to update status)
        const ticketId = payment.ticketId || generateTicketId();
        const normalizedSeats = payment.seatNumbers || [];

        // ✅ Idempotent update
        // Note: redirect success params are not strongly verifiable; keep paymentVerified as-is here.
        const successPayment = await markPaymentSuccess({
            orderId: order_id,
            paidAmount: payhere_amount,
            ticketId,
            source: 'success-redirect',
            verified: false
        });

        if (!successPayment) {
            console.error('❌ Payment record disappeared during success handling:', order_id);
            return res.status(404).send('<h1>Booking not found</h1>');
        }

        // Save booking to cinema-booking-service database
        try {
            const bookingPayload = {
                bookingNumber: order_id,
                ticketId: successPayment.ticketId || ticketId,
                userId: payment.customerId,
                userName: payment.customerName,
                userEmail: payment.customerEmail,
                userPhone: payment.customerPhone || 'N/A',
                showDetails: {
                    movieTitle: payment.movieName,
                    showDate: payment.showDate,
                    showTime: payment.showTime,
                    hallNumber: payment.hallNumber,
                    theaterName: payment.theaterName,
                    screenType: payment.screenType,
                    audioSystem: payment.audioSystem
                },
                seatNumbers: normalizedSeats,
                selectedSeats: normalizedSeats.map(seat => ({
                    seatNumber: seat,
                    type: 'standard',
                    price: normalizedSeats.length ? (payment.amount / normalizedSeats.length) : payment.amount
                })),
                totalAmount: Number(payhere_amount || payment.amount),
                payment: {
                    method: 'payhere',
                    transactionId: payment.transactionId,
                    paymentId: order_id,
                    status: 'completed',
                    paidAt: new Date()
                },
                bookingStatus: 'confirmed'
            };

            console.log('📋 Saving booking to cinema-booking-service...');
            const bookingResponse = await axios.post(`${BOOKING_SERVICE_URL}/api/bookings`, bookingPayload);
            console.log('✅ Booking saved to database:', bookingResponse.data);
        } catch (bookingErr) {
            console.error('⚠️ Failed to save booking to cinema-booking-service:', bookingErr.message);
        }

        // Generate Cinema Ticket PDF
        let ticketPdfBase64 = null;
        try {
            console.log('🎫 Generating ticket PDF...');
            ticketPdfBase64 = await generateCinemaTicket({
                ticketId: successPayment.ticketId || ticketId,
                bookingId: payment.bookingId,
                transactionId: payment.transactionId,
                customerName: payment.customerName,
                customerEmail: payment.customerEmail,
                movieName: payment.movieName,
                seatNumbers: normalizedSeats,
                showTime: payment.showTime,
                showDate: payment.showDate,
                theaterName: payment.theaterName,
                hallNumber: payment.hallNumber,
                screenType: payment.screenType,
                audioSystem: payment.audioSystem,
                amount: payhere_amount || payment.amount,
                currency: payment.currency,
                bookingDate: payment.createdAt
            });
            console.log('✅ Ticket PDF generated successfully');
        } catch (ticketErr) {
            console.error('⚠️ Ticket generation failed:', ticketErr.message);
        }

        // Generate Invoice PDF
        let invoicePdfBase64 = null;
        try {
            console.log('📄 Generating invoice PDF...');
            invoicePdfBase64 = await generateInvoicePDF({
                bookingId: order_id,
                transactionId: payment.transactionId,
                amount: payhere_amount || payment.amount,
                customerName: payment.customerName || 'Valued Customer',
                customerEmail: payment.customerEmail || '',
                movieName: payment.movieName,
                seatNumbers: normalizedSeats,
                showTime: payment.showTime,
                showDate: payment.showDate,
                theaterName: payment.theaterName,
                hallNumber: payment.hallNumber,
                screenType: payment.screenType,
                audioSystem: payment.audioSystem,
                bookingDate: payment.createdAt
            });
            console.log('✅ Invoice PDF generated successfully');
        } catch (invoiceErr) {
            console.error('⚠️ Invoice generation failed:', invoiceErr.message);
        }

        // Send email with both ticket and invoice
        if (payment.customerEmail && ticketPdfBase64 && invoicePdfBase64) {
            try {
                console.log('📧 Sending email with ticket and invoice...');
                await sendInvoiceEmail(payment.customerEmail, order_id, invoicePdfBase64, {
                    movieName: payment.movieName,
                    seatNumbers: normalizedSeats,
                    showTime: payment.showTime,
                    showDate: payment.showDate,
                    theaterName: payment.theaterName,
                    amount: payhere_amount || payment.amount,
                    ticketPdfBase64: ticketPdfBase64
                });
                console.log('✅ Email sent successfully');
            } catch (emailErr) {
                console.error('⚠️ Email sending failed:', emailErr.message);
            }
        } else {
            console.warn('⚠️ Email not sent - missing email or PDFs');
        }

        // Redirect to frontend success page
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const redirectUrl = `${frontendUrl}/movies/seatbooking/checkout/success/${payment.customerId}?order_id=${order_id}&payhere_amount=${payhere_amount}`;

        console.log('🔄 Redirecting to:', redirectUrl);
        res.redirect(redirectUrl);

    } catch (err) {
        console.error('❌ Success Page Error:', err);
        console.error('❌ Error stack:', err.stack);

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        res.status(500).send(`
            <html>
            <head>
                <title>Processing Error</title>
                <meta http-equiv="refresh" content="5;url=${frontendUrl}/movies">
            </head>
            <body style="text-align: center; padding: 50px; font-family: Arial;">
                <h1 style="color: #dc3545;">❌ Processing Error</h1>
                <p>Your payment was successful, but there was an error processing your booking.</p>
                <p><strong>Error:</strong> ${err.message}</p>
                <p>Please contact support with this reference: <strong>${req.query.order_id}</strong></p>
                <p style="color: #666; margin-top: 30px;">Redirecting to movies page in 5 seconds...</p>
                <a href="${frontendUrl}/movies" style="display: inline-block; margin-top: 20px; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px;">
                    Back to Movies
                </a>
            </body>
            </html>
        `);
    }
};

// Keep notify function as backup verification (called by PayHere webhook)
exports.paymentNotify = async (req, res) => {
    try {
        const {
            merchant_id,
            order_id,
            payhere_amount,
            payhere_currency,
            status_code,
            md5sig
        } = req.body;

        console.log('PayHere notify webhook received for:', order_id);

        const merchantSecret = process.env.PAYHERE_SECRET;

        const localHash = md5(
            merchant_id +
            order_id +
            payhere_amount +
            payhere_currency +
            status_code +
            md5(merchantSecret).toUpperCase()
        ).toUpperCase();

        if (localHash === md5sig && Number(status_code) === 2) {
            console.log(`Verified Payment Notification: ${order_id}`);

            const payment = await Payment.findOne({ bookingId: order_id });
            if (!payment) {
                console.warn('Payment record not found for booking:', order_id);
                return res.status(200).send('OK - Payment Not Found');
            }

            const ticketId = payment.ticketId || generateTicketId();

            await markPaymentSuccess({
                orderId: order_id,
                paidAmount: payhere_amount,
                ticketId,
                source: 'payhere-webhook',
                verified: true
            });

            return res.status(200).send('OK');
        }

        console.error('Invalid payment signature for:', order_id);
        return res.status(400).send('Invalid Signature');
    } catch (err) {
        console.error("Payment Notify Error:", err);
        res.status(500).send('Internal Error');
    }
};

exports.forceMarkSuccess = async (req, res) => {
    try {
        const bookingId = req.body?.bookingId || req.params?.bookingId || req.query?.bookingId;

        if (!bookingId) {
            return res.status(400).json({
                success: false,
                error: 'bookingId is required'
            });
        }

        const ticketId = req.body?.ticketId || generateTicketId();
        const paidAmount = req.body?.paidAmount;

        const updated = await Payment.findOneAndUpdate(
            { bookingId },
            {
                $set: {
                    status: 'success',
                    paidAt: new Date(),
                    paymentVerified: true,
                    ticketId,
                    ...(paidAmount !== undefined ? { paidAmount: Number(paidAmount) } : {})
                }
            },
            { new: true, runValidators: false }
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                error: 'Payment record not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Payment status set to success',
            data: {
                bookingId: updated.bookingId,
                status: updated.status,
                paidAmount: updated.paidAmount,
                paidAt: updated.paidAt,
                ticketId: updated.ticketId,
                paymentVerified: updated.paymentVerified
            }
        });
    } catch (err) {
        console.error('Force Mark Success Error:', err);
        return res.status(500).json({
            success: false,
            error: err.message
        });
    }
};

exports.updatePaymentStatus = async (req, res) => {
    try {
        const { bookingId, status } = req.body;

        console.log('Payment status update request:', { bookingId, status });

        if (!bookingId) {
            return res.status(400).json({
                success: false,
                error: 'Booking ID is required'
            });
        }

        // Validate status
        const validStatuses = ['pending', 'success', 'failed', 'cancelled'];
        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid status. Must be one of: pending, success, failed, cancelled'
            });
        }

        // Use an atomic update so we can't "save" a stale doc without changes.
        const set = { status: status || 'pending' };
        if (set.status === 'success') {
            set.paidAt = new Date();
            set.paymentVerified = true;
        }

        const updated = await Payment.findOneAndUpdate(
            { bookingId },
            { $set: set },
            { new: true, runValidators: false }
        );

        if (!updated) {
            console.error('Payment not found:', bookingId);
            return res.status(404).json({
                success: false,
                error: 'Payment record not found'
            });
        }

        console.log('✅ Payment status updated to:', updated.status);

        res.status(200).json({
            success: true,
            message: 'Payment status confirmed',
            data: {
                bookingId: updated.bookingId,
                status: updated.status,
                ticketId: updated.ticketId,
                transactionId: updated.transactionId,
                paymentVerified: updated.paymentVerified
            }
        });
    } catch (err) {
        console.error('Update Payment Status Error:', err);
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
};

// Download Ticket
exports.downloadTicket = async (req, res) => {
    try {
        const { bookingId, ticketId } = req.query;

        console.log('Download ticket request:', { bookingId, ticketId });

        if (!bookingId) {
            return res.status(400).json({
                success: false,
                error: 'Booking ID is required'
            });
        }

        const payment = await Payment.findOne({ bookingId });

        if (!payment) {
            return res.status(404).json({
                success: false,
                error: 'Payment record not found'
            });
        }

        console.log('📋 Payment status:', payment.status);

        if (payment.status !== 'success') {
            return res.status(400).json({
                success: false,
                error: 'Payment not completed. Cannot generate ticket.',
                status: payment.status
            });
        }

        // Use ticket ID from database or generate new one
        const finalTicketId = payment.ticketId || ticketId || generateTicketId();

        console.log('🎫 Generating ticket with ID:', finalTicketId);

        // Generate ticket PDF
        const ticketPdfBase64 = await generateCinemaTicket({
            ticketId: finalTicketId,
            bookingId: payment.bookingId,
            transactionId: payment.transactionId,
            customerName: payment.customerName,
            customerEmail: payment.customerEmail,
            movieName: payment.movieName,
            seatNumbers: payment.seatNumbers,
            showTime: payment.showTime,
            showDate: payment.showDate,
            theaterName: payment.theaterName,
            hallNumber: payment.hallNumber,
            screenType: payment.screenType,
            audioSystem: payment.audioSystem,
            amount: payment.paidAmount || payment.amount,
            currency: payment.currency,
            bookingDate: payment.createdAt
        });

        console.log('✅ Ticket PDF generated successfully');

        // Convert base64 to buffer and send as PDF
        const pdfBuffer = Buffer.from(ticketPdfBase64, 'base64');

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="CinemaX-Ticket-${bookingId}.pdf"`);
        res.send(pdfBuffer);

    } catch (err) {
        console.error('Download Ticket Error:', err);
        console.error('Error stack:', err.stack);
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
};


exports.getPaymentDetails = async (req, res) => {
    try {
        const { bookingId } = req.params;

        const payment = await Payment.findOne({ bookingId });

        if (!payment) {
            return res.status(404).json({
                success: false,
                error: 'Payment record not found'
            });
        }

        res.status(200).json({
            success: true,
            data: payment
        });
    } catch (err) {
        console.error('Get Payment Error:', err);
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
};


exports.getAllPayments = async (req, res) => {
    try {
        const { page = 1, limit = 10, status } = req.query;

        const query = status ? { status } : {};

        const payments = await Payment.find(query)
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();

        const count = await Payment.countDocuments(query);

        res.status(200).json({
            success: true,
            data: payments,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (err) {
        console.error('Get All Payments Error:', err);
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
};