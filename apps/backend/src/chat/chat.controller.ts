import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { memoryStorage } from 'multer';
import { AuthGuard } from '../auth/auth.guard';
import {
  Conversation,
  ConversationParamDto,
  CreateConversation,
  GetConversationMessages,
  GetConversationMessagesDto,
  GetConversations,
  PaginatedConversations,
  PaginatedMessages,
  UploadedImage,
} from '../dto/chat.dto';
import { ChatService } from './chat.service';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @UseGuards(AuthGuard)
  @Post('conversations')
  @ApiOperation({ summary: 'Create a new conversation' })
  @ApiResponse({
    status: 201,
    description: 'Conversation created successfully',
    type: Conversation,
  })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  async createConversation(
    @Body() payload: CreateConversation,
  ): Promise<Conversation> {
    return this.chatService.createConversation(payload);
  }

  @UseGuards(AuthGuard)
  @Get('conversations')
  @ApiOperation({ summary: 'Retrieve conversations' })
  @ApiResponse({
    status: 200,
    description: 'Conversations retrieved successfully',
    type: PaginatedConversations,
  })
  async getConversations(
    @Query() payload: GetConversations,
  ): Promise<PaginatedConversations> {
    return this.chatService.getConversations(payload);
  }

  @UseGuards(AuthGuard)
  @Get('conversations/:conversationId/messages')
  @ApiOperation({ summary: 'Retrieve messages for a conversation' })
  @ApiParam({ name: 'conversationId', description: 'ID of the conversation' })
  @ApiResponse({
    status: 200,
    description: 'Messages retrieved successfully',
    type: PaginatedMessages,
  })
  async getConversationMessages(
    @Param() params: ConversationParamDto,
    @Query() query: GetConversationMessages,
  ): Promise<PaginatedMessages> {
    const payload = plainToInstance(GetConversationMessagesDto, {
      conversationId: params.conversationId,
      ...query,
    });
    return this.chatService.getConversationMessages(payload);
  }

  @UseGuards(AuthGuard)
  @Post('upload/:conversationId')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  @ApiOperation({ summary: 'Upload an image for a conversation' })
  @ApiParam({ name: 'conversationId', description: 'ID of the conversation' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Image file',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Image uploaded successfully',
    type: UploadedImage,
  })
  async uploadFile(
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UploadedImage> {
    return this.chatService.uploadImage(conversationId, file);
  }
}
