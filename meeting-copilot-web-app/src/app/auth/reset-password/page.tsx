'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { apiService } from '@/lib/api';
import { EyeIcon, EyeSlashIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (!tokenParam) {
      setError('No reset token provided. Please check your email for the correct link.');
      return;
    }
    setToken(tokenParam);
  }, [searchParams]);

  const validatePassword = (password: string): string[] => {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    return errors;
  };

  const handlePasswordChange = (password: string) => {
    setNewPassword(password);
    const errors = validatePassword(password);
    setValidationErrors(errors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      setError('No reset token available');
      return;
    }

    if (validationErrors.length > 0) {
      setError('Please fix the password requirements before continuing');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await apiService.resetPassword(token, newPassword);

      if (response.success) {
        setIsSuccess(true);
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push('/auth/login?password-reset=success');
        }, 3000);
      } else {
        setError(response.error || 'Failed to reset password');
      }
    } catch (error) {
      console.error('Password reset error:', error);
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
              Password Reset Successfully!
            </h2>
            <p className="text-gray-600 font-display leading-relaxed">
              Your password has been updated successfully.
            </p>
            
            <div className="mt-8">
              <Link
                href="/auth/login"
                className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-display font-medium transition-all duration-300 group relative overflow-hidden flex items-center justify-center shadow-lg"
              >
                <span className="relative z-10">Sign In Now</span>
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
            Reset Your Password
          </h2>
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

            <div className="space-y-4">
              <div>
                <label htmlFor="new-password" className="block text-sm font-sans font-medium text-gray-700 mb-2">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    name="new-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-[12px] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent font-display transition-all duration-200 bg-white"
                    placeholder="Enter your new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
                {validationErrors.length > 0 && (
                  <div className="mt-2 text-sm text-red-600 font-display">
                    {validationErrors.map((error, index) => (
                      <p key={index}>{error}</p>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-sans font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirm-password"
                    name="confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-[12px] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent font-display transition-all duration-200 bg-white"
                    placeholder="Confirm your new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showConfirmPassword ? (
                      <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-display font-medium transition-all duration-300 group relative overflow-hidden flex items-center justify-center shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="relative z-10">
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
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

        <div className="max-w-md w-full space-y-8 text-center">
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
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <h2 className="text-2xl font-display font-bold text-heading">Loading...</h2>
          <p className="text-gray-600 font-display">Please wait while we load the password reset page...</p>
        </div>
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
}
