'use client';

import apiClient from '@lib/api-client';
import Notifications from '@lib/constants/messages';
import { useToast } from '@lib/context/toast-context';
import { useSocket } from '@lib/hooks/socket';
import { Conversation } from '@lib/types/conversation';
import { Message } from '@lib/types/message';
import { ToastType } from '@lib/types/toast';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

interface ConversationsResponse {
  data: Conversation[];
  meta: PaginationMeta;
}

interface MessagesResponse {
  data: Message[];
  meta: PaginationMeta;
}

interface ChatContextType {
  isConversationsLoading: boolean;
  isMessagesLoading: boolean;
  conversations: Conversation[];
  messages: Message[];
  conversationsMeta: PaginationMeta | null;
  messagesMeta: PaginationMeta | null;
  createConversation: (
    commuteId: number,
    user1Id: string,
    user2Id: string,
  ) => Promise<Conversation>;
  joinConversation: (conversationId: string) => void;
  fetchConversations: (
    userId: string,
    page?: number,
    limit?: number,
  ) => Promise<Conversation[]>;
  fetchMessagesForConversation: (
    conversationId: string,
    page?: number,
    limit?: number,
  ) => Promise<Message[]>;
  loadMoreConversations: (userId: string, limit?: number) => Promise<void>;
  loadMoreMessages: (conversationId: string, limit?: number) => Promise<void>;
  sendMessage: (
    conversationId: string,
    senderId: string,
    recipientId: string,
    content: string,
    imageUrl?: string,
  ) => void;
}

const MessagesContext = createContext<ChatContextType>({
  isConversationsLoading: false,
  isMessagesLoading: false,
  conversations: [],
  messages: [],
  conversationsMeta: null,
  messagesMeta: null,
  createConversation: async () => Promise.resolve({} as Conversation),
  joinConversation: () => {},
  fetchConversations: async () => Promise.resolve([]),
  fetchMessagesForConversation: async () => Promise.resolve([]),
  loadMoreConversations: async () => {},
  loadMoreMessages: async () => {},
  sendMessage: () => {},
});

export const MessagesProvider = ({ children }: { children: ReactNode }) => {
  const socket = useSocket();
  const { addToast } = useToast();
  const [isConversationsLoading, setConversationsLoading] = useState(false);
  const [isMessagesLoading, setMessagesLoading] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationsMeta, setConversationsMeta] =
    useState<PaginationMeta | null>(null);
  const [messagesMeta, setMessagesMeta] = useState<PaginationMeta | null>(null);
  const [conversationPage, setConversationPage] = useState<number>(1);
  const [messagePage, setMessagePage] = useState<number>(1);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMsg: Message) => {
      setMessages((prev) => [...prev, newMsg]);
      setConversations((prevConversations) => {
        return prevConversations.map((conversation) =>
          conversation.id === newMsg.conversationId
            ? { ...conversation, latestMessage: newMsg }
            : conversation,
        );
      });
    };

    socket.on('newMessage', handleNewMessage);

    return () => {
      socket.off('newMessage', handleNewMessage);
    };
  }, [socket]);

  const joinConversation = (conversationId: string): void => {
    socket?.emit('joinConversation', { conversationId });
  };

  useEffect(() => {
    if (!socket) return;
    conversations.forEach((conversation) => {
      joinConversation(conversation.id);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, conversations]);

  const fetchConversations = async (
    userId: string,
    page: number = 1,
    limit: number = 15,
  ): Promise<Conversation[]> => {
    setConversationsLoading(true);

    const response = await apiClient.get<ConversationsResponse>(
      `/chat/conversations?userId=${userId}&page=${page}&limit=${limit}`,
    );
    const { data, meta } = response.data;

    if (data) {
      setConversations(data);
      setConversationsMeta(meta);
      setConversationPage(page);
      setConversationsLoading(false);
      return data;
    } else {
      addToast(
        Notifications.MESSAGES.FETCH_CONVERSATIONS_ERROR,
        ToastType.ERROR,
      );
      setConversationsLoading(false);
      return [];
    }
  };

  const loadMoreConversations = async (
    userId: string,
    limit: number = 15,
  ): Promise<void> => {
    const nextPage = conversationPage + 1;
    const response = await apiClient.get<ConversationsResponse>(
      `/chat/conversations?userId=${userId}&page=${nextPage}&limit=${limit}`,
    );
    const { data, meta } = response.data;

    if (data) {
      setConversations((prev) => [...prev, ...data]);
      setConversationsMeta(meta);
      setConversationPage(nextPage);
    } else {
      addToast(
        Notifications.MESSAGES.LOAD_MORE_CONVERSATIONS_ERROR,
        ToastType.ERROR,
      );
    }
  };

  const fetchMessagesForConversation = async (
    conversationId: string,
    page: number = 1,
    limit: number = 15,
  ): Promise<Message[]> => {
    setMessagesLoading(true);
    const response = await apiClient.get<MessagesResponse>(
      `/chat/conversations/${conversationId}/messages?page=${page}&limit=${limit}`,
    );
    const { data, meta } = response.data;

    if (data) {
      const orderedMessages = data.slice().reverse();
      setMessages(orderedMessages);
      setMessagesMeta(meta);
      setMessagePage(page);
      setMessagesLoading(false);
      return orderedMessages;
    } else {
      addToast(Notifications.MESSAGES.FETCH_MESSAGES_ERROR, ToastType.ERROR);
      setMessagesLoading(false);
      return [];
    }
  };

  const loadMoreMessages = async (
    conversationId: string,
    limit: number = 15,
  ): Promise<void> => {
    const nextPage = messagePage + 1;
    const response = await apiClient.get<MessagesResponse>(
      `/chat/conversations/${conversationId}/messages?page=${nextPage}&limit=${limit}`,
    );
    const { data, meta } = response.data;

    if (data) {
      const olderMessages = data.slice().reverse();
      setMessages((prev) => [...olderMessages, ...prev]);
      setMessagesMeta(meta);
      setMessagePage(nextPage);
    } else {
      addToast(
        Notifications.MESSAGES.LOAD_MORE_MESSAGES_ERROR,
        ToastType.ERROR,
      );
    }
  };

  const sendMessage = (
    conversationId: string,
    senderId: string,
    recipientId: string,
    content: string,
    imageUrl?: string,
  ): void => {
    if (!socket) {
      return;
    }

    socket.emit('sendMessage', {
      conversationId,
      senderId,
      recipientId,
      content,
      imageUrl,
    });
  };

  const createConversation = async (
    commuteId: number,
    user1Id: string,
    user2Id: string,
  ): Promise<Conversation> => {
    try {
      const response = await apiClient.post<Conversation>(
        '/chat/conversations',
        {
          commuteId,
          user1Id,
          user2Id,
        },
      );
      return response.data;
    } catch (err) {
      addToast(
        Notifications.MESSAGES.CREATE_CONVERSATION_ERROR,
        ToastType.ERROR,
      );
      throw err;
    }
  };

  return (
    <MessagesContext.Provider
      value={{
        isConversationsLoading,
        isMessagesLoading,
        conversations,
        messages,
        conversationsMeta,
        messagesMeta,
        createConversation,
        joinConversation,
        fetchConversations,
        fetchMessagesForConversation,
        loadMoreConversations,
        loadMoreMessages,
        sendMessage,
      }}
    >
      {children}
    </MessagesContext.Provider>
  );
};

export const useMessagesContext = () => {
  return useContext(MessagesContext);
};
