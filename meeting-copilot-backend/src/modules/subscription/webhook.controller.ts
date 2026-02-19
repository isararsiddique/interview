import {
  Controller,
  Post,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  BadRequestException,
  Req,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';
import { SubscriptionService } from './subscription.service';

@Controller('webhooks')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(
    private readonly subscriptionService: SubscriptionService,
    private readonly configService: ConfigService,
  ) {}

  @Post('dodo')
  @HttpCode(HttpStatus.OK)
  async handleDodoWebhook(
    @Headers('webhook-id') webhookId: string,
    @Headers('webhook-signature') signature: string,
    @Headers('webhook-timestamp') timestamp: string,
    @Req() req: any,
  ) {
    this.logger.log('Received Dodo Payments webhook');

    if (!signature) {
      this.logger.error('Missing webhook signature header');
      throw new BadRequestException('Missing webhook signature');
    }

    const rawBody = req.body;
    if (!rawBody) {
      this.logger.error('Missing request body');
      throw new BadRequestException('Missing request body');
    }

    // Verify webhook signature
    const webhookKey = this.configService.get<string>('DODO_PAYMENTS_WEBHOOK_KEY');
    if (webhookKey) {
      const isValid = this.verifySignature(rawBody, signature, timestamp, webhookId, webhookKey);
      if (!isValid) {
        this.logger.error('Webhook signature verification failed');
        throw new BadRequestException('Invalid webhook signature');
      }
    }

    try {
      // Parse the body if it's a Buffer
      const payload = Buffer.isBuffer(rawBody) ? JSON.parse(rawBody.toString()) : rawBody;
      const eventType = payload.type;
      const eventData = payload.data;

      this.logger.log(`Processing Dodo webhook event: ${eventType}`);

      await this.subscriptionService.handleWebhookEvent(eventType, eventData);

      this.logger.log('Successfully processed Dodo webhook');
      return { received: true };
    } catch (error) {
      this.logger.error('Failed to process Dodo webhook:', error);
      throw new BadRequestException('Webhook processing failed');
    }
  }

  private verifySignature(
    body: any,
    signature: string,
    timestamp: string,
    webhookId: string,
    secret: string,
  ): boolean {
    try {
      const bodyStr = Buffer.isBuffer(body) ? body.toString() : JSON.stringify(body);
      const signedContent = `${webhookId}.${timestamp}.${bodyStr}`;

      // Dodo uses base64-encoded secret with 'whsec_' prefix
      const secretBytes = Buffer.from(secret.replace('whsec_', ''), 'base64');
      const computedSignature = createHmac('sha256', secretBytes)
        .update(signedContent)
        .digest('base64');

      // Signature header may contain multiple signatures separated by spaces
      const signatures = signature.split(' ');
      return signatures.some((sig) => {
        const sigValue = sig.startsWith('v1,') ? sig.slice(3) : sig;
        return sigValue === computedSignature;
      });
    } catch (error) {
      this.logger.error('Signature verification error:', error);
      return false;
    }
  }
}
