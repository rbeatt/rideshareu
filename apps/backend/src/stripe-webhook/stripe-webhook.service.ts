import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { EventGateway } from '../event/event.gateway';
import { PaymentService } from '../payment/payment.service';
import { StripeCustomerService } from '../stripe-customer/stripe-customer.service';

@Injectable()
export class StripeWebhookService {
  private stripe: Partial<Stripe>;
  private readonly webhookSecret: string;

  constructor(
    private readonly paymentService: PaymentService,
    private readonly stripeCustomerService: StripeCustomerService,
    private readonly gateway: EventGateway,
    private readonly configService: ConfigService,
  ) {
    const stripeApiKey = this.configService.get<string>(
      'STRIPE_API_KEY_GLOBAL',
    );
    if (!stripeApiKey) {
      throw new Error('Missing STRIPE_API_KEY_GLOBAL in configuration');
    }
    this.stripe = new Stripe(stripeApiKey, {
      apiVersion: '2025-02-24.acacia',
    });
    const webhookSecret = this.configService.get<string>(
      'STRIPE_WEBHOOK_SECRET',
    );
    if (!webhookSecret) {
      throw new Error('Missing STRIPE_WEBHOOK_SECRET in configuration');
    }
    this.webhookSecret = webhookSecret;
  }

  verifyWebhook(rawBody: Buffer, signature: string): Stripe.Event {
    try {
      return this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        this.webhookSecret,
      );
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      throw new HttpException(
        'Invalid webhook signature',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  getEventMetadata(event: Stripe.Event): {
    userId?: string;
    commuteId?: number;
  } {
    const metadata = (event.data.object as any)?.metadata || {};
    return {
      userId: metadata.user_id,
      commuteId: metadata.commute_id
        ? parseInt(metadata.commute_id)
        : undefined,
    };
  }

  async processEvent(event: Stripe.Event): Promise<void> {
    const { userId } = this.getEventMetadata(event);

    switch (event.type) {
      case 'setup_intent.succeeded':
        await this.handleSetupIntent(
          event.data.object as Stripe.SetupIntent,
          userId,
        );
        break;
      case 'setup_intent.setup_failed':
        console.warn('setup_intent.setup_failed:', event.data.object);
        break;
      case 'payment_intent.succeeded':
      case 'payment_intent.payment_failed':
      case 'payment_intent.canceled':
        await this.handlePaymentIntent(
          event.data.object as Stripe.PaymentIntent,
          userId,
          event.type,
        );
        break;
      default:
        console.warn(`Unhandled event type: ${event.type}`);
    }
  }

  private async handleSetupIntent(
    setupIntent: Stripe.SetupIntent,
    userId?: string,
  ) {
    console.log('setup_intent.succeeded:', setupIntent);

    const { commuteId } = this.getEventMetadata({
      data: { object: setupIntent },
    } as Stripe.Event);

    if (!userId || !setupIntent.customer) return;

    if (commuteId) {
      await this.paymentService.createPendingPayment(userId, commuteId);
    }

    const existingCustomer =
      await this.stripeCustomerService.getStripeCustomerId(userId);

    if (!existingCustomer) {
      await this.stripeCustomerService.createStripeCustomer(
        userId,
        setupIntent.customer as string,
        setupIntent.payment_method as string,
      );
      console.log('Stripe customer created for user:', userId);
      this.gateway.sendPaymentStatus(userId, 'setup_intent.succeeded', {
        stripeCustomerId: setupIntent.customer as string,
      });
    } else {
      await this.stripeCustomerService.updatePaymentMethod(
        userId,
        setupIntent.payment_method as string,
      );
      console.log('Stripe customer updated for user:', userId);
      this.gateway.sendPaymentStatus(userId, 'customer.updated', {
        stripeCustomerId: setupIntent.customer as string,
      });
    }
  }

  private async handlePaymentIntent(
    paymentIntent: Stripe.PaymentIntent,
    userId?: string,
    eventType?: string,
  ) {
    console.log(`${eventType}:`, paymentIntent);

    const { commuteId } = this.getEventMetadata({
      data: { object: paymentIntent },
    } as Stripe.Event);

    if (userId && commuteId && eventType) {
      await this.paymentService.updatePaymentWithIntent(
        userId,
        commuteId,
        paymentIntent,
      );
    }

    if (userId) {
      this.gateway.sendPaymentStatus(userId, eventType, {});
    }
  }
}
