require('dotenv').config();

const app = require('./app');
const connectDatabase = require('./config/database');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDatabase();

        const server = app.listen(PORT, '0.0.0.0', () => {
            console.log('====================================');
            console.log('       VENDORA BACKEND SERVER');
            console.log('====================================');
            console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`Port: ${PORT}`);
            console.log(`Local URL: http://localhost:${PORT}`);
            console.log(`Health Check: http://localhost:${PORT}/api/health`);
            console.log('====================================');
        });

        const shutdown = async (signal) => {
            console.log(`${signal} received. Shutting down Vendora...`);

            server.close(async () => {
                const mongoose = require('mongoose');
                await mongoose.disconnect();
                console.log('Server and database connections closed.');
                process.exit(0);
            });
        };

        process.on('SIGINT', () => shutdown('SIGINT'));
        process.on('SIGTERM', () => shutdown('SIGTERM'));
    } catch (error) {
        console.error('Failed to start Vendora backend:', error.message);
        process.exit(1);
    }
};

startServer();
