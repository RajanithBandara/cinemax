const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const ratingsRoute = require('./src/routes/ratingsRoute');
const reviewsRoute = require('./src/routes/reviewRoute');

// Load environment variables from `.env` (if present)
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 4007;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4000';

// Middleware
app.use(cors({
    origin: FRONTEND_URL,
    credentials: true
}));
app.use(bodyParser.json());

// Routes
app.use('/', ratingsRoute);
app.use('/', reviewsRoute);

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Review ratings service running on port ${PORT}`);
});

module.exports = app;
