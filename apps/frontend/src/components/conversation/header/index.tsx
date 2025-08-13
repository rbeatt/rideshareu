import { Avatar, AvatarFallback, AvatarImage } from '@components/common/avatar';
import { Button } from '@components/common/button';
import { Conversation } from '@lib/types/conversation';
import { UserProfile } from '@lib/types/user-profile';
import { ArrowLeft } from 'lucide-react';

interface ConversationHeaderProps {
  conversation: Conversation;
  currentUserId: string;
  profiles: Record<string, UserProfile | undefined>;
  onBack: () => void;
}

const ConversationHeader = ({
  conversation,
  currentUserId,
  profiles,
  onBack,
}: ConversationHeaderProps) => {
  const otherUserId =
    conversation.user1Id === currentUserId
      ? conversation.user2Id
      : conversation.user1Id;
  const profile = profiles[otherUserId];
  const displayName = profile
    ? `${profile.firstName} ${profile.lastName}`
    : otherUserId;
  const { startLocation, endLocation } = conversation.commute;

  return (
    <div
      id="conversation-header"
      className="flex items-center gap-3 border-b p-4"
    >
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={onBack}
      >
        <ArrowLeft className="size-4" />
      </Button>
      <div className="flex items-center gap-4">
        <Avatar>
          <AvatarImage src={profile?.avatar} />
          <AvatarFallback>
            {profile
              ? (profile.firstName[0] + profile.lastName[0]).toUpperCase()
              : '??'}
          </AvatarFallback>
        </Avatar>
      </div>
      <div>
        <h2 className="font-medium">{displayName}</h2>
        <p className="text-muted-foreground text-sm">
          {startLocation} → {endLocation}
        </p>
      </div>
    </div>
  );
};

export default ConversationHeader;
