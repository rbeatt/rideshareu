import { HttpStatus, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import Stripe from 'stripe';
import { CommuteService } from '../commute/commute.service';
import { CommuteStatus } from '../dto/commute.dto';
import { DatabasePaymentStatus, PaymentType } from '../enum/payment.enum';
import {
  GET_PAYMENTS_SCHEMA,
  GET_PENDING_PAYMENTS_SCHEMA,
} from '../schema/payment.schema';
import { SupabaseProvider } from '../supabase/supabase.provider';
import {
  handleError,
  mapResponse,
  mapStripeStatusToDatabaseStatus,
} from '../utils/utils';

@Injectable()
export class PaymentService {
  private supabase: SupabaseClient;

  constructor(
    private supabaseProvider: SupabaseProvider,
    private commuteService: CommuteService,
  ) {
    this.supabase = this.supabaseProvider.getClient();
  }

  async createPendingPayment(userId: string, commuteId: number): Promise<any> {
    const isCommuteNotStarted = await this.commuteService.isCommuteInStatus(
      commuteId,
      CommuteStatus.NOT_STARTED,
    );

    if (!isCommuteNotStarted) {
      handleError(
        'This commute is no longer available because it has already started or been cancelled.',
        undefined,
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      const { data, error } = await this.supabase.from('payments').insert({
        user_id: userId,
        commute_id: commuteId,
        payment_status: DatabasePaymentStatus.PENDING,
      });

      if (error) {
        return handleError('Error creating pending payment', error);
      }
      return data;
    } catch (error) {
      return handleError(
        'Error creating pending payment',
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updatePaymentWithIntent(
    userId: string,
    commuteId: number,
    paymentIntent: Stripe.PaymentIntent,
  ): Promise<any> {
    try {
      const { data, error } = await this.supabase
        .from('payments')
        .update({
          stripe_payment_intent_id: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          payment_status: mapStripeStatusToDatabaseStatus(paymentIntent.status),
        })
        .eq('user_id', userId)
        .eq('commute_id', commuteId)
        .eq('payment_status', DatabasePaymentStatus.PENDING);

      if (error) {
        return handleError('Error updating payment', error);
      }
      return data;
    } catch (error) {
      return handleError(
        'Error updating payment',
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getPayments(userId: string, type: PaymentType): Promise<any> {
    try {
      let rpcFunction: string;
      let schema: any;

      switch (type) {
        case PaymentType.PAYER:
          rpcFunction = 'get_payments_made_json';
          schema = GET_PAYMENTS_SCHEMA;
          break;
        case PaymentType.PAYEE:
          rpcFunction = 'get_payments_received_json';
          schema = GET_PAYMENTS_SCHEMA;
          break;
        case PaymentType.PENDING:
          rpcFunction = 'get_pending_payments_json';
          schema = GET_PENDING_PAYMENTS_SCHEMA;
          break;
        default:
          throw new Error('Invalid payment type');
      }

      const { data, error } = await this.supabase.rpc(rpcFunction, {
        _user_id: userId,
      });

      if (error) {
        return handleError(
          `Error fetching ${type} payments`,
          error,
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      return mapResponse(data, schema);
    } catch (error) {
      return handleError(
        `Error fetching ${type} payments`,
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
