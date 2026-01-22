const nodemailer = require('nodemailer');

exports.testEmail = async (req, res) => {
    try {
        console.log('🔍 Testing email configuration...');
        console.log('📧 EMAIL_USER:', process.env.EMAIL_USER);
        console.log('🔑 EMAIL_PASS:', process.env.EMAIL_PASS ? '***' + process.env.EMAIL_PASS.slice(-4) : 'NOT SET');

        // Create transporter
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        // Verify connection
        console.log('🔄 Verifying SMTP connection...');
        await transporter.verify();
        console.log('✅ SMTP connection successful!');

        // Send test email
        const testEmail = req.query.email || 'test@example.com';
        
        console.log(`📤 Sending test email to: ${testEmail}`);
        
        const info = await transporter.sendMail({
            from: `"CinemaX Test" <${process.env.EMAIL_USER}>`,
            to: testEmail,
            subject: '✅ CinemaX Email Test - Success!',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px;">
                        <h1 style="margin: 0;">🎉 Email System Working!</h1>
                        <p style="margin: 10px 0 0 0;">Your CinemaX email configuration is set up correctly</p>
                    </div>
                    <div style="background: #f9f9f9; padding: 30px; margin-top: 20px; border-radius: 10px;">
                        <h2 style="color: #667eea;">✅ Configuration Verified</h2>
                        <ul style="line-height: 2;">
                            <li><strong>Email Service:</strong> Gmail</li>
                            <li><strong>Sender:</strong> ${process.env.EMAIL_USER}</li>
                            <li><strong>Status:</strong> ✅ Connected Successfully</li>
                            <li><strong>Test Time:</strong> ${new Date().toLocaleString()}</li>
                        </ul>
                        <div style="background: #e8f5e9; padding: 15px; border-radius: 8px; margin-top: 20px;">
                            <p style="margin: 0; color: #2e7d32;">
                                <strong>✅ Your email system is ready to send booking confirmations!</strong>
                            </p>
                        </div>
                    </div>
                    <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
                        <p>CinemaX Payment Service • Email Test</p>
                    </div>
                </div>
            `
        });

        console.log('✅ Test email sent successfully!');
        console.log('📧 Message ID:', info.messageId);

        return res.status(200).json({
            success: true,
            message: 'Email system is working correctly!',
            details: {
                from: process.env.EMAIL_USER,
                to: testEmail,
                messageId: info.messageId,
                timestamp: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('❌ Email test failed:', error);
        
        return res.status(500).json({
            success: false,
            message: 'Email test failed',
            error: error.message,
            details: {
                code: error.code,
                command: error.command
            }
        });
    }
};