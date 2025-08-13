import { Module } from '@nestjs/common';
import { SupabaseModule } from '../supabase/supabase.module';
import { HealthController } from './health.controller';
import { SupabaseHealthService } from './supabase.health';

@Module({
  imports: [SupabaseModule],
  controllers: [HealthController],
  providers: [SupabaseHealthService],
})
export class HealthModule {}
