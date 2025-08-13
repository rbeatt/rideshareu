import {
  Conversation,
  CreateConversation,
  GetConversations,
  PaginatedConversations,
  PaginatedMessages,
  UploadedImage,
} from '../dto/chat.dto';
import { CommuteStatus } from '../dto/commute.dto';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';

describe('ChatController', () => {
  let controller: ChatController;
  let chatService: Partial<ChatService>;

  beforeEach(() => {
    chatService = {
      createConversation: jest.fn(),
      getConversations: jest.fn(),
      getConversationMessages: jest.fn(),
      uploadImage: jest.fn(),
    };
    controller = new ChatController(chatService as ChatService);
  });

  describe('createConversation', () => {
    it('should create a conversation and return it', async () => {
      const payload: CreateConversation = {
        commuteId: 1,
        user1Id: '550e8400-e29b-41d4-a716-446655440000',
        user2Id: '550e8400-e29b-41d4-a716-446655440001',
      };
      const conversation: Conversation = {
        id: '550e8400-e29b-41d4-a716-446655440010',
        user1Id: '550e8400-e29b-41d4-a716-446655440000',
        user2Id: '550e8400-e29b-41d4-a716-446655440001',
        createdAt: new Date().toISOString(),
        commute: {
          status: CommuteStatus.NOT_STARTED,
          startDateTime: new Date().toISOString(),
          startLocation: 'Location',
          endLocation: 'Destination',
        },
        latestMessage: undefined,
      };
      (chatService.createConversation as jest.Mock).mockResolvedValue(
        conversation,
      );
      const result = await controller.createConversation(payload);
      expect(chatService.createConversation).toHaveBeenCalledWith(payload);
      expect(result).toEqual(conversation);
    });
  });

  describe('getConversations', () => {
    it('should return paginated conversations', async () => {
      const query: GetConversations = {
        userId: '550e8400-e29b-41d4-a716-446655440000',
        page: 1,
        limit: 15,
      };
      const paginated: PaginatedConversations = {
        data: [],
        meta: { page: 1, limit: 15, total: 0 },
      };
      (chatService.getConversations as jest.Mock).mockResolvedValue(paginated);
      const result = await controller.getConversations(query);
      expect(chatService.getConversations).toHaveBeenCalledWith(query);
      expect(result).toEqual(paginated);
    });
  });

  describe('getConversationMessages', () => {
    it('should return paginated messages for a conversation', async () => {
      const params = { conversationId: '550e8400-e29b-41d4-a716-446655440002' };
      const query = { page: 2, limit: 10 };
      const paginatedMessages: PaginatedMessages = {
        data: [],
        meta: { page: 2, limit: 10, total: 0 },
      };
      (chatService.getConversationMessages as jest.Mock).mockResolvedValue(
        paginatedMessages,
      );
      const result = await controller.getConversationMessages(params, query);
      expect(chatService.getConversationMessages).toHaveBeenCalledWith({
        conversationId: params.conversationId,
        ...query,
      });
      expect(result).toEqual(paginatedMessages);
    });
  });

  describe('uploadFile', () => {
    it('should upload a file and return an uploaded image object', async () => {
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
      const uploadedImage: UploadedImage = {
        publicUrl: 'http://example.com/test.png',
      };
      (chatService.uploadImage as jest.Mock).mockResolvedValue(uploadedImage);
      const result = await controller.uploadFile(conversationId, file);
      expect(chatService.uploadImage).toHaveBeenCalledWith(
        conversationId,
        file,
      );
      expect(result).toEqual(uploadedImage);
    });
  });
});
