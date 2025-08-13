import { Test, TestingModule } from '@nestjs/testing';
import { LocationController } from './location.controller';
import { LocationModule } from './location.module';
import { LocationService } from './location.service';

describe('LocationModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [LocationModule],
    }).compile();
  });

  it('should provide LocationService', () => {
    const locationService = module.get<LocationService>(LocationService);
    expect(locationService).toBeDefined();
  });

  it('should provide LocationController', () => {
    const locationController =
      module.get<LocationController>(LocationController);
    expect(locationController).toBeDefined();
  });
});
