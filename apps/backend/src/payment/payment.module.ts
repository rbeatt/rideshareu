import { Module } from '@nestjs/common';
import { CommuteModule } from '../commute/commute.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';

@Module({
  imports: [SupabaseModule, CommuteModule],
  providers: [PaymentService],
  controllers: [PaymentController],
  exports: [PaymentService],
})
export class PaymentModule {}
