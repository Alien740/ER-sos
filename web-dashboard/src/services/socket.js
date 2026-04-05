import { io } from 'socket.io-client';

let socket;

const getSocketUrl = () => {
  const apiBase = process.env.REACT_APP_API_URL || 'http://localhost:3000/api/v1';
  return apiBase.replace('/api/v1', '');
};

export const connectSocket = () => {
  if (socket?.connected) {
    return socket;
  }

  const token = localStorage.getItem('authToken');

  socket = io(getSocketUrl(), {
    transports: ['websocket', 'polling'],
    auth: {
      token
    }
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
