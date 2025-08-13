import { Test, TestingModule } from '@nestjs/testing';
import { ProfileController } from './profile.controller';
import { ProfileModule } from './profile.module';
import { ProfileService } from './profile.service';

describe('ProfileModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [ProfileModule],
    }).compile();
  });

  it('should provide ProfileService', () => {
    const profileService = module.get<ProfileService>(ProfileService);
    expect(profileService).toBeDefined();
  });

  it('should provide ProfileController', () => {
    const profileController = module.get<ProfileController>(ProfileController);
    expect(profileController).toBeDefined();
  });
});
