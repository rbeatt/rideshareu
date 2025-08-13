import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ChargeCustomerDto, CreateSetupSessionDto } from './stripe.dto';

describe('Stripe DTOs', () => {
  describe('CreateSetupSessionDto', () => {
    it('should validate a correct DTO', async () => {
      const dto = plainToInstance(CreateSetupSessionDto, {
        userId: 'user123',
        commuteId: 456,
        stripeCustomerId: 'cus_ABC',
        successUrl: 'https://example.com/success',
        cancelUrl: 'https://example.com/cancel',
      });
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail if required fields are missing or invalid', async () => {
      const dto = plainToInstance(CreateSetupSessionDto, {
        userId: '',
        successUrl: 'not-a-url',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('ChargeCustomerDto', () => {
    it('should validate a correct DTO', async () => {
      const dto = plainToInstance(ChargeCustomerDto, {
        customerId: 'cus_ABC',
        userId: 'user123',
        commuteId: 789,
        amount: 10.5,
        currency: 'usd',
        paymentMethodId: 'pm_123',
      });
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail if required fields are missing or invalid', async () => {
      const dto = plainToInstance(ChargeCustomerDto, {
        customerId: '',
        amount: 'invalid',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});
