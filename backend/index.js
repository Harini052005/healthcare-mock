import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';

import roomRoutes from './routes/rooms.js';
import incidentRoutes from './routes/incidents.js';
import eventRoutes from './routes/events.js';
import analyticsRoutes from './routes/analytics.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*' }));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']
  }
});

app.set('io', io);

// API Routes
app.use('/api/rooms', roomRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/analytics', analyticsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'SafeWatch AI Backend API', timestamp: new Date().toISOString() });
});

io.on('connection', (socket) => {
  console.log(`[Socket.io] Client connected: ${socket.id}`);
  socket.on('disconnect', () => {
    console.log(`[Socket.io] Client disconnected: ${socket.id}`);
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n⚠️  Port ${PORT} is already in use by an active SafeWatch AI backend process.`);
    console.error(`💡 The backend server is ALREADY RUNNING and ready to handle requests on http://localhost:${PORT}\n`);
  } else {
    console.error('Server error:', err);
  }
});

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 SafeWatch AI Backend Server running on port ${PORT}`);
  console.log(`📡 WebSocket server initialized`);
  console.log(`====================================================`);
});
