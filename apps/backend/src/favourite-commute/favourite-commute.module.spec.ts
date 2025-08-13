import { Test, TestingModule } from '@nestjs/testing';
import { FavouriteCommuteController } from './favourite-commute.controller';
import { FavouriteCommuteModule } from './favourite-commute.module';
import { FavouriteCommuteService } from './favourite-commute.service';

describe('FavouriteCommuteModule', () => {
  let moduleRef: TestingModule;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [FavouriteCommuteModule],
    }).compile();
  });

  it('should be defined', () => {
    const moduleInstance = moduleRef.get<FavouriteCommuteModule>(
      FavouriteCommuteModule,
    );
    expect(moduleInstance).toBeDefined();
  });

  it('should have FavouriteCommuteController defined', () => {
    const controller = moduleRef.get<FavouriteCommuteController>(
      FavouriteCommuteController,
    );
    expect(controller).toBeDefined();
  });

  it('should have FavouriteCommuteService defined', () => {
    const service = moduleRef.get<FavouriteCommuteService>(
      FavouriteCommuteService,
    );
    expect(service).toBeDefined();
  });
});
