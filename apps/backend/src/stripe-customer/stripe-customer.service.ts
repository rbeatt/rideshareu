import { Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { StripeService } from '../stripe/stripe.service';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { handleError } from '../utils/utils';

@Injectable()
export class StripeCustomerService {
  private supabase: SupabaseClient;

  constructor(
    private supabaseProvider: SupabaseProvider,
    private readonly stripeService: StripeService,
  ) {
    this.supabase = this.supabaseProvider.getClient();
  }

  async createStripeCustomer(
    userId: string,
    stripeCustomerId: string,
    stripePaymentMethodId: string,
  ): Promise<any> {
    try {
      const { data, error } = await this.supabase
        .from('stripe_customers')
        .insert({
          user_id: userId,
          stripe_customer_id: stripeCustomerId,
          stripe_payment_method_id: stripePaymentMethodId,
        });
      if (error) handleError('Error creating stripe customer', error);
      return data;
    } catch (error) {
      handleError('Error creating stripe customer', error);
    }
  }

  async getStripeCustomerId(userId: string): Promise<string | null> {
    try {
      const { data, error } = await this.supabase
        .from('stripe_customers')
        .select('stripe_customer_id')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) handleError('Error retrieving Stripe customer', error);
      return data?.stripe_customer_id || null;
    } catch (error) {
      handleError('Error retrieving Stripe customer', error);
    }
  }

  async updatePaymentMethod(
    userId: string,
    paymentMethodId: string,
  ): Promise<any> {
    try {
      const stripeCustomerId = await this.getStripeCustomerId(userId);
      if (!stripeCustomerId) {
        handleError('Stripe customer not found for user ' + userId);
      }
      await this.stripeService.updatePaymentMethod(
        stripeCustomerId,
        paymentMethodId,
      );
      const { data, error } = await this.supabase
        .from('stripe_customers')
        .update({
          stripe_payment_method_id: paymentMethodId,
        })
        .eq('user_id', userId);
      if (error) handleError('Error updating stripe customer', error);
      return data;
    } catch (error) {
      handleError('Error updating stripe customer', error);
    }
  }
}
