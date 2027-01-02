const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const errorHandler = require('./middlewares/errorHandler');
const app = express();

// CORS configuration
app.use(
    cors({
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        credentials: true,
    })
);

// Request body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Vendora API is running successfully',
        data: {
            status: 'healthy',
            environment: process.env.NODE_ENV || 'development',
        },
    });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Vendor profile & application workflow routes
app.use('/api/vendors', vendorRoutes);

// Upload routes
app.use('/api/uploads', uploadRoutes);

// Handle unknown routes
app.use((req, res, next) => {
    const error = new Error(
        `Route not found: ${req.method} ${req.originalUrl}`
    );

    error.statusCode = 404;
    next(error);
});

// Centralized error handler (must remain last)
app.use(errorHandler);

module.exports = app;
