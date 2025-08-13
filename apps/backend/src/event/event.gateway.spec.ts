import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';
import { ChatService } from '../chat/chat.service';
import { CreateMessage } from '../dto/chat.dto';
import { EventGateway } from './event.gateway';

describe('EventGateway', () => {
  let gateway: EventGateway;
  let configService: ConfigService;
  let fakeServer: Server;
  let mockClient: Partial<Socket>;
  let mockNotificationService: any;

  beforeEach(() => {
    configService = new ConfigService();

    mockNotificationService = {
      createNotification: jest.fn().mockResolvedValue({
        id: 'notification123',
        userId: 'user789',
        conversationId: 'room123',
        count: 1,
      }),
    };

    fakeServer = {
      to: jest.fn().mockReturnValue({ emit: jest.fn() }),
      sockets: { adapter: { rooms: new Map<string, Set<string>>() } },
    } as any;

    gateway = new EventGateway(configService, mockNotificationService);
    gateway.server = fakeServer;

    mockClient = {
      id: 'client1',
      join: jest.fn(),
      handshake: {
        auth: {
          accessToken: 'fakeAccessToken',
          refreshToken: 'fakeRefreshToken',
        },
      } as any,
    };
  });

  describe('handleConnection', () => {
    it('should create a new ChatService for the client', () => {
      gateway.handleConnection(mockClient as Socket);
      expect(gateway['chatServices'].has('client1')).toBe(true);
    });
  });

  describe('handleDisconnect', () => {
    it('should remove ChatService instance for the client', () => {
      gateway.handleConnection(mockClient as Socket);
      gateway.handleDisconnect(mockClient as Socket);
      expect(gateway['chatServices'].has('client1')).toBe(false);
    });
  });

  describe('handleJoinConversation', () => {
    it('should make the client join the specified conversation room', () => {
      const payload = { conversationId: 'room123' };
      gateway.handleJoinConversation(mockClient as Socket, payload);
      expect(mockClient.join).toHaveBeenCalledWith('room123');
    });
  });

  describe('handleJoinNotifications', () => {
    it('should make the client join the specified notifications room', () => {
      const payload = { userId: 'user123' };
      gateway.handleJoinNotifications(mockClient as Socket, payload);
      expect(mockClient.join).toHaveBeenCalledWith('user123');
    });
  });

  describe('handleSendMessage', () => {
    it('should call chatService.createMessage and emit newMessage to the conversation room', async () => {
      const payload: CreateMessage = {
        conversationId: 'room123',
        senderId: 'user456',
        recipientId: 'user789',
        content: 'Hello!',
      };

      const mockChatService = {
        createMessage: jest.fn().mockResolvedValue({
          ...payload,
          id: 'msg789',
        }),
      };

      gateway['chatServices'].set(
        'client1',
        mockChatService as unknown as ChatService,
      );

      await gateway.handleSendMessage(mockClient as Socket, payload);

      expect(mockChatService.createMessage).toHaveBeenCalledWith(
        payload,
        'fakeAccessToken',
        'fakeRefreshToken',
      );

      expect(fakeServer.to).toHaveBeenCalledWith('room123');
      expect(fakeServer.to('room123').emit).toHaveBeenCalledWith(
        'newMessage',
        expect.objectContaining({
          conversationId: 'room123',
          senderId: 'user456',
          content: 'Hello!',
        }),
      );
    });

    it('should not proceed if chatService is not found for the client', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const payload: CreateMessage = {
        conversationId: 'room123',
        senderId: 'user456',
        recipientId: 'user789',
        content: 'Hello!',
      };

      await gateway.handleSendMessage(mockClient as Socket, payload);

      expect(consoleSpy).toHaveBeenCalledWith(
        `ChatService not found for client client1`,
      );
    });
  });

  describe('handleJoinPayment', () => {
    it('should make the client join the specified payment room', () => {
      const payload = { userId: 'user456' };
      gateway.handleJoinPayment(mockClient as Socket, payload);
      expect(mockClient.join).toHaveBeenCalledWith('user456');
    });
  });

  describe('sendPaymentStatus', () => {
    let consoleLogSpy: jest.SpyInstance;
    let consoleWarnSpy: jest.SpyInstance;
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
      consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
      consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      consoleErrorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should emit payment status when room exists', () => {
      const userId = 'user123';
      const status = 'paid';
      const metadata = { stripeCustomerId: 'cus_123' };

      gateway.server.sockets.adapter.rooms.set(userId, new Set<string>());

      const emitMock = jest.fn();
      (fakeServer.to as jest.Mock).mockReturnValue({ emit: emitMock });

      gateway.sendPaymentStatus(userId, status, metadata);

      expect(consoleLogSpy).toHaveBeenCalledWith(
        `Sending payment status to ${userId}:`,
        {
          status,
          userId,
          stripeCustomerId: metadata.stripeCustomerId,
        },
      );
      expect(fakeServer.to).toHaveBeenCalledWith(userId);
      expect(emitMock).toHaveBeenCalledWith('paymentStatus', {
        status,
        userId,
        stripeCustomerId: metadata.stripeCustomerId,
      });
    });

    it('should warn and not emit when room does not exist', () => {
      const userId = 'user456';
      const status = 'failed';

      gateway.server.sockets.adapter.rooms.delete(userId);

      gateway.sendPaymentStatus(userId, status);

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        `No active connection for user ${userId}`,
      );
    });

    it('should catch and log error if emitting fails', () => {
      const userId = 'user789';
      const status = 'pending';

      gateway.server.sockets.adapter.rooms.set(userId, new Set<string>());

      (fakeServer.to as jest.Mock).mockImplementation(() => {
        throw new Error('Emit error');
      });

      gateway.sendPaymentStatus(userId, status);

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to send payment status to ${userId}:`,
        expect.any(Error),
      );
    });
  });
});
