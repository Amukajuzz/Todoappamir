import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import connectDB from './src/config/database.js';
import authRoutes from './src/routes/auth.routes.js';
import todoRoutes from './src/routes/todo.routes.js';
import { requestLogger, errorHandler, notFoundHandler } from './src/middlewares/validators.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

/**
 * MIDDLEWARE
 */
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(requestLogger);

/**
 * ROUTES
 */
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);

/**
 * ERROR HANDLING
 */
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * START SERVER
 */
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`
╔════════════════════════════════════════╗
║   🚀 TODO API Server with Auth         ║
║   📍 Port: ${PORT}                        ║
║   🌍 Environment: ${process.env.NODE_ENV || 'development'}       ║
║   📝 API: http://localhost:${PORT}/api    ║
║   🔐 Auth: JWT Authentication          ║
╚════════════════════════════════════════╝
      `);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

export default app;