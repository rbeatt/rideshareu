'use client';

import apiClient from '@lib/api-client';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useToast } from '@lib/context/toast-context';
import { useSocket } from '@lib/hooks/socket';
import { Notification } from '@lib/types/notification';
import { NotificationCounts } from '@lib/types/notification-counts';
import { ToastType } from '@lib/types/toast';
import { usePathname } from 'next/navigation';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

interface NotificationContextProps {
  notifications: NotificationCounts;
  setNotifications: React.Dispatch<React.SetStateAction<NotificationCounts>>;
  currentConversationId: string | null;
  setCurrentConversationId: (conversationId: string | null) => void;
  markConversationAsRead: (conversationId: string) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextProps>({
  notifications: {
    conversations: {},
  },
  setNotifications: () => {},
  currentConversationId: null,
  setCurrentConversationId: () => {},
  markConversationAsRead: async () => {},
});

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const socket = useSocket();
  const { addToast } = useToast();
  const pathname = usePathname();

  const [notifications, setNotifications] = useState<NotificationCounts>({
    conversations: {},
  });
  const [currentConversationId, setCurrentConversationId] = useState<
    string | null
  >(null);

  const markConversationAsRead = async (conversationId: string) => {
    setNotifications((prev) => {
      const updatedConversations = { ...prev.conversations };
      delete updatedConversations[conversationId];
      return { ...prev, conversations: updatedConversations };
    });

    try {
      if (!user?.userId) {
        return;
      }

      await apiClient.post('/notifications/mark-as-read', {
        conversationId,
        userId: user.userId,
      });
    } catch (error) {
      console.error('Error marking conversation as read:', error);
      addToast(Notifications.MESSAGES.READ_CONVERSATION_ERROR, ToastType.ERROR);
    }
  };

  useEffect(() => {
    async function fetchNotifications() {
      try {
        if (!user?.userId) {
          return;
        }

        const response = await apiClient.post('/notifications', {
          userId: user.userId,
        });
        const { conversations } = response.data;

        setNotifications({
          conversations,
        });
      } catch (error) {
        console.error('Error fetching notifications', error);
      }
    }

    fetchNotifications();
  }, [user]);

  useEffect(() => {
    if (!socket || !user?.userId) {
      return;
    }

    if (socket.connected) {
      socket.emit('joinNotifications', { userId: user.userId });
    } else {
      socket.on('connect', () => {
        socket.emit('joinNotifications', { userId: user.userId });
      });
    }

    socket.on('newConversationMessage', async (notification: Notification) => {
      const conversationId = notification.conversationId;
      if (conversationId) {
        if (conversationId === currentConversationId) {
          await markConversationAsRead(conversationId);
        } else {
          if (pathname !== '/messages') {
            addToast(Notifications.MESSAGES.NEW_MESSAGE, ToastType.SUCCESS);
          }

          setNotifications((prev) => ({
            ...prev,
            conversations: {
              ...prev.conversations,
              [conversationId]: (prev.conversations[conversationId] || 0) + 1,
            },
          }));
        }
      }
    });

    return () => {
      socket.off('connect');
      socket.off('newConversationMessage');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, user, currentConversationId, addToast]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        setNotifications,
        currentConversationId,
        setCurrentConversationId,
        markConversationAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
