import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

export class CreateSetupSessionDto {
  @ApiProperty({ description: 'User ID for the customer' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    description: 'Commute ID associated with the setup session',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  commuteId?: number;

  @ApiProperty({
    description: 'Existing Stripe customer ID (if available)',
    required: false,
  })
  @IsOptional()
  @IsString()
  stripeCustomerId?: string;

  @ApiProperty({
    description: 'Success URL to redirect after successful setup session',
    example: 'https://example.com/success',
  })
  @IsString()
  @IsNotEmpty()
  @IsUrl({ require_tld: false })
  successUrl: string;

  @ApiProperty({
    description: 'Cancel URL to redirect if setup session is cancelled',
    example: 'https://example.com/cancel',
  })
  @IsString()
  @IsNotEmpty()
  @IsUrl({ require_tld: false })
  cancelUrl: string;
}

export class ChargeCustomerDto {
  @ApiProperty({ description: 'Stripe Customer ID', example: 'cus_ABC123' })
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @ApiProperty({ description: 'User ID associated with the charge' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ description: 'Commute ID for the charge', example: 123 })
  @IsNumber()
  commuteId: number;

  @ApiProperty({ description: 'Amount to charge (in dollars)', example: 10.5 })
  @IsNumber()
  amount: number;

  @ApiProperty({ description: 'Currency code', example: 'usd' })
  @IsString()
  @IsNotEmpty()
  currency: string;

  @ApiProperty({
    description: 'Payment Method ID, if provided',
    required: false,
  })
  @IsOptional()
  @IsString()
  paymentMethodId?: string;
}
