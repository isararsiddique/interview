import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Logger,
  Req,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { SubscriptionService, CreateCheckoutSessionDto, UpdateSubscriptionDto } from './subscription.service';
import { SubscriptionPlan, BillingCycle, SubscriptionDocument } from '../../database/schemas/subscription.schema';

export class CreateCheckoutDto {
  productId: string;
  successUrl?: string;
  cancelUrl?: string;
  trialDays?: number;
}

export class UpdatePlanDto {
  productId?: string;
  cancelAtPeriodEnd?: boolean;
  quantity?: number;
}

export class GetPlansQuery {
  billingCycle?: BillingCycle;
  active?: boolean;
}

@Controller('subscription')
export class SubscriptionController {
  private readonly logger = new Logger(SubscriptionController.name);

  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Get('current')
  @UseGuards(JwtAuthGuard)
  async getCurrentSubscription(@Req() req: any) {
    const userId = req.user._id;
    this.logger.log(`Getting current subscription for user ${userId}`);

    const subscription = await this.subscriptionService.getSubscriptionByUserId(userId);
    if (!subscription) {
      return {
        subscription: null,
        plan: SubscriptionPlan.FREE,
        status: 'active',
        usage: {
          aiResponsesUsed: 0,
          aiResponsesLimit: 5,
          charactersUsed: 0,
          charactersLimit: 100,
          conversationsUsed: 0,
          conversationsLimit: 10,
        },
        features: {
          hasUnlimitedResponses: false,
          hasLatestModels: false,
          hasConversationDashboard: false,
          hasPrioritySupport: false,
        },
      };
    }

    return {
      subscription,
      plan: subscription.plan,
      status: subscription.status,
      usage: {
        aiResponsesUsed: subscription.aiResponsesUsed,
        aiResponsesLimit: subscription.aiResponsesLimit,
        aiResponsesRemaining: (subscription as any).getRemainingResponses(),
        charactersUsed: subscription.charactersUsed,
        charactersLimit: subscription.charactersLimit,
        charactersRemaining: (subscription as any).getRemainingCharacters(),
        conversationsUsed: subscription.conversationsUsed,
        conversationsLimit: subscription.conversationsLimit,
      },
      features: {
        hasUnlimitedResponses: subscription.hasUnlimitedResponses,
        hasLatestModels: subscription.hasLatestModels,
        hasConversationDashboard: subscription.hasConversationDashboard,
        hasPrioritySupport: subscription.hasPrioritySupport,
        hasCustomIntegrations: subscription.hasCustomIntegrations,
        hasRoleBasedAccess: subscription.hasRoleBasedAccess,
        hasAdvancedAnalytics: subscription.hasAdvancedAnalytics,
        hasSingleSignOn: subscription.hasSingleSignOn,
        hasAdvancedSecurity: subscription.hasAdvancedSecurity,
        hasCentralizedBilling: subscription.hasCentralizedBilling,
        hasUsageReporting: subscription.hasUsageReporting,
      },
      billing: {
        currentPeriodStart: subscription.currentPeriodStart,
        currentPeriodEnd: subscription.currentPeriodEnd,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
        daysUntilRenewal: (subscription as any).getDaysUntilRenewal(),
        amount: subscription.unitAmount,
        currency: subscription.currency,
        billingCycle: subscription.billingCycle,
      },
    };
  }

