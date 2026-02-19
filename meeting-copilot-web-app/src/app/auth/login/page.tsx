'use client';

import { useState, Suspense, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiService, LoginRequest } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';

function LoginContent() {
  const [formData, setFormData] = useState<LoginRequest>({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [isResendingVerification, setIsResendingVerification] = useState(false);
  const [currentReview, setCurrentReview] = useState(0);

  const searchParams = useSearchParams();
  const router = useRouter();
  const redirect = searchParams.get('redirect');
  const isDesktop = redirect === 'desktop';

  // Review testimonials
  const reviews = [
    {
      id: 1,
      text: "Meeting Copilot has completely transformed how I work in meetings. It's like having a personal assistant that never misses anything.",
      author: "Sarah Chen",
      rating: 5
    },
    {
      id: 2,
      text: "The AI insights are incredible. It helps me stay focused and never miss important details during calls.",
      author: "Mike Johnson",
      rating: 5
    },
    {
      id: 3,
      text: "This tool is very useful to me, just like having a second brain. We can easily revisit and analyze previous meetings.",
      author: "Roy Matew",
      rating: 5
    }
  ];

  // Auto-rotate reviews
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentReview((prev) => (prev + 1) % reviews.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [reviews.length]);

  // Check for success messages from URL params or other pages
  useEffect(() => {
    const verified = searchParams.get('verified');
    const signup = searchParams.get('signup');
    const passwordReset = searchParams.get('password-reset');
    
    if (verified === 'true') {
      setSuccessMessage('✅ Email verified successfully! You can now sign in.');
    } else if (signup === 'success') {
      setSuccessMessage('✅ Please check your email and verify your account before signing in.');
    } else if (passwordReset === 'success') {
      setSuccessMessage('✅ Password reset successfully! You can now sign in with your new password.');
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value.trim()
    }));
    if (error) setError(''); // Clear error when user starts typing
    if (successMessage) setSuccessMessage(''); // Clear success message when user starts typing
  };

  const validateForm = () => {
    if (!formData.email || !formData.password) {
      return 'Please fill in all fields';
    }

    if (!formData.email.includes('@') || !formData.email.includes('.')) {
      return 'Please enter a valid email address';
    }

    return null;
  };

  const handleResendVerification = async () => {
    if (!formData.email) {
      setError('Please enter your email address first');
      return;
    }

    setIsResendingVerification(true);
    try {
      const response = await apiService.resendVerificationEmail(formData.email);
      if (response.success) {
        setSuccessMessage('✅ Verification email sent! Please check your inbox.');
        setNeedsVerification(false);
        setError('');
      } else {
        setError(response.error || 'Failed to send verification email');
      }
    } catch (error) {
      console.error('Resend verification error:', error);
      setError('Failed to send verification email. Please try again.');
    } finally {
      setIsResendingVerification(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setNeedsVerification(false);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiService.login(formData);
      
      if (!response.success) {
        const errorMessage = response.error || 'Login failed. Please try again.';
        
        // Check if error is related to email verification
        if (errorMessage.toLowerCase().includes('verify') || 
            errorMessage.toLowerCase().includes('verification') ||
            errorMessage.toLowerCase().includes('email not verified')) {
          setNeedsVerification(true);
          setError('Your email address is not yet verified. Please check your inbox or request a new verification email.');
        } else {
          setError(errorMessage);
        }
        setIsLoading(false);
        return;
      }

      // Successful login - tokens are already stored by the API service
      if (isDesktop) {
        const params = new URLSearchParams({
          token: response.data!.accessToken,
        });
        
        if (response.data!.refreshToken) {
          params.append('refresh_token', response.data!.refreshToken);
        }
        
        const expiresAt = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60);
        params.append('expires_at', expiresAt.toString());
        
        router.push(`/auth/desktop-success?${params.toString()}`);
        return;
      }
      router.push('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f1f5] flex">
      {/* Left Side - Image with Review Overlay */}
      <div className="hidden lg:flex lg:w-1/2 relative p-8">
        <div className="relative w-full h-full">
          {/* Background Video */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-[30px] overflow-hidden">
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover mix-blend-overlay"
              src="/images/login/login.mp4"
            ></video>
            <div className="absolute inset-0 bg-opacity-30 flex items-center justify-center">
            </div>
          </div>

          {/* Review Slider Overlay */}
          <div className="absolute bottom-8 left-8 right-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentReview}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="bg-white/95 backdrop-blur-lg rounded-[20px] p-6 shadow-xl"
              >
                {/* Quote Icon */}
                <div className="mb-4">
                  <svg className="w-8 h-8 text-gray-900" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-10zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z"/>
                  </svg>
                </div>

                {/* Review Text */}
                <p className="text-gray-800 text-lg leading-relaxed mb-4">
                  {reviews[currentReview].text}
                </p>

                {/* Author and Rating */}
                <div className="flex items-center justify-between">
                  <span className="text-gray-900 font-medium">
                    {reviews[currentReview].author}
                  </span>
                  <div className="flex gap-1">
                    {[...Array(reviews[currentReview].rating)].map((_, i) => (
                      <svg key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                      </svg>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Review Dots */}
            <div className="flex justify-center gap-2 mt-4">
              {reviews.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentReview(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    currentReview === index ? 'bg-white' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex justify-left mb-8">
            <Link
              href="/"
              className="flex items-center gap-3 hover:opacity-80 transition-opacity duration-200"
            >
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                <motion.div 
                  className="w-6 h-6 flex items-center justify-center"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                >
                  <img src="/logo.png" alt="Meeting Copilot Logo" className="w-5 h-5 object-contain" />
                </motion.div>
              </div>
              <span className="text-lg font-display font-medium text-gray-900">Meeting Copilot</span>
            </Link>
          </div>

          {/* Header */}
          <div className="text-left mb-8">
            <h1 className="text-3xl font-display font-medium text-gray-900 mb-2">
              Hello, Welcome Back
            </h1>
            <p className="text-sm font-sans text-gray-600">
              Login to your account & get all the benefits of Meeting Copilot!
            </p>
          </div>

          {/* Success and Error Messages */}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 rounded-[15px] p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-800">{successMessage}</p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-[15px] p-4 mb-6">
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

          {needsVerification && (
            <div className="bg-gray-100 border border-gray-200 rounded-[15px] p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-gray-700" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-gray-800">
                    Need help? 
                    <button
                      type="button"
                      onClick={handleResendVerification}
                      disabled={isResendingVerification}
                      className="ml-2 font-medium text-gray-900 hover:text-gray-700 underline disabled:opacity-50"
                    >
                      {isResendingVerification ? 'Sending...' : 'Resend verification email'}
                    </button>
                  </p>
                </div>
              </div>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email Field */}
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
                value={formData.email}
                onChange={handleInputChange}
                                  className="w-full px-4 py-3 text-sm font-sans border border-gray-200 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent placeholder-gray-400 bg-white text-gray-900"
                placeholder="Enter your email"
              />
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-sans font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 pr-12 text-sm font-sans border border-gray-200 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent placeholder-gray-400 bg-white text-gray-900"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              
              <div className="flex items-center justify-end mt-2">
                <Link 
                  href={`/auth/forgot-password${isDesktop ? '?redirect=desktop' : ''}`}
                  className="text-sm font-sans text-gray-600 hover:text-gray-900 transition-colors leading-4"
                >
                  Forgot your password?
                </Link>
              </div>
            </div>

            {/* Login Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gray-900 hover:bg-gray-800 hover:shadow-lg text-white rounded-[15px] font-display font-medium transition-all duration-300 flex items-center justify-center h-[52px] px-4"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isLoading ? (
                <div className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </div>
              ) : (
                <span className="text-sm">
                  Login to Your Account
                </span>
              )}
            </motion.button>

            {/* Sign Up Link */}
            <div className="text-center">
              <span className="text-sm font-sans text-gray-600">
                Don&apos;t have an account?{" "}
                <Link 
                  href={`/auth/signup${isDesktop ? '?redirect=desktop' : ''}`}
                  className="text-gray-900 hover:text-gray-700 font-display font-medium transition-colors"
                >
                  Sign up
                </Link>
              </span>
            </div>
          </form>

          {isDesktop && (
            <div className="mt-6 text-center">
              <div className="bg-gray-100 border border-gray-200 rounded-[15px] p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-gray-700" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-gray-800">
                      🖥️ You&apos;ll be redirected back to the Meeting Copilot desktop app after signing in.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f0f1f5] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-sans">Loading...</p>
        </div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}

 