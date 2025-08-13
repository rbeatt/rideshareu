import { ScrollArea } from '@components/common/scroll-area';
import ConversationItem from '@components/conversation/item';
import { Conversation } from '@lib/types/conversation';
import { UserProfile } from '@lib/types/user-profile';

interface ConversationListProps {
  conversations: Conversation[];
  currentUserId: string;
  profiles: Record<string, UserProfile | undefined>;
  selectedConversationId?: string;
  onSelectConversation: (conversation: Conversation) => void;
  unreadConversations: Record<string, number>;
}

const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  currentUserId,
  profiles,
  selectedConversationId,
  onSelectConversation,
  unreadConversations,
}) => {
  return (
    <div id="conversation-list" className="h-full">
      <ScrollArea className="h-full">
        {conversations.map((conv) => {
          const otherUserId =
            conv.user1Id === currentUserId ? conv.user2Id : conv.user1Id;
          const profile = profiles[otherUserId];
          const hasUnread = !!unreadConversations[conv.id];

          return (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              selected={selectedConversationId === conv.id}
              onSelect={onSelectConversation}
              currentUserId={currentUserId}
              otherUserProfile={profile}
              latestMessage={conv.latestMessage}
              unreadMessages={hasUnread}
            />
          );
        })}
      </ScrollArea>
    </div>
  );
};

export default ConversationList;