  @Get('plans')
  async getAvailablePlans(@Query() query: GetPlansQuery) {
    this.logger.log('Getting available subscription plans');

    const plans = await this.subscriptionService.getAllPlans();
    let filteredPlans = plans;

    if (query.billingCycle) {
      filteredPlans = plans.filter((plan) => plan.billingCycle === query.billingCycle);
    }

    return {
      plans: filteredPlans.map((plan) => ({
        plan: plan.plan,
        billingCycle: plan.billingCycle,
        name: plan.metadata.name,
        description: plan.metadata.description,
        price: {
          amount: plan.price.unitAmount,
          currency: plan.price.currency,
          interval: plan.price.interval,
          formatted: new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: plan.price.currency.toUpperCase(),
          }).format(plan.price.unitAmount / 100),
        },
        features: plan.metadata.featuresListToDisplay,
        metadata: plan.metadata,
        productId: plan.price.productId,
        trialDays: plan.price.trialDays,
      })),
    };
  }

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async createCheckoutSession(
    @Req() req: any,
    @Body() dto: CreateCheckoutDto,
  ) {
    const userId = req.user._id.toString();
    this.logger.log(`Creating checkout session for user ${userId} with product ${dto.productId}`);

    const checkoutDto: CreateCheckoutSessionDto = {
      userId,
      productId: dto.productId,
      successUrl: dto.successUrl,
      trialDays: dto.trialDays,
    };

    const session = await this.subscriptionService.createCheckoutSession(checkoutDto);

    return {
      sessionId: session.sessionId,
      url: session.url,
      sessionUrl: session.url,
    };
  }

  @Post('cancel')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async cancelSubscription(
    @Req() req: any,
    @Body('immediately') immediately = false,
  ) {
    const userId = req.user._id.toString();
    this.logger.log(`Canceling subscription for user ${userId} (immediately: ${immediately})`);

    const subscription = await this.subscriptionService.cancelSubscription(userId, immediately);

    return {
      success: true,
      subscription,
      message: immediately
        ? 'Subscription canceled immediately'
        : 'Subscription will be canceled at the end of the current billing period',
    };
  }

  @Post('reactivate')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async reactivateSubscription(@Req() req: any) {
    const userId = req.user._id.toString();
    this.logger.log(`Reactivating subscription for user ${userId}`);

    const subscription = await this.subscriptionService.reactivateSubscription(userId);

    return {
      success: true,
      subscription,
      message: 'Subscription reactivated successfully',
    };
  }

  // ==================== USAGE & ANALYTICS ====================

  @Get('usage')
  @UseGuards(JwtAuthGuard)
  async getUsageStats(
    @Req() req: any,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const userId = req.user._id;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    const [currentSubscription, usageAnalytics] = await Promise.all([
      this.subscriptionService.getSubscriptionByUserId(userId),
      this.subscriptionService.getUsageAnalytics(userId, start, end),
    ]);

    return {
      currentUsage: currentSubscription
        ? {
            aiResponsesUsed: currentSubscription.aiResponsesUsed,
            aiResponsesLimit: currentSubscription.aiResponsesLimit,
            charactersUsed: currentSubscription.charactersUsed,
            charactersLimit: currentSubscription.charactersLimit,
            conversationsUsed: currentSubscription.conversationsUsed,
            conversationsLimit: currentSubscription.conversationsLimit,
            lastReset: currentSubscription.lastUsageReset,
            nextReset: currentSubscription.currentPeriodEnd,
          }
        : null,
      analytics: usageAnalytics,
      period: { start, end },
    };
  }

  // ==================== FEATURE CHECKS ====================

  @Get('features/:feature')
  @UseGuards(JwtAuthGuard)
  async checkFeatureAccess(@Req() req: any, @Param('feature') feature: string) {
    const userId = req.user._id;
    const subscription = await this.subscriptionService.getSubscriptionByUserId(userId);

    if (!subscription) {
      return { hasAccess: false, reason: 'No subscription found' };
    }

    const hasAccess = (subscription as any).hasFeature(feature);

    return {
      hasAccess,
      feature,
      plan: subscription.plan,
      status: subscription.status,
    };
  }

  @Get('usage-limit/:type')
  @UseGuards(JwtAuthGuard)
  async checkUsageLimit(
    @Req() req: any,
    @Param('type') type: string,
    @Query('quantity') quantity = 1,
    @Query('characters') characters = 0,
  ) {
    const userId = req.user._id;
    const canUse = await this.subscriptionService.checkUsageLimit(
      userId,
      type as any,
      parseInt(quantity.toString()),
      parseInt(characters.toString()),
    );

    const subscription = await this.subscriptionService.getSubscriptionByUserId(userId);

    return {
      canUse,
      type,
      currentUsage: subscription
        ? {
            aiResponsesUsed: subscription.aiResponsesUsed,
            aiResponsesLimit: subscription.aiResponsesLimit,
            charactersUsed: subscription.charactersUsed,
            charactersLimit: subscription.charactersLimit,
          }
        : null,
    };
  }
}
