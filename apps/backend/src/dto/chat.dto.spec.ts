import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import 'reflect-metadata';
import {
  Commute,
  Conversation,
  CreateConversation,
  CreateMessage,
  GetConversationMessages,
  GetConversations,
  Message,
  PaginatedConversations,
  PaginatedMessages,
  PaginationMeta,
} from './chat.dto';
import { CommuteStatus } from './commute.dto';

const validUuid = '3fa85f64-5717-4562-b3fc-2c963f66afa6';

const dummyCommute: Commute = {
  status: CommuteStatus.NOT_STARTED,
  startDateTime: new Date().toISOString(),
  startLocation: 'Location A',
  endLocation: 'Location B',
};

const dummyConversation: Conversation = {
  id: validUuid,
  user1Id: validUuid,
  user2Id: validUuid,
  createdAt: new Date().toISOString(),
  commute: dummyCommute,
  latestMessage: {
    id: validUuid,
    conversationId: validUuid,
    senderId: validUuid,
    recipientId: validUuid,
    content: 'Hello there!',
    createdAt: new Date().toISOString(),
  },
};

const dummyMessage: Message = {
  id: validUuid,
  conversationId: validUuid,
  senderId: validUuid,
  recipientId: validUuid,
  content: 'Test message',
  createdAt: new Date().toISOString(),
};

describe('Chat DTOs', () => {
  describe('PaginationMeta', () => {
    it('should transform string values to numbers and validate successfully', async () => {
      const payload = { page: '1', limit: '10', total: '100' };
      const meta = plainToInstance(PaginationMeta, payload);
      const errors = await validate(meta);
      expect(errors.length).toBe(0);
      expect(meta.page).toBe(1);
      expect(meta.limit).toBe(10);
      expect(meta.total).toBe(100);
    });

    it('should fail validation when required properties are missing', async () => {
      const meta = plainToInstance(PaginationMeta, {});
      const errors = await validate(meta);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('PaginatedConversations', () => {
    it('should validate a valid paginated conversation object', async () => {
      const payload = {
        data: [dummyConversation],
        meta: { page: '1', limit: '10', total: '1' },
      };
      const paginatedConvos = plainToInstance(PaginatedConversations, payload);
      const errors = await validate(paginatedConvos);
      expect(errors.length).toBe(0);
      expect(paginatedConvos.meta.page).toBe(1);
      expect(paginatedConvos.data[0].id).toBe(validUuid);
    });

    it('should fail validation when nested meta is invalid', async () => {
      const payload = {
        data: [dummyConversation],
        meta: { page: 'NaN', limit: '10', total: '1' },
      };
      const paginatedConvos = plainToInstance(PaginatedConversations, payload);
      const errors = await validate(paginatedConvos);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('PaginatedMessages', () => {
    it('should validate a valid paginated messages object', async () => {
      const payload = {
        data: [dummyMessage],
        meta: { page: '2', limit: '5', total: '1' },
      };
      const paginatedMsgs = plainToInstance(PaginatedMessages, payload);
      const errors = await validate(paginatedMsgs);
      expect(errors.length).toBe(0);
      expect(paginatedMsgs.meta.page).toBe(2);
    });

    it('should fail when meta is missing required properties', async () => {
      const payload = {
        data: [dummyMessage],
        meta: {},
      };
      const paginatedMsgs = plainToInstance(PaginatedMessages, payload);
      const errors = await validate(paginatedMsgs);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('GetConversations', () => {
    it('should validate with provided page and limit', async () => {
      const payload = { userId: validUuid, page: '2', limit: '20' };
      const dto = plainToInstance(GetConversations, payload);
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
      expect(dto.page).toBe(2);
      expect(dto.limit).toBe(20);
    });

    it('should use default page and limit when not provided', async () => {
      const payload = { userId: validUuid };
      const dto = plainToInstance(GetConversations, payload);
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
      expect(dto.page).toBe(1);
      expect(dto.limit).toBe(15);
    });

    it('should fail validation for an invalid userId UUID', async () => {
      const payload = { userId: 'not-a-uuid' };
      const dto = plainToInstance(GetConversations, payload);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('GetConversationMessages', () => {
    it('should validate with correct conversationId, page, and limit', async () => {
      const payload = { conversationId: validUuid, page: '3', limit: '5' };
      const dto = plainToInstance(GetConversationMessages, payload);
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
      expect(dto.page).toBe(3);
      expect(dto.limit).toBe(5);
    });

    it('should use default page and limit when not provided', async () => {
      const payload = { conversationId: validUuid };
      const dto = plainToInstance(GetConversationMessages, payload);
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
      expect(dto.page).toBe(1);
      expect(dto.limit).toBe(15);
    });
  });

  describe('CreateConversation', () => {
    it('should validate with correct data', async () => {
      const payload = {
        commuteId: 1,
        user1Id: validUuid,
        user2Id: validUuid,
      };
      const dto = plainToInstance(CreateConversation, payload);
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail validation when commuteId is less than 1', async () => {
      const payload = {
        commuteId: 0,
        user1Id: validUuid,
        user2Id: validUuid,
      };
      const dto = plainToInstance(CreateConversation, payload);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation for invalid UUIDs for user1Id and user2Id', async () => {
      const payload = {
        commuteId: 1,
        user1Id: 'invalid-uuid',
        user2Id: 'invalid-uuid',
      };
      const dto = plainToInstance(CreateConversation, payload);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('CreateMessage', () => {
    it('should validate with all required and optional fields', async () => {
      const payload = {
        conversationId: validUuid,
        senderId: validUuid,
        recipientId: validUuid,
        content: 'Test message content',
        imageUrl: 'http://example.com/image.png',
      };
      const dto = plainToInstance(CreateMessage, payload);
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should validate when the optional imageUrl is not provided', async () => {
      const payload = {
        conversationId: validUuid,
        senderId: validUuid,
        recipientId: validUuid,
        content: 'Test message content',
      };
      const dto = plainToInstance(CreateMessage, payload);
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail validation when required fields are missing', async () => {
      const payload = {
        conversationId: validUuid,
        senderId: validUuid,
      };
      const dto = plainToInstance(CreateMessage, payload);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation for invalid UUIDs in conversationId and senderId', async () => {
      const payload = {
        conversationId: 'bad-uuid',
        senderId: 'bad-uuid',
        recipientId: 'bad-uuid',
        content: 'Test message content',
      };
      const dto = plainToInstance(CreateMessage, payload);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});
