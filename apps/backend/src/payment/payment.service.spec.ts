import { HttpException } from '@nestjs/common';
import Stripe from 'stripe';
import { DatabasePaymentStatus, PaymentType } from '../enum/payment.enum';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { PaymentService } from './payment.service';

const createChainableResponse = (response: any) => {
  const chainable: any = {
    eq: jest.fn(() => chainable),
    then: (resolve: any, reject: any) =>
      Promise.resolve(response).then(resolve, reject),
    catch: (onReject: any) => Promise.resolve(response).catch(onReject),
  };
  return chainable;
};

describe('PaymentService', () => {
  let paymentService: PaymentService;
  let supabaseMock: any;
  let mockPaymentsTable: any;
  let mockCommuteService: any;

  beforeEach(() => {
    mockPaymentsTable = {
      insert: jest.fn(),
      update: jest.fn(),
    };

    supabaseMock = {
      from: jest.fn((table: string) => {
        if (table === 'payments') return mockPaymentsTable;
        return {};
      }),
      rpc: jest.fn(),
    };

    mockCommuteService = {
      isCommuteInStatus: jest.fn(),
    };

    const supabaseProvider: Partial<SupabaseProvider> = {
      getClient: () => supabaseMock,
    };

    paymentService = new PaymentService(
      supabaseProvider as SupabaseProvider,
      mockCommuteService,
    );
  });

  describe('createPendingPayment', () => {
    it('should create a pending payment successfully when commute is not started', async () => {
      mockCommuteService.isCommuteInStatus.mockResolvedValue(true);

      const expectedData = [{ id: 1 }];
      mockPaymentsTable.insert.mockReturnValue(
        createChainableResponse({ data: expectedData, error: null }),
      );

      const result = await paymentService.createPendingPayment('user123', 456);
      expect(result).toEqual(expectedData);
      expect(mockCommuteService.isCommuteInStatus).toHaveBeenCalledWith(
        456,
        expect.any(String),
      );
      expect(mockPaymentsTable.insert).toHaveBeenCalledWith({
        user_id: 'user123',
        commute_id: 456,
        payment_status: DatabasePaymentStatus.PENDING,
      });
    });

    it('should throw an error if the commute is no longer available', async () => {
      mockCommuteService.isCommuteInStatus.mockResolvedValue(false);

      await expect(
        paymentService.createPendingPayment('user123', 456),
      ).rejects.toThrow(
        'This commute is no longer available because it has already started or been cancelled.',
      );
    });

    it('should handle errors during creation when Supabase insert fails', async () => {
      mockCommuteService.isCommuteInStatus.mockResolvedValue(true);

      const errorObj = new Error('Insert error');
      mockPaymentsTable.insert.mockReturnValue(
        createChainableResponse({ data: null, error: errorObj }),
      );

      await expect(
        paymentService.createPendingPayment('user123', 456),
      ).rejects.toThrow(HttpException);
    });
  });

  describe('updatePaymentWithIntent', () => {
    it('should update payment with payment intent successfully', async () => {
      const stripePaymentIntent = {
        id: 'pi_123',
        amount: 1000,
        currency: 'usd',
        status: 'succeeded',
      } as unknown as Stripe.PaymentIntent;

      const expectedData = [{ id: 1 }];
      mockPaymentsTable.update.mockReturnValue(
        createChainableResponse({ data: expectedData, error: null }),
      );

      const result = await paymentService.updatePaymentWithIntent(
        'user123',
        456,
        stripePaymentIntent,
      );
      expect(result).toEqual(expectedData);
      expect(mockPaymentsTable.update).toHaveBeenCalled();
    });

    it('should handle errors during update', async () => {
      const stripePaymentIntent = {
        id: 'pi_123',
        amount: 1000,
        currency: 'usd',
        status: 'failed',
      } as unknown as Stripe.PaymentIntent;

      const errorObj = new Error('Update error');
      mockPaymentsTable.update.mockReturnValue(
        createChainableResponse({ data: null, error: errorObj }),
      );

      await expect(
        paymentService.updatePaymentWithIntent(
          'user123',
          456,
          stripePaymentIntent,
        ),
      ).rejects.toThrow(HttpException);
    });
  });

  describe('getPayments', () => {
    it('should get payments for PAYER type successfully', async () => {
      const expectedData = [{ payment_id: 1 }];
      supabaseMock.rpc.mockResolvedValue({ data: expectedData, error: null });

      const result = await paymentService.getPayments(
        'user123',
        PaymentType.PAYER,
      );
      expect(result).toBeDefined();
      expect(supabaseMock.rpc).toHaveBeenCalledWith('get_payments_made_json', {
        _user_id: 'user123',
      });
    });

    it('should get payments for PENDING type successfully', async () => {
      const expectedData = [{ payment_id: 2 }];
      supabaseMock.rpc.mockResolvedValue({ data: expectedData, error: null });

      const result = await paymentService.getPayments(
        'user123',
        PaymentType.PENDING,
      );
      expect(result).toBeDefined();
      expect(supabaseMock.rpc).toHaveBeenCalledWith(
        'get_pending_payments_json',
        {
          _user_id: 'user123',
        },
      );
    });

    it('should handle errors during getPayments', async () => {
      const errorObj = new Error('RPC error');
      supabaseMock.rpc.mockResolvedValue({ data: null, error: errorObj });

      await expect(
        paymentService.getPayments('user123', PaymentType.PAYER),
      ).rejects.toThrow(HttpException);
    });
  });
});
