import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import {
  GetStripeCustomerDto,
  UpdateStripePaymentMethodDto,
} from './stripe-customer.dto';

describe('Stripe Customer DTOs', () => {
  describe('GetStripeCustomerDto', () => {
    it('should validate a correct DTO', async () => {
      const dto = plainToInstance(GetStripeCustomerDto, { userId: 'user123' });
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });
    it('should fail if userId is missing', async () => {
      const dto = plainToInstance(GetStripeCustomerDto, {});
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('UpdateStripePaymentMethodDto', () => {
    it('should validate a correct DTO', async () => {
      const dto = plainToInstance(UpdateStripePaymentMethodDto, {
        userId: 'user123',
        paymentMethodId: 'pm_123',
      });
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });
    it('should fail if any required field is missing', async () => {
      const dto = plainToInstance(UpdateStripePaymentMethodDto, {
        userId: 'user123',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});
