import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { AuthModule } from './auth.module';
import { AuthService } from './auth.service';

describe('AuthModule', () => {
  let module: TestingModule;
  let authService: AuthService;
  let configService: ConfigService;
  let supabaseProvider: SupabaseProvider;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [AuthModule, ConfigModule.forRoot()],
    })
      .overrideProvider(ConfigService)
      .useValue({
        get: jest.fn((key: string) => {
          if (key === 'NODE_ENV') return 'production';
          return null;
        }),
      })
      .overrideProvider(SupabaseProvider)
      .useValue({
        getClient: jest.fn(),
      })
      .compile();

    supabaseProvider = module.get<SupabaseProvider>(SupabaseProvider);
    authService = module.get<AuthService>(AuthService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(module).toBeDefined();
  });

  it('should provide AuthService', () => {
    expect(authService).toBeDefined();
  });

  it('should return NODE_ENV from ConfigService', () => {
    expect(configService.get('NODE_ENV')).toBe('production');
  });

  it('should throw an error if NODE_ENV is not set', async () => {
    (configService.get as jest.Mock).mockImplementationOnce((key: string) => {
      if (key === 'NODE_ENV') return undefined;
      return null;
    });

    try {
      authService = new AuthService(supabaseProvider, configService);
    } catch (error) {
      expect(error).toEqual(
        new Error('NODE_ENV environment variable are not set'),
      );
    }
  });
});
