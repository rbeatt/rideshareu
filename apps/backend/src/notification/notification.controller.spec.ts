import {
  GetNotificationsDto,
  MarkConversationAsReadDto,
} from '../dto/notification.dto';
import { NotificationController } from './notification.controller';
import { NotificationService } from './notification.service';

describe('NotificationController', () => {
  let controller: NotificationController;
  let notificationService: Partial<NotificationService>;

  beforeEach(() => {
    notificationService = {
      getNotifications: jest.fn(),
      markConversationNotificationsAsRead: jest.fn(),
    };
    controller = new NotificationController(
      notificationService as NotificationService,
    );
  });

  describe('getNotifications', () => {
    it('should return notifications from service', async () => {
      const payload: GetNotificationsDto = { userId: 'user1' };
      const result = { conversations: { conv1: 2 } };
      (notificationService.getNotifications as jest.Mock).mockResolvedValue(
        result,
      );

      const response = await controller.getNotifications(payload);
      expect(notificationService.getNotifications).toHaveBeenCalledWith(
        'user1',
      );
      expect(response).toEqual(result);
    });
  });

  describe('markAsRead', () => {
    it('should mark conversation notifications as read and return success', async () => {
      const payload: MarkConversationAsReadDto = {
        userId: 'user1',
        conversationId: 'conv1',
      };
      (
        notificationService.markConversationNotificationsAsRead as jest.Mock
      ).mockResolvedValue(undefined);

      const response = await controller.markAsRead(payload);
      expect(
        notificationService.markConversationNotificationsAsRead,
      ).toHaveBeenCalledWith('user1', 'conv1');
      expect(response).toEqual({ success: true });
    });
  });
});
