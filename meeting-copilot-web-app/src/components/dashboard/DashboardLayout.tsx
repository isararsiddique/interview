'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import { apiService } from '@/lib/api';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { fontVariables } from '@/lib/fonts';

interface User {
  id?: string;
  email: string;
  profile?: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
    role?: string;
    company?: string;
    industry?: string;
  };
  preferences?: {
    language?: string;
    timezone?: string;
    theme?: string;
  };
  subscription?: {
    tier: string;
    status: string;
    expiresAt?: string;
  };
}

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  const loadUserData = useCallback(async () => {
    try {
      // Check if user is authenticated
      if (!apiService.isAuthenticated()) {
        router.push('/login');
        return;
      }

      // Get user data
      const userResponse = await apiService.getCurrentUser();
      if (!userResponse.success) {
        // Try to refresh token
        const refreshSuccess = await apiService.handleTokenExpiration();
        if (!refreshSuccess) {
          router.push('/login');
          return;
        }
        // Retry getting user data
        const retryResponse = await apiService.getCurrentUser();
        if (!retryResponse.success) {
          router.push('/login');
          return;
        }
        setUser(retryResponse.data!);
      } else {
        setUser(userResponse.data!);
      }

    } catch (error) {
      console.error('Error loading user data:', error);
      router.push('/login');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f0f1f5] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <div className={`h-screen flex bg-gradient-to-br from-[#f0f1f5] to-[#e8eaf3] p-2 sm:p-4 lg:p-6 ${fontVariables}`}>
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-40 z-40 lg:hidden"
          onClick={toggleMobileMenu}
        />
      )}

      {/* Layout container with responsive spacing */}
      <div className="flex flex-1 gap-2 sm:gap-4 lg:gap-5">
        {/* Sidebar container - Hidden on mobile, shown as overlay */}
        <div className={`
          fixed top-0 left-0 h-full w-64 z-50 lg:relative lg:top-auto lg:left-auto lg:z-auto lg:w-64
          transform transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="h-full p-2 sm:p-4 lg:p-0">
            <Sidebar user={user} />
          </div>
        </div>
        
        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center justify-between p-4 bg-white rounded-t-[15px] sm:rounded-t-[20px] border-b border-gray-100">
            <button
              onClick={toggleMobileMenu}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isMobileMenuOpen ? (
                <XMarkIcon className="h-6 w-6 text-gray-600" />
              ) : (
                <Bars3Icon className="h-6 w-6 text-gray-600" />
              )}
            </button>
            <h1 className="text-lg font-medium text-gray-900 font-display">Dashboard</h1>
            <div className="w-10" /> {/* Spacer for center alignment */}
          </div>

          <main className="flex-1 overflow-hidden bg-white rounded-[15px] sm:rounded-[20px] lg:rounded-[25px] shadow-lg border border-gray-100">
            <div className="h-full custom-scrollbar overflow-y-auto">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* Global styles for custom scrollbar */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
          margin: 4px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(147, 51, 234, 0.3);
          border-radius: 20px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(147, 51, 234, 0.5);
        }
        
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(147, 51, 234, 0.3) transparent;
        }
      `}</style>
    </div>
  );
} 