import { HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { StripeService } from './stripe.service';

describe('StripeService', () => {
  let stripeService: StripeService;
  let mockConfigService: Partial<ConfigService>;
  let fakeStripe: Partial<Stripe>;

  beforeEach(() => {
    mockConfigService = {
      get: jest.fn().mockImplementation((key: string) => {
        if (key === 'STRIPE_API_KEY_GLOBAL') return 'sk_test_dummy';
        return undefined;
      }),
    };
    stripeService = new StripeService(mockConfigService as ConfigService);
    fakeStripe = {
      customers: {
        create: jest.fn(),
        retrieve: jest.fn(),
        update: jest.fn(),
      },
      checkout: {
        sessions: {
          create: jest.fn(),
        },
      },
      paymentIntents: {
        create: jest.fn(),
      },
      paymentMethods: {
        attach: jest.fn(),
      },
    } as unknown as Stripe;
    stripeService['stripe'] = fakeStripe;
  });

  describe('createCustomer', () => {
    it('should create a customer successfully', async () => {
      const fakeCustomer = { id: 'cus_123', metadata: { user_id: 'user123' } };
      (fakeStripe.customers.create as jest.Mock).mockResolvedValue(
        fakeCustomer,
      );

      const customer = await stripeService.createCustomer('user123');
      expect(customer).toEqual(fakeCustomer);
      expect(fakeStripe.customers.create).toHaveBeenCalledWith({
        metadata: { user_id: 'user123' },
      });
    });

    it('should handle errors when creating a customer', async () => {
      const errorObj = new Error('Create customer error');
      (fakeStripe.customers.create as jest.Mock).mockRejectedValue(errorObj);

      await expect(stripeService.createCustomer('user123')).rejects.toThrow(
        HttpException,
      );
    });
  });

  describe('createSetupIntentSession', () => {
    it('should create a setup intent session successfully using provided customerId', async () => {
      const fakeSession = { url: 'https://checkout.stripe.com/test' };
      (fakeStripe.checkout.sessions.create as jest.Mock).mockResolvedValue(
        fakeSession,
      );

      const session = await stripeService.createSetupIntentSession(
        'user123',
        456,
        'cus_123',
        'https://example.com/success',
        'https://example.com/cancel',
      );
      expect(session).toEqual(fakeSession);
      expect(fakeStripe.checkout.sessions.create).toHaveBeenCalledWith(
        expect.objectContaining({
          mode: 'setup',
          success_url: 'https://example.com/success',
          cancel_url: 'https://example.com/cancel',
          customer: 'cus_123',
          setup_intent_data: {
            metadata: expect.objectContaining({
              user_id: 'user123',
              commute_id: '456',
            }),
          },
        }),
      );
    });

    it('should create a new customer if customerId is not provided', async () => {
      const fakeCustomer = { id: 'cus_new' };
      const fakeSession = { url: 'https://checkout.stripe.com/test' };
      (fakeStripe.customers.create as jest.Mock).mockResolvedValue(
        fakeCustomer,
      );
      (fakeStripe.checkout.sessions.create as jest.Mock).mockResolvedValue(
        fakeSession,
      );

      const session = await stripeService.createSetupIntentSession(
        'user123',
        undefined,
        undefined,
        'https://example.com/success',
        'https://example.com/cancel',
      );
      expect(session).toEqual(fakeSession);
      expect(fakeStripe.customers.create).toHaveBeenCalledWith({
        metadata: { user_id: 'user123' },
      });
      expect(fakeStripe.checkout.sessions.create).toHaveBeenCalledWith(
        expect.objectContaining({ customer: 'cus_new' }),
      );
    });

    it('should handle errors during session creation', async () => {
      const errorObj = new Error('Session creation error');
      (fakeStripe.checkout.sessions.create as jest.Mock).mockRejectedValue(
        errorObj,
      );

      await expect(
        stripeService.createSetupIntentSession(
          'user123',
          456,
          'cus_123',
          'https://example.com/success',
          'https://example.com/cancel',
        ),
      ).rejects.toThrow(HttpException);
    });
  });

  describe('chargeCustomer', () => {
    it('should charge a customer successfully with provided paymentMethodId', async () => {
      const fakePaymentIntent = {
        id: 'pi_123',
        amount: 1050,
        currency: 'usd',
        status: 'succeeded',
      };
      (fakeStripe.paymentIntents.create as jest.Mock).mockResolvedValue(
        fakePaymentIntent,
      );

      const result = await stripeService.chargeCustomer(
        'cus_123',
        'user123',
        789,
        10.5,
        'usd',
        'pm_123',
      );
      expect(result).toEqual(fakePaymentIntent);
      expect(fakeStripe.paymentIntents.create).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: expect.any(Number),
          currency: 'usd',
          customer: 'cus_123',
          payment_method: 'pm_123',
          metadata: { user_id: 'user123', commute_id: '789' },
          off_session: true,
          confirm: true,
        }),
      );
    });

    it('should retrieve default payment method if not provided', async () => {
      const fakeCustomer = {
        invoice_settings: { default_payment_method: 'pm_default' },
      };
      (fakeStripe.customers.retrieve as jest.Mock).mockResolvedValue(
        fakeCustomer,
      );
      const fakePaymentIntent = {
        id: 'pi_123',
        amount: 1050,
        currency: 'usd',
        status: 'succeeded',
      };
      (fakeStripe.paymentIntents.create as jest.Mock).mockResolvedValue(
        fakePaymentIntent,
      );

      const result = await stripeService.chargeCustomer(
        'cus_123',
        'user123',
        789,
        10.5,
        'usd',
      );
      expect(result).toEqual(fakePaymentIntent);
      expect(fakeStripe.customers.retrieve).toHaveBeenCalledWith('cus_123');
      expect(fakeStripe.paymentIntents.create).toHaveBeenCalledWith(
        expect.objectContaining({ payment_method: 'pm_default' }),
      );
    });

    it('should handle error when no paymentMethodId is provided and default is missing', async () => {
      const fakeCustomer = { invoice_settings: {} };
      (fakeStripe.customers.retrieve as jest.Mock).mockResolvedValue(
        fakeCustomer,
      );

      await expect(
        stripeService.chargeCustomer('cus_123', 'user123', 789, 10.5, 'usd'),
      ).rejects.toThrow(HttpException);
    });

    it('should handle errors during charging', async () => {
      const errorObj = new Error('Charge error');
      (fakeStripe.paymentIntents.create as jest.Mock).mockRejectedValue(
        errorObj,
      );
      (fakeStripe.customers.retrieve as jest.Mock).mockResolvedValue({
        invoice_settings: { default_payment_method: 'pm_123' },
      });

      await expect(
        stripeService.chargeCustomer(
          'cus_123',
          'user123',
          789,
          10.5,
          'usd',
          'pm_123',
        ),
      ).rejects.toThrow(HttpException);
    });
  });

  describe('updatePaymentMethod', () => {
    it('should update payment method successfully', async () => {
      (fakeStripe.paymentMethods.attach as jest.Mock).mockResolvedValue({});
      (fakeStripe.customers.update as jest.Mock).mockResolvedValue({});

      await expect(
        stripeService.updatePaymentMethod('cus_123', 'pm_123'),
      ).resolves.toBeUndefined();
      expect(fakeStripe.paymentMethods.attach).toHaveBeenCalledWith('pm_123', {
        customer: 'cus_123',
      });
      expect(fakeStripe.customers.update).toHaveBeenCalledWith('cus_123', {
        invoice_settings: { default_payment_method: 'pm_123' },
      });
    });

    it('should handle errors during payment method update', async () => {
      const errorObj = new Error('Update error');
      (fakeStripe.paymentMethods.attach as jest.Mock).mockRejectedValue(
        errorObj,
      );

      await expect(
        stripeService.updatePaymentMethod('cus_123', 'pm_123'),
      ).rejects.toThrow(HttpException);
    });
  });
});
