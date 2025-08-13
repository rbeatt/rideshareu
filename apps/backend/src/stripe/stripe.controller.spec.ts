import { ChargeCustomerDto, CreateSetupSessionDto } from '../dto/stripe.dto';
import { StripeController } from './stripe.controller';
import { StripeService } from './stripe.service';

describe('StripeController', () => {
  let stripeController: StripeController;
  let stripeService: Partial<StripeService>;

  beforeEach(() => {
    stripeService = {
      createSetupIntentSession: jest.fn(),
      chargeCustomer: jest.fn(),
    };
    stripeController = new StripeController(stripeService as StripeService);
  });

  describe('createSetupSession', () => {
    it('should return a checkout URL on successful session creation', async () => {
      const dto: CreateSetupSessionDto = {
        userId: 'user123',
        commuteId: 456,
        stripeCustomerId: 'cus_123',
        successUrl: 'https://example.com/success',
        cancelUrl: 'https://example.com/cancel',
      };
      const fakeSession = { url: 'https://checkout.stripe.com/test' };
      (stripeService.createSetupIntentSession as jest.Mock).mockResolvedValue(
        fakeSession,
      );

      const result = await stripeController.createSetupSession(dto);
      expect(result).toEqual({ checkoutUrl: fakeSession.url });
      expect(stripeService.createSetupIntentSession).toHaveBeenCalledWith(
        dto.userId,
        dto.commuteId,
        dto.stripeCustomerId,
        dto.successUrl,
        dto.cancelUrl,
      );
    });
  });

  describe('chargeCustomer', () => {
    it('should return a paymentIntent on successful charge', async () => {
      const dto: ChargeCustomerDto = {
        customerId: 'cus_123',
        userId: 'user123',
        commuteId: 789,
        amount: 10.5,
        currency: 'usd',
        paymentMethodId: 'pm_123',
      };
      const fakePaymentIntent = {
        id: 'pi_123',
        amount: 1050,
        currency: 'usd',
        status: 'succeeded',
      };
      (stripeService.chargeCustomer as jest.Mock).mockResolvedValue(
        fakePaymentIntent,
      );

      const result = await stripeController.chargeCustomer(dto);
      expect(result).toEqual({ paymentIntent: fakePaymentIntent });
      expect(stripeService.chargeCustomer).toHaveBeenCalledWith(
        dto.customerId,
        dto.userId,
        dto.commuteId,
        dto.amount,
        dto.currency,
        dto.paymentMethodId,
      );
    });
  });
});
