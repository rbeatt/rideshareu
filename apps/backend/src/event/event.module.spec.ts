import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { EventGateway } from './event.gateway';
import { EventModule } from './event.module';

describe('EventModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true }), EventModule],
    }).compile();
  });

  it('should provide EventGateway', () => {
    const eventGateway = module.get<EventGateway>(EventGateway);
    expect(eventGateway).toBeDefined();
  });
});
