import { ConfigService } from '@nestjs/config';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from '../chat/chat.service';
import { CreateMessage } from '../dto/chat.dto';
import { NotificationService } from '../notification/notification.service';
import { SupabaseProvider } from '../supabase/supabase.provider';

type PaymentStatusPayload = {
  status: string;
  userId: string;
  stripeCustomerId?: string;
};

@WebSocketGateway()
export class EventGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private chatServices = new Map<string, ChatService>();

  constructor(
    private configService: ConfigService,
    private notificationService: NotificationService,
  ) {}

  handleConnection(client: Socket) {
    const supabase = new SupabaseProvider(this.configService);
    this.chatServices.set(client.id, new ChatService(supabase));
  }

  handleDisconnect(client: Socket) {
    this.chatServices.delete(client.id);
  }

  @SubscribeMessage('joinConversation')
  handleJoinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { conversationId: string },
  ) {
    client.join(payload.conversationId);
  }

  @SubscribeMessage('joinNotifications')
  handleJoinNotifications(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string },
  ) {
    client.join(payload.userId);
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: CreateMessage,
  ) {
    const chatService = this.chatServices.get(client.id);
    if (!chatService) {
      console.error(`ChatService not found for client ${client.id}`);
      return;
    }

    const accessToken = client.handshake.auth?.accessToken;
    const refreshToken = client.handshake.auth?.refreshToken;

    const savedMessage = await chatService.createMessage(
      payload,
      accessToken,
      refreshToken,
    );

    this.server.to(payload.conversationId).emit('newMessage', savedMessage);

    if (payload.senderId !== payload.recipientId) {
      const notificationPayload = {
        userId: payload.recipientId,
        conversationId: payload.conversationId,
        count: 1,
      };

      const createdNotification =
        await this.notificationService.createNotification(notificationPayload);

      this.server
        .to(payload.recipientId)
        .emit('newConversationMessage', createdNotification);
    }
  }

  @SubscribeMessage('joinPayment')
  handleJoinPayment(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string },
  ) {
    client.join(payload.userId);
  }

  sendPaymentStatus(
    userId: string,
    status: string,
    metadata?: { stripeCustomerId?: string },
  ) {
    try {
      const payload: PaymentStatusPayload = {
        status,
        userId,
        stripeCustomerId: metadata?.stripeCustomerId,
      };

      console.log(`Sending payment status to ${userId}:`, payload);

      const room = this.server.sockets.adapter.rooms.get(userId);
      if (!room) {
        console.warn(`No active connection for user ${userId}`);
        return;
      }

      this.server.to(userId).emit('paymentStatus', payload);
    } catch (error) {
      console.error(`Failed to send payment status to ${userId}:`, error);
    }
  }
}
