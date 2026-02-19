'use client';

import { useState, useEffect, FormEvent } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { 
  KeyIcon, 
  ComputerDesktopIcon,
  EyeIcon,
  EyeSlashIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { apiService } from '@/lib/api';

interface SecuritySettings {
  passwordLastChanged: string;
  activeSessions: ActiveSession[];
}

interface ActiveSession {
  id: string;
  device: string;
  browser: string;
  location: string;
  lastActivity: string;
  current: boolean;
}

export default function SecuritySettingsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings | null>(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  useEffect(() => {
    loadSecuritySettings();
  }, []);

  const loadSecuritySettings = async () => {
    setIsLoading(true);
    try {
      // Load active sessions from API
      const sessionsResponse = await apiService.getActiveSessions();
      
      if (sessionsResponse.success && sessionsResponse.data?.sessions) {
        const normalizedSessions: ActiveSession[] = sessionsResponse.data.sessions.map(session => ({
          id: session.id,
          device: session.deviceInfo?.deviceName || session.deviceInfo?.platform || 'Unknown device',
          browser: session.deviceInfo?.browser || 'Unknown browser',
          location: session.deviceInfo?.ipAddress ? `IP ${session.deviceInfo.ipAddress}` : 'Unknown location',
          lastActivity: session.lastActivityAt || session.createdAt || new Date().toISOString(),
          current: Boolean(session.isCurrent),
        }));

        setSecuritySettings({
          passwordLastChanged: '2024-01-15', // This could come from user profile
          activeSessions: normalizedSessions
        });
      } else {
        console.error('Error loading active sessions:', sessionsResponse.error);
        // Fallback to mock data
        setSecuritySettings({
          passwordLastChanged: '2024-01-15',
          activeSessions: [
            {
              id: '1',
              device: 'MacBook Pro',
              browser: 'Chrome 120.0',
              location: 'San Francisco, CA',
              lastActivity: '2024-01-20T10:30:00Z',
              current: true
            }
          ]
        });
      }
    } catch (error) {
      console.error('Error loading security settings:', error);
      setSecuritySettings({
        passwordLastChanged: '2024-01-15',
        activeSessions: [
          {
            id: '1',
            device: 'MacBook Pro',
            browser: 'Chrome 120.0',
            location: 'San Francisco, CA',
            lastActivity: '2024-01-20T10:30:00Z',
            current: true
          }
        ]
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (passwords.new !== passwords.confirm) {
      alert('New passwords do not match');
      return;
    }

    if (!passwords.current.trim()) {
      alert('Please enter your current password');
      return;
    }

    if (passwords.new.length < 8) {
      alert('New password must be at least 8 characters long');
      return;
    }

    try {
      const response = await apiService.changePassword(passwords.current, passwords.new);
      
      if (response.success) {
        setPasswords({ current: '', new: '', confirm: '' });
        alert('Password changed successfully');
      } else {
        alert(response.error || 'Failed to change password');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      alert('An error occurred while changing your password');
    }
  };

  const handleTerminateSession = async (sessionId: string) => {
    if (!confirm('Are you sure you want to terminate this session?')) {
      return;
    }

    try {
      const response = await apiService.terminateSession(sessionId);
      
      if (response.success) {
        // Remove the session from the local state
        if (securitySettings) {
          setSecuritySettings({
            ...securitySettings,
            activeSessions: securitySettings.activeSessions.filter(s => s.id !== sessionId)
          });
        }
        alert('Session terminated successfully');
      } else {
        alert(response.error || 'Failed to terminate session');
      }
    } catch (error) {
      console.error('Error terminating session:', error);
      alert('An error occurred while terminating the session');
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
              <h1 className="text-lg sm:text-xl font-medium text-gray-900 font-display">Personal settings</h1>
              <nav className="mt-3 sm:mt-4">
                <div className="flex flex-wrap gap-3 sm:space-x-8 sm:gap-0">
                  <Link href="/dashboard/settings/profile" className="border-b-2 border-transparent pb-2 text-xs sm:text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-purple-200 whitespace-nowrap font-sans">
                    Personal profile
                  </Link>
                  <button className="border-b-2 border-purple-500 pb-2 text-xs sm:text-sm font-medium text-purple-600 whitespace-nowrap font-display">
                    Security & access
                  </button>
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
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
          <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
            
            {/* Password Section */}
            <div className="bg-white rounded-[15px] sm:rounded-[20px] border border-gray-200 p-4 sm:p-6 lg:p-8 shadow-sm">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center">
                  <KeyIcon className="h-4 w-4 text-gray-600" />
                </div>
                <h2 className="text-base sm:text-lg font-medium text-gray-900 font-display">Password</h2>
              </div>
              
              <p className="text-xs sm:text-sm text-gray-600 mb-4 font-sans">
                Update your password to keep your account secure.
              </p>

              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-sans">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={passwords.current}
                      onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                      required
                      className="w-full px-3 sm:px-4 py-2 text-sm border border-gray-200 rounded-[15px] focus:ring-1 focus:ring-purple-500 focus:border-purple-500 pr-10 font-sans"
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showCurrentPassword ? (
                        <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-sans">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={passwords.new}
                      onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                      required
                      className="w-full px-3 sm:px-4 py-2 text-sm border border-gray-200 rounded-[15px] focus:ring-1 focus:ring-purple-500 focus:border-purple-500 pr-10 font-sans"
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showNewPassword ? (
                        <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-sans">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={passwords.confirm}
                      onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                      required
                      className="w-full px-3 sm:px-4 py-2 text-sm border border-gray-200 rounded-[15px] focus:ring-1 focus:ring-purple-500 focus:border-purple-500 pr-10 font-sans"
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? (
                        <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!passwords.current.trim() || !passwords.new.trim() || passwords.new !== passwords.confirm}
                  className="h-9 sm:h-10 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 text-white disabled:text-gray-600 rounded-[15px] font-medium transition-all duration-300 group relative overflow-hidden flex items-center px-3 sm:px-4 font-display"
                >
                  <div className="flex items-center gap-1 sm:gap-2 relative z-20 transition-all duration-300 ease-out group-hover:opacity-0">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 bg-white rounded-[12px] flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-xs sm:text-sm whitespace-nowrap">Change Password</span>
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
                </button>
              </form>
            </div>

            {/* Active Sessions */}
            <div className="bg-white rounded-[15px] sm:rounded-[20px] border border-gray-200 p-4 sm:p-6 lg:p-8 shadow-sm">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center">
                  <ComputerDesktopIcon className="h-4 w-4 text-gray-600" />
                </div>
                <h2 className="text-base sm:text-lg font-medium text-gray-900 font-display">Active Sessions</h2>
              </div>
              
              <p className="text-xs sm:text-sm text-gray-600 mb-4 font-sans">
                Manage your active sessions and sign out of devices you don&apos;t recognize.
              </p>

              {securitySettings?.activeSessions.length > 0 ? (
                <div className="space-y-3 sm:space-y-4">
                  {securitySettings.activeSessions.map((session) => (
                    <div key={session.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 border border-gray-200 rounded-[15px] gap-3">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="font-medium text-gray-900 font-display">{session.device}</span>
                          {session.current && (
                            <span className="inline-block px-2 py-1 text-xs bg-white border border-green-200 text-green-600 rounded-full font-sans">
                              Current
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 font-sans">{session.browser} • {session.location}</p>
                        <p className="text-xs text-gray-500 font-sans">
                          Last activity: {new Date(session.lastActivity).toLocaleString()}
                        </p>
                      </div>
                      {!session.current && (
                        <button
                          onClick={() => handleTerminateSession(session.id)}
                          className="text-red-600 hover:text-red-800 p-2 rounded-full hover:bg-white hover:border hover:border-red-200 font-display text-xs sm:text-sm"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <ComputerDesktopIcon className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="font-sans text-sm">No active sessions</p>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </DashboardLayout>
  );
} 