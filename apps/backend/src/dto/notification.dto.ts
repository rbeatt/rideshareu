import { IsNotEmpty, IsString } from 'class-validator';

export interface Notification {
  id?: number;
  userId: string;
  conversationId: string;
  count: number;
}

export interface NotificationCounts {
  conversations: Record<string, number>;
}

export class GetNotificationsDto {
  @IsString()
  @IsNotEmpty()
  userId: string;
}

export class MarkConversationAsReadDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  conversationId: string;
}
