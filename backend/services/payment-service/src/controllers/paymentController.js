const md5 = require('md5');
const crypto = require('crypto');
const Payment = require('../models/payment');
const generateInvoicePDF = require('../utils/pdfGenerator');
const generateCinemaTicket = require('../utils/ticketGenerator'); 
const sendInvoiceEmail = require('../utils/emailService');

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
        console.log('Payment record saved to MongoDB:', bookingId);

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
        console.error("Payment Initiation Error:", err);
        res.status(500).json({ 
            success: false, 
            error: err.message || "Server Error" 
        });
    }
};

exports.paymentSuccess = async (req, res) => {
    try {
        const {
            order_id,
            payhere_amount
        } = req.query;

        // Find payment record from MongoDB
        const payment = await Payment.findOne({ bookingId: order_id });

        if (!payment) {
            return res.status(404).send('<h1>Booking not found</h1>');
        }

        // Update payment status
        await Payment.findOneAndUpdate(
            { bookingId: order_id },
            { 
                status: 'success',
                paidAmount: payhere_amount,
                paidAt: new Date()
            }
        );

        const normalizedSeats = payment.seatNumbers || [];

        // Generate PDF invoice
        const pdfBase64 = await generateInvoicePDF({
            bookingId: order_id,
            amount: payhere_amount,
            customerName: payment.customerName || 'Valued Customer',
            customerEmail: payment.customerEmail || '',
            movieName: payment.movieName,
            seatNumbers: normalizedSeats,
            showTime: payment.showTime,
            showDate: payment.showDate,
            theaterName: payment.theaterName
        });

        // Send email if customer email exists
        if (payment.customerEmail) {
            await sendInvoiceEmail(payment.customerEmail, order_id, pdfBase64, {
                movieName: payment.movieName,
                seatNumbers: normalizedSeats,
                showTime: payment.showTime,
                showDate: payment.showDate,
                theaterName: payment.theaterName,
                amount: payhere_amount
            });
        }

        res.send(`
            <html>
            <head>
                <style>
                    body { 
                        text-align: center; 
                        padding-top: 100px; 
                        font-family: Arial, sans-serif;
                        background-color: #f5f5f5;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        background: white;
                        padding: 40px;
                        border-radius: 10px;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    }
                    h1 { color: #28a745; }
                    .info { 
                        margin: 20px 0; 
                        text-align: left;
                        background: #f8f9fa;
                        padding: 20px;
                        border-radius: 5px;
                    }
                    .btn {
                        display: inline-block;
                        padding: 12px 30px;
                        background: #007bff;
                        color: white;
                        text-decoration: none;
                        border-radius: 5px;
                        margin: 10px;
                    }
                    .btn:hover { background: #0056b3; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>✓ Payment Successful!</h1>
                    <div class="info">
                        <p><strong>Booking ID:</strong> ${order_id}</p>
                        <p><strong>Transaction ID:</strong> ${payment.transactionId}</p>
                        <p><strong>Movie:</strong> ${payment.movieName || 'N/A'}</p>
                        <p><strong>Theater:</strong> ${payment.theaterName || 'N/A'}</p>
                        <p><strong>Date:</strong> ${payment.showDate || 'N/A'} &nbsp; <strong>Time:</strong> ${payment.showTime || 'N/A'}</p>
                        <p><strong>Seats:</strong> ${normalizedSeats.join(', ')}</p>
                        <p><strong>Amount Paid:</strong> LKR ${payhere_amount}</p>
                    </div>
                    <p style="color: #28a745;">
                        ${payment.customerEmail 
                            ? '✓ Invoice has been sent to: ' + payment.customerEmail
                            : 'No email address provided'}
                    </p>
                    <a href="/api/invoices/download?bookingId=${order_id}&amount=${payhere_amount}" 
                       class="btn">
                       Download Invoice PDF
                    </a>
                    <br><br>
                    <a href="http://localhost:4000/movies" class="btn" style="background: #6c757d;">
                       Back to Movies
                    </a>
                </div>
            </body>
            </html>
        `);
    } catch (err) {
        console.error('Success Page Error:', err);
        res.status(500).send('<h1>Something went wrong, but your payment was successful.</h1>');
    }
};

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

        const merchantSecret = process.env.PAYHERE_SECRET;

        // Verify hash
        const localHash = md5(
            merchant_id +
            order_id +
            payhere_amount +
            payhere_currency +
            status_code +
            md5(merchantSecret).toUpperCase()
        ).toUpperCase();

        if (localHash === md5sig && Number(status_code) === 2) {
            console.log(`✓ Verified Payment Notification: ${order_id}`);

            // Update payment status in MongoDB
            const updatedPayment = await Payment.findOneAndUpdate(
                { bookingId: order_id },
                {
                    status: 'success',
                    paidAmount: payhere_amount,
                    paidAt: new Date(),
                    paymentVerified: true
                },
                { new: true }
            );

            if (updatedPayment) {
                console.log('Payment record updated in MongoDB:', updatedPayment);
            } else {
                console.warn('Payment record not found for booking:', order_id);
            }

            res.status(200).send('OK');
        } else {
            console.error('Invalid payment signature for:', order_id);
            res.status(400).send('Invalid Signature');
        }
    } catch (err) {
        console.error("Payment Notify Error:", err);
        res.status(500).send('Internal Error');
    }
};

// Get payment details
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

// Get all payments (for admin)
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