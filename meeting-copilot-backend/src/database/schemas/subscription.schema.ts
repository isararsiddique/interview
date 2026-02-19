import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SubscriptionDocument = Subscription & Document;

export enum SubscriptionPlan {
  FREE = 'free',
  PRO_MONTHLY = 'pro_monthly',
  PRO_YEARLY = 'pro_yearly',
  ENTERPRISE = 'enterprise',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELED = 'canceled',
  PAST_DUE = 'past_due',
  UNPAID = 'unpaid',
  INCOMPLETE = 'incomplete',
  INCOMPLETE_EXPIRED = 'incomplete_expired',
  TRIALING = 'trialing',
  PAUSED = 'paused',
  ON_HOLD = 'on_hold',
  FAILED = 'failed',
  EXPIRED = 'expired',
}

export enum BillingCycle {
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

@Schema({ timestamps: true })
export class Subscription {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  // Dodo Payments identifiers
  @Prop({ index: true })
  dodoCustomerId?: string;

  @Prop({ index: true })
  dodoSubscriptionId?: string;

  @Prop({ index: true })
  dodoProductId?: string;

  @Prop({
    type: String,
    enum: SubscriptionPlan,
    default: SubscriptionPlan.FREE,
    required: true,
    index: true,
  })
  plan: SubscriptionPlan;

  @Prop({
    type: String,
    enum: SubscriptionStatus,
    default: SubscriptionStatus.ACTIVE,
    required: true,
    index: true,
  })
  status: SubscriptionStatus;

  @Prop({
    type: String,
    enum: BillingCycle,
    default: BillingCycle.MONTHLY,
  })
  billingCycle?: BillingCycle;

  @Prop({ type: Date })
  currentPeriodStart?: Date;

  @Prop({ type: Date })
  currentPeriodEnd?: Date;

  @Prop({ type: Date })
  trialStart?: Date;

  @Prop({ type: Date })
  trialEnd?: Date;

  @Prop({ type: Date })
  canceledAt?: Date;

  @Prop({ type: Date })
  cancelAt?: Date;

  @Prop({ default: false })
  cancelAtPeriodEnd: boolean;

  @Prop({ type: Number, default: 0 })
  quantity: number;

  @Prop({ type: Number })
  unitAmount?: number; // in cents

  @Prop({ type: String, default: 'usd' })
  currency: string;

  @Prop({ type: Number, default: 0 })
  discountPercentage: number;

  @Prop({ type: String })
  discountCouponId?: string;

  @Prop({ type: Date })
  discountEnd?: Date;

  // Usage Limits (refreshed each billing cycle)
  @Prop({ type: Number, default: 0 })
  aiResponsesUsed: number;

  @Prop({ type: Number })
  aiResponsesLimit?: number;

  @Prop({ type: Number, default: 0 })
  charactersUsed: number;

  @Prop({ type: Number })
  charactersLimit?: number;

  @Prop({ type: Number, default: 0 })
  conversationsUsed: number;

  @Prop({ type: Number })
  conversationsLimit?: number;

  // Feature Flags
  @Prop({ default: false })
  hasUnlimitedResponses: boolean;

  @Prop({ default: false })
  hasLatestModels: boolean;

  @Prop({ default: false })
  hasConversationDashboard: boolean;

  @Prop({ default: false })
  hasPrioritySupport: boolean;

  @Prop({ default: false })
  hasCustomIntegrations: boolean;

  @Prop({ default: false })
  hasRoleBasedAccess: boolean;

  @Prop({ default: false })
  hasAdvancedAnalytics: boolean;

  @Prop({ default: false })
  hasSingleSignOn: boolean;

  @Prop({ default: false })
  hasAdvancedSecurity: boolean;

  @Prop({ default: false })
  hasCentralizedBilling: boolean;

  @Prop({ default: false })
  hasUsageReporting: boolean;

  // Metadata
  @Prop({ type: Object, default: {} })
  metadata: Record<string, any>;

  @Prop({ type: Date })
  lastUsageReset?: Date;

  @Prop({ type: Date })
  nextBillingDate?: Date;
}

export const SubscriptionSchema = SchemaFactory.createForClass(Subscription);

// Indexes
SubscriptionSchema.index({ userId: 1 });
SubscriptionSchema.index({ dodoCustomerId: 1 });
SubscriptionSchema.index({ dodoSubscriptionId: 1 });
SubscriptionSchema.index({ plan: 1, status: 1 });
SubscriptionSchema.index({ status: 1 });
SubscriptionSchema.index({ currentPeriodEnd: 1 });
SubscriptionSchema.index({ createdAt: -1 });

// Methods
SubscriptionSchema.methods.isActive = function (): boolean {
  return this.status === SubscriptionStatus.ACTIVE || this.status === SubscriptionStatus.TRIALING;
};

SubscriptionSchema.methods.hasFeature = function (feature: string): boolean {
  return this[`has${feature}`] === true;
};

SubscriptionSchema.methods.canUseAI = function (): boolean {
  if (this.hasUnlimitedResponses) return true;
  if (!this.aiResponsesLimit) return true;
  return this.aiResponsesUsed < this.aiResponsesLimit;
};

SubscriptionSchema.methods.canUseCharacters = function (characters: number): boolean {
  if (!this.charactersLimit) return true;
  return this.charactersUsed + characters <= this.charactersLimit;
};

SubscriptionSchema.methods.getRemainingResponses = function (): number | null {
  if (this.hasUnlimitedResponses) return null;
  if (!this.aiResponsesLimit) return null;
  return Math.max(0, this.aiResponsesLimit - this.aiResponsesUsed);
};

SubscriptionSchema.methods.getRemainingCharacters = function (): number | null {
  if (!this.charactersLimit) return null;
  return Math.max(0, this.charactersLimit - this.charactersUsed);
};

SubscriptionSchema.methods.getDaysUntilRenewal = function (): number {
  if (!this.currentPeriodEnd) return 0;
  const now = new Date();
  const diff = this.currentPeriodEnd.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

declare module 'mongoose' {
  interface Document {
    isActive?(): boolean;
    hasFeature?(feature: string): boolean;
    canUseAI?(): boolean;
    canUseCharacters?(characters: number): boolean;
    getRemainingResponses?(): number | null;
    getRemainingCharacters?(): number | null;
    getDaysUntilRenewal?(): number;
  }
}
