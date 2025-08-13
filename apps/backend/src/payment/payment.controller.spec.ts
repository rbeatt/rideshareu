import { CreatePendingPaymentDto, GetPaymentsDto } from '../dto/payment.dto';
import { PaymentType } from '../enum/payment.enum';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';

describe('PaymentController', () => {
  let paymentController: PaymentController;
  let paymentService: Partial<PaymentService>;

  beforeEach(() => {
    paymentService = {
      getPayments: jest.fn(),
      createPendingPayment: jest.fn(),
    };

    paymentController = new PaymentController(paymentService as PaymentService);
  });

  describe('getPayments', () => {
    it('should return payments retrieved successfully', async () => {
      const query: GetPaymentsDto = {
        userId: 'user123',
        type: PaymentType.PAYER,
      };

      const fakePayments = [{ payment_id: 1, amount: 5000 }];
      (paymentService.getPayments as jest.Mock).mockResolvedValue(fakePayments);

      const result = await paymentController.getPayments(query);
      expect(result).toEqual({
        message: 'Payments retrieved successfully',
        payments: fakePayments,
      });
      expect(paymentService.getPayments).toHaveBeenCalledWith(
        query.userId,
        query.type,
      );
    });
  });

  describe('createPendingPayment', () => {
    it('should create a pending payment and return success message', async () => {
      const createDto: CreatePendingPaymentDto = {
        userId: 'user123',
        commuteId: 456,
      };

      const fakePayment = {
        paymentId: 1,
        user_id: 'user123',
        commute_id: 456,
        payment_status: 'PENDING',
      };
      (paymentService.createPendingPayment as jest.Mock).mockResolvedValue(
        fakePayment,
      );

      const result = await paymentController.createPendingPayment(createDto);
      expect(result).toEqual({
        message: 'Pending payment created successfully',
        payment: fakePayment,
      });
      expect(paymentService.createPendingPayment).toHaveBeenCalledWith(
        createDto.userId,
        createDto.commuteId,
      );
    });
  });
});
