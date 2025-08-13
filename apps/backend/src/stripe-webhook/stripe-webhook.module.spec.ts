import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { EventModule } from '../event/event.module';
import { PaymentModule } from '../payment/payment.module';
import { StripeCustomerModule } from '../stripe-customer/stripe-customer.module';
import { StripeModule } from '../stripe/stripe.module';
import { StripeWebhookController } from './stripe-webhook.controller';
import { StripeWebhookModule } from './stripe-webhook.module';
import { StripeWebhookService } from './stripe-webhook.service';

describe('StripeWebhookModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    process.env.STRIPE_API_KEY_GLOBAL = 'sk_test_dummy';
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_dummy';

    module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        StripeModule,
        StripeCustomerModule,
        PaymentModule,
        EventModule,
        StripeWebhookModule,
      ],
    }).compile();
  });

  it('should provide StripeWebhookService', () => {
    const webhookService =
      module.get<StripeWebhookService>(StripeWebhookService);
    expect(webhookService).toBeDefined();
  });

  it('should provide StripeWebhookController', () => {
    const webhookController = module.get<StripeWebhookController>(
      StripeWebhookController,
    );
    expect(webhookController).toBeDefined();
  });
});
