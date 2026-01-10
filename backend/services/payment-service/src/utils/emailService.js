const nodemailer = require('nodemailer');

const sendInvoiceEmail = async (customerEmail, bookingId, pdfBase64) => {
    try {
        
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER, 
                pass: process.env.EMAIL_PASS  
            }
        });

        
        const mailOptions = {
            from: `"CinemaX Online" <${process.env.EMAIL_USER}>`,
            to: customerEmail,
            subject: `CinemaX Booking Confirmed - ${bookingId}`,
            text: `Thank you for your booking! Please find your invoice attached. Your Booking ID is ${bookingId}.`,
            attachments: [
                {
                    filename: `CinemaX_Invoice_${bookingId}.pdf`,
                    content: pdfBase64,
                    encoding: 'base64'
                }
            ]
        };

       
        await transporter.sendMail(mailOptions);
        console.log("Email sent successfully!");
    } catch (error) {
        console.error("Email Error:", error);
    }
};

module.exports = sendInvoiceEmail;