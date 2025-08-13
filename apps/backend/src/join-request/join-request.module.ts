import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CommuteModule } from '../commute/commute.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { JoinRequestController } from './join-request.controller';
import { JoinRequestService } from './join-request.service';

@Module({
  imports: [SupabaseModule, AuthModule, CommuteModule],
  providers: [JoinRequestService],
  controllers: [JoinRequestController],
  exports: [JoinRequestService],
})
export class JoinRequestModule {}
