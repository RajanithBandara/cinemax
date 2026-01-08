const md5 = require('md5');

const generateInvoicePDF = require('../utils/pdfGenerator');
const sendInvoiceEmail = require('../utils/emailService');

exports.generatePayHereHash = (req, res) => {
    try {
        const { amount, bookingId } = req.body;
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
            data: { merchantId, bookingId, amount: formattedAmount, currency, hash: mainHash }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};


exports.paymentSuccess = async (req, res) => {
    try {
        const { order_id, payhere_amount } = req.query;
        
       
        const customerEmail = ""; 

        
        const pdfBase64 = await generateInvoicePDF({
            bookingId: order_id,
            amount: payhere_amount,
            customerName: "Valued Customer"
        });

      
        await sendInvoiceEmail(customerEmail, order_id, pdfBase64);

        
        res.send(`
            <html>
            <body style="text-align:center; padding-top:100px; font-family:Arial;">
                <h1 style="color:#28a745;">Payment Successful!</h1>
                <p>Booking ID: <b>${order_id}</b></p>
                <p style="color: blue;">An invoice has been sent to your email: ${customerEmail}</p>
                <p>Download your invoice here:</p>
                <a href="/api/invoices/download?bookingId=${order_id}&amount=${payhere_amount}" 
                   style="display:inline-block; padding:10px 20px; background:blue; color:white; text-decoration:none; border-radius:5px;">
                   Download Invoice PDF
                </a>
            </body>
            </html>
        `);
    } catch (err) {
        console.error("Success Page Error:", err);
        res.status(500).send("Something went wrong, but your payment was successful.");
    }
};

/**
 * PayHere Webhook (Background notification)
 */
exports.paymentNotify = async (req, res) => {
    try {
        const { merchant_id, order_id, payhere_amount, payhere_currency, status_code, md5sig } = req.body;
        const localHash = md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + md5(process.env.PAYHERE_SECRET).toUpperCase()).toUpperCase();

        if (localHash === md5sig && status_code == 2) {
            console.log(`Verified Payment: ${order_id}`);
            
            res.status(200).send("OK");
        } else {
            res.status(400).send("Invalid Signature");
        }
    } catch (err) {
        res.status(500).send(err.message);
    }
};