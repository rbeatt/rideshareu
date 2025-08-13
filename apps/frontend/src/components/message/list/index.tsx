'use client';

import { ScrollArea } from '@components/common/scroll-area';
import ImagePreviewModal from '@components/modal/image-preview';
import { useMessagesContext } from '@lib/context/messages-context';
import { Message } from '@lib/types/message';
import { cn, formatTimestamp } from '@lib/utils';
import { ZoomIn } from 'lucide-react';
import Image from 'next/image';
import {
  SyntheticEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
  conversationId: string;
}

interface ImagePreviewData {
  url: string;
  width?: number;
  height?: number;
}

const MessageList = ({
  messages,
  currentUserId,
  conversationId,
}: MessageListProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const { messagesMeta, loadMoreMessages } = useMessagesContext();
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [previewImage, setPreviewImage] = useState<ImagePreviewData | null>(
    null,
  );
  const imageRefs = useRef<Map<string, HTMLImageElement>>(new Map());

  const initialLoadRef = useRef<boolean>(true);
  const prevLastMessageIdRef = useRef<string | null>(null);

  useEffect(() => {
    initialLoadRef.current = true;
    prevLastMessageIdRef.current = null;
  }, [conversationId]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    if (initialLoadRef.current) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'auto' });
      initialLoadRef.current = false;
      if (messages.length > 0) {
        prevLastMessageIdRef.current = messages[messages.length - 1].id;
      }
    }
  }, [messages]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    if (!initialLoadRef.current && messages.length > 0) {
      const currentLastId = messages[messages.length - 1].id;
      if (prevLastMessageIdRef.current !== currentLastId) {
        container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
        prevLastMessageIdRef.current = currentLastId;
      }
    }
  }, [messages]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const container = containerRef.current;
    if (!sentinel || !container) {
      return;
    }

    const observer = new IntersectionObserver(
      async (entries) => {
        for (const entry of entries) {
          if (
            entry.isIntersecting &&
            messagesMeta &&
            messagesMeta.page * messagesMeta.limit < messagesMeta.total &&
            !isLoadingMore
          ) {
            const sentinelRectBefore = sentinel.getBoundingClientRect();
            const containerRectBefore = container.getBoundingClientRect();
            const offsetBefore =
              sentinelRectBefore.top - containerRectBefore.top;

            setIsLoadingMore(true);
            await loadMoreMessages(conversationId);
            setIsLoadingMore(false);

            const sentinelRectAfter = sentinel.getBoundingClientRect();
            const containerRectAfter = container.getBoundingClientRect();
            const offsetAfter = sentinelRectAfter.top - containerRectAfter.top;

            container.scrollTop += offsetAfter - offsetBefore;
          }
        }
      },
      {
        root: container,
        threshold: 0.1,
      },
    );

    observer.observe(sentinel);
    return () => {
      observer.disconnect();
    };
  }, [messagesMeta, isLoadingMore, loadMoreMessages, conversationId]);

  const groupedMessages = messages.reduce<Record<string, Message[]>>(
    (groups, message) => {
      const date = new Date(message.createdAt).toLocaleDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
      return groups;
    },
    {},
  );

  const groupMessagesBySender = (messages: Message[]) => {
    return messages.reduce<{ messages: Message[]; senderId: string | null }[]>(
      (groups, message) => {
        const lastGroup = groups[groups.length - 1];
        if (!lastGroup || lastGroup.senderId !== message.senderId) {
          groups.push({ messages: [message], senderId: message.senderId });
        } else {
          lastGroup.messages.push(message);
        }

        return groups;
      },
      [],
    );
  };

  const handleImageClick = (imageUrl: string) => {
    const imgElement = imageRefs.current.get(imageUrl);
    if (imgElement) {
      setPreviewImage({
        url: imageUrl,
        width: imgElement.naturalWidth,
        height: imgElement.naturalHeight,
      });
    } else {
      setPreviewImage({
        url: imageUrl,
      });
    }
  };

  const handleClosePreview = () => {
    setPreviewImage(null);
  };

  const handleImageLoad = (
    imageUrl: string,
    e: SyntheticEvent<HTMLImageElement>,
  ) => {
    const imgElement = e.currentTarget;
    imageRefs.current.set(imageUrl, imgElement);
  };

  return (
    <>
      <ScrollArea
        id="message-list"
        className="from-background to-muted/10 h-full bg-gradient-to-b"
        ref={containerRef}
      >
        <div className="flex flex-col p-2 pb-6 sm:p-4">
          {isLoadingMore && (
            <div className="flex justify-center py-2">
              <div className="bg-primary h-2 w-2 animate-pulse rounded-full"></div>
              <div className="bg-primary animation-delay-200 mx-1 h-2 w-2 animate-pulse rounded-full"></div>
              <div className="bg-primary animation-delay-400 h-2 w-2 animate-pulse rounded-full"></div>
            </div>
          )}
          <div ref={sentinelRef} className="h-1" />
          {Object.entries(groupedMessages).map(([date, dateMessages]) => {
            const messageGroups = groupMessagesBySender(dateMessages);
            return (
              <div key={date} className="mb-6">
                <div className="relative mb-4 flex items-center sm:mb-6">
                  <div className="border-border flex-grow border-t"></div>
                  <div className="bg-background text-muted-foreground mx-2 flex-shrink-0 select-none rounded-full border px-3 py-1 text-xs font-medium shadow-sm sm:mx-4 sm:px-4">
                    {date}
                  </div>
                  <div className="border-border flex-grow border-t"></div>
                </div>
                {messageGroups.map((group, groupIndex) => {
                  const isCurrentUser = group.senderId === currentUserId;
                  return (
                    <div
                      key={`group-${groupIndex}`}
                      className={cn(
                        'mb-3 flex sm:mb-4',
                        isCurrentUser ? 'justify-end' : 'justify-start',
                      )}
                    >
                      <div
                        className={cn(
                          'flex max-w-[90%] flex-col gap-1 sm:max-w-[85%]',
                          isCurrentUser ? 'items-end' : 'items-start',
                        )}
                      >
                        {group.messages.map((msg, msgIndex) => {
                          const isFirstInGroup = msgIndex === 0;
                          const isLastInGroup =
                            msgIndex === group.messages.length - 1;
                          return (
                            <div
                              key={msg.id}
                              className={cn(
                                'flex w-full flex-col',
                                isCurrentUser ? 'items-end' : 'items-start',
                                !isLastInGroup && 'mb-0.5',
                              )}
                            >
                              <div
                                className={cn(
                                  'relative overflow-hidden px-3 py-2 shadow-sm sm:px-4 sm:py-2.5',
                                  isCurrentUser
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-accent text-accent-foreground',
                                  isCurrentUser
                                    ? isFirstInGroup && isLastInGroup
                                      ? 'rounded-2xl rounded-tr-sm'
                                      : isFirstInGroup
                                        ? 'rounded-2xl rounded-br-md rounded-tr-sm'
                                        : isLastInGroup
                                          ? 'rounded-2xl rounded-tr-md'
                                          : 'rounded-2xl rounded-br-md rounded-tr-md'
                                    : isFirstInGroup && isLastInGroup
                                      ? 'rounded-2xl rounded-tl-sm'
                                      : isFirstInGroup
                                        ? 'rounded-2xl rounded-bl-md rounded-tl-sm'
                                        : isLastInGroup
                                          ? 'rounded-2xl rounded-tl-md'
                                          : 'rounded-2xl rounded-bl-md rounded-tl-md',
                                )}
                              >
                                <div className="whitespace-pre-wrap break-words text-base sm:text-base">
                                  {msg.content}
                                </div>
                                {msg.imageUrl && (
                                  <div className="mt-2 select-none overflow-hidden rounded-lg">
                                    <div
                                      className="group relative cursor-pointer"
                                      onClick={() =>
                                        handleImageClick(msg.imageUrl || '')
                                      }
                                    >
                                      <Image
                                        src={msg.imageUrl || '/placeholder.svg'}
                                        alt="Shared image"
                                        width={500}
                                        height={500}
                                        className="h-auto w-full max-w-full rounded-md transition-all hover:brightness-90"
                                        onLoad={(e) =>
                                          handleImageLoad(msg.imageUrl || '', e)
                                        }
                                      />
                                      <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-colors group-hover:bg-black/10 group-hover:opacity-100">
                                        <ZoomIn className="h-10 w-10 text-white drop-shadow-md sm:h-8 sm:w-8" />
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                              {isLastInGroup && (
                                <div
                                  className={cn(
                                    'text-muted-foreground mt-1 select-none px-2 text-[11px] sm:text-[10px]',
                                    isCurrentUser ? 'text-right' : 'text-left',
                                  )}
                                >
                                  {formatTimestamp(msg.createdAt)}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </ScrollArea>
      {previewImage && (
        <ImagePreviewModal
          isOpen={!!previewImage}
          onClose={handleClosePreview}
          imageUrl={previewImage.url}
          imageWidth={previewImage.width}
          imageHeight={previewImage.height}
        />
      )}
    </>
  );
};

export default MessageList;
