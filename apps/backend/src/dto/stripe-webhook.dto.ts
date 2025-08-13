import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsDefined } from 'class-validator';

export class StripeWebhookResponseDto {
  @ApiProperty({
    description:
      'Indicates that the webhook was received and processed successfully',
  })
  @IsBoolean()
  @IsDefined()
  received: boolean;
}
