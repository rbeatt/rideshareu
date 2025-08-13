import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { EventGateway } from '../event/event.gateway';
import { EventModule } from '../event/event.module';
import { ChatController } from './chat.controller';
import { ChatModule } from './chat.module';
import { ChatService } from './chat.service';

describe('ChatModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [ChatModule, EventModule, ConfigModule.forRoot()],
    }).compile();
  });

  it('should provide ChatService', () => {
    const chatService = module.get<ChatService>(ChatService);
    expect(chatService).toBeDefined();
  });

  it('should provide EventGateway', () => {
    const chatGateway = module.get<EventGateway>(EventGateway);
    expect(chatGateway).toBeDefined();
  });

  it('should provide ChatController', () => {
    const chatController = module.get<ChatController>(ChatController);
    expect(chatController).toBeDefined();
  });
});
