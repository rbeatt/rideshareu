import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PaymentType } from '../enum/payment.enum';
import { CreatePendingPaymentDto, GetPaymentsDto } from './payment.dto';

describe('Payment DTOs', () => {
  describe('CreatePendingPaymentDto', () => {
    it('should validate a correct DTO', async () => {
      const dto = plainToInstance(CreatePendingPaymentDto, {
        userId: 'user123',
        commuteId: 123,
      });
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail if userId is missing', async () => {
      const dto = plainToInstance(CreatePendingPaymentDto, {
        commuteId: 123,
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('userId');
    });

    it('should fail if commuteId is not a number', async () => {
      const dto = plainToInstance(CreatePendingPaymentDto, {
        userId: 'user123',
        commuteId: 'not-a-number',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('commuteId');
    });
  });

  describe('GetPaymentsDto', () => {
    it('should validate a correct DTO', async () => {
      const dto = plainToInstance(GetPaymentsDto, {
        userId: 'user123',
        type: PaymentType.PAYER,
      });
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail if userId is missing', async () => {
      const dto = plainToInstance(GetPaymentsDto, {
        type: PaymentType.PAYER,
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('userId');
    });

    it('should fail if type is not a valid enum', async () => {
      const dto = plainToInstance(GetPaymentsDto, {
        userId: 'user123',
        type: 'INVALID',
      });
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('type');
    });
  });
});
