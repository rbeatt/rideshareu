import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import {
  GetStripeCustomerDto,
  UpdateStripePaymentMethodDto,
} from '../dto/stripe-customer.dto';
import { StripeCustomerService } from './stripe-customer.service';

@ApiTags('Stripe Customer')
@Controller('stripe-customer')
export class StripeCustomerController {
  constructor(private readonly stripeCustomerService: StripeCustomerService) {}

  @Get('stripe-customer-id')
  @ApiOperation({ summary: 'Retrieve the Stripe customer ID for a user' })
  @ApiQuery({
    name: 'userId',
    type: String,
    description: 'User ID to fetch Stripe customer',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved Stripe customer ID.',
    schema: { example: { stripeCustomerId: 'cus_example123456' } },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to retrieve Stripe customer ID.',
      },
    },
  })
  async getStripeCustomerId(
    @Query() query: GetStripeCustomerDto,
    @Res() res: Response,
  ) {
    try {
      const stripeCustomerId =
        await this.stripeCustomerService.getStripeCustomerId(query.userId);
      return res.status(HttpStatus.OK).json({ stripeCustomerId });
    } catch (error) {
      console.error('Error in getStripeCustomerId controller:', error);
      throw error;
    }
  }

  @Put('update-payment-method')
  @ApiOperation({ summary: 'Update the payment method for a Stripe customer' })
  @ApiBody({ type: UpdateStripePaymentMethodDto })
  @ApiResponse({
    status: 200,
    description: 'Payment method updated successfully.',
    schema: { example: { message: 'Payment method updated successfully' } },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to update payment method.',
      },
    },
  })
  async updatePaymentMethod(
    @Body() updateDto: UpdateStripePaymentMethodDto,
    @Res() res: Response,
  ) {
    try {
      await this.stripeCustomerService.updatePaymentMethod(
        updateDto.userId,
        updateDto.paymentMethodId,
      );
      return res
        .status(HttpStatus.OK)
        .json({ message: 'Payment method updated successfully' });
    } catch (error) {
      console.error('Error in updatePaymentMethod controller:', error);
      throw error;
    }
  }
}
