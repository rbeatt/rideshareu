import { forwardRef, Module } from '@nestjs/common';
import { StripeModule } from '../stripe/stripe.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { StripeCustomerController } from './stripe-customer.controller';
import { StripeCustomerService } from './stripe-customer.service';

@Module({
  imports: [SupabaseModule, forwardRef(() => StripeModule)],
  providers: [StripeCustomerService],
  controllers: [StripeCustomerController],
  exports: [StripeCustomerService],
})
export class StripeCustomerModule {}
