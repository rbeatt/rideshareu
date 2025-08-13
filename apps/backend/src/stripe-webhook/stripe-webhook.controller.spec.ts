import { Request, Response } from 'express';
import { StripeWebhookController } from './stripe-webhook.controller';
import { StripeWebhookService } from './stripe-webhook.service';

interface RequestWithRawBody extends Request {
  rawBody: Buffer;
}

describe('WebhookController', () => {
  let webhookController: StripeWebhookController;
  let stripeWebhookService: Partial<StripeWebhookService>;
  let req: Partial<RequestWithRawBody>;
  let res: Partial<Response>;

  beforeEach(() => {
    stripeWebhookService = {
      verifyWebhook: jest.fn(),
      processEvent: jest.fn().mockResolvedValue(undefined),
    };

    webhookController = new StripeWebhookController(
      stripeWebhookService as StripeWebhookService,
    );

    req = {
      rawBody: Buffer.from('{"example":"payload"}'),
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  it('should process a valid webhook and return { received: true }', async () => {
    const fakeEvent = { type: 'test.event', data: { object: {} } };
    (stripeWebhookService.verifyWebhook as jest.Mock).mockReturnValue(
      fakeEvent,
    );

    await webhookController.handleStripeWebhook(
      req as Request,
      res as Response,
      'dummy-signature',
    );

    expect(stripeWebhookService.verifyWebhook).toHaveBeenCalledWith(
      req.rawBody,
      'dummy-signature',
    );
    expect(stripeWebhookService.processEvent).toHaveBeenCalledWith(fakeEvent);
    expect(res.json).toHaveBeenCalledWith({ received: true });
  });

  it('should return 400 error if webhook verification fails', async () => {
    (stripeWebhookService.verifyWebhook as jest.Mock).mockImplementation(() => {
      throw new Error('Invalid signature');
    });

    await webhookController.handleStripeWebhook(
      req as Request,
      res as Response,
      'invalid-signature',
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Invalid webhook signature',
    });
  });
});
