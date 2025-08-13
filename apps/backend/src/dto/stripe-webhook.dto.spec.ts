import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { StripeWebhookResponseDto } from './stripe-webhook.dto';

describe('WebhookResponseDto', () => {
  it('should validate a correct DTO', async () => {
    const dto = plainToInstance(StripeWebhookResponseDto, { received: true });
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail validation when "received" is missing', async () => {
    const dto = plainToInstance(StripeWebhookResponseDto, {});
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
