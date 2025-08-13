import { Test, TestingModule } from '@nestjs/testing';
import { JoinRequestController } from './join-request.controller';
import { JoinRequestModule } from './join-request.module';
import { JoinRequestService } from './join-request.service';

describe('JoinRequestModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [JoinRequestModule],
    }).compile();
  });

  it('should provide JoinRequestService', () => {
    const joinRequestService =
      module.get<JoinRequestService>(JoinRequestService);
    expect(joinRequestService).toBeDefined();
  });

  it('should provide JoinRequestController', () => {
    const joinRequestController = module.get<JoinRequestController>(
      JoinRequestController,
    );
    expect(joinRequestController).toBeDefined();
  });
});
