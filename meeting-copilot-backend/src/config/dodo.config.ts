import { ConfigService } from '@nestjs/config';
import { SubscriptionPlan, BillingCycle } from '../database/schemas/subscription.schema';

export interface DodoPriceConfig {
  productId: string;
  unitAmount: number; // in cents
  currency: string;
  interval: 'month' | 'year';
  trialDays?: number;
  isCustom?: boolean;
}

export interface PlanConfig {
  plan: SubscriptionPlan;
  billingCycle: BillingCycle;
  price: DodoPriceConfig;
  features: {
    aiResponsesLimit?: number;
    charactersLimit?: number;
    conversationsLimit?: number;
    hasUnlimitedResponses: boolean;
    hasLatestModels: boolean;
    hasConversationDashboard: boolean;
    hasPrioritySupport: boolean;
    hasCustomIntegrations: boolean;
    hasRoleBasedAccess: boolean;
    hasAdvancedAnalytics: boolean;
    hasSingleSignOn: boolean;
    hasAdvancedSecurity: boolean;
    hasCentralizedBilling: boolean;
    hasUsageReporting: boolean;
    [key: string]: any;
  };
  metadata: Record<string, any>;
}

export interface DodoConfig {
  apiKey: string;
  webhookKey: string;
  environment: 'test_mode' | 'live_mode';
  returnUrl: string;
  cancelUrl: string;
}

export const getDodoConfig = (configService: ConfigService): DodoConfig => ({
  apiKey: configService.get<string>('DODO_PAYMENTS_API_KEY') || '',
  webhookKey: configService.get<string>('DODO_PAYMENTS_WEBHOOK_KEY') || '',
  environment: (configService.get<string>('NODE_ENV') === 'production' ? 'live_mode' : 'test_mode') as 'test_mode' | 'live_mode',
  returnUrl: configService.get<string>('DODO_RETURN_URL') || 'http://localhost:3002/dashboard?success=true',
  cancelUrl: configService.get<string>('DODO_CANCEL_URL') || 'http://localhost:3002/dashboard?canceled=true',
});
