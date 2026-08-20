import { io } from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';

export const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000
});

socket.on('connect', () => {
  console.log('[Socket.io] Connected to backend server:', socket.id);
});

socket.on('disconnect', () => {
  console.log('[Socket.io] Disconnected from backend server');
});
