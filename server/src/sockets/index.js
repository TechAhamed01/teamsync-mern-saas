const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

const initSocket = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || 'http://localhost:5173',
            credentials: true,
        },
    });

    // Authenticate every WebSocket connection with JWT before allowing room access
    io.use((socket, next) => {
        const token =
            socket.handshake.auth?.token ||
            socket.handshake.headers?.authorization?.replace('Bearer ', '');

        if (!token) {
            return next(new Error('Authentication error: No token provided.'));
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.user = {
                userId: decoded.userId,
                role: decoded.role,
                workspaceId: decoded.workspaceId,
            };
            next();
        } catch (error) {
            return next(new Error('Authentication error: Invalid or expired token.'));
        }
    });

    io.on('connection', (socket) => {
        const { workspaceId, userId } = socket.user;

        // Join ONLY the tenant's isolated room
        socket.join(workspaceId);
        console.log(`Socket connected: user=${userId} joined workspace=${workspaceId}`);

        socket.on('disconnect', () => {
            console.log(`Socket disconnected: user=${userId} left workspace=${workspaceId}`);
        });
    });

    return io;
};

module.exports = { initSocket };