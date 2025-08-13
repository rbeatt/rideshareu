import { Test, TestingModule } from '@nestjs/testing';
import { CommuteController } from './commute.controller';
import { CommuteModule } from './commute.module';
import { CommuteService } from './commute.service';

describe('CommuteModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [CommuteModule],
    }).compile();
  });

  it('should provide CommuteService', () => {
    const commuteService = module.get<CommuteService>(CommuteService);
    expect(commuteService).toBeDefined();
  });
  it('should provide CommuteController', () => {
    const commuteController = module.get<CommuteController>(CommuteController);
    expect(commuteController).toBeDefined();
  });
});
