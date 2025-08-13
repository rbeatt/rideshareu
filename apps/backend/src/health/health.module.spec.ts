import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthModule } from './health.module';
import { SupabaseHealthService } from './supabase.health';

describe('HealthModule', () => {
  let moduleRef: TestingModule;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [HealthModule],
    }).compile();
  });

  it('should be defined', () => {
    const moduleInstance = moduleRef.get<HealthModule>(HealthModule);
    expect(moduleInstance).toBeDefined();
  });

  it('should have Health Controller defined', () => {
    const controller = moduleRef.get<HealthController>(HealthController);
    expect(controller).toBeDefined();
  });

  it('should have supabase health defined', () => {
    const service = moduleRef.get<SupabaseHealthService>(SupabaseHealthService);
    expect(service).toBeDefined();
  });
});
