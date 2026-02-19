'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

function DesktopSuccessContent() {
  const searchParams = useSearchParams();
  const [token, setToken] = useState('');
  const [copied, setCopied] = useState(false);
  const [redirectAttempted, setRedirectAttempted] = useState(false);

  useEffect(() => {
    const tokenFromUrl = searchParams.get('token');
    const refreshTokenFromUrl = searchParams.get('refresh_token');
    const expiresAtFromUrl = searchParams.get('expires_at');
    
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
      
      const params = new URLSearchParams({
        token: tokenFromUrl,
      });
      
      if (refreshTokenFromUrl) {
        params.append('refresh_token', refreshTokenFromUrl);
      }
      
      if (expiresAtFromUrl) {
        params.append('expires_at', expiresAtFromUrl);
      }
      
      const deepLinkUrl = `meetingcopilot://auth?${params.toString()}`;
      
      console.log('[DesktopSuccess] Deep link URL:', deepLinkUrl);
      console.log('[DesktopSuccess] Token length:', tokenFromUrl.length);
      console.log('[DesktopSuccess] Has refresh token:', !!refreshTokenFromUrl);
      console.log('[DesktopSuccess] Expires at:', expiresAtFromUrl);
      
      const openDeepLink = () => {
        try {
          console.log('[DesktopSuccess] Attempting to open deep link...');
          window.location.href = deepLinkUrl;
          
          setTimeout(() => {
            const link = document.createElement('a');
            link.href = deepLinkUrl;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            console.log('[DesktopSuccess] Deep link opened via hidden link');
          }, 100);
          
          setRedirectAttempted(true);
        } catch (error) {
          console.error('[DesktopSuccess] Failed to open deep link:', error);
          setRedirectAttempted(true);
        }
      };
      
      setTimeout(openDeepLink, 500);
    } else {
      console.error('[DesktopSuccess] No token found in URL params');
    }
  }, [searchParams]);

  const copyToken = () => {
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#f0f1f5] flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-[30px] shadow-xl p-12">
          <div className="flex justify-center mb-8">
            <Link
              href="/"
              className="flex items-center gap-3 hover:opacity-80 transition-opacity duration-200"
            >
              <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center">
                <motion.div 
                  className="w-8 h-8 flex items-center justify-center"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                >
                  <Image
                    src="/logo.png"
                    alt="Meeting Copilot Logo"
                    className="w-6 h-6 object-contain"
                    width={24}
                    height={24}
                    priority
                  />
                </motion.div>
              </div>
              <span className="text-xl font-display font-medium text-gray-900">Meeting Copilot</span>
            </Link>
          </div>

          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
              className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6"
            >
              <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </motion.div>
            
            <h1 className="text-3xl font-display font-medium text-gray-900 mb-4">
              Login Successful!
            </h1>
            <p className="text-lg text-gray-600 mb-2">
              Attempting to open Meeting Copilot desktop app...
            </p>
          </div>

          {redirectAttempted && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
           

              {token && (
                <div className="bg-blue-50 border border-blue-200 rounded-[20px] p-6">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">
                    Development Mode: Copy Token Manually
                  </h3>
                  <div className="relative">
                    <div className="bg-white rounded-lg p-4 border border-gray-200 break-all text-xs font-mono text-gray-800 max-h-32 overflow-y-auto">
                      {token}
                    </div>
                    <button
                      onClick={copyToken}
                      className="mt-3 w-full bg-gray-900 hover:bg-gray-800 text-white rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                    >
                      {copied ? 'Copied!' : 'Copy Token'}
                    </button>
                  </div>
                  <p className="text-xs text-gray-600 mt-3">
                    Paste this token in the desktop app&apos;s manual token input field (if available in dev mode).
                  </p>
                </div>
              )}

              <div className="text-center">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Continue to Web Dashboard
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DesktopSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f0f1f5] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-sans">Loading...</p>
        </div>
      </div>
    }>
      <DesktopSuccessContent />
    </Suspense>
  );
}

