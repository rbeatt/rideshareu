import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { SupabaseModule } from './supabase.module';
import { SupabaseProvider } from './supabase.provider';

describe('SupabaseModule', () => {
  let module: TestingModule;
  let supabaseProvider: SupabaseProvider;
  let configService: ConfigService;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [SupabaseModule, ConfigModule.forRoot()],
    })
      .overrideProvider(ConfigService)
      .useValue({
        get: jest.fn((key: string) => {
          if (key === 'SUPABASE_URL') return 'http://locahost:8080';
          if (key === 'SUPABASE_ANON_KEY') return 'mock-anon-key';
        }),
      })
      .compile();

    supabaseProvider = await module.resolve(SupabaseProvider);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(module).toBeDefined();
  });

  it('should provide SupabaseProvider', () => {
    expect(supabaseProvider).toBeDefined();
  });

  it('should initialize the SupabaseProvider correctly', () => {
    const supabaseClient = supabaseProvider.getClient();
    expect(supabaseClient).toBeDefined();
  });

  it('should return mock URL and anon key from ConfigService', () => {
    expect(configService.get('SUPABASE_URL')).toBe('http://locahost:8080');
    expect(configService.get('SUPABASE_ANON_KEY')).toBe('mock-anon-key');
  });
});
