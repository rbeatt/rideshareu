import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import {
  GetNotificationsDto,
  MarkConversationAsReadDto,
} from '../dto/notification.dto';
import { NotificationService } from './notification.service';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @UseGuards(AuthGuard)
  @Post()
  @ApiOperation({ summary: 'Get notifications for a user' })
  @ApiResponse({
    status: 200,
    description: 'Returns notifications for the specified user',
  })
  async getNotifications(@Body() payload: GetNotificationsDto) {
    const { userId } = payload;
    return this.notificationService.getNotifications(userId);
  }

  @UseGuards(AuthGuard)
  @Post('mark-as-read')
  @ApiOperation({ summary: 'Mark conversation notifications as read' })
  @ApiResponse({
    status: 200,
    description: 'Successfully marked the conversation notifications as read',
  })
  async markAsRead(@Body() payload: MarkConversationAsReadDto) {
    const { userId, conversationId } = payload;
    await this.notificationService.markConversationNotificationsAsRead(
      userId,
      conversationId,
    );
    return { success: true };
  }
}
