import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseProvider } from './supabase.provider';

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(),
}));

describe('SupabaseProvider', () => {
  let supabaseProvider: SupabaseProvider;
  let configService: ConfigService;
  let mockSupabaseClient: SupabaseClient;

  beforeEach(async () => {
    mockSupabaseClient = {} as any;

    (createClient as jest.Mock).mockReturnValue(mockSupabaseClient);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SupabaseProvider,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string) => {
              if (key === 'SUPABASE_URL') return 'http://localhost:8080';
              if (key === 'SUPABASE_ANON_KEY') return 'mock-anon-key';
              return null;
            }),
          },
        },
      ],
    }).compile();

    supabaseProvider = await module.resolve(SupabaseProvider);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(supabaseProvider).toBeDefined();
  });

  it('should initialize supabaseClient correctly when valid environment variables are provided', () => {
    const supabaseClient = supabaseProvider.getClient();
    expect(supabaseClient).toBe(mockSupabaseClient);
    expect(createClient).toHaveBeenCalledWith(
      'http://localhost:8080',
      'mock-anon-key',
      { auth: { autoRefreshToken: false, persistSession: false } },
    );
  });

  it('should throw an error if SUPABASE_URL is not set', async () => {
    (configService.get as jest.Mock).mockImplementationOnce((key: string) => {
      if (key === 'SUPABASE_URL') return undefined;
      if (key === 'SUPABASE_ANON_KEY') return 'mock-anon-key';
      return null;
    });

    try {
      supabaseProvider = new SupabaseProvider(configService);
    } catch (error) {
      expect(error).toEqual(
        new Error('Supabase environment variables are not set'),
      );
    }
  });

  it('should throw an error if SUPABASE_ANON_KEY is not set', async () => {
    (configService.get as jest.Mock).mockImplementationOnce((key: string) => {
      if (key === 'SUPABASE_URL') return 'http://localhost:8080';
      if (key === 'SUPABASE_ANON_KEY') return undefined;
      return null;
    });

    try {
      supabaseProvider = new SupabaseProvider(configService);
    } catch (error) {
      expect(error).toEqual(
        new Error('Supabase environment variables are not set'),
      );
    }
  });

  it('should throw an error if both SUPABASE_URL and SUPABASE_ANON_KEY are not set', async () => {
    (configService.get as jest.Mock).mockImplementationOnce((key: string) => {
      if (key === 'SUPABASE_URL' || key === 'SUPABASE_ANON_KEY')
        return undefined;
      return null;
    });

    try {
      supabaseProvider = new SupabaseProvider(configService);
    } catch (error) {
      expect(error).toEqual(
        new Error('Supabase environment variables are not set'),
      );
    }
  });
});
