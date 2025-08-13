import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { convertToPennies, handleError } from '../utils/utils';

@Injectable()
export class StripeService {
  private stripe: Partial<Stripe>;

  constructor(private readonly configService: ConfigService) {
    const stripeApiKey = this.configService.get<string>(
      'STRIPE_API_KEY_GLOBAL',
    );
    if (!stripeApiKey) {
      throw new Error('Missing STRIPE_API_KEY_GLOBAL in configuration');
    }
    this.stripe = new Stripe(stripeApiKey, {
      apiVersion: '2025-02-24.acacia',
    });
  }

  async createCustomer(userId: string): Promise<Stripe.Customer> {
    try {
      return await this.stripe.customers.create({
        metadata: { user_id: userId },
      });
    } catch (error) {
      handleError('Error creating Stripe customer', error);
    }
  }

  async createSetupIntentSession(
    userId: string,
    commuteId: number | undefined,
    customerId: string | undefined,
    successUrl: string,
    cancelUrl: string,
  ): Promise<Stripe.Checkout.Session> {
    try {
      if (!customerId) {
        const customer = await this.createCustomer(userId);
        customerId = customer.id;
      }

      const metadata: Record<string, string> = {
        user_id: userId,
      };

      if (commuteId !== undefined) {
        metadata.commute_id = commuteId.toString();
      }

      const sessionParams: Stripe.Checkout.SessionCreateParams = {
        mode: 'setup',
        payment_method_types: ['card'],
        success_url: successUrl,
        cancel_url: cancelUrl,
        setup_intent_data: {
          metadata,
        },
        customer: customerId,
      };

      return await this.stripe.checkout.sessions.create(sessionParams);
    } catch (error) {
      handleError('Error creating setup intent session', error);
    }
  }

  async chargeCustomer(
    customerId: string,
    userId: string,
    commuteId: number,
    amount: number,
    currency: string,
    paymentMethodId?: string,
  ): Promise<Stripe.PaymentIntent> {
    try {
      if (!paymentMethodId) {
        const customer = (await this.stripe.customers.retrieve(
          customerId,
        )) as Stripe.Customer;
        if (
          customer.invoice_settings &&
          customer.invoice_settings.default_payment_method
        ) {
          paymentMethodId = customer.invoice_settings
            .default_payment_method as string;
        } else {
          handleError(
            'No paymentMethodId provided and no default payment method found.',
          );
        }
      }

      const amountInPennies = convertToPennies(amount);
      return await this.stripe.paymentIntents.create({
        amount: amountInPennies,
        currency: currency,
        customer: customerId,
        payment_method: paymentMethodId,
        metadata: {
          user_id: userId,
          commute_id: commuteId.toString(),
        },
        off_session: true,
        confirm: true,
      });
    } catch (error) {
      handleError(
        'Error processing payment',
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updatePaymentMethod(
    customerId: string,
    paymentMethodId: string,
  ): Promise<void> {
    try {
      await this.stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });
      await this.stripe.customers.update(customerId, {
        invoice_settings: { default_payment_method: paymentMethodId },
      });
    } catch (error) {
      handleError('Error updating payment method', error);
    }
  }
}
