import { create } from 'zustand';

export const useSocketStore = create((set) => ({
  socket: null,
  isConnected: false,
  
  setSocket: (socket) => set({ socket }),
  setConnectionStatus: (status) => set({ isConnected: status }),
  
  clearSocket: () => set({ socket: null, isConnected: false }),
}));