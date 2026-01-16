const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const paymentRoutes = require('./src/routes/paymentRoutes');
const invoiceRoutes = require('./src/routes/invoiceRoutes');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// MongoDB Connection (without deprecated options)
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

// MongoDB connection events
mongoose.connection.on('disconnected', () => {
    console.log('⚠ MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
    console.error('✗ MongoDB error:', err);
});

mongoose.connection.on('connected', () => {
    console.log('✓ MongoDB connected to', mongoose.connection.host);
});

// API Endpoints
app.use('/api/payments', paymentRoutes);
app.use('/api/invoices', invoiceRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
        database: mongoose.connection.name,
        timestamp: new Date().toISOString()
    });
});

const PORT = process.env.PORT || 4006;
app.listen(PORT, () => {
    console.log(`✓ Payment Service running on port ${PORT}`);
    console.log(`  Health check: http://localhost:${PORT}/health`);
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