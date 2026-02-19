export enum SubscriptionPlan {
  FREE = 'free',
  STARTER = 'starter',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise'
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  TRIALING = 'trialing',
  CANCELED = 'canceled',
  PAST_DUE = 'past_due',
  UNPAID = 'unpaid',
  INCOMPLETE = 'incomplete',
  INCOMPLETE_EXPIRED = 'incomplete_expired',
  PAUSED = 'paused'
}

export interface SubscriptionUsage {
  aiResponsesUsed: number;
  aiResponsesLimit: number;
  aiResponsesRemaining?: number;
  charactersUsed: number;
  charactersLimit: number;
  charactersRemaining?: number;
  conversationsUsed: number;
  conversationsLimit: number;
}

export interface SubscriptionFeatures {
  hasUnlimitedResponses: boolean;
  hasLatestModels: boolean;
  hasConversationDashboard: boolean;
  hasPrioritySupport: boolean;
  hasCustomIntegrations?: boolean;
  hasRoleBasedAccess?: boolean;
  hasAdvancedAnalytics?: boolean;
  hasSingleSignOn?: boolean;
  hasAdvancedSecurity?: boolean;
  hasCentralizedBilling?: boolean;
  hasUsageReporting?: boolean;
}

export interface SubscriptionBilling {
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  daysUntilRenewal: number;
  amount: number;
  currency: string;
  billingCycle: 'monthly' | 'annual';
}

export interface SubscriptionData {
  subscription: any;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  usage: SubscriptionUsage;
  features: SubscriptionFeatures;
  billing?: SubscriptionBilling;
}

export const isSubscriptionActive = (status?: SubscriptionStatus | null): boolean => {
  if (!status) return false;
  return status === SubscriptionStatus.ACTIVE || status === SubscriptionStatus.TRIALING;
};

export const canUseApp = (subscription?: SubscriptionData | null): boolean => {
  if (!subscription) return false;
  
  if (subscription.plan === SubscriptionPlan.FREE) {
    return subscription.usage.aiResponsesRemaining ? subscription.usage.aiResponsesRemaining > 0 : false;
  }
  
  return isSubscriptionActive(subscription.status);
};

