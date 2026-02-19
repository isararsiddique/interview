import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Logger,
  Req,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { SubscriptionService } from './subscription.service';

@Controller('billing')
@UseGuards(JwtAuthGuard)
export class BillingController {
  private readonly logger = new Logger(BillingController.name);

  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Post('portal')
  @HttpCode(HttpStatus.OK)
  async createPortalSession(@Req() req: any) {
    const userId = req.user._id;
    this.logger.log(`Creating customer portal session for user ${userId}`);

    const portalUrl = await this.subscriptionService.getCustomerPortalUrl(userId);

    if (!portalUrl) {
      return { url: null, message: 'No active subscription found' };
    }

    return { url: portalUrl };
  }

  @Get('portal')
  async getPortalUrl(@Req() req: any) {
    const userId = req.user._id;
    this.logger.log(`Getting customer portal URL for user ${userId}`);

    const portalUrl = await this.subscriptionService.getCustomerPortalUrl(userId);

    return { url: portalUrl };
  }

  @Get('summary')
  async getBillingSummary(@Req() req: any) {
    const userId = req.user._id;
    this.logger.log(`Getting billing summary for user ${userId}`);

    const subscription = await this.subscriptionService.getSubscriptionByUserId(userId);
    if (!subscription) {
      return {
        subscription: null,
        nextBilling: null,
        status: 'no_subscription',
      };
    }

    return {
      subscription: {
        id: subscription._id,
        plan: subscription.plan,
        status: subscription.status,
        currentPeriodStart: subscription.currentPeriodStart,
        currentPeriodEnd: subscription.currentPeriodEnd,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
        amount: subscription.unitAmount,
        currency: subscription.currency,
        billingCycle: subscription.billingCycle,
        trialEnd: subscription.trialEnd,
        daysUntilRenewal: (subscription as any).getDaysUntilRenewal(),
      },
      nextBilling: subscription.currentPeriodEnd
        ? {
            date: subscription.currentPeriodEnd,
            amount: subscription.unitAmount,
            currency: subscription.currency,
          }
        : null,
      status: subscription.status,
    };
  }
}
