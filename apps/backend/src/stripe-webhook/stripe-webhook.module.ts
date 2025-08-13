import { Module } from '@nestjs/common';
import { EventModule } from '../event/event.module';
import { PaymentModule } from '../payment/payment.module';
import { StripeCustomerModule } from '../stripe-customer/stripe-customer.module';
import { StripeModule } from '../stripe/stripe.module';
import { StripeWebhookController } from './stripe-webhook.controller';
import { StripeWebhookService } from './stripe-webhook.service';

@Module({
  imports: [StripeModule, StripeCustomerModule, PaymentModule, EventModule],
  providers: [StripeWebhookService],
  controllers: [StripeWebhookController],
})
export class StripeWebhookModule {}
