import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreatePendingPaymentDto, GetPaymentsDto } from '../dto/payment.dto';
import { PaymentService } from './payment.service';

@ApiTags('Payments')
@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Get('get-payments')
  @ApiOperation({
    summary: 'Get a list of payments made or received by a user',
  })
  @ApiQuery({
    name: 'userId',
    type: String,
    description: 'User ID to fetch payments for',
  })
  @ApiQuery({
    name: 'type',
    type: String,
    enum: ['PAYER', 'PAYEE', 'PENDING'],
    description:
      'The type of payments to retrieve (made, received, or pending)',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved payments',
    schema: {
      example: {
        message: 'Payments retrieved successfully',
        payments: [
          {
            paymentId: 1,
            amount: 5000,
            commuteId: 123,
            createdAt: '2025-02-27T12:34:56Z',
            firstName: 'John',
            lastName: 'Doe',
            paymentStatus: 'succeeded',
            startLocation: 'Main Street',
            universityName: 'University of Example',
          },
          {
            paymentId: 2,
            commuteId: 456,
            userId: 'user123',
            stripeCustomerId: 'cus_ABC',
            stripePaymentMethodId: 'pm_DEF',
            amount: 3000,
            paymentStatus: 'pending',
            firstName: 'Alice',
            lastName: 'Smith',
            startLocation: '2nd Street',
            universityName: 'University of Example',
            departureDateTime: '2025-02-27T14:00:00Z',
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to retrieve payments.',
      },
    },
  })
  async getPayments(@Query() query: GetPaymentsDto) {
    const payments = await this.paymentService.getPayments(
      query.userId,
      query.type,
    );
    return { message: 'Payments retrieved successfully', payments };
  }

  @Post('create-pending')
  @ApiOperation({ summary: 'Create pending payment record' })
  @ApiBody({ type: CreatePendingPaymentDto })
  @ApiResponse({
    status: 201,
    description: 'Pending payment created successfully',
    schema: {
      example: {
        message: 'Pending payment created successfully',
        payment: {
          paymentId: 2,
          commuteId: 456,
          userId: 'user123',
          stripeCustomerId: 'cus_ABC',
          stripePaymentMethodId: 'pm_DEF',
          amount: 3000,
          paymentStatus: 'pending',
          firstName: 'Alice',
          lastName: 'Smith',
          startLocation: '2nd Street',
          universityName: 'University of Example',
          departureDateTime: '2025-02-27T14:00:00Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to create pending payment',
  })
  async createPendingPayment(
    @Body() createPendingPaymentDto: CreatePendingPaymentDto,
  ) {
    const payment = await this.paymentService.createPendingPayment(
      createPendingPaymentDto.userId,
      createPendingPaymentDto.commuteId,
    );
    return { message: 'Pending payment created successfully', payment };
  }
}
