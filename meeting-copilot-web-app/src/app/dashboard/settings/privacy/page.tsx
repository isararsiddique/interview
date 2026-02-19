'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { 
  ShieldExclamationIcon
} from '@heroicons/react/24/outline';
import { apiService } from '@/lib/api';

function StatusModal({
  isOpen,
  title,
  message,
  confirmLabel = 'OK',
  onConfirm,
}: {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="mt-2 text-sm text-gray-600">{message}</p>
        <div className="mt-6 flex justify-end">
          <button
            onClick={onConfirm}
            className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PrivacySettingsPage() {
  const router = useRouter();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusModal, setStatusModal] = useState({
    open: false,
    title: '',
    message: '',
  });
  const [redirectOnClose, setRedirectOnClose] = useState(false);

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE MY ACCOUNT') {
      alert('Please type "DELETE MY ACCOUNT" to confirm');
      return;
    }

    try {
      setIsDeleting(true);
      const response = await apiService.deleteAccount();

      if (response.success) {
        setStatusModal({
          open: true,
          title: 'Account deleted',
          message: 'Your account has been deleted. You will be redirected to the login page.',
        });
        setRedirectOnClose(true);
        setShowDeleteConfirm(false);
        setDeleteConfirmText('');
      } else {
        alert(response.error || 'Failed to delete account. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting account:', error);
      alert('An unexpected error occurred while deleting your account.');
    } finally {
      setIsDeleting(false);
    }
  };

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
                  <button className="border-b-2 border-purple-500 pb-2 text-sm font-medium text-purple-600">
                    Data & privacy
                  </button>
                  <Link href="/dashboard/settings/billing" className="border-b-2 border-transparent pb-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-purple-200">
                    Billing
                  </Link>
                </div>
              </nav>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* Danger Zone */}
            <div className="bg-white border border-red-200 rounded-[20px] p-8 shadow-sm">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-white border border-red-200 flex items-center justify-center">
                  <ShieldExclamationIcon className="h-4 w-4 text-red-600" />
                </div>
                <h2 className="text-lg font-medium text-red-900">Danger Zone</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-red-900 mb-2">Delete Account</h3>
                  <p className="text-sm text-red-700 mb-4">
                    Permanently delete your account and all associated data. This action cannot be undone.
                  </p>
                  
                  {!showDeleteConfirm ? (
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="px-4 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                    >
                      Delete Account
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-red-900 mb-1">
                          Type &quot;DELETE MY ACCOUNT&quot; to confirm:
                        </label>
                        <input
                          type="text"
                          className="w-full px-4 py-2 border border-red-300 rounded-[15px] focus:ring-1 focus:ring-red-500 focus:border-red-500"
                          value={deleteConfirmText}
                          onChange={(e) => setDeleteConfirmText(e.target.value)}
                        />
                      </div>
                      <div className="flex space-x-3">
                        <button
                          onClick={handleDeleteAccount}
                          disabled={deleteConfirmText !== 'DELETE MY ACCOUNT' || isDeleting}
                          className="px-4 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                        <button
                          onClick={() => {
                            setShowDeleteConfirm(false);
                            setDeleteConfirmText('');
                          }}
                          className="px-4 py-2 border border-gray-200 text-gray-700 rounded-full hover:border-red-200 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
      <StatusModal
        isOpen={statusModal.open}
        title={statusModal.title}
        message={statusModal.message}
        onConfirm={() => {
          setStatusModal(prev => ({ ...prev, open: false }));
          if (redirectOnClose) {
            setRedirectOnClose(false);
            router.push('/auth/login');
          }
        }}
      />
    </DashboardLayout>
  );
} 