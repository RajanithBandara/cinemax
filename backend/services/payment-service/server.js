const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const paymentRoutes = require('./src/routes/paymentRoutes');
const invoiceRoutes = require('./src/routes/invoiceRoutes');
const ticketRoutes = require('./src/routes/ticketRoutes');
const emailRoutes = require('./src/routes/emailRoutes'); // ADD THIS

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// MongoDB Connection
const MONGODB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/cinema_payment';

mongoose.connect(MONGODB_URI)
.then(() => {
    console.log('✓ MongoDB Connected Successfully');
    console.log('  Database:', mongoose.connection.name);
})
.catch(err => {
    console.error('✗ MongoDB Connection Error:', err.message);
    process.exit(1);
});

// API Endpoints
app.use('/api/payments', paymentRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/emails', emailRoutes); // ADD THIS

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
        database: mongoose.connection.name,
        email: process.env.EMAIL_USER ? 'Configured' : 'Not Configured',
        timestamp: new Date().toISOString()
    });
});

const PORT = process.env.PORT || 4006;
app.listen(PORT, () => {
    console.log(`✓ Payment Service running on port ${PORT}`);
    console.log(`  Health check: http://localhost:${PORT}/health`);
    console.log(`  Invoices: http://localhost:${PORT}/api/invoices`);
    console.log(`  Tickets: http://localhost:${PORT}/api/tickets`);
    console.log(`  Emails: http://localhost:${PORT}/api/emails`); // ADD THIS
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n⚠ Shutting down gracefully...');
    await mongoose.connection.close();
    console.log('✓ MongoDB connection closed');
    process.exit(0);
});

process.on('SIGTERM', async () => {
    await mongoose.connection.close();
    process.exit(0);
});