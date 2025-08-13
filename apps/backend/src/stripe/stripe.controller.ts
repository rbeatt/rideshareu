import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ChargeCustomerDto, CreateSetupSessionDto } from '../dto/stripe.dto';
import { StripeService } from './stripe.service';

@ApiTags('Stripe')
@Controller('stripe')
export class StripeController {
  constructor(private readonly stripeService: StripeService) {}

  @Post('create-setup-session')
  @ApiOperation({
    summary: 'Create a setup intent session for a Stripe customer',
  })
  @ApiBody({ type: CreateSetupSessionDto })
  @ApiResponse({
    status: 200,
    description: 'Setup session created successfully',
    schema: {
      example: { checkoutUrl: 'https://checkout.stripe.com/pay/cs_test_123' },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Error creating setup session',
  })
  async createSetupSession(
    @Body() createSetupSessionDto: CreateSetupSessionDto,
  ) {
    const { userId, commuteId, stripeCustomerId, successUrl, cancelUrl } =
      createSetupSessionDto;
    const session = await this.stripeService.createSetupIntentSession(
      userId,
      commuteId,
      stripeCustomerId,
      successUrl,
      cancelUrl,
    );
    return { checkoutUrl: session.url };
  }

  @Post('charge-customer')
  @ApiOperation({ summary: 'Charge a Stripe customer' })
  @ApiBody({ type: ChargeCustomerDto })
  @ApiResponse({
    status: 200,
    description: 'Customer charged successfully',
    schema: {
      example: {
        paymentIntent: {
          id: 'pi_123',
          amount: 1050,
          currency: 'usd',
          status: 'succeeded',
        },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Error charging customer',
  })
  async chargeCustomer(@Body() chargeCustomerDto: ChargeCustomerDto) {
    const { customerId, userId, commuteId, amount, currency, paymentMethodId } =
      chargeCustomerDto;
    const paymentIntent = await this.stripeService.chargeCustomer(
      customerId,
      userId,
      commuteId,
      amount,
      currency,
      paymentMethodId,
    );
    return { paymentIntent };
  }
}
