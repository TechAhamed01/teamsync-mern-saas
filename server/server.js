require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const { initSocket } = require('./src/sockets');

const authRoutes = require('./src/routes/auth.routes');
const analyticsRoutes = require('./src/routes/analytics.routes');
const taskRoutes = require('./src/routes/task.routes');

const app = express();
const server = http.createServer(app);

// Connect to MongoDB
connectDB();

// Initialize Socket.IO with JWT auth & workspace room isolation
const io = initSocket(server);
app.set('io', io);

// Middleware
app.use(
    cors({
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        credentials: true,
    })
);
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'teamsync-server' });
});

// Routes (mount analytics before /:id patterns)
app.use('/api/auth', authRoutes);
app.use('/api/tasks', analyticsRoutes);
app.use('/api/tasks', taskRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'API route not found.' });
});

// Centralized error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Internal server error.' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server & Socket.IO running on http://localhost:${PORT}`);
});