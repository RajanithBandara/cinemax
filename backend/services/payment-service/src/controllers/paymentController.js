const md5 = require('md5');
const crypto = require('crypto');
const generateInvoicePDF = require('../utils/pdfGenerator');
const generateCinemaTicket = require('../utils/ticketGenerator'); 
const sendInvoiceEmail = require('../utils/emailService');


function generateTicketId() {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const random = crypto.randomBytes(3).toString("hex").toUpperCase();
    return `TCK-${date}-${random}`;
}


exports.generatePayHereHash = (req, res) => {
    try {
        const { amount, bookingId, movieName, customerEmail } = req.body;
        const merchantId = process.env.PAYHERE_MERCHANT_ID;
        const merchantSecret = process.env.PAYHERE_SECRET;
        const currency = 'LKR';

        const formattedAmount = Number(amount).toLocaleString('en-us', {
            minimumFractionDigits: 2, useGrouping: false
        });

        const merchantSecretHash = md5(merchantSecret).toUpperCase();
        const mainHash = md5(merchantId + bookingId + formattedAmount + currency + merchantSecretHash).toUpperCase();

        res.status(200).json({
            success: true,
            data: { 
                ...req.body, 
                merchantId, 
                hash: mainHash, 
                amount: formattedAmount,
                currency 
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};


exports.paymentSuccess = async (req, res) => {
    try {
        const { 
            order_id, 
            payhere_amount, 
            movieName, 
            customerName, 
            customerEmail, 
            seatNumbers, 
            showTime, 
            showDate,
            theaterName 
        } = req.query;

        // Process seats into a readable string
        const normalizedSeats = Array.isArray(seatNumbers) ? seatNumbers : (seatNumbers ? seatNumbers.split(',') : []);
        const seatString = normalizedSeats.join(', ');

        // Send Email with Invoice as attachment
        try {
            const pdfBase64 = await generateInvoicePDF({
                bookingId: order_id, 
                amount: payhere_amount, 
                customerName: customerName || 'Valued Customer',
                movieName: movieName || 'Movie Ticket'
            });

            if (customerEmail && customerEmail !== 'undefined') {
                await sendInvoiceEmail(customerEmail, order_id, pdfBase64);
            }
        } catch (emailErr) {
            console.error("Email Service Error:", emailErr.message);
        }

        // Define URLs for the Download Buttons
        // Note: invoiceUrl calls invoiceController.js via your routes
        const invoiceUrl = `/api/payments/download-invoice?bookingId=${order_id}&amount=${payhere_amount}&customerName=${customerName || 'Customer'}`; 
        
        const ticketUrl = `/api/payments/download-ticket?bookingId=${order_id}&movieName=${encodeURIComponent(movieName)}&seats=${encodeURIComponent(seatString)}&showTime=${showTime}&showDate=${showDate}&theaterName=${encodeURIComponent(theaterName || "CinemaX")}`;

        res.send(`
            <html>
            <head>
                <title>Payment Success - CinemaX</title>
                <style>  
                    body { font-family: 'Segoe UI', Arial, sans-serif; text-align: center; padding-top: 50px; background-color: #f8f9fa; color: #333; }
                    .container { background: white; padding: 40px; border-radius: 12px; display: inline-block; box-shadow: 0 10px 25px rgba(0,0,0,0.1); max-width: 550px; }
                    .btn { display: block; width: 300px; margin: 15px auto; padding: 15px; text-decoration: none; color: white; border-radius: 8px; font-weight: bold; transition: 0.3s; }
                    .btn-ticket { background-color: #E50914; }
                    .btn-ticket:hover { background-color: #b20710; }
                    .btn-invoice { background-color: #0d6efd; }
                    .btn-invoice:hover { background-color: #0a58ca; }
                    h1 { color: #28a745; margin-bottom: 10px; }
                    .ref { font-size: 14px; color: #777; margin-bottom: 25px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>Payment Successful!</h1>
                    <div class="ref">Booking Reference: <b>${order_id}</b></div>
                    <hr style="border: 0; border-top: 1px solid #eee; margin-bottom: 20px;">
                    <p>Thank you for your purchase. You can download your movie ticket and receipt below.</p>
                    
                    <a href="${ticketUrl}" class="btn btn-ticket">DOWNLOAD MOVIE TICKET (PDF)</a>
                    <a href="${invoiceUrl}" class="btn btn-invoice">DOWNLOAD PAYMENT INVOICE (PDF)</a>

                    <div style="margin-top: 30px;">
                        <a href="/" style="color: #6c757d; text-decoration: none; font-size: 14px;">← Return to Home Page</a>
                    </div>
                </div>
            </body>
            </html>
        `);
    } catch (err) {
        console.error("Success Page Logic Error:", err);
        res.status(500).send('Error loading success page. Please check your email for the ticket.');
    }
};



exports.downloadTicket = async (req, res) => {
    try {
        const { bookingId } = req.query;

        const booking = {
            movieName: "Avengers",
            seats: "A1, A2, A3", 
            showTime: "7:30 PM",
            showDate: "2026-01-15",
            ticketId: "TCK-20260112-XYZ", 
            theaterName: "CinemaX Hall 01"
        };

        const pdfBase64 = await generateCinemaTicket({
            ticketId: booking.ticketId,
            bookingId: bookingId,
            movieName: booking.movieName,
            seats: booking.seats,
            showTime: booking.showTime,
            showDate: booking.showDate,
            theaterName: booking.theaterName
        });

        const pdfBuffer = Buffer.from(pdfBase64, 'base64');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Ticket_${bookingId}.pdf`);
        res.send(pdfBuffer);
    } catch (err) {
        res.status(500).send("Error fetching from database or generating ticket.");
    }
};

exports.paymentNotify = async (req, res) => {
    try {
        const { order_id, status_code, md5sig, merchant_id, payhere_amount, payhere_currency } = req.body;

       
        const merchantSecret = process.env.PAYHERE_SECRET;
        const localHash = md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + md5(merchantSecret).toUpperCase()).toUpperCase();

        if (localHash === md5sig && status_code == 2) {
           
            const finalTicketId = generateTicketId();

            console.log(`Booking ${order_id} updated with Ticket ID: ${finalTicketId}`);
            res.status(200).send('OK');
        } else {
            res.status(400).send('Invalid Signature');
        }
    } catch (err) {
        console.error("Database Update Error:", err);
        res.status(500).send('Internal Error');
    }
};