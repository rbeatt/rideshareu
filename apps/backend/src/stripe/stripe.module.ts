import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { EventModule } from '../event/event.module';
import { PaymentModule } from '../payment/payment.module';
import { StripeCustomerModule } from '../stripe-customer/stripe-customer.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { StripeController } from './stripe.controller';
import { StripeService } from './stripe.service';

@Module({
  controllers: [StripeController],
  providers: [StripeService],
  imports: [
    AuthModule,
    SupabaseModule,
    forwardRef(() => StripeCustomerModule),
    PaymentModule,
    EventModule,
  ],
  exports: [StripeService],
})
export class StripeModule {}
