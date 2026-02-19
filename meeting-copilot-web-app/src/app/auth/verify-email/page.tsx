'use client';

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { apiService } from '@/lib/api';
import { motion } from 'framer-motion';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [resendEmail, setResendEmail] = useState(email || '');
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  const verifyEmailToken = useCallback(async (verificationToken: string) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await apiService.verifyEmail(verificationToken);

      if (response.success) {
        setIsVerified(true);
        setSuccessMessage(response.data?.message || 'Email verified successfully!');
        
        // Redirect to login after successful verification
        setTimeout(() => {
          router.push('/auth/login?verified=true');
        }, 3000);
      } else {
        setError(response.error || 'Invalid or expired verification token');
      }
    } catch (error) {
      console.error('Email verification error:', error);
      setError('An error occurred while verifying your email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    // If there's a token in the URL, automatically verify it
    if (token) {
      verifyEmailToken(token);
    }
  }, [token, verifyEmailToken]);

  const handleResendVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!resendEmail) {
      setError('Please enter your email address');
      return;
    }

    setIsResending(true);
    setError('');
    setResendSuccess(false);

    try {
      const response = await apiService.resendVerificationEmail(resendEmail);

      if (response.success) {
        setResendSuccess(true);
        setSuccessMessage('Verification email sent! Please check your inbox.');
      } else {
        setError(response.error || 'Failed to send verification email');
      }
    } catch (error) {
      console.error('Resend verification error:', error);
      setError('An error occurred while sending the verification email. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f0f1f5] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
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

        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
              <motion.img 
                src="/logo.png" 
                alt="Meeting Copilot Logo" 
                className="w-8 h-8 object-contain"
                animate={{ rotate: 360 }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </div>
          </div>
          <div className="mt-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">Verifying Your Email</h2>
            <p className="text-gray-600 font-display">Please wait while we verify your email address...</p>
          </div>
        </div>
      </div>
    );
  }

  if (isVerified) {
    return (
      <div className="min-h-screen bg-[#f0f1f5] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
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
          className="sm:mx-auto sm:w-full sm:max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-3xl font-display font-bold text-heading mb-4">
              Email Verified!
            </h2>
            <p className="text-gray-600 font-display leading-relaxed">
              {successMessage}
            </p>
          </div>

          <div className="bg-white rounded-[30px] p-8 shadow-xl">
            <div className="text-center space-y-6">
              <div className="bg-green-50 border border-green-200 rounded-[15px] p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3 text-left">
                    <h3 className="text-sm font-medium text-green-800 font-display">
                      Success!
                    </h3>
                    <p className="mt-1 text-sm text-green-700 font-display">
                      Your email has been verified. You can now sign in to your account.
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-500 font-display">
                Redirecting you to login in a few seconds...
              </p>
              
              <div className="space-y-3">
                <Link
                  href="/auth/login"
                  className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-display font-medium transition-all duration-300 group relative overflow-hidden flex items-center justify-center shadow-lg"
                >
                  <span className="relative z-10">Sign In Now</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Link>
                
                <Link
                  href="/"
                  className="w-full h-12 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 rounded-[15px] font-display font-medium transition-all duration-300 flex items-center justify-center"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f1f5] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <style jsx>{`
        /* PP Neue Montreal Font Faces */
        /* Custom styles for this component */

        .text-heading {
          color: #1f2937;
        }
      `}</style>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="sm:mx-auto sm:w-full sm:max-w-md"
      >
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
              <motion.img 
                src="/logo.png" 
                alt="Meeting Copilot Logo" 
                className="w-8 h-8 object-contain"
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
            Verify Your Email
          </h2>
          <p className="text-gray-600 font-display leading-relaxed">
            {token 
              ? "We&apos;re processing your verification..." 
              : "Enter your email to receive a new verification link"
            }
          </p>
        </div>

        <div className="bg-white rounded-[30px] p-8 shadow-xl">
          <div className="space-y-6">
            {/* Error Message */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 rounded-[15px] p-4"
              >
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800 font-display">Verification Failed</h3>
                    <p className="mt-1 text-sm text-red-700 font-display">{error}</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Success Message */}
            {resendSuccess && successMessage && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-green-50 border border-green-200 rounded-[15px] p-4"
              >
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-green-800 font-display">Email Sent</h3>
                    <p className="mt-1 text-sm text-green-700 font-display">{successMessage}</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Help Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-[15px] p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3 text-left">
                  <h3 className="text-sm font-medium text-blue-800 font-display">
                    Need to verify your email?
                  </h3>
                  <div className="mt-2 text-sm text-blue-700 font-display">
                    <ul className="list-disc list-inside space-y-1">
                      <li>Check your email and click the verification link</li>
                      <li>Or enter your email below to get a new link</li>
                      <li>Check your spam/junk folder if you don&apos;t see it</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Resend Verification Form */}
            <form onSubmit={handleResendVerification} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-heading font-display mb-2">
                  Email address
                </label>
                <div className="mt-1">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-[12px] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent font-display transition-all duration-200 bg-white"
                    placeholder="Enter your email address"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isResending}
                className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-display font-medium transition-all duration-300 group relative overflow-hidden flex items-center justify-center shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isResending ? (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="relative z-10">Sending...</span>
                  </div>
                ) : (
                  <span className="relative z-10">📧 Send Verification Email</span>
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
            </form>

            {/* Additional Actions */}
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 font-display">
                  Already verified?{' '}
                  <Link href="/auth/login" className="font-medium text-gray-900 hover:text-gray-700 transition-colors duration-200">
                    Sign in to your account
                  </Link>
                </p>
              </div>
              
              <div className="text-center">
                <Link href="/" className="text-sm text-gray-500 hover:text-gray-700 font-display transition-colors duration-200">
                  ← Back to home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f0f1f5] flex flex-col justify-center py-12 px-4">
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

        <div className="max-w-md mx-auto text-center">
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
          <h1 className="text-2xl font-display font-bold text-heading mb-2">Loading...</h1>
          <p className="text-gray-600 font-display">Please wait while we load the verification page...</p>
        </div>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
} 