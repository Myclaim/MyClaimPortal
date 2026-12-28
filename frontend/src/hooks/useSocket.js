import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { SERVER_URL } from '../services/serverUrl';

// The server only accepts logged-in connections. The token is read on every
// (re)connect, so a new login is picked up.
export const connectSocket = (options = {}) => io(SERVER_URL, {
  transports: ['websocket', 'polling'],
  auth: (cb) => cb({ token: localStorage.getItem('token') }),
  ...options,
});

let socketInstance = null;

export const useSocket = () => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!socketInstance) {
      socketInstance = connectSocket({
        reconnectionAttempts: 10,
        reconnectionDelay: 1000
      });
    }

    setSocket(socketInstance);

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    socketInstance.on('connect', onConnect);
    socketInstance.on('disconnect', onDisconnect);

    // Initial state
    setConnected(socketInstance.connected);

    return () => {
      socketInstance.off('connect', onConnect);
      socketInstance.off('disconnect', onDisconnect);
    };
  }, []);

  return { socket, connected };
};
