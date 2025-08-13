import {
  Controller,
  Headers,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { StripeWebhookResponseDto } from '../dto/stripe-webhook.dto';
import { StripeWebhookService } from './stripe-webhook.service';

@ApiTags('Stripe Webhook')
@Controller('stripe-webhook')
export class StripeWebhookController {
  constructor(private readonly stripeWebhookService: StripeWebhookService) {}

  @Post()
  @ApiOperation({ summary: 'Handle incoming Stripe webhook events' })
  @ApiHeader({
    name: 'stripe-signature',
    description: 'Signature used by Stripe to verify webhook authenticity',
  })
  @ApiResponse({
    status: 200,
    description: 'Webhook processed successfully',
    type: StripeWebhookResponseDto,
    schema: {
      example: { received: true },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid webhook signature',
    schema: {
      example: { error: 'Invalid webhook signature' },
    },
  })
  async handleStripeWebhook(
    @Req() req: Request,
    @Res() res: Response,
    @Headers('stripe-signature') signature: string,
  ) {
    const rawBody = req['rawBody'];
    let event;
    try {
      event = this.stripeWebhookService.verifyWebhook(rawBody, signature);
    } catch (error) {
      return res
        .status(HttpStatus.BAD_REQUEST)
        .json({ error: 'Invalid webhook signature' });
    }

    await this.stripeWebhookService.processEvent(event);
    return res.json({ received: true });
  }
}
