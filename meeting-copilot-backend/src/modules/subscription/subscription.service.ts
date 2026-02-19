import { Injectable, Logger, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import DodoPayments from 'dodopayments';
import {
  Subscription,
  SubscriptionDocument,
  SubscriptionPlan,
  SubscriptionStatus,
  BillingCycle,
} from '../../database/schemas/subscription.schema';
import {
  UsageRecord,
  UsageRecordDocument,
  UsageType,
  UsageModel,
} from '../../database/schemas/usage.schema';
import { User, UserDocument } from '../../database/schemas/user.schema';
import {
  getPlanConfig,
  getPlanByProductId,
  DODO_PRICING_PLANS,
} from '../../config/dodo-plans.config';
import { PlanConfig } from '../../config/dodo.config';

export interface CreateCheckoutSessionDto {
  userId: string;
  productId: string;
  successUrl?: string;
  cancelUrl?: string;
  trialDays?: number;
}

export interface UpdateSubscriptionDto {
  productId?: string;
  cancelAtPeriodEnd?: boolean;
  quantity?: number;
}

export interface UsageTrackingDto {
  userId: string;
  type: UsageType;
  model?: UsageModel;
  quantity?: number;
  inputTokens?: number;
  outputTokens?: number;
  characters?: number;
  duration?: number;
  cost?: number;
  sessionId?: string;
  requestId?: string;
  provider?: string;
  feature?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);
  private dodo: DodoPayments;

  constructor(
    @InjectModel(Subscription.name) private subscriptionModel: Model<SubscriptionDocument>,
    @InjectModel(UsageRecord.name) private usageRecordModel: Model<UsageRecordDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('DODO_PAYMENTS_API_KEY');
    if (!apiKey) {
      this.logger.warn('DODO_PAYMENTS_API_KEY is not configured. Payment features will not work.');
    }
    this.dodo = new DodoPayments({
      bearerToken: apiKey,
      environment: this.configService.get<string>('NODE_ENV') === 'production' ? 'live_mode' : 'test_mode',
    });
  }

  // ==================== CUSTOMER MANAGEMENT ====================

  async createDodoCustomer(userId: string): Promise<string> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if customer already exists in our database
    const existingSubscription = await this.subscriptionModel.findOne({ userId });
    if (existingSubscription?.dodoCustomerId) {
      return existingSubscription.dodoCustomerId;
    }

    try {
      const customer = await this.dodo.customers.create({
        email: user.email,
        name: user.name || user.profile?.firstName || user.email,
        metadata: {
          userId: userId,
          source: 'meeting_copilot_app',
        },
      });

      this.logger.log(`Created Dodo customer ${customer.customer_id} for user ${userId}`);

      // Ensure subscription record exists
      await this.ensureSubscriptionRecord(userId, customer.customer_id);

      return customer.customer_id;
    } catch (error) {
      this.logger.error(`Failed to create Dodo customer for user ${userId}:`, error);
      throw new BadRequestException('Failed to create customer');
    }
  }

  private async ensureSubscriptionRecord(userId: string, dodoCustomerId: string): Promise<void> {
    const existingUserSub = await this.subscriptionModel.findOne({ userId });
    if (existingUserSub) {
      if (!existingUserSub.dodoCustomerId) {
        existingUserSub.dodoCustomerId = dodoCustomerId;
        await existingUserSub.save();
      }
      return;
    }

    const existingCustomerSub = await this.subscriptionModel.findOne({ dodoCustomerId });
    if (existingCustomerSub) {
      return;
    }

    try {
      const newSubscription = new this.subscriptionModel({
        userId: new Types.ObjectId(userId),
        dodoCustomerId,
        plan: SubscriptionPlan.FREE,
        status: SubscriptionStatus.ACTIVE,
        billingCycle: BillingCycle.MONTHLY,
        aiResponsesLimit: 5,
        charactersLimit: 100,
        conversationsLimit: null,
        hasUnlimitedResponses: false,
        hasLatestModels: false,
        hasConversationsDashboard: false,
        hasAdvancedSummaries: false,
        hasPrioritySupport: false,
        hasCustomIntegrations: false,
        hasUserProvisioning: false,
        hasAdvancedAnalytics: false,
        hasSingleSignOn: false,
        hasAdvancedSecurity: false,
        hasCentralizedBilling: false,
        hasUsageReporting: false,
        aiResponsesUsed: 0,
        charactersUsed: 0,
        conversationsUsed: 0,
        quantity: 1,
      });
      await newSubscription.save();
      this.logger.log(`Created subscription record for Dodo customer ${dodoCustomerId}`);
    } catch (error) {
      if (error.code === 11000) {
        return; // Race condition, record already exists
      }
      throw error;
    }
  }

  async getOrCreateCustomer(userId: string): Promise<string> {
    const subscription = await this.subscriptionModel.findOne({ userId });
    if (subscription?.dodoCustomerId) {
      return subscription.dodoCustomerId;
    }
    return this.createDodoCustomer(userId);
  }

  // ==================== CHECKOUT SESSION ====================

  async createCheckoutSession(dto: CreateCheckoutSessionDto) {
    const { userId, productId, successUrl, trialDays } = dto;

    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Find plan config by product ID
    const planConfig = getPlanByProductId(productId);
    if (!planConfig) {
      throw new BadRequestException('Invalid product ID');
    }

    try {
      const customerId = await this.getOrCreateCustomer(userId);

      const sessionParams: any = {
        product_cart: [
          {
            product_id: productId,
            quantity: 1,
          },
        ],
        customer: {
          customer_id: customerId,
        },
        return_url: successUrl || this.configService.get<string>('DODO_RETURN_URL') || 'http://localhost:3002/dashboard?success=true',
        metadata: {
          userId,
          plan: planConfig.plan,
          billingCycle: planConfig.billingCycle,
        },
      };

      if (trialDays && trialDays > 0) {
        sessionParams.subscription_data = {
          trial_period_days: trialDays,
        };
      } else if (planConfig.price.trialDays) {
        sessionParams.subscription_data = {
          trial_period_days: planConfig.price.trialDays,
        };
      }

      const session = await this.dodo.checkoutSessions.create(sessionParams);

      this.logger.log(`Created Dodo checkout session ${session.session_id} for user ${userId}`);
      return {
        sessionId: session.session_id,
        url: session.checkout_url,
      };
    } catch (error) {
      this.logger.error(`Failed to create checkout session for user ${userId}:`, error);
      throw new BadRequestException('Failed to create checkout session');
    }
  }

  // ==================== SUBSCRIPTION MANAGEMENT ====================

  async cancelSubscription(userId: string, immediately = false): Promise<SubscriptionDocument> {
    const subscription = await this.subscriptionModel.findOne({ userId: new Types.ObjectId(userId) });
    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    if (!subscription.dodoSubscriptionId) {
      throw new BadRequestException('No Dodo subscription found');
    }

    try {
      if (immediately) {
        // Cancel immediately via Dodo API
        await this.dodo.subscriptions.update(subscription.dodoSubscriptionId, {
          status: 'cancelled',
        });
        subscription.status = SubscriptionStatus.CANCELED;
        subscription.canceledAt = new Date();
      } else {
        // Mark to cancel at period end (handled locally since Dodo doesn't have this natively)
        subscription.cancelAtPeriodEnd = true;
      }

      await subscription.save();
      this.logger.log(`Canceled subscription ${subscription._id} for user ${userId}`);
      return subscription;
    } catch (error) {
      this.logger.error(`Failed to cancel subscription for user ${userId}:`, error);
      throw new BadRequestException('Failed to cancel subscription');
    }
  }

  async reactivateSubscription(userId: string): Promise<SubscriptionDocument> {
    const subscription = await this.subscriptionModel.findOne({ userId: new Types.ObjectId(userId) });
    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    subscription.cancelAtPeriodEnd = false;
    subscription.cancelAt = undefined;
    await subscription.save();

    this.logger.log(`Reactivated subscription ${subscription._id} for user ${userId}`);
    return subscription;
  }

  // ==================== USAGE TRACKING ====================

  async trackUsage(dto: UsageTrackingDto): Promise<UsageRecordDocument> {
    const subscription = await this.subscriptionModel.findOne({ userId: new Types.ObjectId(dto.userId) });
    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    const usageRecord = new this.usageRecordModel({
      userId: new Types.ObjectId(dto.userId),
      subscriptionId: subscription._id,
      sessionId: dto.sessionId ? new Types.ObjectId(dto.sessionId) : undefined,
      type: dto.type,
      model: dto.model,
      quantity: dto.quantity || 1,
      inputTokens: dto.inputTokens || 0,
      outputTokens: dto.outputTokens || 0,
      totalTokens: (dto.inputTokens || 0) + (dto.outputTokens || 0),
      characters: dto.characters || 0,
      duration: dto.duration || 0,
      cost: dto.cost || 0,
      requestId: dto.requestId,
      provider: dto.provider,
      feature: dto.feature,
      metadata: dto.metadata || {},
      isPremium: subscription.plan !== SubscriptionPlan.FREE,
      billingPeriodId: this.getBillingPeriodId(subscription),
      billingDate: subscription.currentPeriodEnd,
    });

    await usageRecord.save();
    await this.updateUsageCounters(subscription, dto);

    this.logger.debug(`Tracked usage for user ${dto.userId}: ${dto.type}`);
    return usageRecord;
  }

  private async updateUsageCounters(subscription: SubscriptionDocument, usage: UsageTrackingDto): Promise<void> {
    const updateData: any = {};

    switch (usage.type) {
      case UsageType.AI_RESPONSE:
        updateData.aiResponsesUsed = subscription.aiResponsesUsed + (usage.quantity || 1);
        break;
      case UsageType.CONVERSATION:
        updateData.conversationsUsed = subscription.conversationsUsed + (usage.quantity || 1);
        break;
    }

    if (usage.characters) {
      updateData.charactersUsed = subscription.charactersUsed + usage.characters;
    }

    if (Object.keys(updateData).length > 0) {
      await this.subscriptionModel.updateOne({ _id: subscription._id }, updateData);
    }
  }

  async checkUsageLimit(userId: string, type: UsageType, quantity = 1, characters = 0): Promise<boolean> {
    const subscription = await this.subscriptionModel.findOne({ userId: new Types.ObjectId(userId) });
    if (!subscription) {
      return false;
    }

    switch (type) {
      case UsageType.AI_RESPONSE:
        return (subscription as any).canUseAI();
      case UsageType.CONVERSATION:
        if (subscription.conversationsLimit) {
          return subscription.conversationsUsed + quantity <= subscription.conversationsLimit;
        }
        return true;
      default:
        if (characters > 0) {
          return (subscription as any).canUseCharacters(characters);
        }
        return true;
    }
  }

  // ==================== WEBHOOK HANDLING ====================

  async handleWebhookEvent(eventType: string, data: any): Promise<void> {
    this.logger.log(`Processing Dodo webhook event: ${eventType}`);

    try {
      switch (eventType) {
        case 'subscription.active':
          await this.handleSubscriptionActive(data);
          break;
        case 'subscription.updated':
          await this.handleSubscriptionUpdated(data);
          break;
        case 'subscription.on_hold':
          await this.handleSubscriptionOnHold(data);
          break;
        case 'subscription.failed':
          await this.handleSubscriptionFailed(data);
          break;
        case 'subscription.renewed':
          await this.handleSubscriptionRenewed(data);
          break;
        case 'subscription.cancelled':
          await this.handleSubscriptionCancelled(data);
          break;
        case 'subscription.expired':
          await this.handleSubscriptionExpired(data);
          break;
        case 'subscription.plan_changed':
          await this.handleSubscriptionPlanChanged(data);
          break;
        case 'payment.succeeded':
          await this.handlePaymentSucceeded(data);
          break;
        case 'payment.failed':
          await this.handlePaymentFailed(data);
          break;
        default:
          this.logger.log(`Unhandled webhook event type: ${eventType}`);
      }
    } catch (error) {
      this.logger.error(`Error processing webhook ${eventType}:`, error);
      throw error;
    }
  }

  private async handleSubscriptionActive(data: any): Promise<void> {
    const subscriptionId = data.subscription_id;
    const customerId = data.customer?.customer_id || data.customer_id;
    const productId = data.product_id;

    if (!customerId) {
      this.logger.warn('No customer ID in subscription.active webhook');
      return;
    }

    let subscription = await this.subscriptionModel.findOne({ dodoSubscriptionId: subscriptionId });
    if (!subscription) {
      subscription = await this.subscriptionModel.findOne({ dodoCustomerId: customerId });
    }

    if (!subscription) {
      // Try to find by metadata userId
      const userId = data.metadata?.userId;
      if (userId) {
        subscription = await this.subscriptionModel.findOne({ userId: new Types.ObjectId(userId) });
      }
    }

    if (!subscription) {
      this.logger.warn(`No subscription record found for Dodo subscription ${subscriptionId}`);
      return;
    }

    const planConfig = productId ? getPlanByProductId(productId) : null;

    subscription.dodoSubscriptionId = subscriptionId;
    subscription.status = SubscriptionStatus.ACTIVE;

    if (planConfig) {
      Object.assign(subscription, planConfig.features);
      subscription.plan = planConfig.plan;
      subscription.billingCycle = planConfig.billingCycle;
      subscription.dodoProductId = productId;
      subscription.unitAmount = planConfig.price.unitAmount;
    }

    if (data.current_period_start) {
      subscription.currentPeriodStart = new Date(data.current_period_start);
    }
    if (data.current_period_end) {
      subscription.currentPeriodEnd = new Date(data.current_period_end);
    }
    if (data.trial_end) {
      subscription.trialEnd = new Date(data.trial_end);
    }

    await subscription.save();
    this.logger.log(`Subscription ${subscription._id} activated from webhook`);
  }

  private async handleSubscriptionUpdated(data: any): Promise<void> {
    const subscriptionId = data.subscription_id;
    const subscription = await this.subscriptionModel.findOne({ dodoSubscriptionId: subscriptionId });

    if (!subscription) {
      this.logger.warn(`Subscription not found for Dodo ID: ${subscriptionId}`);
      return;
    }

    if (data.status) {
      subscription.status = this.mapDodoStatus(data.status);
    }
    if (data.current_period_start) {
      subscription.currentPeriodStart = new Date(data.current_period_start);
    }
    if (data.current_period_end) {
      subscription.currentPeriodEnd = new Date(data.current_period_end);
    }

    await subscription.save();
    this.logger.log(`Subscription ${subscription._id} updated from webhook`);
  }

  private async handleSubscriptionOnHold(data: any): Promise<void> {
    const subscriptionId = data.subscription_id;
    const subscription = await this.subscriptionModel.findOne({ dodoSubscriptionId: subscriptionId });

    if (!subscription) {
      this.logger.warn(`Subscription not found for Dodo ID: ${subscriptionId}`);
      return;
    }

    subscription.status = SubscriptionStatus.ON_HOLD;
    await subscription.save();
    this.logger.log(`Subscription ${subscription._id} put on hold`);
  }

  private async handleSubscriptionFailed(data: any): Promise<void> {
    const subscriptionId = data.subscription_id;
    const subscription = await this.subscriptionModel.findOne({ dodoSubscriptionId: subscriptionId });

    if (!subscription) {
      this.logger.warn(`Subscription not found for Dodo ID: ${subscriptionId}`);
      return;
    }

    subscription.status = SubscriptionStatus.FAILED;
    await subscription.save();
    this.logger.log(`Subscription ${subscription._id} failed`);
  }

  private async handleSubscriptionRenewed(data: any): Promise<void> {
    const subscriptionId = data.subscription_id;
    const subscription = await this.subscriptionModel.findOne({ dodoSubscriptionId: subscriptionId });

    if (!subscription) {
      this.logger.warn(`Subscription not found for Dodo ID: ${subscriptionId}`);
      return;
    }

    subscription.status = SubscriptionStatus.ACTIVE;
    if (data.current_period_start) {
      subscription.currentPeriodStart = new Date(data.current_period_start);
    }
    if (data.current_period_end) {
      subscription.currentPeriodEnd = new Date(data.current_period_end);
    }

    // Reset usage counters on renewal
    subscription.aiResponsesUsed = 0;
    subscription.charactersUsed = 0;
    subscription.conversationsUsed = 0;
    subscription.lastUsageReset = new Date();

    // Handle cancel at period end
    if (subscription.cancelAtPeriodEnd) {
      subscription.status = SubscriptionStatus.CANCELED;
      subscription.canceledAt = new Date();
      subscription.cancelAtPeriodEnd = false;
      // Cancel in Dodo
      try {
        await this.dodo.subscriptions.update(subscriptionId, { status: 'cancelled' });
      } catch (e) {
        this.logger.error(`Failed to cancel subscription in Dodo: ${e.message}`);
      }
    }

    await subscription.save();
    this.logger.log(`Subscription ${subscription._id} renewed`);
  }

  private async handleSubscriptionCancelled(data: any): Promise<void> {
    const subscriptionId = data.subscription_id;
    const subscription = await this.subscriptionModel.findOne({ dodoSubscriptionId: subscriptionId });

    if (!subscription) {
      this.logger.warn(`Subscription not found for Dodo ID: ${subscriptionId}`);
      return;
    }

    subscription.status = SubscriptionStatus.CANCELED;
    subscription.canceledAt = new Date();
    await subscription.save();
    this.logger.log(`Subscription ${subscription._id} cancelled`);
  }

  private async handleSubscriptionExpired(data: any): Promise<void> {
    const subscriptionId = data.subscription_id;
    const subscription = await this.subscriptionModel.findOne({ dodoSubscriptionId: subscriptionId });

    if (!subscription) {
      this.logger.warn(`Subscription not found for Dodo ID: ${subscriptionId}`);
      return;
    }

    subscription.status = SubscriptionStatus.EXPIRED;
    await subscription.save();
    this.logger.log(`Subscription ${subscription._id} expired`);
  }

  private async handleSubscriptionPlanChanged(data: any): Promise<void> {
    const subscriptionId = data.subscription_id;
    const subscription = await this.subscriptionModel.findOne({ dodoSubscriptionId: subscriptionId });

    if (!subscription) {
      this.logger.warn(`Subscription not found for Dodo ID: ${subscriptionId}`);
      return;
    }

    const productId = data.product_id;
    const planConfig = productId ? getPlanByProductId(productId) : null;

    if (planConfig) {
      Object.assign(subscription, planConfig.features);
      subscription.plan = planConfig.plan;
      subscription.billingCycle = planConfig.billingCycle;
      subscription.dodoProductId = productId;
      subscription.unitAmount = planConfig.price.unitAmount;
    }

    await subscription.save();
    this.logger.log(`Subscription ${subscription._id} plan changed`);
  }

  private async handlePaymentSucceeded(data: any): Promise<void> {
    const subscriptionId = data.subscription_id;
    if (!subscriptionId) return;

    const subscription = await this.subscriptionModel.findOne({ dodoSubscriptionId: subscriptionId });
    if (!subscription) return;

    if (subscription.status === SubscriptionStatus.PAST_DUE || subscription.status === SubscriptionStatus.ON_HOLD) {
      subscription.status = SubscriptionStatus.ACTIVE;
      await subscription.save();
    }

    this.logger.log(`Payment succeeded for subscription ${subscription._id}`);
  }

  private async handlePaymentFailed(data: any): Promise<void> {
    const subscriptionId = data.subscription_id;
    if (!subscriptionId) return;

    const subscription = await this.subscriptionModel.findOne({ dodoSubscriptionId: subscriptionId });
    if (!subscription) return;

    subscription.status = SubscriptionStatus.PAST_DUE;
    await subscription.save();

    this.logger.log(`Payment failed for subscription ${subscription._id}`);
  }

  // ==================== HELPER METHODS ====================

  private mapDodoStatus(dodoStatus: string): SubscriptionStatus {
    switch (dodoStatus) {
      case 'active':
        return SubscriptionStatus.ACTIVE;
      case 'cancelled':
        return SubscriptionStatus.CANCELED;
      case 'on_hold':
        return SubscriptionStatus.ON_HOLD;
      case 'failed':
        return SubscriptionStatus.FAILED;
      case 'expired':
        return SubscriptionStatus.EXPIRED;
      case 'paused':
        return SubscriptionStatus.PAUSED;
      default:
        return SubscriptionStatus.INCOMPLETE;
    }
  }

  private getBillingPeriodId(subscription: SubscriptionDocument): string {
    const start = subscription.currentPeriodStart?.toISOString().split('T')[0] || 'unknown';
    const end = subscription.currentPeriodEnd?.toISOString().split('T')[0] || 'unknown';
    return `${subscription.userId}_${start}_${end}`;
  }

  // ==================== QUERY METHODS ====================

  async getSubscriptionByUserId(userId: string): Promise<SubscriptionDocument | null> {
    return this.subscriptionModel.findOne({ userId }).exec();
  }

  async getActiveSubscriptions(): Promise<SubscriptionDocument[]> {
    return this.subscriptionModel.find({
      status: { $in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING] },
    }).exec();
  }

  async getSubscriptionAnalytics(startDate: Date, endDate: Date) {
    return this.subscriptionModel.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: {
            plan: '$plan',
            status: '$status',
          },
          count: { $sum: 1 },
          totalRevenue: { $sum: '$unitAmount' },
        },
      },
    ]);
  }

  async getUsageAnalytics(userId: string, startDate: Date, endDate: Date) {
    return (this.usageRecordModel as any).getUsageByPeriod(userId, startDate, endDate);
  }

  async getAllPlans(): Promise<PlanConfig[]> {
    return DODO_PRICING_PLANS;
  }

  // ==================== CUSTOMER PORTAL ====================

  async getCustomerPortalUrl(userId: string): Promise<string | null> {
    const subscription = await this.subscriptionModel.findOne({ userId: new Types.ObjectId(userId) });
    if (!subscription?.dodoCustomerId) {
      return null;
    }

    try {
      const portal = await this.dodo.customers.customerPortal.create(
        subscription.dodoCustomerId,
        { send_email: false },
      );
      return portal.link || null;
    } catch (error) {
      this.logger.error(`Failed to create customer portal for user ${userId}:`, error);
      return null;
    }
  }
}
