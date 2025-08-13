import { Test, TestingModule } from '@nestjs/testing';
import { CommuteStatus } from '../dto/commute.dto';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { ChatService } from './chat.service';

describe('ChatService', () => {
  let service: ChatService;
  let mockSupabase: any;

  beforeEach(async () => {
    mockSupabase = {
      from: jest.fn().mockImplementation((table: string) => ({
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn(),
        insert: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis(),
      })),
      storage: {
        from: jest.fn().mockReturnValue({
          upload: jest.fn(),
          getPublicUrl: jest.fn(),
        }),
      },
      auth: {
        setSession: jest.fn(),
      },
    };

    const mockSupabaseProvider = {
      getClient: () => mockSupabase,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        { provide: SupabaseProvider, useValue: mockSupabaseProvider },
      ],
    }).compile();

    service = module.get<ChatService>(ChatService);
  });

  describe('getConversations', () => {
    it('should return paginated conversations', async () => {
      const conversationData = {
        id: '550e8400-e29b-41d4-a716-446655440010',
        user1_id: '550e8400-e29b-41d4-a716-446655440000',
        user2_id: '550e8400-e29b-41d4-a716-446655440001',
        created_at: '2023-02-08T00:00:00.000Z',
        commutes: {
          commute_status: CommuteStatus.NOT_STARTED,
          departure_date_time: '2023-02-08T00:00:00.000Z',
          start_locations: { location_name: 'belfast' },
          universities: { university_name: 'Test University' },
        },
        latest_message: null,
      };

      const queryBuilder = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [conversationData],
          error: null,
          count: 1,
        }),
      };

      mockSupabase.from.mockReturnValue(queryBuilder);

      const result = await service.getConversations({
        userId: '550e8400-e29b-41d4-a716-446655440000',
        page: 1,
        limit: 15,
      });

      expect(result.meta).toEqual({ page: 1, limit: 15, total: 1 });
      expect(result.data[0].commute.startLocation).toBe('Belfast');
    });

    it('should use default page and limit when omitted', async () => {
      const conversationData = {
        id: '550e8400-e29b-41d4-a716-446655440020',
        user1_id: '550e8400-e29b-41d4-a716-446655440000',
        user2_id: '550e8400-e29b-41d4-a716-446655440001',
        created_at: '2023-02-08T00:00:00.000Z',
        commutes: {
          commute_status: CommuteStatus.NOT_STARTED,
          departure_date_time: '2023-02-08T00:00:00.000Z',
          start_locations: { location_name: 'belfast' },
          universities: { university_name: 'Test University' },
        },
        latest_message: null,
      };

      const queryBuilder = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [conversationData],
          error: null,
          count: 1,
        }),
      };

      mockSupabase.from.mockReturnValue(queryBuilder);

      const result = await service.getConversations({
        userId: '550e8400-e29b-41d4-a716-446655440000',
      } as any);
      expect(result.meta).toEqual({ page: 1, limit: 15, total: 1 });
    });

    it('should throw an error when fetching conversations fails', async () => {
      const queryBuilder = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: null,
          error: { code: 'ERR', message: 'fetch error' },
          count: 0,
        }),
      };
      mockSupabase.from.mockReturnValue(queryBuilder);

      await expect(
        service.getConversations({
          userId: '550e8400-e29b-41d4-a716-446655440000',
          page: 1,
          limit: 15,
        }),
      ).rejects.toThrow('Error fetching conversations');
    });
  });

  describe('getConversationMessages', () => {
    it('should return paginated messages', async () => {
      const messageData = {
        id: '550e8400-e29b-41d4-a716-446655440030',
        conversation_id: '550e8400-e29b-41d4-a716-446655440002',
        sender_id: '550e8400-e29b-41d4-a716-446655440000',
        recipient_id: '550e8400-e29b-41d4-a716-446655440003',
        content: 'Hello',
        created_at: '2023-02-08T00:00:00.000Z',
        image_url: null,
      };

      const queryBuilder = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockResolvedValue({
          data: [messageData],
          error: null,
          count: 1,
        }),
      };

      mockSupabase.from.mockReturnValue(queryBuilder);

      const result = await service.getConversationMessages({
        conversationId: '550e8400-e29b-41d4-a716-446655440002',
        page: 1,
        limit: 15,
      });
      expect(result.meta).toEqual({ page: 1, limit: 15, total: 1 });
      expect(result.data[0].content).toBe('Hello');
    });

    it('should use default page and limit when omitted', async () => {
      const messageData = {
        id: '550e8400-e29b-41d4-a716-446655440040',
        conversation_id: '550e8400-e29b-41d4-a716-446655440002',
        sender_id: '550e8400-e29b-41d4-a716-446655440000',
        recipient_id: '550e8400-e29b-41d4-a716-446655440003',
        content: 'Hello with defaults',
        created_at: '2023-02-08T00:00:00.000Z',
        image_url: null,
      };

      const queryBuilder = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockResolvedValue({
          data: [messageData],
          error: null,
          count: 1,
        }),
      };

      mockSupabase.from.mockReturnValue(queryBuilder);

      const result = await service.getConversationMessages({
        conversationId: '550e8400-e29b-41d4-a716-446655440002',
      } as any);
      expect(result.meta).toEqual({ page: 1, limit: 15, total: 1 });
    });

    it('should throw an error when fetching messages fails', async () => {
      const queryBuilder = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockResolvedValue({
          data: null,
          error: { code: 'ERR', message: 'fetch error' },
          count: 0,
        }),
      };
      mockSupabase.from.mockReturnValue(queryBuilder);

      await expect(
        service.getConversationMessages({
          conversationId: '550e8400-e29b-41d4-a716-446655440002',
          page: 1,
          limit: 15,
        }),
      ).rejects.toThrow('Error fetching messages');
    });
  });

  describe('createConversation', () => {
    const conversationPayload = {
      commuteId: 1,
      user1Id: '550e8400-e29b-41d4-a716-446655440000',
      user2Id: '550e8400-e29b-41d4-a716-446655440001',
    };

    it('should return an existing conversation if found', async () => {
      const commuteQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: { user_id: '550e8400-e29b-41d4-a716-446655440000' },
          error: null,
        }),
      };

      const conversationData = {
        id: '550e8400-e29b-41d4-a716-446655440050',
        user1_id: '550e8400-e29b-41d4-a716-446655440000',
        user2_id: '550e8400-e29b-41d4-a716-446655440001',
        created_at: '2023-02-08T00:00:00.000Z',
        commutes: {
          commute_status: CommuteStatus.NOT_STARTED,
          departure_date_time: '2023-02-08T00:00:00.000Z',
          start_locations: { location_name: 'belfast' },
          universities: { university_name: 'Test University' },
        },
        latest_message: null,
      };

      const conversationQuery = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: conversationData,
          error: null,
        }),
      };

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'commutes') {
          return commuteQuery;
        }
        if (table === 'conversations') {
          return conversationQuery;
        }
      });

      const result = await service.createConversation(conversationPayload);
      expect(result.id).toBe('550e8400-e29b-41d4-a716-446655440050');
      expect(result.commute.startLocation).toBe('belfast');
    });

    it('should create a new conversation if none exists', async () => {
      const commuteQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: { user_id: '550e8400-e29b-41d4-a716-446655440000' },
          error: null,
        }),
      };

      const conversationQuery = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: null,
          error: null,
        }),
      };

      const insertData = {
        id: '550e8400-e29b-41d4-a716-446655440060',
        user1_id: '550e8400-e29b-41d4-a716-446655440000',
        user2_id: '550e8400-e29b-41d4-a716-446655440001',
        created_at: '2023-02-08T00:00:00.000Z',
        commutes: {
          commute_status: CommuteStatus.NOT_STARTED,
          departure_date_time: '2023-02-08T00:00:00.000Z',
          start_locations: { location_name: 'belfast' },
          universities: { university_name: 'Test University' },
        },
      };

      const insertQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: insertData,
          error: null,
        }),
      };

      let conversationQueryCalled = false;
      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'commutes') {
          return commuteQuery;
        }

        if (table === 'conversations') {
          if (!conversationQueryCalled) {
            conversationQueryCalled = true;
            return conversationQuery;
          } else {
            return insertQuery;
          }
        }
      });

      const result = await service.createConversation(conversationPayload);
      expect(result.id).toBe('550e8400-e29b-41d4-a716-446655440060');
      expect(result.commute.startLocation).toBe('belfast');
    });

    it('should throw an error when commute fetch fails', async () => {
      const failingCommuteQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: null,
          error: { code: 'ERR', message: 'commute error' },
        }),
      };

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'commutes') {
          return failingCommuteQuery;
        }

        return { select: jest.fn().mockReturnThis() };
      });

      await expect(
        service.createConversation(conversationPayload),
      ).rejects.toThrow('Error fetching commute');
    });

    it('should throw an error when conversation fetch fails', async () => {
      const commuteQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: { user_id: '550e8400-e29b-41d4-a716-446655440000' },
          error: null,
        }),
      };

      const failingConversationQuery = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: null,
          error: { code: 'ERR', message: 'conversation error' },
        }),
      };

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'commutes') {
          return commuteQuery;
        }

        if (table === 'conversations') {
          return failingConversationQuery;
        }
      });

      await expect(
        service.createConversation(conversationPayload),
      ).rejects.toThrow('Error fetching conversation');
    });

    it('should throw an error when conversation insert fails', async () => {
      const commuteQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: { user_id: '550e8400-e29b-41d4-a716-446655440000' },
          error: null,
        }),
      };

      const conversationQuery = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: null,
          error: null,
        }),
      };

      const failingInsertQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: null,
          error: { code: 'ERR', message: 'insert error' },
        }),
      };

      let conversationQueryCalled = false;
      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'commutes') {
          return commuteQuery;
        }

        if (table === 'conversations') {
          if (!conversationQueryCalled) {
            conversationQueryCalled = true;
            return conversationQuery;
          } else {
            return failingInsertQuery;
          }
        }
      });

      await expect(
        service.createConversation(conversationPayload),
      ).rejects.toThrow('Error creating conversation');
    });

    it('should assign passengerId from user1Id when the driver is different', async () => {
      const altConversationPayload = {
        commuteId: 1,
        user1Id: '550e8400-e29b-41d4-a716-446655440000',
        user2Id: '550e8400-e29b-41d4-a716-446655440001',
      };

      const commuteQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: { user_id: '550e8400-e29b-41d4-a716-446655440999' },
          error: null,
        }),
      };

      const conversationQuery = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: null,
          error: null,
        }),
      };

      const insertData = {
        id: '550e8400-e29b-41d4-a716-446655440070',
        user1_id: '550e8400-e29b-41d4-a716-446655440000',
        user2_id: '550e8400-e29b-41d4-a716-446655440001',
        created_at: '2023-02-08T00:00:00.000Z',
        commutes: {
          commute_status: CommuteStatus.NOT_STARTED,
          departure_date_time: '2023-02-08T00:00:00.000Z',
          start_locations: { location_name: 'belfast' },
          universities: { university_name: 'Test University' },
        },
      };

      const insertQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: insertData,
          error: null,
        }),
      };

      let conversationQueryCalled = false;
      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'commutes') {
          return commuteQuery;
        }

        if (table === 'conversations') {
          if (!conversationQueryCalled) {
            conversationQueryCalled = true;
            return conversationQuery;
          } else {
            return insertQuery;
          }
        }
      });

      const result = await service.createConversation(altConversationPayload);
      expect(result.id).toBe('550e8400-e29b-41d4-a716-446655440070');
      expect(result.commute.startLocation).toBe('belfast');
    });
  });

  describe('createMessage', () => {
    const messagePayload = {
      conversationId: '550e8400-e29b-41d4-a716-446655440002',
      senderId: '550e8400-e29b-41d4-a716-446655440000',
      recipientId: '550e8400-e29b-41d4-a716-446655440003',
      content: 'Hello',
    };

    it('should create a message if commute is active', async () => {
      const conversationData = {
        id: '550e8400-e29b-41d4-a716-446655440002',
        commute_id: 1,
        commutes: {
          commute_status: CommuteStatus.NOT_STARTED,
          departure_date_time: '2023-02-08T00:00:00.000Z',
          start_locations: { location_name: 'belfast' },
          universities: { university_name: 'Test University' },
        },
      };

      const conversationQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: conversationData,
          error: null,
        }),
      };

      const insertData = {
        id: '550e8400-e29b-41d4-a716-446655440080',
        conversation_id: '550e8400-e29b-41d4-a716-446655440002',
        sender_id: '550e8400-e29b-41d4-a716-446655440000',
        recipient_id: '550e8400-e29b-41d4-a716-446655440003',
        content: 'Hello',
        created_at: '2023-02-08T00:00:00.000Z',
        image_url: null,
      };

      const insertQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: insertData,
          error: null,
        }),
      };

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'conversations') {
          return conversationQuery;
        }

        if (table === 'messages') {
          return insertQuery;
        }
      });

      (mockSupabase.auth!.setSession as jest.Mock).mockResolvedValue({
        data: {
          session: { access_token: 'testToken', refresh_token: 'testToken' },
        },
        error: null,
      });

      const result = await service.createMessage(
        messagePayload,
        'testToken',
        'testToken',
      );
      expect(result.id).toBe('550e8400-e29b-41d4-a716-446655440080');
      expect(result.content).toBe('Hello');
    });

    it('should throw an error if conversation fetch fails', async () => {
      const failingConversationQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: null,
          error: { code: 'ERR', message: 'conversation fetch error' },
        }),
      };

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'conversations') {
          return failingConversationQuery;
        }

        return { insert: jest.fn() };
      });

      (mockSupabase.auth!.setSession as jest.Mock).mockResolvedValue({
        data: {
          session: { access_token: 'testToken', refresh_token: 'testToken' },
        },
        error: null,
      });

      await expect(
        service.createMessage(messagePayload, 'testToken', 'testToken'),
      ).rejects.toThrow('Error fetching conversation');
    });

    it('should throw an error if set session fails', async () => {
      (mockSupabase.auth!.setSession as jest.Mock).mockResolvedValue({
        data: null,
        error: new Error('Invalid tokens'),
      });

      await expect(
        service.createMessage(messagePayload, 'testToken', 'testToken'),
      ).rejects.toThrow('Error setting session');
    });

    it('should throw an error if message insert fails', async () => {
      const conversationData = {
        id: '550e8400-e29b-41d4-a716-446655440002',
        commute_id: 1,
        commutes: {
          commute_status: CommuteStatus.NOT_STARTED,
          departure_date_time: '2023-02-08T00:00:00.000Z',
          start_locations: { location_name: 'belfast' },
          universities: { university_name: 'Test University' },
        },
      };

      const conversationQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: conversationData,
          error: null,
        }),
      };

      const failingInsertQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: null,
          error: { code: 'ERR', message: 'insert message error' },
        }),
      };

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'conversations') {
          return conversationQuery;
        }

        if (table === 'messages') {
          return failingInsertQuery;
        }
      });

      (mockSupabase.auth!.setSession as jest.Mock).mockResolvedValue({
        data: {
          session: { access_token: 'testToken', refresh_token: 'testToken' },
        },
        error: null,
      });

      await expect(
        service.createMessage(messagePayload, 'testToken', 'testToken'),
      ).rejects.toThrow('Error saving message');
    });

    it('should throw an error if commute has ended', async () => {
      const conversationData = {
        id: '550e8400-e29b-41d4-a716-446655440002',
        commute_id: 1,
        commutes: {
          commute_status: CommuteStatus.CANCELLED,
          departure_date_time: '2023-02-08T00:00:00.000Z',
          start_locations: { location_name: 'belfast' },
          universities: { university_name: 'Test University' },
        },
      };

      const conversationQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: conversationData,
          error: null,
        }),
      };

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'conversations') {
          return conversationQuery;
        }

        return { insert: jest.fn() };
      });

      (mockSupabase.auth!.setSession as jest.Mock).mockResolvedValue({
        data: {
          session: { access_token: 'testToken', refresh_token: 'testToken' },
        },
        error: null,
      });

      await expect(
        service.createMessage(messagePayload, 'testToken', 'testToken'),
      ).rejects.toThrow('This commute has ended');
    });
  });

  describe('uploadImage', () => {
    it('should upload an image and return its public URL', async () => {
      const conversationId = '550e8400-e29b-41d4-a716-446655440002';
      const file: Express.Multer.File = {
        fieldname: 'file',
        originalname: 'test.png',
        encoding: '7bit',
        mimetype: 'image/png',
        size: 1024,
        buffer: Buffer.from('filedata'),
        stream: null,
        destination: '',
        filename: '',
        path: '',
      };

      const storageInstance = {
        upload: jest.fn().mockResolvedValue({
          data: { path: `${conversationId}/123-test.png` },
          error: null,
        }),
        getPublicUrl: jest.fn().mockReturnValue({
          data: { publicUrl: 'http://example.com/test.png' },
        }),
      };

      mockSupabase.storage.from.mockReturnValue(storageInstance);

      const result = await service.uploadImage(conversationId, file);
      expect(storageInstance.upload).toHaveBeenCalled();
      expect(storageInstance.getPublicUrl).toHaveBeenCalledWith(
        `${conversationId}/123-test.png`,
      );
      expect(result.publicUrl).toBe('http://example.com/test.png');
    });

    it('should throw an error when image upload fails', async () => {
      const conversationId = '550e8400-e29b-41d4-a716-446655440002';
      const file: Express.Multer.File = {
        fieldname: 'file',
        originalname: 'test.png',
        encoding: '7bit',
        mimetype: 'image/png',
        size: 1024,
        buffer: Buffer.from('filedata'),
        stream: null,
        destination: '',
        filename: '',
        path: '',
      };

      const failingStorageInstance = {
        upload: jest.fn().mockResolvedValue({
          data: null,
          error: { code: 'ERR', message: 'upload error' },
        }),
        getPublicUrl: jest.fn(),
      };

      mockSupabase.storage.from.mockReturnValue(failingStorageInstance);

      await expect(service.uploadImage(conversationId, file)).rejects.toThrow(
        'Error uploading image',
      );
    });
  });
});
