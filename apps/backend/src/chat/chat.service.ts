import { Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import {
  Conversation,
  CreateConversation,
  CreateMessage,
  GetConversationMessagesDto,
  GetConversations,
  Message,
  PaginatedConversations,
  PaginatedMessages,
  UploadedImage,
} from '../dto/chat.dto';
import { CommuteStatus } from '../dto/commute.dto';
import {
  CONVERSATION_BY_ID_SCHEMA,
  CONVERSATION_MESSAGE_SCHEMA,
} from '../schema/conversation.schema';
import { SupabaseProvider } from '../supabase/supabase.provider';
import {
  handleError,
  mapResponse,
  toSnakeCase,
  toTitleCase,
} from '../utils/utils';

@Injectable()
export class ChatService {
  private supabase: SupabaseClient;

  constructor(private supabaseProvider: SupabaseProvider) {
    this.supabase = this.supabaseProvider.getClient();
  }

  async getConversations(
    payload: GetConversations,
  ): Promise<PaginatedConversations> {
    const { userId, page = 1, limit = 15 } = payload;
    const offset = (page - 1) * limit;

    const { data, error, count } = await this.supabase
      .from('conversations')
      .select(
        `
        *,
        commutes (
          commute_status,
          departure_date_time,
          start_locations (location_name),
          universities (university_name)
        ),
        latest_message: messages!conversation_id (
          id,
          conversation_id,
          sender_id,
          content,
          created_at,
          image_url
        )
      `,
        { count: 'exact' },
      )
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)
      .order('created_at', {
        ascending: false,
        referencedTable: 'latest_message',
      })
      .limit(1, { referencedTable: 'latest_message' });

    if (error) {
      handleError('Error fetching conversations', error);
    }

    const conversations = mapResponse<Conversation>(
      data,
      CONVERSATION_BY_ID_SCHEMA,
    );

    conversations.forEach((conversation) => {
      conversation.commute.startLocation = toTitleCase(
        conversation.commute.startLocation,
      );
    });

    return {
      data: conversations,
      meta: {
        page,
        limit,
        total: count,
      },
    };
  }

  async getConversationMessages(
    payload: GetConversationMessagesDto,
  ): Promise<PaginatedMessages> {
    const { conversationId, page = 1, limit = 15 } = payload;
    const offset = (page - 1) * limit;

    const { data, error, count } = await this.supabase
      .from('messages')
      .select('*', { count: 'exact' })
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      handleError('Error fetching messages', error);
    }

    const messages = mapResponse<Message>(data, CONVERSATION_MESSAGE_SCHEMA);
    return {
      data: messages,
      meta: {
        page,
        limit,
        total: count,
      },
    };
  }

  async createConversation(payload: CreateConversation): Promise<Conversation> {
    const snakeCaseData = toSnakeCase(payload);
    const { data: commute, error: commuteError } = await this.supabase
      .from('commutes')
      .select('user_id')
      .eq('commute_id', payload.commuteId)
      .maybeSingle();

    if (commuteError) {
      handleError('Error fetching commute', commuteError);
    }

    const driverId = commute.user_id;
    const passengerId =
      payload.user1Id === driverId ? payload.user2Id : payload.user1Id;

    const { data: conversation, error: conversationError } = await this.supabase
      .from('conversations')
      .select(
        `
          *,
          commutes (
            commute_status,
            departure_date_time,
            start_locations (location_name),
            universities (university_name)
          )
        `,
        { count: 'exact' },
      )
      .or(
        `and(user1_id.eq.${driverId},user2_id.eq.${passengerId}),and(user1_id.eq.${passengerId},user2_id.eq.${driverId})`,
      )
      .eq('commute_id', payload.commuteId)
      .maybeSingle();

    if (conversationError) {
      handleError('Error fetching conversation', conversationError);
    }

    if (conversation) {
      return mapResponse<Conversation>(
        [conversation],
        CONVERSATION_BY_ID_SCHEMA,
      )[0];
    }

    const { data, error } = await this.supabase
      .from('conversations')
      .insert([snakeCaseData])
      .select()
      .single();

    if (error) {
      handleError('Error creating conversation', error);
    }

    return mapResponse<Conversation>([data], CONVERSATION_BY_ID_SCHEMA)[0];
  }

  async createMessage(
    payload: CreateMessage,
    accessToken: string,
    refreshToken: string,
  ): Promise<Message> {
    const { error: sessionError } = await this.supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (sessionError) handleError('Error setting session', sessionError);

    const { data: conversationData, error: conversationError } =
      await this.supabase
        .from('conversations')
        .select(
          `
            id,
            commute_id,
            commutes (
              commute_status
            )
          `,
        )
        .eq('id', payload.conversationId)
        .maybeSingle();

    if (conversationError) {
      handleError('Error fetching conversation', conversationError);
    }

    const { commute } = mapResponse<Conversation>(
      [conversationData],
      CONVERSATION_BY_ID_SCHEMA,
    )[0];

    if (
      commute.status === CommuteStatus.CANCELLED ||
      commute.status === CommuteStatus.COMPLETED
    ) {
      handleError('This commute has ended');
    }

    const { recipientId, ...restPayload } = payload;
    const snakeCaseData = toSnakeCase(restPayload);
    const { data, error } = await this.supabase
      .from('messages')
      .insert([snakeCaseData])
      .select()
      .single();

    if (error) {
      handleError('Error saving message', error);
    }

    const message = mapResponse<Message>(
      [data],
      CONVERSATION_MESSAGE_SCHEMA,
    )[0];
    message.recipientId = recipientId;

    return message;
  }

  async uploadImage(
    conversationId: string,
    file: Express.Multer.File,
  ): Promise<UploadedImage> {
    const timestamp = new Date().getTime();
    const filePath = `${conversationId}/${timestamp}-${file.originalname}`;
    const { data, error } = await this.supabase.storage
      .from('conversations')
      .upload(filePath, file.buffer, { contentType: file.mimetype });

    if (error) {
      handleError('Error uploading image', error);
    }

    const { data: publicUrlData } = this.supabase.storage
      .from('conversations')
      .getPublicUrl(data.path);

    return { publicUrl: publicUrlData.publicUrl };
  }
}
