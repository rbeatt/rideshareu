import { Controller, Get } from '@nestjs/common';
import * as cron from 'node-cron';
import { SupabaseHealthService } from './supabase.health';

@Controller('health')
export class HealthController {
  constructor(private supabaseHealthService: SupabaseHealthService) {
    this.initCronJob();
  }
  private initCronJob() {
    cron.schedule('0 0 * * *', async () => {
      console.log('Running the health check at midnight...');
      await this.runHealthCheck();
    });
  }

  @Get()
  async checkHealth() {
    return await this.runHealthCheck();
  }

  private async runHealthCheck() {
    try {
      console.log('checking supabase status');
      return await this.supabaseHealthService.checkSupabaseHealth();
    } catch (error) {
      console.error('Error running health check:', error.message);
      return { status: 'error', message: 'Health check failed' };
    }
  }
}
