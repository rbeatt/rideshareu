import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { CommuteController } from './commute.controller';
import { CommuteService } from './commute.service';

@Module({
  imports: [SupabaseModule, AuthModule],
  providers: [CommuteService],
  controllers: [CommuteController],
  exports: [CommuteService],
})
export class CommuteModule {}
