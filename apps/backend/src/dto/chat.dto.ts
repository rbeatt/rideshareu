import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { CommuteStatus } from './commute.dto';

export class Conversation {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: string;
  commute: Commute;
  latestMessage?: Message;
}

export class Commute {
  status: CommuteStatus;
  startDateTime: string;
  startLocation: string;
  endLocation: string;
}

export class Message {
  id: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
}

export class UploadedImage {
  publicUrl: string;
}

export class PaginationMeta {
  @IsNotEmpty()
  @IsInt()
  @Transform(({ value }) => parseInt(value, 10), { toClassOnly: true })
  page: number;

  @IsNotEmpty()
  @IsInt()
  @Transform(({ value }) => parseInt(value, 10), { toClassOnly: true })
  limit: number;

  @IsNotEmpty()
  @IsInt()
  @Transform(({ value }) => parseInt(value, 10), { toClassOnly: true })
  total: number;
}

export class PaginatedConversations {
  @IsArray()
  data: Conversation[];

  @ValidateNested()
  @Type(() => PaginationMeta)
  meta: PaginationMeta;
}

export class PaginatedMessages {
  @IsArray()
  data: Message[];

  @ValidateNested()
  @Type(() => PaginationMeta)
  meta: PaginationMeta;
}

export class GetConversations {
  @IsUUID()
  userId: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value, 10), { toClassOnly: true })
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value, 10), { toClassOnly: true })
  limit?: number = 15;
}

export class GetConversationMessages {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value, 10), { toClassOnly: true })
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value, 10), { toClassOnly: true })
  limit?: number = 15;
}

export class GetConversationMessagesDto extends GetConversationMessages {
  @IsUUID()
  conversationId: string;
}

export class ConversationParamDto {
  @IsUUID()
  conversationId: string;
}

export class CreateConversation {
  @IsInt()
  @Min(1)
  commuteId: number;

  @IsUUID()
  user1Id: string;

  @IsUUID()
  user2Id: string;
}

export class CreateMessage {
  @IsUUID()
  conversationId: string;

  @IsUUID()
  senderId: string;

  @IsUUID()
  recipientId: string;

  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}
