// javascript
// `backend/services/review-ratings-service/server.js`

const express = require('express');
const bodyParser = require('body-parser');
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

// Middleware
app.use(bodyParser.json());

// Routes
app.use('/', ratingsRoute);
app.use('/', reviewsRoute);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Review ratings service running on port ${PORT}`);
});

module.exports = app;
