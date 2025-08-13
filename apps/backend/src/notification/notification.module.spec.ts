import { Test, TestingModule } from '@nestjs/testing';
import { NotificationController } from './notification.controller';
import { NotificationModule } from './notification.module';
import { NotificationService } from './notification.service';

describe('NotificationModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [NotificationModule],
    }).compile();
  });

  it('should be defined', () => {
    expect(module).toBeDefined();
  });

  it('should provide NotificationService', () => {
    const service = module.get<NotificationService>(NotificationService);
    expect(service).toBeDefined();
  });

  it('should have NotificationController', () => {
    const controller = module.get<NotificationController>(
      NotificationController,
    );
    expect(controller).toBeDefined();
  });
});
