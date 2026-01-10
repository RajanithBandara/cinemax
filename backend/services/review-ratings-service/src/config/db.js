// javascript
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGO_URI;

        // Remove deprecated options: useNewUrlParser, useUnifiedTopology, etc.
        await mongoose.connect(mongoURI);

        console.log('MongoDB connected');
    } catch (err) {
        console.error('MongoDB connection error:', err.message);
        process.exit(1);
    }
};

module.exports = connectDB;
