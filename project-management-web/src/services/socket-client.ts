import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/auth-store';

function resolveSocketUrl(): string {
  if (process.env.NEXT_PUBLIC_WS_URL) {
    return process.env.NEXT_PUBLIC_WS_URL;
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl?.startsWith('http')) {
    return apiUrl.replace(/\/api\/?$/, '');
  }

  // Same-origin home-lab / relative API path (e.g. NEXT_PUBLIC_API_URL=/api)
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }

  return 'http://localhost:5002';
}

let socket: Socket | null = null;

/**
 * Get or create a Socket.IO connection.
 * Authenticates using the access token from the auth store.
 */
export function getSocket(): Socket | null {
  if (socket?.connected) return socket;

  const token = useAuthStore.getState().accessToken;
  if (!token) return null;

  socket = io(resolveSocketUrl(), {
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 3000,
  });

  return socket;
}

/**
 * Disconnect the socket.
 */
export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

/**
 * Get the current socket instance (may be null).
 */
export function getCurrentSocket(): Socket | null {
  return socket;
}

const socketClient = { getSocket, disconnectSocket, getCurrentSocket };
export default socketClient;
