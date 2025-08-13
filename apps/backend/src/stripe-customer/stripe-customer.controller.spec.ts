import {
  GetStripeCustomerDto,
  UpdateStripePaymentMethodDto,
} from '../dto/stripe-customer.dto';
import { StripeCustomerController } from './stripe-customer.controller';
import { StripeCustomerService } from './stripe-customer.service';

describe('StripeCustomerController', () => {
  let stripeCustomerController: StripeCustomerController;
  let stripeCustomerService: Partial<StripeCustomerService>;

  beforeEach(() => {
    stripeCustomerService = {
      getStripeCustomerId: jest.fn(),
      updatePaymentMethod: jest.fn(),
    };

    stripeCustomerController = new StripeCustomerController(
      stripeCustomerService as StripeCustomerService,
    );
  });

  describe('getStripeCustomerId', () => {
    it('should return stripe customer id successfully', async () => {
      (
        stripeCustomerService.getStripeCustomerId as jest.Mock
      ).mockResolvedValue('cus_123');
      const dto: GetStripeCustomerDto = { userId: 'user123' };
      const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

      await stripeCustomerController.getStripeCustomerId(dto, res as any);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ stripeCustomerId: 'cus_123' });
      expect(stripeCustomerService.getStripeCustomerId).toHaveBeenCalledWith(
        'user123',
      );
    });
  });

  describe('updatePaymentMethod', () => {
    it('should update payment method successfully', async () => {
      (
        stripeCustomerService.updatePaymentMethod as jest.Mock
      ).mockResolvedValue(undefined);
      const dto: UpdateStripePaymentMethodDto = {
        userId: 'user123',
        paymentMethodId: 'pm_new',
      };
      const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

      await stripeCustomerController.updatePaymentMethod(dto, res as any);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Payment method updated successfully',
      });
      expect(stripeCustomerService.updatePaymentMethod).toHaveBeenCalledWith(
        'user123',
        'pm_new',
      );
    });
  });
});
