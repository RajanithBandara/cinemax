// const md5 = require('md5');
// const generateInvoicePDF = require('../utils/pdfGenerator');
// const sendInvoiceEmail = require('../utils/emailService');
//  const generateCinemaTicket = require('../utils/ticketGenerator');


// const BOOKING_SERVICE_URL = 'http://localhost:4005/api/bookings'; 


// // exports.generatePayHereHash = async (req, res) => {
// //     try {
// //         const { showId, userId, seatNumbers, userDetails } = req.body;

      
// //         const response = await fetch(`${BOOKING_SERVICE_URL}/initiate`, {
// //             method: 'POST',
// //             headers: { 'Content-Type': 'application/json' },
// //             body: JSON.stringify({ showId, userId, seatNumbers, userDetails })
// //         });

// //         const result = await response.json();

// //         if (!result.success) {
// //             return res.status(400).json({ success: false, message: "Booking initiation failed" });
// //         }

// //         const { bookingNumber, totalAmount } = result.data;

        
// //         const merchantId = process.env.PAYHERE_MERCHANT_ID;
// //         const merchantSecret = process.env.PAYHERE_SECRET;
// //         const currency = 'LKR';

// //         const formattedAmount = Number(totalAmount).toLocaleString('en-us', {
// //             minimumFractionDigits: 2, useGrouping: false
// //         });

// //         const merchantSecretHash = md5(merchantSecret).toUpperCase();
// //         const mainHash = md5(merchantId + bookingNumber + formattedAmount + currency + merchantSecretHash).toUpperCase();

// //         res.status(200).json({
// //             success: true,
// //             data: { 
// //                 merchantId, 
// //                 bookingId: bookingNumber, 
// //                 amount: formattedAmount, 
// //                 currency, 
// //                 hash: mainHash,
// //                 showId,
// //                 seatNumbers,
// //                 userId
// //             }
// //         });

// //     } catch (err) {
// //         console.error("Initiate Payment Error:", err.message);
// //         res.status(500).json({ success: false, error: "Cannot connect to Booking Service" });
// //     }
// // };


// exports.paymentNotify = async (req, res) => {
//     try {
//         const { merchant_id, order_id, payhere_amount, payhere_currency, status_code, md5sig } = req.body;
//         const localHash = md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + md5(process.env.PAYHERE_SECRET).toUpperCase()).toUpperCase();

//         if (localHash === md5sig && status_code == 2) {
            
           
//             const confirmRes = await fetch(`${BOOKING_SERVICE_URL}/confirm`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({
//                     bookingNumber: order_id,
//                     paymentStatus: 'Paid'
//                 })
//             });

//             const confirmData = await confirmRes.json();
//             const finalBooking = confirmData.data;

          
//             const pdfBase64 = await generateInvoicePDF({
//                 bookingId: order_id,
//                 amount: payhere_amount,
//                 customerName: finalBooking.userName,
//                 movieTitle: finalBooking.showDetails.movieTitle,
//                 seats: finalBooking.selectedSeats.map(s => s.seatNumber).join(', ')
//             });

//             await sendInvoiceEmail(finalBooking.userEmail, order_id, pdfBase64);

//             res.status(200).send("OK");
//         } else {
//             res.status(400).send("Invalid Signature");
//         }
//     } catch (err) {
//         res.status(500).send("Error updating booking service");
//     }
// };

// exports.paymentSuccess = async (req, res) => {
//     try {
//         const { order_id, payhere_amount } = req.query;

        
//         res.send(`
//             <div style="text-align:center; padding:50px; font-family:Arial, sans-serif;">
//                 <h1 style="color:#28a745;">Payment Successful!</h1>
//                 <p>Booking Reference: <b>${order_id}</b></p>
//                 <p>An invoice with your tickets has been sent to your email.</p>
//                 <hr style="width:50%; margin:20px auto;">
//                 <p>If you don't see the email, please check your spam folder.</p>
//                 <br>
//                 <a href="http://localhost:3000/" style="text-decoration:none; color:white; background:#007bff; padding:10px 20px; border-radius:5px;">Return to Home</a>
//             </div>
//         `);
//     } catch (err) {
//         console.error("Success Page Error:", err);
//         res.status(500).send("Something went wrong, but your payment was successful.");
//     }

   

// exports.downloadTicket = async (req, res) => {
//     try {
//         const { bookingId, movieTitle, seats, showTime, showDate } = req.query;

       
//         const pdfBase64 = await generateCinemaTicket({
//             ticketNo: bookingId,
//             movieName: movieTitle,
//             seats: seats,
//             showTime: showTime || "10:30 PM",
//             showDate: showDate || "2024-05-20"
//         });

//         const pdfBuffer = Buffer.from(pdfBase64, 'base64');

//         res.setHeader('Content-Type', 'application/pdf');
//         res.setHeader('Content-Disposition', `attachment; filename=Ticket_${bookingId}.pdf`);
//         res.send(pdfBuffer);
//     } catch (err) {
//         res.status(500).send("Error generating ticket.");
//     }
// };

// };

const md5 = require('md5');
const crypto = require('crypto');
const generateInvoicePDF = require('../utils/pdfGenerator');
const generateCinemaTicket = require('../utils/ticketGenerator'); 
const sendInvoiceEmail = require('../utils/emailService');

/**
 * Helper: Generates a unique Ticket ID like TCK-20260112-A1B2C3
 */
function generateTicketId() {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const random = crypto.randomBytes(3).toString("hex").toUpperCase();
    return `TCK-${date}-${random}`;
}

/**
 * 1. Generate PayHere Hash
 * Triggered when the user clicks "Pay" on the frontend
 */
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