import { loadStripe } from '@stripe/stripe-js';

// Make sure to add your publishable key here
const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_51...';

// Initialize Stripe
const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

export { stripePromise };

// Stripe configuration
export const stripeConfig = {
  appearance: {
    theme: 'stripe' as const,
    variables: {
      colorPrimary: '#2563eb',
      colorBackground: '#ffffff',
      colorText: '#1f2937',
      colorDanger: '#dc2626',
      fontFamily: '"Inter", system-ui, sans-serif',
      spacingUnit: '4px',
      borderRadius: '6px',
    },
  },
  clientSecret: '',
}; 