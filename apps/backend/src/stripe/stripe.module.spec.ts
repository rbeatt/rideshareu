import { forwardRef } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthModule } from '../auth/auth.module';
import { EventModule } from '../event/event.module';
import { PaymentModule } from '../payment/payment.module';
import { StripeCustomerModule } from '../stripe-customer/stripe-customer.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { StripeController } from './stripe.controller';
import { StripeModule } from './stripe.module';
import { StripeService } from './stripe.service';

describe('StripeModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    process.env.STRIPE_API_KEY_GLOBAL = 'sk_test_dummy';

    module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        AuthModule,
        SupabaseModule,
        forwardRef(() => StripeCustomerModule),
        PaymentModule,
        EventModule,
        StripeModule,
      ],
    }).compile();
  });

  it('should provide StripeService', () => {
    const stripeService = module.get<StripeService>(StripeService);
    expect(stripeService).toBeDefined();
  });

  it('should provide StripeController', () => {
    const stripeController = module.get<StripeController>(StripeController);
    expect(stripeController).toBeDefined();
  });
});
