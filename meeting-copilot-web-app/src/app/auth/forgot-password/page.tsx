'use client';

import { useState } from 'react';
import Link from 'next/link';
import { apiService } from '@/lib/api';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await apiService.forgotPassword(email);

      if (response.success) {
        setIsSuccess(true);
      } else {
        setError(response.error || 'Failed to send reset email');
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#f0f1f5] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <style jsx>{`
          /* PP Neue Montreal Font Faces */
          @font-face {
            font-family: "PP Neue Montreal";
            src: url("/fonts/ppneuemontreal-thin.otf") format("opentype");
            font-weight: 100;
            font-style: normal;
            font-display: swap;
          }

          @font-face {
            font-family: "PP Neue Montreal";
            src: url("/fonts/ppneuemontreal-book.otf") format("opentype");
            font-weight: 400;
            font-style: normal;
            font-display: swap;
          }

          @font-face {
            font-family: "PP Neue Montreal";
            src: url("/fonts/ppneuemontreal-medium.otf") format("opentype");
            font-weight: 500;
            font-style: normal;
            font-display: swap;
          }

          @font-face {
            font-family: "PP Neue Montreal";
            src: url("/fonts/ppneuemontreal-bold.otf") format("opentype");
            font-weight: 700;
            font-style: normal;
            font-display: swap;
          }

          .font-display {
            font-family: "PP Neue Montreal", -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }

          .text-heading {
            color: #1f2937;
          }
        `}</style>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-md w-full space-y-8"
        >
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircleIcon className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-3xl font-display font-bold text-heading mb-4">
              Check Your Email
            </h2>
            <p className="text-gray-600 font-display leading-relaxed">
              If an account with that email exists, we&apos;ve sent you a password reset link.
            </p>
            
            <div className="mt-8 space-y-6">
              <div className="bg-white rounded-[20px] border border-gray-100 p-6 shadow-lg">
                <div className="text-sm text-gray-700 font-display">
                  <p className="font-display font-medium text-gray-900 mb-3">Next Steps:</p>
                  <ul className="space-y-2 text-left">
                    <li className="flex items-start">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      Check your email inbox for the reset link
                    </li>
                    <li className="flex items-start">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      Check your spam/junk folder if you don&apos;t see it
                    </li>
                    <li className="flex items-start">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                      The link will expire in 1 hour for security
                    </li>
                  </ul>
                </div>
              </div>
              
              <Link
                href="/auth/login"
                className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-display font-medium transition-all duration-300 group relative overflow-hidden flex items-center justify-center shadow-lg"
              >
                <span className="relative z-10">Back to Sign In</span>
                <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f1f5] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <style jsx>{`
        /* Custom styles for this component */

        .text-heading {
          color: #1f2937;
        }
      `}</style>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md w-full space-y-8"
      >
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
              <motion.img 
                src="/logo.png" 
                alt="Meeting Copilot Logo" 
                className="w-6 h-6 object-contain"
                animate={{ rotate: 360 }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </div>
          </div>
          <h2 className="text-3xl font-display font-bold text-heading mb-4">
            Forgot Your Password?
          </h2>
          <p className="text-gray-600 font-display leading-relaxed">
            Enter your email address and we&apos;ll send you a link to reset your password.
          </p>
        </div>
        
        <div className="bg-white rounded-[30px] p-8 shadow-xl">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 rounded-[15px] p-4"
              >
                <div className="flex">
                  <XCircleIcon className="w-5 h-5 text-red-400 mt-0.5" />
                  <div className="ml-3">
                    <p className="text-sm text-red-800 font-display">{error}</p>
                  </div>
                </div>
              </motion.div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-sans font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-[12px] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent font-display transition-all duration-200 bg-white"
                placeholder="Enter your email address"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-display font-medium transition-all duration-300 group relative overflow-hidden flex items-center justify-center shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="relative z-10">
                {isLoading ? 'Sending Reset Link...' : 'Send Reset Link'}
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>

            <div className="text-center space-y-3">
              <Link
                href="/auth/login"
                className="text-sm text-gray-600 hover:text-gray-900 font-display transition-colors duration-200"
              >
                Back to Sign In
              </Link>
              <div className="text-sm text-gray-500 font-display">
                Don&apos;t have an account?{' '}
                <Link href="/auth/signup" className="text-gray-900 hover:text-gray-700 font-medium transition-colors duration-200">
                  Sign up
                </Link>
              </div>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
