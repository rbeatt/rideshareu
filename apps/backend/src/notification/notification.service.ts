import { Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { Notification, NotificationCounts } from '../dto/notification.dto';
import { NOTIFICATION_SCHEMA } from '../schema/notification.schema';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { handleError, mapResponse, toSnakeCase } from '../utils/utils';

@Injectable()
export class NotificationService {
  private supabase: SupabaseClient;

  constructor(private supabaseProvider: SupabaseProvider) {
    this.supabase = this.supabaseProvider.getClient();
  }

  async createNotification(notification: Notification): Promise<Notification> {
    const { data: existingNotification, error: selectError } =
      await this.supabase
        .from('notifications')
        .select('id, count')
        .eq('user_id', notification.userId)
        .eq('conversation_id', notification.conversationId)
        .maybeSingle();

    if (selectError) {
      handleError('Error checking for existing notification', selectError);
    }

    if (existingNotification) {
      const newCount = existingNotification.count + 1;
      const { data: updatedNotification, error: updateError } =
        await this.supabase
          .from('notifications')
          .update({ count: newCount })
          .eq('user_id', notification.userId)
          .eq('conversation_id', notification.conversationId)
          .select()
          .maybeSingle();

      if (updateError) {
        handleError('Error updating notification', updateError);
      }

      return mapResponse<Notification>(
        [updatedNotification],
        NOTIFICATION_SCHEMA,
      )[0];
    } else {
      const newNotification = { ...notification, count: 1 };
      const snakeCaseData = toSnakeCase(newNotification);
      const { data, error } = await this.supabase
        .from('notifications')
        .insert([snakeCaseData])
        .select()
        .single();

      if (error) {
        handleError('Error creating notification', error);
      }

      return mapResponse<Notification>([data], NOTIFICATION_SCHEMA)[0];
    }
  }

  async getNotifications(userId: string): Promise<NotificationCounts> {
    const { data: notificationsData, error } = await this.supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId);

    if (error) {
      handleError('Error fetching notifications', error);
    }

    const notifications = mapResponse<Notification>(
      notificationsData,
      NOTIFICATION_SCHEMA,
    );

    const conversations: Record<string, number> = {};
    notifications.forEach((notification: Notification) => {
      if (notification.conversationId && notification.count > 0) {
        conversations[notification.conversationId] = notification.count;
      }
    });

    return {
      conversations,
    };
  }

  async markConversationNotificationsAsRead(
    userId: string,
    conversationId: string,
  ): Promise<void> {
    const { error } = await this.supabase.from('notifications').delete().match({
      user_id: userId,
      conversation_id: conversationId,
    });

    if (error) {
      handleError('Error deleting conversation notifications', error);
    }
  }
}
