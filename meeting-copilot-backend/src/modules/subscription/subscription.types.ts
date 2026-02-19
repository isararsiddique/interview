// Dodo Payments webhook event types
export type DodoWebhookEventType =
  | 'payment.succeeded'
  | 'payment.failed'
  | 'payment.processing'
  | 'payment.cancelled'
  | 'refund.succeeded'
  | 'refund.failed'
  | 'subscription.active'
  | 'subscription.on_hold'
  | 'subscription.renewed'
  | 'subscription.plan_changed'
  | 'subscription.cancelled'
  | 'subscription.failed'
  | 'subscription.expired'
  | 'subscription.updated'
  | 'dispute.opened'
  | 'dispute.won'
  | 'dispute.lost'
  | 'license_key.created';

export interface DodoWebhookPayload {
  type: DodoWebhookEventType;
  data: Record<string, any>;
  business_id: string;
  timestamp: string;
}
