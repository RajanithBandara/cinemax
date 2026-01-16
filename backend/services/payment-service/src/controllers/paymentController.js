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
        const {
            amount,
            bookingId,
            movieName,
            seatNumbers,      // array or comma-separated string
            showTime,
            showDate,
            theaterName,
            customerName,
            customerEmail
        } = req.body;

        const merchantId = process.env.PAYHERE_MERCHANT_ID;
        const merchantSecret = process.env.PAYHERE_SECRET;
        const currency = 'LKR';

        const formattedAmount = Number(amount).toLocaleString('en-us', {
            minimumFractionDigits: 2,
            useGrouping: false
        });

        const merchantSecretHash = md5(merchantSecret).toUpperCase();
        const mainHash = md5(
            merchantId +
            bookingId +
            formattedAmount +
            currency +
            merchantSecretHash
        ).toUpperCase();

        res.status(200).json({
            success: true,
            data: {
                merchantId,
                bookingId,
                amount: formattedAmount,
                currency,
                hash: mainHash,
                movieName,
                seatNumbers,
                showTime,
                showDate,
                theaterName,
                customerName,
                customerEmail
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
            seatNumbers,
            showTime,
            showDate,
            theaterName,
            customerName,
            customerEmail
        } = req.query;

        const normalizedSeats = Array.isArray(seatNumbers)
            ? seatNumbers
            : (seatNumbers ? seatNumbers.split(',').map(s => s.trim()) : []);

        const pdfBase64 = await generateInvoicePDF({
            bookingId: order_id,
            amount: payhere_amount,
            customerName: customerName || 'Valued Customer',
            customerEmail: customerEmail || '',
            movieName,
            seatNumbers: normalizedSeats,
            showTime,
            showDate,
            theaterName
        });

        if (customerEmail) {
            await sendInvoiceEmail(customerEmail, order_id, pdfBase64, {
                movieName,
                seatNumbers: normalizedSeats,
                showTime,
                showDate,
                theaterName,
                amount: payhere_amount
            });
        }

        res.send(`
            <html>
            <body style="text-align:center; padding-top:100px; font-family:Arial;">
                <h1 style="color:#28a745;">Payment Successful!</h1>
                <p>Booking ID: <b>${order_id}</b></p>
                <p>Movie: <b>${movieName || ''}</b></p>
                <p>Theater: <b>${theaterName || ''}</b></p>
                <p>Date: <b>${showDate || ''}</b> &nbsp; Time: <b>${showTime || ''}</b></p>
                <p>Seats: <b>${normalizedSeats.join(', ')}</b></p>
                <p>Amount: <b>${payhere_amount} LKR</b></p>
                <p style="color: blue;">
                    ${customerEmail
            ? 'An invoice has been sent to your email: ' + customerEmail
            : 'No email address provided'}
                </p>
                <p>Download your invoice here:</p>
                <a href="/api/invoices/download?bookingId=${order_id}&amount=${payhere_amount}"
                   style="display:inline-block; padding:10px 20px; background:blue; color:white; text-decoration:none; border-radius:5px;">
                   Download Invoice PDF
                </a>
            </body>
            </html>
        `);
    } catch (err) {
        console.error('Success Page Error:', err);
        res.status(500).send('Something went wrong, but your payment was successful.');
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
            md5sig,
            movieName,
            seatNumbers,
            showTime,
            showDate,
            theaterName,
            customerName,
            customerEmail
        } = req.body;

        const localHash = md5(
            merchant_id +
            order_id +
            payhere_amount +
            payhere_currency +
            status_code +
            md5(process.env.PAYHERE_SECRET).toUpperCase()
        ).toUpperCase();

        if (localHash === md5sig && Number(status_code) === 2) {
            console.log(`Verified Payment: ${order_id}`);

            // Example: update booking in DB here:
            // await BookingModel.updateOne(
            //   { bookingId: order_id },
            //   {
            //     status: 'PAID',
            //     movieName,
            //     seatNumbers,
            //     showTime,
            //     showDate,
            //     theaterName,
            //     customerName,
            //     customerEmail
            //   }
            // );

            res.status(200).send('OK');
        } else {
            res.status(400).send('Invalid Signature');
        }
    } catch (err) {
        console.error("Database Update Error:", err);
        res.status(500).send('Internal Error');
    }
};
