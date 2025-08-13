import { Test, TestingModule } from '@nestjs/testing';
import { PostgrestSingleResponse, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { SupabaseHealthService } from './supabase.health';

jest.mock('@supabase/supabase-js');

describe('SupabaseHealthService', () => {
  let supabaseHealthService: SupabaseHealthService;
  let mockSupabaseClient: jest.Mocked<SupabaseClient>;

  beforeEach(async () => {
    mockSupabaseClient = {
      rpc: jest.fn(),
    } as unknown as jest.Mocked<SupabaseClient>;

    const mockSupabaseProvider = {
      getClient: jest.fn().mockReturnValue(mockSupabaseClient),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SupabaseHealthService,
        { provide: SupabaseProvider, useValue: mockSupabaseProvider },
      ],
    }).compile();

    supabaseHealthService = module.get<SupabaseHealthService>(
      SupabaseHealthService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(supabaseHealthService).toBeDefined();
  });

  describe('checkSupabaseHealth', () => {
    it('should return a successful health check when Supabase is up', async () => {
      const mockResponse: PostgrestSingleResponse<any> = {
        data: null,
        error: null,
        status: 200,
        statusText: 'OK',
        count: null,
      };
      mockSupabaseClient.rpc.mockResolvedValue(mockResponse);

      const result = await supabaseHealthService.checkSupabaseHealth();

      expect(mockSupabaseClient.rpc).toHaveBeenCalledWith('pg_ping');
      expect(result.status).toBe('ok');
      expect(result.details.supabase.status).toBe('up');
      expect(result.details.supabase).toHaveProperty('responseTime');
    });

    it('should return an error when Supabase RPC fails', async () => {
      const mockResponse: PostgrestSingleResponse<any> = {
        data: null,
        error: {
          message: 'Database connection error',
          details: 'Connection timeout',
          hint: 'Check your network settings',
          code: '400',
          name: 'PostgrestError',
        },
        status: 400,
        statusText: 'Bad Request',
        count: null,
      };
      mockSupabaseClient.rpc.mockResolvedValue(mockResponse);

      const result = await supabaseHealthService.checkSupabaseHealth();

      expect(mockSupabaseClient.rpc).toHaveBeenCalledWith('pg_ping');
      expect(result.status).toBe('error');
      expect(result.details.supabase.status).toBe('down');
      expect(result.details.supabase.error).toBe('Database connection error');
      expect(result.details.supabase.responseTime).toBeDefined();
    });

    it('should handle unexpected exceptions', async () => {
      mockSupabaseClient.rpc.mockRejectedValue(new Error('Unexpected error'));

      const result = await supabaseHealthService.checkSupabaseHealth();

      expect(mockSupabaseClient.rpc).toHaveBeenCalledWith('pg_ping');
      expect(result.status).toBe('error');
      expect(result.details.supabase.status).toBe('down');
      expect(result.details.supabase.error).toBe('Unexpected error');
    });
  });
});
