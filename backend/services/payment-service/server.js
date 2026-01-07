const express = require('express');
const cors = require('cors');
require('dotenv').config();


const paymentRoutes = require('./src/routes/paymentRoutes');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// API Endpoints
app.use('/api/payments', paymentRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`CinemaX Server running on port ${PORT}`));