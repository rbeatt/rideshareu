import { NOTIFICATION_SCHEMA } from '../schema/notification.schema';
import { handleError, mapResponse, toSnakeCase } from '../utils/utils';
import { NotificationService } from './notification.service';

jest.mock('../utils/utils', () => ({
  toSnakeCase: jest.fn((input) => input),
  mapResponse: jest.fn((data, schema) => data),
  handleError: jest.fn(),
}));

describe('NotificationService', () => {
  let service: NotificationService;
  let fakeSupabase: any;
  let fakeSupabaseProvider: any;

  beforeEach(() => {
    fakeSupabase = {
      from: jest.fn(),
    };

    fakeSupabaseProvider = {
      getClient: jest.fn(() => fakeSupabase),
    };

    service = new NotificationService(fakeSupabaseProvider);
    jest.clearAllMocks();
  });

  describe('createNotification', () => {
    const notification = {
      userId: 'user1',
      conversationId: 'conv1',
      count: 0,
    };

    it('should update an existing notification', async () => {
      const existingNotification = {
        id: 1,
        userId: 'user1',
        conversationId: 'conv1',
        count: 2,
      };
      const updatedNotification = {
        id: 1,
        userId: 'user1',
        conversationId: 'conv1',
        count: 3,
      };

      const selectChain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest
          .fn()
          .mockResolvedValue({ data: existingNotification, error: null }),
      };

      const updateChain = {
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        maybeSingle: jest
          .fn()
          .mockResolvedValue({ data: updatedNotification, error: null }),
      };

      fakeSupabase.from
        .mockImplementationOnce(() => selectChain)
        .mockImplementationOnce(() => updateChain);

      (mapResponse as jest.Mock).mockReturnValue([updatedNotification]);

      const result = await service.createNotification(notification);
      expect(selectChain.select).toHaveBeenCalledWith('id, count');
      expect(selectChain.eq).toHaveBeenCalledWith(
        'user_id',
        notification.userId,
      );
      expect(selectChain.eq).toHaveBeenCalledWith(
        'conversation_id',
        notification.conversationId,
      );
      expect(updateChain.update).toHaveBeenCalledWith({
        count: existingNotification.count + 1,
      });
      expect(updateChain.eq).toHaveBeenCalledWith(
        'user_id',
        notification.userId,
      );
      expect(updateChain.eq).toHaveBeenCalledWith(
        'conversation_id',
        notification.conversationId,
      );
      expect(result).toEqual(updatedNotification);
    });

    it('should create a new notification if none exists', async () => {
      const selectChain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
      };

      const insertedNotification = {
        id: 2,
        userId: 'user1',
        conversationId: 'conv1',
        count: 1,
      };
      const insertChain = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest
          .fn()
          .mockResolvedValue({ data: insertedNotification, error: null }),
      };

      fakeSupabase.from
        .mockImplementationOnce(() => selectChain)
        .mockImplementationOnce(() => insertChain);

      (toSnakeCase as jest.Mock).mockImplementation((input) => input);
      (mapResponse as jest.Mock).mockReturnValue([insertedNotification]);

      const result = await service.createNotification(notification);
      expect(toSnakeCase).toHaveBeenCalledWith({ ...notification, count: 1 });
      expect(insertChain.insert).toHaveBeenCalledWith([
        { ...notification, count: 1 },
      ]);
      expect(result).toEqual(insertedNotification);
    });

    it('should handle error when checking for an existing notification (select error branch)', async () => {
      const selectError = new Error('select error');
      const selectChain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest
          .fn()
          .mockResolvedValue({ data: null, error: selectError }),
      };

      const insertedNotification = {
        id: 3,
        userId: 'user1',
        conversationId: 'conv1',
        count: 1,
      };
      const insertChain = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest
          .fn()
          .mockResolvedValue({ data: insertedNotification, error: null }),
      };

      fakeSupabase.from
        .mockImplementationOnce(() => selectChain)
        .mockImplementationOnce(() => insertChain);

      (toSnakeCase as jest.Mock).mockImplementation((input) => input);
      (mapResponse as jest.Mock).mockReturnValue([insertedNotification]);

      const result = await service.createNotification(notification);
      expect(handleError).toHaveBeenCalledWith(
        'Error checking for existing notification',
        selectError,
      );
      expect(result).toEqual(insertedNotification);
    });

    it('should handle error when updating notification', async () => {
      const existingNotification = {
        id: 1,
        userId: 'user1',
        conversationId: 'conv1',
        count: 2,
      };
      const updateError = new Error('update error');

      const selectChain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest
          .fn()
          .mockResolvedValue({ data: existingNotification, error: null }),
      };

      const updateChain = {
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({
          data: existingNotification,
          error: updateError,
        }),
      };

      fakeSupabase.from
        .mockImplementationOnce(() => selectChain)
        .mockImplementationOnce(() => updateChain);

      (mapResponse as jest.Mock).mockReturnValue([existingNotification]);

      const result = await service.createNotification(notification);
      expect(handleError).toHaveBeenCalledWith(
        'Error updating notification',
        updateError,
      );
      expect(result).toEqual(existingNotification);
    });

    it('should handle error when creating notification', async () => {
      const selectChain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
      };

      const insertError = new Error('insert error');
      const insertChain = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: insertError }),
      };

      fakeSupabase.from
        .mockImplementationOnce(() => selectChain)
        .mockImplementationOnce(() => insertChain);

      (toSnakeCase as jest.Mock).mockImplementation((input) => input);
      (mapResponse as jest.Mock).mockReturnValue([null]);

      const result = await service.createNotification(notification);
      expect(handleError).toHaveBeenCalledWith(
        'Error creating notification',
        insertError,
      );
      expect(result).toBeNull();
    });
  });

  describe('getNotifications', () => {
    it('should return notification counts with notifications grouped by conversation', async () => {
      const userId = 'user1';
      const notificationsData = [
        { conversationId: 'conv1', count: 2 },
        { conversationId: 'conv1', count: 3 },
        { conversationId: 'conv2', count: 1 },
      ];
      const fakeChain = {
        select: jest.fn().mockReturnThis(),
        eq: jest
          .fn()
          .mockResolvedValue({ data: notificationsData, error: null }),
      };
      fakeSupabase.from.mockReturnValue(fakeChain);

      (mapResponse as jest.Mock).mockReturnValue(notificationsData);

      const result = await service.getNotifications(userId);
      expect(fakeSupabase.from).toHaveBeenCalledWith('notifications');
      expect(fakeChain.select).toHaveBeenCalledWith('*');
      expect(fakeChain.eq).toHaveBeenCalledWith('user_id', userId);
      expect(mapResponse).toHaveBeenCalledWith(
        notificationsData,
        NOTIFICATION_SCHEMA,
      );
      expect(result).toEqual({
        conversations: {
          conv1: 3,
          conv2: 1,
        },
      });
    });

    it('should handle error when fetching notifications', async () => {
      const userId = 'user1';
      const error = new Error('fetch error');
      const notificationsData: any[] = [];
      const fakeChain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ data: notificationsData, error }),
      };
      fakeSupabase.from.mockReturnValue(fakeChain);

      (mapResponse as jest.Mock).mockReturnValue([]);

      const result = await service.getNotifications(userId);
      expect(handleError).toHaveBeenCalledWith(
        'Error fetching notifications',
        error,
      );
      expect(result).toEqual({ conversations: {} });
    });
  });

  describe('markConversationNotificationsAsRead', () => {
    const userId = 'user1';
    const conversationId = 'conv1';

    it('should mark conversation notifications as read by deleting them', async () => {
      const fakeChain = {
        delete: jest.fn().mockReturnThis(),
        match: jest.fn().mockResolvedValue({ error: null }),
      };
      fakeSupabase.from.mockReturnValue(fakeChain);

      await service.markConversationNotificationsAsRead(userId, conversationId);
      expect(fakeSupabase.from).toHaveBeenCalledWith('notifications');
      expect(fakeChain.delete).toHaveBeenCalled();
      expect(fakeChain.match).toHaveBeenCalledWith({
        user_id: userId,
        conversation_id: conversationId,
      });
    });

    it('should handle error when marking notifications as read', async () => {
      const error = new Error('delete error');
      const fakeChain = {
        delete: jest.fn().mockReturnThis(),
        match: jest.fn().mockResolvedValue({ error }),
      };
      fakeSupabase.from.mockReturnValue(fakeChain);

      await service.markConversationNotificationsAsRead(userId, conversationId);
      expect(handleError).toHaveBeenCalledWith(
        'Error deleting conversation notifications',
        error,
      );
    });
  });
});
