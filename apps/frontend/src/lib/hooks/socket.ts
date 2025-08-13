'use client';

import { useAuth } from '@lib/context/auth-context';
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export const useSocket = () => {
  const { isAuthenticated, getSession } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const connectSocket = async () => {
      if (!isAuthenticated) {
        if (socket) {
          socket.disconnect();
          setSocket(null);
        }
        return;
      }

      const { accessToken, refreshToken } = await getSession();
      const backendUrl = process.env.BACKEND_URL;
      const socketUrl = backendUrl
        ? backendUrl.replace(/\/api\/?$/, '').replace(/\/$/, '')
        : '';

      const newSocket = io(socketUrl, {
        auth: { accessToken, refreshToken },
      });

      setSocket(newSocket);
    };

    connectSocket();

    return () => {
      socket?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  return socket;
};
