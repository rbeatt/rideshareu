import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { PaymentType } from '../enum/payment.enum';

export class CreatePendingPaymentDto {
  @ApiProperty({ description: 'User ID for whom the payment is being created' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ description: 'Commute ID associated with the payment' })
  @IsNumber()
  commuteId: number;
}

export class GetPaymentsDto {
  @ApiProperty({ description: 'User ID to fetch payments for' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    description: 'Type of payments to retrieve',
    enum: PaymentType,
  })
  @IsEnum(PaymentType)
  type: PaymentType;
}
