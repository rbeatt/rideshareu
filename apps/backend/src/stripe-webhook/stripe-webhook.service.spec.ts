import { HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { EventGateway } from '../event/event.gateway';
import { PaymentService } from '../payment/payment.service';
import { StripeCustomerService } from '../stripe-customer/stripe-customer.service';
import { StripeWebhookService } from './stripe-webhook.service';

describe('StripeWebhookService', () => {
  let service: StripeWebhookService;
  let mockConfigService: Partial<ConfigService>;
  let mockPaymentService: Partial<PaymentService>;
  let mockStripeCustomerService: Partial<StripeCustomerService>;
  let mockGateway: Partial<EventGateway>;
  let fakeStripe: Partial<Stripe>;
  const dummyApiKey = 'sk_test_dummy';
  const dummyWebhookSecret = 'whsec_dummy';

  beforeEach(() => {
    mockConfigService = {
      get: jest.fn().mockImplementation((key: string) => {
        if (key === 'STRIPE_API_KEY_GLOBAL') return dummyApiKey;
        if (key === 'STRIPE_WEBHOOK_SECRET') return dummyWebhookSecret;
        return undefined;
      }),
    };
    mockPaymentService = {
      createPendingPayment: jest.fn().mockResolvedValue(null),
      updatePaymentWithIntent: jest.fn().mockResolvedValue(null),
    };
    mockStripeCustomerService = {
      getStripeCustomerId: jest.fn().mockResolvedValue('cus_existing'),
      createStripeCustomer: jest.fn().mockResolvedValue(null),
      updatePaymentMethod: jest.fn().mockResolvedValue(null),
    };
    mockGateway = {
      sendPaymentStatus: jest.fn(),
    };
    fakeStripe = {
      webhooks: {
        constructEvent: jest.fn(),
        constructEventAsync: jest.fn(),
        generateTestHeaderString: jest.fn(),
        generateTestHeaderStringAsync: jest.fn(),
        signature: 'dummy-signature',
      },
    } as unknown as Stripe;
    service = new StripeWebhookService(
      mockPaymentService as PaymentService,
      mockStripeCustomerService as StripeCustomerService,
      mockGateway as EventGateway,
      mockConfigService as ConfigService,
    );
    service['stripe'] = fakeStripe;
  });

  describe('verifyWebhook', () => {
    it('should return a Stripe event when verification passes', () => {
      const fakeEvent = {
        id: 'evt_123',
        type: 'test.event',
        data: { object: {} },
      };
      (fakeStripe.webhooks.constructEvent as jest.Mock).mockReturnValue(
        fakeEvent,
      );

      const rawBody = Buffer.from('{"test":"payload"}');
      const signature = 'dummy-signature';
      const event = service.verifyWebhook(rawBody, signature);
      expect(event).toEqual(fakeEvent);
      expect(fakeStripe.webhooks.constructEvent).toHaveBeenCalledWith(
        rawBody,
        signature,
        dummyWebhookSecret,
      );
    });

    it('should throw an HttpException when verification fails', () => {
      (fakeStripe.webhooks.constructEvent as jest.Mock).mockImplementation(
        () => {
          throw new Error('Invalid signature');
        },
      );
      const rawBody = Buffer.from('{"test":"payload"}');
      const signature = 'bad-signature';

      expect(() => service.verifyWebhook(rawBody, signature)).toThrowError(
        new HttpException('Invalid webhook signature', HttpStatus.BAD_REQUEST),
      );
    });
  });

  describe('getEventMetadata', () => {
    it('should extract metadata from event', () => {
      const fakeEvent = {
        data: {
          object: { metadata: { user_id: 'user123', commute_id: '456' } },
        },
      } as unknown as Stripe.Event;
      const metadata = service.getEventMetadata(fakeEvent);
      expect(metadata).toEqual({ userId: 'user123', commuteId: 456 });
    });

    it('should return undefined for missing commute_id', () => {
      const fakeEvent = {
        data: { object: { metadata: { user_id: 'user123' } } },
      } as unknown as Stripe.Event;
      const metadata = service.getEventMetadata(fakeEvent);
      expect(metadata).toEqual({ userId: 'user123', commuteId: undefined });
    });
  });

  describe('processEvent', () => {
    it('should process setup_intent.succeeded events', async () => {
      const fakeSetupIntent = {
        id: 'si_123',
        customer: 'cus_new',
        payment_method: 'pm_new',
        metadata: { user_id: 'user123', commute_id: '789' },
      };
      const fakeEvent = {
        type: 'setup_intent.succeeded',
        data: { object: fakeSetupIntent },
      } as unknown as Stripe.Event;

      const handleSetupIntentSpy = jest
        .spyOn<any, any>(service, 'handleSetupIntent')
        .mockResolvedValue(undefined);

      await service.processEvent(fakeEvent);
      expect(handleSetupIntentSpy).toHaveBeenCalledWith(
        fakeSetupIntent,
        'user123',
      );
    });

    it('should process payment_intent.succeeded events', async () => {
      const fakePaymentIntent = {
        id: 'pi_123',
        metadata: { user_id: 'user123', commute_id: '789' },
      };
      const fakeEvent = {
        type: 'payment_intent.succeeded',
        data: { object: fakePaymentIntent },
      } as unknown as Stripe.Event;

      const handlePaymentIntentSpy = jest
        .spyOn<any, any>(service, 'handlePaymentIntent')
        .mockResolvedValue(undefined);

      await service.processEvent(fakeEvent);
      expect(handlePaymentIntentSpy).toHaveBeenCalledWith(
        fakePaymentIntent,
        'user123',
        'payment_intent.succeeded',
      );
    });

    it('should warn on unhandled event types', async () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const fakeEvent = {
        type: 'unknown.event',
        data: { object: {} },
      } as unknown as Stripe.Event;

      await service.processEvent(fakeEvent);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        'Unhandled event type: unknown.event',
      );
      consoleWarnSpy.mockRestore();
    });
  });
});
