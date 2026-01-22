const nodemailer = require('nodemailer');

// Send booking confirmation email with invoice and ticket
const sendBookingConfirmationEmail = async (emailData) => {
    try {
        console.log(`📧 Preparing to send email to: ${emailData.customerEmail}`);

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        // Create professional HTML email template
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .header h1 { margin: 0; font-size: 28px; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .booking-card { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                    .booking-card h2 { color: #667eea; margin-top: 0; }
                    .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
                    .detail-label { font-weight: bold; color: #666; }
                    .detail-value { color: #333; }
                    .highlight { background: #667eea; color: white; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0; }
                    .highlight strong { font-size: 24px; display: block; margin-top: 5px; }
                    .seats { background: #e8f5e9; padding: 15px; border-radius: 8px; margin: 15px 0; }
                    .seats strong { color: #2e7d32; }
                    .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; }
                    .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
                    .success-icon { font-size: 48px; text-align: center; margin: 20px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <div class="success-icon">🎬</div>
                        <h1>CinemaX Booking Confirmed!</h1>
                        <p>Your movie tickets are ready</p>
                    </div>
                    
                    <div class="content">
                        <p>Dear <strong>${emailData.customerName}</strong>,</p>
                        <p>Thank you for choosing CinemaX! Your booking has been confirmed successfully.</p>
                        
                        <div class="highlight">
                            <span>Booking Reference</span>
                            <strong>${emailData.bookingId}</strong>
                        </div>
                        
                        <div class="booking-card">
                            <h2>🎞️ Movie Details</h2>
                            <div class="detail-row">
                                <span class="detail-label">Movie:</span>
                                <span class="detail-value">${emailData.movieName || 'N/A'}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Theater:</span>
                                <span class="detail-value">${emailData.theaterName || 'N/A'} - Hall ${emailData.hallNumber || 'N/A'}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Show Date:</span>
                                <span class="detail-value">${emailData.showDate || 'N/A'}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Show Time:</span>
                                <span class="detail-value">${emailData.showTime || 'N/A'}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Screen Type:</span>
                                <span class="detail-value">${emailData.screenType || 'Standard'}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Audio System:</span>
                                <span class="detail-value">${emailData.audioSystem || 'Stereo'}</span>
                            </div>
                        </div>
                        
                        <div class="seats">
                            <strong>🪑 Your Seats:</strong> ${emailData.seats || 'N/A'}
                        </div>
                        
                        <div class="booking-card">
                            <h2>💳 Payment Details</h2>
                            <div class="detail-row">
                                <span class="detail-label">Amount Paid:</span>
                                <span class="detail-value"><strong>${emailData.currency || 'LKR'} ${emailData.amount || '0.00'}</strong></span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Transaction ID:</span>
                                <span class="detail-value">${emailData.transactionId || 'N/A'}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Payment Status:</span>
                                <span class="detail-value" style="color: #2e7d32; font-weight: bold;">✓ Confirmed</span>
                            </div>
                        </div>
                        
                        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; border-left: 4px solid #ffc107; margin: 20px 0;">
                            <strong>⚠️ Important Information:</strong>
                            <ul style="margin: 10px 0; padding-left: 20px;">
                                <li>Please arrive at least 15 minutes before showtime</li>
                                <li>Show your booking reference at the counter: <strong>${emailData.bookingId}</strong></li>
                                <li>Your ticket and invoice are attached to this email</li>
                                <li>No refunds after booking confirmation</li>
                            </ul>
                        </div>
                        
                        <p style="text-align: center; margin-top: 30px;">
                            <strong>Enjoy your movie! 🍿🎬</strong>
                        </p>
                    </div>
                    
                    <div class="footer">
                        <p><strong>CinemaX Online (Pvt) Ltd.</strong></p>
                        <p>Colombo 07, Sri Lanka | +94 11 234 5678 | support@cinemax.lk</p>
                        <p>This is an automated email. Please do not reply to this message.</p>
                        <p style="color: #ccc; margin-top: 10px;">© 2026 CinemaX. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        // Plain text version for email clients that don't support HTML
        const textContent = `
CinemaX Booking Confirmed!

Dear ${emailData.customerName},

Thank you for choosing CinemaX! Your booking has been confirmed successfully.

Booking Reference: ${emailData.bookingId}

MOVIE DETAILS:
- Movie: ${emailData.movieName || 'N/A'}
- Theater: ${emailData.theaterName || 'N/A'} - Hall ${emailData.hallNumber || 'N/A'}
- Show Date: ${emailData.showDate || 'N/A'}
- Show Time: ${emailData.showTime || 'N/A'}
- Seats: ${emailData.seats || 'N/A'}

PAYMENT DETAILS:
- Amount Paid: ${emailData.currency || 'LKR'} ${emailData.amount || '0.00'}
- Transaction ID: ${emailData.transactionId || 'N/A'}
- Payment Status: ✓ Confirmed

IMPORTANT:
- Please arrive 15 minutes before showtime
- Show your booking reference at the counter: ${emailData.bookingId}
- Your ticket and invoice are attached to this email

Enjoy your movie! 🍿🎬

---
CinemaX Online (Pvt) Ltd.
Colombo 07, Sri Lanka | +94 11 234 5678 | support@cinemax.lk
        `;

        // Prepare attachments
        const attachments = [];

        if (emailData.invoicePdf) {
            attachments.push({
                filename: `CinemaX_Invoice_${emailData.bookingId}.pdf`,
                content: emailData.invoicePdf,
                encoding: 'base64'
            });
        }

        if (emailData.ticketPdf) {
            attachments.push({
                filename: `CinemaX_Ticket_${emailData.bookingId}.pdf`,
                content: emailData.ticketPdf,
                encoding: 'base64'
            });
        }

        const mailOptions = {
            from: `"🎬 CinemaX Online" <${process.env.EMAIL_USER}>`,
            to: emailData.customerEmail,
            subject: `🎬 Booking Confirmed - ${emailData.movieName || 'Movie'} | ${emailData.bookingId}`,
            text: textContent,
            html: htmlContent,
            attachments: attachments
        };

        console.log('📧 Sending email...');
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email sent successfully! Message ID:', info.messageId);
        
        return {
            success: true,
            messageId: info.messageId,
            message: 'Email sent successfully'
        };

    } catch (error) {
        console.error('❌ Email sending failed:', error);
        return {
            success: false,
            error: error.message
        };
    }
};

module.exports = { sendBookingConfirmationEmail };