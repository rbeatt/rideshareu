import { Test, TestingModule } from '@nestjs/testing';
import { UniversityController } from './university.controller';
import { UniversityModule } from './university.module';
import { UniversityService } from './university.service';

describe('UniversityModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [UniversityModule],
    }).compile();
  });

  it('should provide UniversityService', () => {
    const universityService = module.get<UniversityService>(UniversityService);
    expect(universityService).toBeDefined();
  });

  it('should provide UniversityController', () => {
    const universityController =
      module.get<UniversityController>(UniversityController);
    expect(universityController).toBeDefined();
  });
});
