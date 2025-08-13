'use client';

import WithSpinner from '@components/common/with-spinner';
import ConversationHeader from '@components/conversation/header';
import ConversationList from '@components/conversation/list';
import MessageInput from '@components/message/input';
import MessageList from '@components/message/list';
import withAuth from '@components/protected-route';
import apiClient from '@lib/api-client';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useMessagesContext } from '@lib/context/messages-context';
import { useNotifications } from '@lib/context/notification-context';
import { useProfile } from '@lib/context/profile-context';
import { useToast } from '@lib/context/toast-context';
import { CommuteStatus } from '@lib/types/commute-status';
import { Conversation } from '@lib/types/conversation';
import { ToastType } from '@lib/types/toast';
import { UserProfile } from '@lib/types/user-profile';
import { cn, getUserId } from '@lib/utils';
import { MessageSquare } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

function Messages() {
  const { getUser } = useAuth();
  const { viewUserProfile } = useProfile();
  const { addToast } = useToast();
  const {
    isMessagesLoading,
    conversations,
    messages,
    joinConversation,
    fetchConversations,
    fetchMessagesForConversation,
    sendMessage,
  } = useMessagesContext();
  const { notifications, setCurrentConversationId, markConversationAsRead } =
    useNotifications();

  const [isLoading, setIsLoading] = useState(false);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [currentUserId, setCurrentUserId] = useState('');
  const [profiles, setProfiles] = useState<
    Record<string, UserProfile | undefined>
  >({});
  const [inputValue, setInputValue] = useState('');
  const [attachmentPreview, setAttachmentPreview] = useState('');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const conversationIdFromQuery = searchParams.get('conversationId');

  const conversationEnded =
    selectedConversation?.commute?.status === CommuteStatus.CANCELLED ||
    selectedConversation?.commute?.status === CommuteStatus.COMPLETED;

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const userId = await getUserId(getUser);
        setCurrentUserId(userId);

        const conversations = await fetchConversations(userId);
        const userIds = Array.from(
          new Set(
            conversations.flatMap(({ user1Id, user2Id }) => [user1Id, user2Id]),
          ),
        );

        const profileResponses = await Promise.all(
          userIds.map(async (id) => {
            const response = await viewUserProfile(id);
            return { id, response };
          }),
        );

        const fetchedProfiles: Record<string, UserProfile> = {};
        profileResponses.forEach(({ id, response }) => {
          if (response.success && response.profile) {
            fetchedProfiles[id] = response.profile;
          }
        });
        setProfiles(fetchedProfiles);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (
      conversationIdFromQuery &&
      conversations.length > 0 &&
      !selectedConversation
    ) {
      const conversation = conversations.find(
        (conversation) => conversation.id === conversationIdFromQuery,
      );

      if (conversation) {
        setSelectedConversation(conversation);
        joinConversation(conversation.id);
        fetchMessagesForConversation(conversation.id);
        setCurrentConversationId(conversation.id);
        markConversationAsRead(conversation.id);
      }

      router.replace('/messages');
    }
  }, [
    router,
    conversationIdFromQuery,
    conversations,
    selectedConversation,
    joinConversation,
    fetchMessagesForConversation,
    setCurrentConversationId,
    markConversationAsRead,
  ]);

  const handleSelectConversation = (conversation: Conversation) => {
    if (conversation.id === selectedConversation?.id) {
      setSelectedConversation(null);
      setCurrentConversationId(null);
      return;
    }

    setInputValue('');
    setAttachmentPreview('');
    setAttachmentFile(null);

    setSelectedConversation(conversation);
    joinConversation(conversation.id);
    fetchMessagesForConversation(conversation.id);
    setCurrentConversationId(conversation.id);
    markConversationAsRead(conversation.id);
  };

  const handleSend = async () => {
    if (!selectedConversation || (!inputValue.trim() && !attachmentFile)) {
      return;
    }

    let imageUrl: string | undefined = undefined;
    if (attachmentFile) {
      const formData = new FormData();
      formData.append('file', attachmentFile);

      const { data } = await apiClient.post(
        `/chat/upload/${selectedConversation.id}`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );

      if (data.publicUrl) {
        imageUrl = data.publicUrl;
      } else {
        addToast(Notifications.MESSAGES.UPLOAD_IMAGE_ERROR, ToastType.ERROR);
        return;
      }
    }

    const recipientId =
      selectedConversation.user1Id === currentUserId
        ? selectedConversation.user2Id
        : selectedConversation.user1Id;

    sendMessage(
      selectedConversation.id,
      currentUserId,
      recipientId,
      inputValue.trim(),
      imageUrl,
    );

    setInputValue('');
    setAttachmentPreview('');
    setAttachmentFile(null);
  };

  return (
    <WithSpinner isLoading={isLoading}>
      <div
        id="messages-page"
        className="container mx-auto h-[calc(100dvh-4rem)] p-4"
      >
        <div className="bg-background flex h-full w-full overflow-hidden rounded-lg border">
          {conversations.length === 0 ? (
            <div
              id="no-conversations"
              className="flex h-full w-full flex-col items-center justify-center p-8 text-center"
            >
              <MessageSquare className="text-muted-foreground mb-4 size-12" />
              <h3 className="text-lg font-medium">No conversations yet</h3>
              <p className="text-muted-foreground mt-1 text-sm">
                When you start a conversation with someone, it will appear here
              </p>
            </div>
          ) : (
            <>
              <div
                className={cn(
                  'w-full border-r md:w-80',
                  selectedConversation ? 'hidden md:block' : 'block',
                )}
              >
                <ConversationList
                  conversations={conversations}
                  currentUserId={currentUserId}
                  profiles={profiles}
                  selectedConversationId={selectedConversation?.id}
                  onSelectConversation={handleSelectConversation}
                  unreadConversations={notifications.conversations}
                />
              </div>
              <div
                className={cn(
                  'flex h-full w-full flex-col',
                  !selectedConversation && 'hidden md:flex',
                )}
              >
                {selectedConversation ? (
                  <>
                    <ConversationHeader
                      conversation={selectedConversation}
                      currentUserId={currentUserId}
                      profiles={profiles}
                      onBack={() => {
                        setSelectedConversation(null);
                        setCurrentConversationId(null);
                      }}
                    />
                    <WithSpinner isLoading={isMessagesLoading}>
                      <div className="flex-1 overflow-hidden">
                        <MessageList
                          messages={messages}
                          currentUserId={currentUserId}
                          conversationId={selectedConversation.id}
                        />
                      </div>
                    </WithSpinner>
                    <MessageInput
                      disabled={conversationEnded}
                      inputValue={inputValue}
                      onInputChange={(e) => setInputValue(e.target.value)}
                      attachmentName={attachmentFile ? attachmentFile.name : ''}
                      attachmentPreview={attachmentPreview}
                      onAttachmentPreviewChange={setAttachmentPreview}
                      onAttachmentFileChange={setAttachmentFile}
                      onClearAttachment={() => {
                        setAttachmentPreview('');
                        setAttachmentFile(null);
                      }}
                      onSend={handleSend}
                    />
                  </>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                    <MessageSquare className="text-muted-foreground mb-4 size-12" />
                    <h3 className="text-lg font-medium">
                      No conversation selected
                    </h3>
                    <p className="text-muted-foreground mt-1 text-sm">
                      Choose a conversation from the sidebar to start messaging
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </WithSpinner>
  );
}

export default withAuth(Messages);
