import { SubscriptionPlan, BillingCycle } from '../database/schemas/subscription.schema';
import { PlanConfig } from './dodo.config';

/**
 * Dodo Payments pricing plans configuration.
 * 
 * IMPORTANT: Replace the productId values below with your actual
 * Dodo Payments product IDs from your dashboard.
 * 
 * Create products at: https://dashboard.dodopayments.com/products
 */
export const DODO_PRICING_PLANS: PlanConfig[] = [
  // FREE PLAN
  {
    plan: SubscriptionPlan.FREE,
    billingCycle: BillingCycle.MONTHLY,
    price: {
      productId: 'prod_free',
      unitAmount: 0,
      currency: 'usd',
      interval: 'month',
    },
    features: {
      aiResponsesLimit: 5,
      charactersLimit: 100,
      conversationsLimit: 10,
      hasUnlimitedResponses: false,
      hasLatestModels: false,
      hasConversationDashboard: false,
      hasPrioritySupport: false,
      hasCustomIntegrations: false,
      hasRoleBasedAccess: false,
      hasAdvancedAnalytics: false,
      hasSingleSignOn: false,
      hasAdvancedSecurity: false,
      hasCentralizedBilling: false,
      hasUsageReporting: false,
    },
    metadata: {
      name: 'Free',
      description: 'Get a taste for how Meeting Copilot works with a few responses on us.',
      featuresListToDisplay: [
        '5 pro responses per day',
        'Unlimited access to free models',
        '100 character output limit',
        'Sees your screen, hears your audio',
        'Custom system prompt',
        'Community support only',
      ],
    },
  },

  // FREE YEARLY PLAN
  {
    plan: SubscriptionPlan.FREE,
    billingCycle: BillingCycle.YEARLY,
    price: {
      productId: 'prod_free',
      unitAmount: 0,
      currency: 'usd',
      interval: 'year',
    },
    features: {
      aiResponsesLimit: 5,
      charactersLimit: 100,
      conversationsLimit: 10,
      hasUnlimitedResponses: false,
      hasLatestModels: false,
      hasConversationDashboard: false,
      hasPrioritySupport: false,
      hasCustomIntegrations: false,
      hasRoleBasedAccess: false,
      hasAdvancedAnalytics: false,
      hasSingleSignOn: false,
      hasAdvancedSecurity: false,
      hasCentralizedBilling: false,
      hasUsageReporting: false,
    },
    metadata: {
      name: 'Free',
      description: 'Get a taste for how Meeting Copilot works with a few responses on us.',
      billing: 'yearly',
      featuresListToDisplay: [
        '5 pro responses per day',
        'Unlimited access to free models',
        '100 character output limit',
        'Sees your screen, hears your audio',
        'Custom system prompt',
        'Community support only',
      ],
    },
  },

  // PRO MONTHLY
  // TODO: Replace productId with your actual Dodo Payments product ID
  {
    plan: SubscriptionPlan.PRO_MONTHLY,
    billingCycle: BillingCycle.MONTHLY,
    price: {
      productId: process.env.DODO_PRO_MONTHLY_PRODUCT_ID || 'prod_pro_monthly',
      unitAmount: 2000, // $20.00
      currency: 'usd',
      interval: 'month',
      trialDays: 7,
    },
    features: {
      hasUnlimitedResponses: true,
      hasLatestModels: true,
      hasConversationDashboard: true,
      hasPrioritySupport: true,
      hasCustomIntegrations: false,
      hasRoleBasedAccess: false,
      hasAdvancedAnalytics: false,
      hasSingleSignOn: false,
      hasAdvancedSecurity: false,
      hasCentralizedBilling: false,
      hasUsageReporting: false,
    },
    metadata: {
      name: 'Pro',
      description: 'Use the latest models, get full response output, and play with your own custom prompts.',
      billing: 'monthly',
      recommended: 'true',
      featuresListToDisplay: [
        'Unlimited pro responses',
        'Unlimited access to latest models',
        'Full access to conversations dashboard',
        'Advanced Post-call summaries',
        'Priority support',
        'Plus everything in free',
      ],
    },
  },

  // PRO YEARLY
  // TODO: Replace productId with your actual Dodo Payments product ID
  {
    plan: SubscriptionPlan.PRO_YEARLY,
    billingCycle: BillingCycle.YEARLY,
    price: {
      productId: process.env.DODO_PRO_YEARLY_PRODUCT_ID || 'prod_pro_yearly',
      unitAmount: 10000, // $100.00
      currency: 'usd',
      interval: 'year',
      trialDays: 14,
    },
    features: {
      hasUnlimitedResponses: true,
      hasLatestModels: true,
      hasConversationDashboard: true,
      hasPrioritySupport: true,
      hasCustomIntegrations: false,
      hasRoleBasedAccess: false,
      hasAdvancedAnalytics: false,
      hasSingleSignOn: false,
      hasAdvancedSecurity: false,
      hasCentralizedBilling: false,
      hasUsageReporting: false,
    },
    metadata: {
      name: 'Pro',
      description: 'Use the latest models, get full response output, and play with your own custom prompts.',
      billing: 'yearly',
      recommended: 'true',
      savings: 'Save $140/year',
      featuresListToDisplay: [
        'Unlimited pro responses',
        'Unlimited access to latest models',
        'Full access to conversations dashboard',
        'Advanced Post-call summaries',
        'Priority support',
        'Plus everything in free',
      ],
    },
  },

  // ENTERPRISE MONTHLY
  {
    plan: SubscriptionPlan.ENTERPRISE,
    billingCycle: BillingCycle.MONTHLY,
    price: {
      productId: process.env.DODO_ENTERPRISE_PRODUCT_ID || 'prod_enterprise',
      unitAmount: 0,
      currency: 'usd',
      interval: 'month',
      isCustom: true,
    },
    features: {
      hasUnlimitedResponses: true,
      hasLatestModels: true,
      hasConversationDashboard: true,
      hasPrioritySupport: true,
      hasCustomIntegrations: true,
      hasRoleBasedAccess: true,
      hasAdvancedAnalytics: true,
      hasSingleSignOn: true,
      hasAdvancedSecurity: true,
      hasCentralizedBilling: true,
      hasUsageReporting: true,
    },
    metadata: {
      name: 'Enterprise',
      description: 'Specifically made for teams who need full customization.',
      billing: 'monthly',
      contact: 'sales',
      featuresListToDisplay: [
        'Custom integrations',
        'User provisioning & role-based access',
        'Advanced Post-call analytics',
        'Single sign-on',
        'Advanced security features',
        'Centralized billing',
        'Usage analytics & reporting dashboard',
      ],
    },
  },

  // ENTERPRISE YEARLY
  {
    plan: SubscriptionPlan.ENTERPRISE,
    billingCycle: BillingCycle.YEARLY,
    price: {
      productId: process.env.DODO_ENTERPRISE_PRODUCT_ID || 'prod_enterprise',
      unitAmount: 0,
      currency: 'usd',
      interval: 'year',
      isCustom: true,
    },
    features: {
      hasUnlimitedResponses: true,
      hasLatestModels: true,
      hasConversationDashboard: true,
      hasPrioritySupport: true,
      hasCustomIntegrations: true,
      hasRoleBasedAccess: true,
      hasAdvancedAnalytics: true,
      hasSingleSignOn: true,
      hasAdvancedSecurity: true,
      hasCentralizedBilling: true,
      hasUsageReporting: true,
    },
    metadata: {
      name: 'Enterprise',
      description: 'Specifically made for teams who need full customization.',
      billing: 'yearly',
      contact: 'sales',
      savings: 'Custom pricing with annual discount',
      featuresListToDisplay: [
        'Custom integrations',
        'User provisioning & role-based access',
        'Advanced Post-call analytics',
        'Single sign-on',
        'Advanced security features',
        'Centralized billing',
        'Usage analytics & reporting dashboard',
      ],
    },
  },
];

// Helper functions

export const getPlanConfig = (plan: SubscriptionPlan, billingCycle?: BillingCycle): PlanConfig | undefined => {
  return DODO_PRICING_PLANS.find(p => {
    if (billingCycle) {
      return p.plan === plan && p.billingCycle === billingCycle;
    }
    return p.plan === plan;
  });
};

export const getPlanByProductId = (productId: string): PlanConfig | undefined => {
  return DODO_PRICING_PLANS.find(p => p.price.productId === productId);
};

export const getStandardPlans = (): PlanConfig[] => {
  return DODO_PRICING_PLANS.filter(p => !p.price.isCustom);
};

export const getEnterprisePlans = (): PlanConfig[] => {
  return DODO_PRICING_PLANS.filter(p => p.price.isCustom);
};

export const formatCurrency = (amountInCents: number, currency = 'usd'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amountInCents / 100);
};
