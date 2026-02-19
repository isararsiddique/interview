'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { apiService } from '@/lib/api';

function PaymentSuccessContent() {
  const [subscription, setSubscription] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    loadSubscriptionData();
  }, []);

  const loadSubscriptionData = async () => {
    try {
      const response = await apiService.getCurrentSubscription();
      if (response.success) {
        setSubscription(response.data);
      }
    } catch (error) {
      console.error('Error loading subscription:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <div className="text-center">
              {/* Success Icon */}
              <CheckCircleIcon className="mx-auto h-16 w-16 text-green-500" />
              
              <h2 className="mt-6 text-3xl font-bold text-gray-900">
                Payment Successful!
              </h2>
              
              <p className="mt-2 text-sm text-gray-600">
                Your subscription has been updated successfully.
              </p>

              {/* Subscription Details */}
              {!isLoading && subscription && (
                <div className="mt-6 bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    New Subscription Details
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Plan:</span>
                      <span className="font-medium capitalize">{subscription.plan}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status:</span>
                      <span className="font-medium capitalize text-green-600">{subscription.status}</span>
                    </div>
                    {subscription.billing?.currentPeriodEnd && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Next Billing:</span>
                        <span className="font-medium">
                          {new Date(subscription.billing.currentPeriodEnd).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Session ID for reference */}
              {sessionId && (
                <div className="mt-4">
                  <p className="text-xs text-gray-500">
                    Transaction ID: {sessionId.substring(0, 20)}...
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="mt-8 space-y-3">
                <button
                  onClick={() => router.push('/dashboard/settings/billing')}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Manage Billing
                </button>
                
                <button
                  onClick={() => router.push('/dashboard')}
                  className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Go to Dashboard
                </button>
              </div>

              {/* What's Next */}
              <div className="mt-8 text-left bg-blue-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-900 mb-2">What&apos;s next?</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Your new plan features are now active</li>
                  <li>• Check your email for the receipt</li>
                  <li>• Explore the enhanced features in your dashboard</li>
                  <li>• Contact support if you have any questions</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <DashboardLayout>
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
          <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </DashboardLayout>
    }>
      <PaymentSuccessContent />
    </Suspense>
  );
} 