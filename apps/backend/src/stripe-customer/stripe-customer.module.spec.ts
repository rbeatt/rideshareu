import { forwardRef } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { StripeModule } from '../stripe/stripe.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { StripeCustomerController } from './stripe-customer.controller';
import { StripeCustomerModule } from './stripe-customer.module';
import { StripeCustomerService } from './stripe-customer.service';

describe('StripeCustomerModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    process.env.STRIPE_API_KEY_GLOBAL = 'sk_test_dummy';

    module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        SupabaseModule,
        forwardRef(() => StripeModule),
        StripeCustomerModule,
      ],
    }).compile();
  });

  it('should provide StripeCustomerService', () => {
    const service = module.get<StripeCustomerService>(StripeCustomerService);
    expect(service).toBeDefined();
  });

  it('should provide StripeCustomerController', () => {
    const controller = module.get<StripeCustomerController>(
      StripeCustomerController,
    );
    expect(controller).toBeDefined();
  });
});
