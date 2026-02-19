'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { apiService } from '@/lib/api';

interface ProfileData {
  email: string;
  firstName: string;
  lastName: string;
  appearance: {
    theme: 'light' | 'dark' | 'system';
  };
}

export default function ProfileSettingsPage() {
  const [profile, setProfile] = useState<ProfileData>({
    email: '',
    firstName: '',
    lastName: '',
    appearance: {
      theme: 'light'
    }
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [firstNameInput, setFirstNameInput] = useState('');
  const [lastNameInput, setLastNameInput] = useState('');

  const normalizeTheme = useCallback((value?: unknown): ProfileData['appearance']['theme'] => {
    const allowedThemes: ProfileData['appearance']['theme'][] = ['light', 'dark', 'system'];
    return allowedThemes.includes(value as ProfileData['appearance']['theme'])
      ? (value as ProfileData['appearance']['theme'])
      : 'light';
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const response = await apiService.getCurrentUser();
      if (response.success && response.data) {
        const user = response.data;
        setProfile({
          email: user.email,
          firstName: user.profile?.firstName || '',
          lastName: user.profile?.lastName || '',
          appearance: {
            theme: normalizeTheme(user.preferences?.theme)
          }
        });
        setFirstNameInput(user.profile?.firstName || '');
        setLastNameInput(user.profile?.lastName || '');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setIsLoading(false);
    }
  }, [normalizeTheme]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleNameChange = async () => {
    const trimmedFirstName = firstNameInput.trim();
    const trimmedLastName = lastNameInput.trim();

    if (!trimmedFirstName) {
      alert('Please enter your first name');
      return;
    }

    if (
      trimmedFirstName === profile.firstName &&
      trimmedLastName === profile.lastName
    ) {
      return;
    }

    setIsSaving(true);
    try {
      const response = await apiService.updateProfile({
        profile: {
          firstName: trimmedFirstName,
          lastName: trimmedLastName,
        }
      });

      if (response.success) {
        setProfile(prev => ({
          ...prev,
          firstName: trimmedFirstName,
          lastName: trimmedLastName,
        }));
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleThemeChange = async (theme: 'light' | 'dark' | 'system') => {
    try {
      const response = await apiService.updatePreferences({ theme });
      if (response.success) {
        setProfile(prev => ({
          ...prev,
          appearance: { theme }
        }));
      }
    } catch (error) {
      console.error('Error updating theme:', error);
    }
  };

  if (isLoading) {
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
        <div className="bg-white border-b border-gray-100 px-4 sm:px-6 py-4 sm:py-5">
          <div className="flex items-center justify-between">
            <div className="w-full">
              <h1 className="text-lg sm:text-xl font-display font-medium text-gray-900">Personal settings</h1>
              <nav className="mt-3 sm:mt-4">
                <div className="flex flex-wrap gap-3 sm:space-x-8 sm:gap-0">
                  <button className="border-b-2 border-purple-500 pb-2 text-xs sm:text-sm font-display font-medium text-purple-600 whitespace-nowrap">
                    Personal profile
                  </button>
                  <Link href="/dashboard/settings/security" className="border-b-2 border-transparent pb-2 text-xs sm:text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-purple-200 whitespace-nowrap font-sans">
                    Security & access
                  </Link>
                  <Link href="/dashboard/settings/privacy" className="border-b-2 border-transparent pb-2 text-xs sm:text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-purple-200 whitespace-nowrap font-sans">
                    Data & privacy
                  </Link>
                  <Link href="/dashboard/settings/billing" className="border-b-2 border-transparent pb-2 text-xs sm:text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-purple-200 whitespace-nowrap font-sans">
                    Billing
                  </Link>
                </div>
              </nav>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar bg-white">
          <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6">

            {/* Email */}
            <div className="bg-white rounded-[15px] sm:rounded-[20px] p-4 sm:p-6 lg:p-8 shadow-sm border border-gray-200">
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-sm font-sans font-medium text-gray-900">
                    Email
                  </label>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1 font-sans">
                    Your email address is used for login and account identification.
                  </p>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="email"
                    value={profile.email}
                    readOnly
                    className="flex-1 px-3 sm:px-4 py-2 border border-gray-200 rounded-[15px] bg-gray-50 text-gray-700 cursor-not-allowed text-sm font-sans"
                    placeholder="your.email@example.com"
                  />
                </div>
            
              </div>
            </div>

            {/* Name */}
            <div className="bg-white rounded-[15px] sm:rounded-[20px] p-4 sm:p-6 lg:p-8 shadow-sm border border-gray-200">
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-sm font-sans font-medium text-gray-900">
                    Name
                  </label>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1 font-sans">
                    Keep your profile up to date so teammates know who you are.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="first-name" className="block text-xs text-gray-500 uppercase tracking-wide mb-1 font-sans">
                      First name
                    </label>
                    <input
                      type="text"
                      id="first-name"
                      value={firstNameInput}
                      onChange={(e) => setFirstNameInput(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2 border border-gray-200 rounded-[15px] focus:ring-1 focus:ring-purple-500 focus:border-purple-500 text-sm font-sans"
                      placeholder="Enter first name"
                    />
                  </div>
                  <div>
                    <label htmlFor="last-name" className="block text-xs text-gray-500 uppercase tracking-wide mb-1 font-sans">
                      Last name
                    </label>
                    <input
                      type="text"
                      id="last-name"
                      value={lastNameInput}
                      onChange={(e) => setLastNameInput(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2 border border-gray-200 rounded-[15px] focus:ring-1 focus:ring-purple-500 focus:border-purple-500 text-sm font-sans"
                      placeholder="Enter last name (optional)"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                  <button
                    onClick={handleNameChange}
                    disabled={
                      !firstNameInput.trim() ||
                      (firstNameInput.trim() === profile.firstName &&
                        lastNameInput.trim() === profile.lastName) ||
                      isSaving
                    }
                    className="h-9 sm:h-10 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-medium transition-all duration-300 group relative overflow-hidden flex items-center px-3 sm:px-4 disabled:opacity-50 disabled:cursor-not-allowed justify-center sm:justify-start font-display"
                  >
                    {isSaving ? (
                      <span className="text-xs sm:text-sm">Saving...</span>
                    ) : (
                      <>
                        <div className="flex items-center gap-1 sm:gap-2 relative z-20 transition-all duration-300 ease-out group-hover:opacity-0">
                          <div className="w-5 h-5 sm:w-6 sm:h-6 bg-white rounded-[12px] flex items-center justify-center flex-shrink-0">
                            <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <span className="text-xs sm:text-sm whitespace-nowrap">Change</span>
                        </div>
                        <div className="absolute inset-1 bg-white rounded-[13px] flex items-center justify-center gap-1 opacity-0 transition-all duration-300 ease-out group-hover:opacity-100 z-10">
                          <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      </>
                    )}
                  </button>
                </div>
                
                <p className="text-xs sm:text-sm text-gray-500 font-sans">
                  Your first name is required; last name is optional.
                </p>
              </div>
            </div>


          

          </div>
        </div>
      </div>
    </DashboardLayout>
  );
} 