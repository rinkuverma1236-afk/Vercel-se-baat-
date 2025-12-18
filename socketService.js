import io from 'socket.io-client';
import toast from 'react-hot-toast';

let socket = null;

export const initializeSocket = (token) => {
  if (socket) {
    return socket;
  }
  
  socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
    auth: {
      token: `Bearer ${token}`
    },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000
  });
  
  socket.on('connect', () => {
    console.log('Socket connected');
  });
  
  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', reason);
  });
  
  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });
  
  socket.on('order_update', (data) => {
    console.log('Order update:', data);
    toast.success(`Order ${data.status.toLowerCase()}`);
  });
  
  socket.on('new_trade', (data) => {
    console.log('New trade:', data);
  });
  
  socket.on('price_update', (data) => {
    console.log('Price update:', data);
  });
  
  socket.on('wallet_update', (data) => {
    console.log('Wallet update:', data);
    toast.success('Wallet balance updated');
  });
  
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const subscribeToChannel = (channel) => {
  if (socket) {
    socket.emit('subscribe', { channel });
  }
};

export const unsubscribeFromChannel = (channel) => {
  if (socket) {
    socket.emit('unsubscribe', { channel });
  }
};

export const getSocket = () => {
  return socket;
};