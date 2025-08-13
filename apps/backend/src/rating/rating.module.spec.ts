import { Test, TestingModule } from '@nestjs/testing';
import { RatingController } from './rating.controller';
import { RatingModule } from './rating.module';
import { RatingService } from './rating.service';

describe('RatingModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [RatingModule],
    }).compile();
  });

  it('should provide RatingService', () => {
    const ratingService = module.get<RatingService>(RatingService);
    expect(ratingService).toBeDefined();
  });

  it('should provide RatingController', () => {
    const ratingController = module.get<RatingController>(RatingController);
    expect(ratingController).toBeDefined();
  });
});
