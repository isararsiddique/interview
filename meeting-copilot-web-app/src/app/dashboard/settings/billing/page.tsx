'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { apiService } from '@/lib/api';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

// Enterprise Contact Modal Component
function EnterpriseContactModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    teamSize: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Send email to sales team
      const subject = `Enterprise Plan Inquiry - ${formData.company}`;
      const body = `
Name: ${formData.name}
Email: ${formData.email}
Company: ${formData.company}
Team Size: ${formData.teamSize}
Message: ${formData.message}
      `;
      
      const mailtoLink = `mailto:swapnil.amin02@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(mailtoLink, '_blank');
      
      // Reset form and close modal
      setFormData({ name: '', email: '', company: '', teamSize: '', message: '' });
      onClose();
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-[20px] bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Contact Sales Team</h3>
          <button onClick={onClose} className="bg-gray-200 text-gray-400 hover:text-gray-600 rounded-full p-1">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-4 py-2 border border-gray-200 rounded-[15px] focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-4 py-2 border border-gray-200 rounded-[15px] focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company *</label>
            <input
              type="text"
              required
              value={formData.company}
              onChange={(e) => setFormData({...formData, company: e.target.value})}
              className="w-full px-4 py-2 border border-gray-200 rounded-[15px] focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Team Size</label>
            <select
              value={formData.teamSize}
              onChange={(e) => setFormData({...formData, teamSize: e.target.value})}
              className="w-full px-4 py-2 border border-gray-200 rounded-[15px] focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">Select team size</option>
              <option value="1-10">1-10 employees</option>
              <option value="11-50">11-50 employees</option>
              <option value="51-200">51-200 employees</option>
              <option value="200+">200+ employees</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea
              rows={3}
              value={formData.message}
              onChange={(e) => setFormData({...formData, message: e.target.value})}
              className="w-full px-4 py-2 border border-gray-200 rounded-[15px] focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
              placeholder="Tell us about your needs..."
            />
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-200 rounded-full text-sm font-medium text-gray-700 hover:border-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-10 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-medium transition-all duration-300 group relative overflow-hidden flex items-center px-4 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="text-sm">Sending...</span>
              ) : (
                <>
                  <div className="flex items-center gap-2 relative z-20 transition-all duration-300 ease-out group-hover:opacity-0">
                    <div className="w-6 h-6 bg-white rounded-[12px] flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <span className="text-sm whitespace-nowrap">Contact Sales</span>
                  </div>
                  <div className="absolute inset-1 bg-white rounded-[13px] flex items-center justify-center gap-1 opacity-0 transition-all duration-300 ease-out group-hover:opacity-100 z-10">
                    <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BillingSettingsPage() {
  const [subscription, setSubscription] = useState(null);
  const [availablePlans, setAvailablePlans] = useState([]);
  const [billingSummary, setBillingSummary] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [isLoading, setIsLoading] = useState(true);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [error, setError] = useState('');
  const [showEnterpriseModal, setShowEnterpriseModal] = useState(false);

  const loadBillingData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');
      
      // Load current subscription, available plans, and billing summary
      const [subscriptionResponse, plansResponse, summaryResponse] = await Promise.all([
        apiService.getCurrentSubscription(),
        apiService.getAvailablePlans(billingCycle as 'monthly' | 'yearly'),
        apiService.getBillingSummary()
      ]);

      // Handle subscription response
      if (subscriptionResponse.success && subscriptionResponse.data) {
        setSubscription(subscriptionResponse.data);
      }

      // Handle plans response
      if (plansResponse.success && plansResponse.data?.plans) {
        setAvailablePlans(plansResponse.data.plans);
      } else {
        console.error('Failed to load pricing plans:', plansResponse.error);
        setError(`Failed to load pricing plans: ${plansResponse.error || 'Unknown error'}`);
      }

      // Handle billing summary response
      if (summaryResponse.success && summaryResponse.data) {
        setBillingSummary(summaryResponse.data);
      }

    } catch (error) {
      console.error('Error loading billing data:', error);
      setError('Failed to load billing information. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [billingCycle]);

  useEffect(() => {
    loadBillingData();
  }, [loadBillingData]);

  const handleUpgrade = async (priceId) => {
    try {
      setIsUpgrading(true);
      setError('');

      // Create checkout session for redirect method
      const response = await apiService.createCheckoutSession({
        priceId,
        successUrl: `${window.location.origin}/dashboard/settings/billing/success`,
        cancelUrl: `${window.location.origin}/dashboard/settings/billing/canceled`,
        allowPromotionCodes: true
      });

      if (response.success && response.data?.url) {
        // Redirect to Stripe checkout
        window.location.href = response.data.url;
      } else {
        throw new Error(response.error || 'Failed to create checkout session');
      }

    } catch (error) {
      console.error('Upgrade error:', error);
      setError(error.message || 'Failed to start upgrade process. Please try again.');
      setIsUpgrading(false);
    }
  };

  const handleManageBilling = async () => {
    try {
      setIsLoading(true);
      
      const response = await apiService.createCustomerPortalSession();
      
      if (response.success && response.data?.url) {
        window.location.href = response.data.url;
      } else {
        throw new Error(response.error || 'Failed to open billing portal');
      }
    } catch (error) {
      console.error('Billing portal error:', error);
      setError(error.message || 'Failed to open billing portal. Please try again.');
      setIsLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? This will downgrade you to the free plan at the end of your billing period.')) {
      return;
    }

    try {
      setIsLoading(true);
      
      const response = await apiService.cancelSubscription();
      
      if (response.success) {
        await loadBillingData(); // Reload data
        alert('Your subscription has been scheduled for cancellation at the end of your billing period.');
      } else {
        throw new Error(response.error || 'Failed to cancel subscription');
      }
    } catch (error) {
      console.error('Cancel subscription error:', error);
      setError(error.message || 'Failed to cancel subscription. Please try again.');
      setIsLoading(false);
    }
  };

  const formatPrice = (plan) => {
    const amount = plan.price?.amount || 0;
    const currency = plan.price?.currency || 'usd';
    const interval = plan.price?.interval || 'month';
    
    if (amount === 0) return '$0/mo';
    
    const price = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
    
    return `${price}/${interval === 'month' ? 'mo' : 'year'}`;
  };

  const getCurrentPlanName = () => {
    if (!subscription) return 'free';
    return subscription.plan?.toLowerCase() || 'free';
  };

  const getPlanFeatures = (plan) => {
    // Use frontend display features from metadata if available
    if (plan.metadata?.featuresListToDisplay) {
      return plan.metadata.featuresListToDisplay;
    }
    
    // Fallback to converting backend features
    return Object.entries(plan.features || {}).map(([feature, value]) => {
      if (typeof value === 'boolean' && value) {
        return feature.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
      } else if (typeof value === 'number') {
        const featureName = feature.replace(/([A-Z])/g, ' $1').toLowerCase();
        return value === -1 ? `Unlimited ${featureName}` : `${value} ${featureName}`;
      } else if (typeof value === 'string') {
        return value;
      }
      return null;
    }).filter(Boolean);
  };

  const isButtonDisabled = (plan) => {
    const currentUserPlan = getCurrentPlanName();
    const planName = plan.plan?.toLowerCase();
    
    // Debug logging
    console.log('Plan check:', { currentUserPlan, planName, planTitle: plan.metadata?.name });
    
    // Disable free plan if user is on pro or enterprise
    if ((planName === 'free' || plan.metadata?.name?.toLowerCase() === 'free') && 
        (currentUserPlan === 'pro' || currentUserPlan === 'enterprise' || 
         currentUserPlan === 'pro_monthly' || currentUserPlan === 'pro_yearly')) {
      return true;
    }
    
    // Disable current plan
    if (currentUserPlan === planName || 
        currentUserPlan === `${planName}_monthly` || 
        currentUserPlan === `${planName}_yearly`) {
      return true;
    }
    
    return false;
  };

  if (isLoading && !subscription) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col custom-scrollbar">
        {/* Header */}
        <div className="bg-white border-b border-gray-100 px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-medium text-gray-900">Personal settings</h1>
              <nav className="mt-4">
                <div className="flex space-x-8">
                  <Link href="/dashboard/settings/profile" className="border-b-2 border-transparent pb-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-purple-200">
                    Personal profile
                  </Link>
                  <Link href="/dashboard/settings/security" className="border-b-2 border-transparent pb-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-purple-200">
                    Security & access
                  </Link>
                  <Link href="/dashboard/settings/privacy" className="border-b-2 border-transparent pb-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-purple-200">
                    Data & privacy
                  </Link>
                  <button className="border-b-2 border-purple-500 pb-2 text-sm font-medium text-purple-600">
                    Billing
                  </button>
                </div>
              </nav>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto">
            
            {/* Error Message */}
            {error && (
              <div className="mb-6 bg-white border border-red-200 rounded-[15px] p-4 shadow-sm">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Current Subscription Status */}
            {subscription && (
              <div className="mb-8 bg-white rounded-[20px] border border-gray-200 shadow-sm p-8">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Current Subscription</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <p className="text-sm text-gray-500">Plan</p>
                    <p className="text-lg font-medium text-gray-900 capitalize">{subscription.plan}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="text-lg font-medium text-gray-900 capitalize">{subscription.status}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Next Billing</p>
                    <p className="text-lg font-medium text-gray-900">
                      {subscription.billing?.currentPeriodEnd 
                        ? new Date(subscription.billing.currentPeriodEnd).toLocaleDateString()
                        : 'N/A'
                      }
                    </p>
                  </div>
                </div>

                {/* Billing Summary - Moved here */}
                {billingSummary && (
                  <div className="mb-6 border-t border-gray-100 pt-6">
                    <h3 className="text-sm font-medium text-gray-900 mb-4">Billing Summary</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white border border-gray-200 rounded-[15px] p-4">
                        <p className="text-sm text-gray-500">Total Spent</p>
                        <p className="text-2xl font-bold text-gray-900">
                          ${billingSummary.totalSpent?.toFixed(2) || '0.00'}
                        </p>
                      </div>
                      <div className="bg-white border border-gray-200 rounded-[15px] p-4">
                        <p className="text-sm text-gray-500">Next Payment</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {billingSummary.nextBilling?.amount 
                            ? `$${(billingSummary.nextBilling.amount / 100).toFixed(2)}`
                            : 'N/A'
                          }
                        </p>
                      </div>
                      <div className="bg-white border border-gray-200 rounded-[15px] p-4">
                        <p className="text-sm text-gray-500">Invoice Count</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {billingSummary.invoiceCount || 0}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Usage Stats - Commented out for now as data appears static */}
                {/* {subscription.usage && (
                  <div className="mb-6 border-t border-gray-200 pt-6">
                    <h3 className="text-sm font-medium text-gray-900 mb-4">Usage This Period</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-500">AI Responses</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {subscription.usage.aiResponsesUsed}
                          {subscription.usage.aiResponsesLimit && (
                            <span className="text-sm text-gray-500">/{subscription.usage.aiResponsesLimit}</span>
                          )}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-500">Characters Used</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {subscription.usage.charactersUsed?.toLocaleString()}
                          {subscription.usage.charactersLimit && (
                            <span className="text-sm text-gray-500">/{subscription.usage.charactersLimit?.toLocaleString()}</span>
                          )}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-500">Conversations</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {subscription.usage.conversationsUsed}
                          {subscription.usage.conversationsLimit && (
                            <span className="text-sm text-gray-500">/{subscription.usage.conversationsLimit}</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                )} */}

                {/* Management Actions - Fixed button text visibility */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleManageBilling}
                    className="h-10 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-medium transition-all duration-300 group relative overflow-hidden flex items-center px-4"
                  >
                    <div className="flex items-center gap-2 relative z-20 transition-all duration-300 ease-out group-hover:opacity-0">
                      <div className="w-6 h-6 bg-white rounded-[12px] flex items-center justify-center flex-shrink-0">
                        <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <span className="text-sm whitespace-nowrap">Manage Billing</span>
                    </div>
                    <div className="absolute inset-1 bg-white rounded-[13px] flex items-center justify-center gap-1 opacity-0 transition-all duration-300 ease-out group-hover:opacity-100 z-10">
                      <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      </svg>
                      <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      </svg>
                      <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      </svg>
                    </div>
                  </button>
                  {subscription.plan !== 'FREE' && (
                    <button
                      onClick={handleCancelSubscription}
                      className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-4 py-2 rounded-full text-sm font-medium transition-colors"
                    >
                      Cancel Subscription
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Billing Cycle Toggle */}
            <div className="flex justify-center mb-8">
              <div className="bg-white rounded-full p-1 border border-gray-200 shadow-sm">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
                    billingCycle === 'monthly'
                      ? 'bg-purple-100 text-purple-900'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('yearly')}
                  className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
                    billingCycle === 'yearly'
                      ? 'bg-purple-100 text-purple-900'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Annually
                </button>
              </div>
            </div>

            {/* Pricing Plans */}
            {availablePlans.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                {availablePlans.map((plan) => {
                  const isCurrentPlan = getCurrentPlanName() === plan.plan?.toLowerCase();
                  const planFeatures = getPlanFeatures(plan);
                  const isDisabled = isButtonDisabled(plan);
                  
                  return (
                    <div
                      key={`${plan.plan}-${plan.billingCycle}`}
                      className={`bg-white rounded-[20px] shadow-sm border border-gray-200 overflow-hidden relative ${
                        isCurrentPlan ? 'ring-2 ring-purple-500' : ''
                      }`}
                    >
                      <div className="p-8">
                        <h3 className="text-xl font-medium text-gray-900">{plan.metadata?.name || plan.plan}</h3>
                        <p className="mt-2 text-3xl font-bold text-gray-900">
                          {formatPrice(plan)}
                          {billingCycle === 'yearly' && plan.metadata?.savings && (
                            <span className="text-sm text-green-600 ml-2">({plan.metadata.savings})</span>
                          )}
                        </p>
                        <p className="mt-4 text-gray-600">{plan.metadata?.description || plan.description}</p>
                        
                        <ul className="mt-6 space-y-3">
                          {planFeatures.map((feature, index) => (
                            <li key={index} className="flex items-start">
                              <div className="w-5 h-5 bg-white border border-green-200 rounded-full flex items-center justify-center mr-3 flex-shrink-0 mt-0.5">
                                <CheckIcon className="h-3 w-3 text-green-500" />
                              </div>
                              <span className="text-sm text-gray-700">
                                {feature}
                              </span>
                            </li>
                          ))}
                        </ul>
                        
                        <div className="mt-8">
                          <button
                            onClick={() => {
                              const isEnterprise = plan.plan?.toLowerCase() === 'enterprise';
                              
                              if (isEnterprise) {
                                setShowEnterpriseModal(true);
                              } else if (!isDisabled && !isCurrentPlan) {
                                handleUpgrade(plan.priceId || plan.price?.priceId);
                              }
                            }}
                            disabled={isDisabled || isUpgrading}
                            className={`w-full h-12 ${
                              isDisabled
                                ? 'bg-gray-200 text-gray-500 cursor-not-allowed border border-gray-200 rounded-full flex items-center justify-center'
                                : 'bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-medium transition-all duration-300 group relative overflow-hidden flex items-center'
                            } px-4`}
                          >
                            {(() => {
                              const currentUserPlan = getCurrentPlanName();
                              const planName = plan.plan?.toLowerCase();
                              const isEnterprise = planName === 'enterprise';
                              const isFreeDisabled = (planName === 'free' || plan.metadata?.name?.toLowerCase() === 'free') && 
                                                   (currentUserPlan === 'pro' || currentUserPlan === 'enterprise');
                              
                              if (isUpgrading && !isCurrentPlan && !isEnterprise) {
                                return <span className="text-sm">Processing...</span>;
                              } else if (isCurrentPlan) {
                                return <span className="text-sm">Current Plan</span>;
                              } else if (isDisabled) {
                                return <span className="text-sm">{isFreeDisabled ? 'Downgrade Not Available' : 'Current Plan'}</span>;
                              } else {
                                const buttonText = isEnterprise ? 'Contact Sales' : `Upgrade to ${plan.metadata?.name || plan.plan}`;
                                return (
                                  <>
                                    <div className="flex items-center gap-3 relative z-20 transition-all duration-300 ease-out group-hover:opacity-0">
                                      <div className="w-8 h-8 bg-white rounded-[15px] flex items-center justify-center flex-shrink-0">
                                        {isEnterprise ? (
                                          <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                          </svg>
                                        ) : (
                                          <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                          </svg>
                                        )}
                                      </div>
                                      <span className="text-sm whitespace-nowrap">{buttonText}</span>
                                    </div>
                                    <div className="absolute inset-1 bg-white rounded-[13px] flex items-center justify-center gap-1 opacity-0 transition-all duration-300 ease-out group-hover:opacity-100 z-10">
                                      {isEnterprise ? (
                                        <>
                                          <svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                          </svg>
                                          <svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                          </svg>
                                          <svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                          </svg>
                                        </>
                                      ) : (
                                        <>
                                          <svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                          </svg>
                                          <svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                          </svg>
                                          <svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                          </svg>
                                          <svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                          </svg>
                                        </>
                                      )}
                                    </div>
                                  </>
                                );
                              }
                            })()}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : !isLoading ? (
              <div className="text-center py-12 mb-8">
                <div className="bg-white rounded-[20px] border border-gray-200 shadow-sm p-8">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Pricing Plans Available</h3>
                  <p className="text-gray-600 mb-4">
                    We&apos;re unable to load pricing plans at the moment. Please try refreshing the page or contact support.
                  </p>
                  <button
                    onClick={() => loadBillingData()}
                    className="h-10 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-medium transition-all duration-300 group relative overflow-hidden flex items-center px-4"
                  >
                    <div className="flex items-center gap-2 relative z-20 transition-all duration-300 ease-out group-hover:opacity-0">
                      <div className="w-6 h-6 bg-white rounded-[12px] flex items-center justify-center flex-shrink-0">
                        <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </div>
                      <span className="text-sm whitespace-nowrap">Retry</span>
                    </div>
                    <div className="absolute inset-1 bg-white rounded-[13px] flex items-center justify-center gap-1 opacity-0 transition-all duration-300 ease-out group-hover:opacity-100 z-10">
                      <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </div>
                  </button>
                </div>
              </div>
            ) : null}

            {/* Need help choosing section */}
            <div className="mt-8">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Need help choosing?</h3>
              <p className="text-gray-600">
                Contact our{' '}
                <button 
                  onClick={() => setShowEnterpriseModal(true)}
                  className="text-purple-600 hover:text-purple-500 underline"
                >
                  sales team
                </button>
                {' '}for a personalized recommendation based on your needs.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Enterprise Contact Modal */}
      <EnterpriseContactModal 
        isOpen={showEnterpriseModal} 
        onClose={() => setShowEnterpriseModal(false)} 
      />
    </DashboardLayout>
  );
} 