import { Test, TestingModule } from '@nestjs/testing';
import { SupabaseModule } from '../supabase/supabase.module';
import { PaymentController } from './payment.controller';
import { PaymentModule } from './payment.module';
import { PaymentService } from './payment.service';

describe('PaymentModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [SupabaseModule, PaymentModule],
    }).compile();
  });

  it('should provide PaymentService', () => {
    const paymentService = module.get<PaymentService>(PaymentService);
    expect(paymentService).toBeDefined();
  });

  it('should provide PaymentController', () => {
    const paymentController = module.get<PaymentController>(PaymentController);
    expect(paymentController).toBeDefined();
  });
});
