import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GetStripeCustomerDto {
  @ApiProperty({ description: 'User ID to fetch Stripe customer' })
  @IsString()
  @IsNotEmpty()
  userId: string;
}

export class UpdateStripePaymentMethodDto {
  @ApiProperty({ description: 'User ID to update the payment method for' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ description: 'New Stripe payment method ID' })
  @IsString()
  @IsNotEmpty()
  paymentMethodId: string;
}
