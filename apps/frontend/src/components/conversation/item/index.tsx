'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@components/common/avatar';
import { Conversation } from '@lib/types/conversation';
import { Message } from '@lib/types/message';
import { UserProfile } from '@lib/types/user-profile';
import { cn } from '@lib/utils';

interface ConversationItemProps {
  conversation: Conversation;
  selected: boolean;
  onSelect: (conversation: Conversation) => void;
  currentUserId: string;
  otherUserProfile?: UserProfile;
  latestMessage?: Message;
  unreadMessages?: boolean;
}

const ConversationItem = ({
  conversation,
  selected,
  onSelect,
  currentUserId,
  otherUserProfile,
  latestMessage,
  unreadMessages,
}: ConversationItemProps) => {
  const otherUserId =
    conversation.user1Id === currentUserId
      ? conversation.user2Id
      : conversation.user1Id;
  const displayName = otherUserProfile
    ? `${otherUserProfile.firstName} ${otherUserProfile.lastName}`
    : otherUserId;

  let message = 'No messages yet';
  if (latestMessage) {
    const trimmedContent = latestMessage.content?.trim();
    if (trimmedContent) {
      message =
        trimmedContent.length > 30
          ? `${trimmedContent.substring(0, 30)}...`
          : trimmedContent;
    } else if (latestMessage.imageUrl) {
      const fileNameWithTimestamp =
        latestMessage.imageUrl.split('/').pop() ?? 'File';
      const fileNameParts = fileNameWithTimestamp.split('-');
      const fileName =
        fileNameParts.length > 1
          ? fileNameParts.slice(1).join('-')
          : fileNameWithTimestamp;
      message = decodeURIComponent(fileName);
    }
  }

  return (
    <button
      id={`conversation-item-${conversation.id}`}
      onClick={() => onSelect(conversation)}
      className={cn(
        'hover:bg-muted/50 flex w-full gap-3 border-b p-4 text-left transition-colors',
        selected && 'bg-muted',
      )}
    >
      <Avatar className="size-9">
        {otherUserProfile?.avatar && (
          <AvatarImage
            src={otherUserProfile.avatar}
            alt="Profile avatar"
            className="object-cover"
          />
        )}
        <AvatarFallback>
          {otherUserProfile
            ? (
                otherUserProfile.firstName[0] + otherUserProfile.lastName[0]
              ).toUpperCase()
            : '??'}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <span className="font-semibold leading-none">{displayName}</span>
          <span className="text-muted-foreground shrink-0 text-xs">
            {new Date(conversation.createdAt).toLocaleDateString()}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-2">
          {unreadMessages && (
            <span className="size-2 flex-shrink-0 animate-pulse rounded-full bg-emerald-500" />
          )}
          <p className="text-muted-foreground truncate text-sm">{message}</p>
        </div>
      </div>
    </button>
  );
};

ConversationItem.displayName = 'ConversationItem';

export default ConversationItem;
