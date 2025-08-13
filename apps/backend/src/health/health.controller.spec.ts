import { Test, TestingModule } from '@nestjs/testing';
import * as cron from 'node-cron';
import { HealthController } from './health.controller';
import { SupabaseHealthService } from './supabase.health';

jest.mock('node-cron', () => ({
  schedule: jest.fn(),
}));

describe('HealthController', () => {
  let healthController: HealthController;
  let supabaseHealthService: SupabaseHealthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: SupabaseHealthService,
          useValue: { checkSupabaseHealth: jest.fn() },
        },
      ],
    }).compile();

    healthController = module.get<HealthController>(HealthController);
    supabaseHealthService = module.get<SupabaseHealthService>(
      SupabaseHealthService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(healthController).toBeDefined();
  });

  describe('checkHealth', () => {
    it('should return health check result from service', async () => {
      const mockResult = {
        status: 'ok',
        details: {
          supabase: {
            status: 'up',
            message: 'Supabase is healthy',
            responseTime: '328ms',
          },
        },
      };
      jest
        .spyOn(supabaseHealthService, 'checkSupabaseHealth')
        .mockResolvedValue(mockResult);

      const result = await healthController.checkHealth();

      expect(supabaseHealthService.checkSupabaseHealth).toHaveBeenCalledTimes(
        1,
      );
      expect(result).toEqual(mockResult);
    });

    it('should handle errors gracefully', async () => {
      jest
        .spyOn(supabaseHealthService, 'checkSupabaseHealth')
        .mockRejectedValue(new Error('DB down'));

      const result = await healthController.checkHealth();

      expect(supabaseHealthService.checkSupabaseHealth).toHaveBeenCalledTimes(
        1,
      );
      expect(result).toEqual({
        status: 'error',
        message: 'Health check failed',
      });
    });
  });

  describe('initCronJob', () => {
    it('should schedule a cron job to run at midnight', () => {
      expect(cron.schedule).toHaveBeenCalledWith(
        '0 0 * * *',
        expect.any(Function),
      );
    });

    it('should call runHealthCheck within the cron job', async () => {
      const runHealthCheckSpy = jest
        .spyOn(healthController as any, 'runHealthCheck')
        .mockResolvedValue({});
      const cronJobCallback = (cron.schedule as jest.Mock).mock.calls[0][1];

      await cronJobCallback();

      expect(runHealthCheckSpy).toHaveBeenCalledTimes(1);
    });
  });
});
