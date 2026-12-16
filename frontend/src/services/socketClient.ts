import { io, type Socket } from 'socket.io-client';
import { env } from '@/config/env';
import { tokenStorage } from './tokenStorage';

let socket: Socket | null = null;
let currentToken: string | null = null;

const socketBaseUrl = () => env.apiBaseUrl.replace(/\/api\/?$/, '');

export const getSocket = (): Socket | null => {
  const token = tokenStorage.get();
  if (!token) return null;

  if (socket && currentToken === token) {
    return socket;
  }

  if (socket) {
    socket.disconnect();
  }

  currentToken = token;
  socket = io(socketBaseUrl(), {
    auth: { token },
    transports: ['websocket', 'polling'],
  });

  return socket;
};

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  currentToken = null;
};
