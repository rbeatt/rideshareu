import { validate } from 'class-validator';
import {
  GetNotificationsDto,
  MarkConversationAsReadDto,
} from './notification.dto';

describe('Notification DTOs', () => {
  describe('GetNotificationsDto', () => {
    it('should validate with a valid userId', async () => {
      const dto = new GetNotificationsDto();
      dto.userId = 'user123';
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail validation with an empty userId', async () => {
      const dto = new GetNotificationsDto();
      dto.userId = '';
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('MarkConversationAsReadDto', () => {
    it('should validate with valid userId and conversationId', async () => {
      const dto = new MarkConversationAsReadDto();
      dto.userId = 'user123';
      dto.conversationId = 'conv456';
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail validation if userId is empty', async () => {
      const dto = new MarkConversationAsReadDto();
      dto.userId = '';
      dto.conversationId = 'conv456';
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation if conversationId is empty', async () => {
      const dto = new MarkConversationAsReadDto();
      dto.userId = 'user123';
      dto.conversationId = '';
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});
