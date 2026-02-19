"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function PrivacyPolicyPage() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isStickyMenuOpen, setIsStickyMenuOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Use cases', href: '/#three-ways', scrollTo: 'three-ways' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Enterprise', href: '/enterprise' },
    { label: 'Careers', href: '/careers' },
  ];

  // Scroll detection for sticky navigation
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 50;
      setIsScrolled(scrolled);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleStickyMenu = () => {
    setIsStickyMenuOpen(!isStickyMenuOpen);
  };

  // Handle navigation clicks with scroll functionality
  const handleNavClick = (e: React.MouseEvent, link: { scrollTo?: string }) => {
    if (link.scrollTo) {
      e.preventDefault();
      // Navigate to home page with hash for auto-scrolling
      router.push(`/#${link.scrollTo}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f1f5]">
      {/* Add CSS for styling */}
      <style jsx>{`
        .nav-button-size {
          height: 44px;
          width: 120px;
        }

        .text-heading {
          color: #1f2937;
        }

        .text-paragraph {
          color: #4b5563;
        }

        .text-paragraph-16 {
          color: #6b7280;
          font-size: 16px;
          line-height: 1.5;
        }
      `}</style>

      {/* Main Navigation */}
      <nav className="bg-transparent relative z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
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
              <span className="text-lg font-display font-medium text-heading">Meeting Copilot</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => {
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      if (link.scrollTo) {
                        handleNavClick(e, link);
                      }
                    }}
                    className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-all duration-200 font-display leading-none cursor-pointer"
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>

            {/* Auth Buttons */}
            <div className="hidden lg:flex items-center gap-3">
              <Link 
                href="/auth/login" 
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-200 font-display leading-none"
              >
                Login
              </Link>
              
              <div className="nav-button-size">
                <Link
                  href="/auth/signup"
                  className="w-full h-full bg-gray-900 hover:bg-gray-800 hover:shadow-lg text-white rounded-[15px] font-display font-medium transition-all duration-300 flex items-center justify-center px-4"
                >
                  <span className="text-sm">Signup</span>
                </Link>
              </div>
            </div>

            {/* Mobile menu button */}
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 flex items-center justify-center"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Sticky Navigation */}
      {isScrolled && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-7xl">
          <div className="bg-white rounded-[20px] shadow-lg h-[72px] flex items-center px-8">
            <div className="max-w-7xl mx-auto flex items-center justify-between w-full">
              <Link href="/" className="flex items-center gap-3 h-full cursor-pointer">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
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
                <span className="text-lg font-display font-medium text-heading">Meeting Copilot</span>
              </Link>

              <div className="hidden lg:flex items-center gap-8 h-full">
                {navLinks.map((link) => {
                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={(e) => {
                        if (link.scrollTo) {
                          handleNavClick(e, link);
                        }
                      }}
                      className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-all duration-200 font-display leading-none flex items-center h-full cursor-pointer"
                    >
                      {link.label}
                    </a>
                  );
                })}
              </div>

              <div className="hidden lg:flex items-center gap-3 h-full">
                <Link href="/auth/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-200 font-display leading-none flex items-center h-full">
                  Login
                </Link>
                
                <div className="nav-button-size">
                  <Link
                    href="/auth/signup"
                    className="w-full h-full bg-gray-900 hover:bg-gray-800 hover:shadow-lg text-white rounded-[15px] font-display font-medium transition-all duration-300 flex items-center justify-center px-4"
                  >
                    <span className="text-sm">Signup</span>
                  </Link>
                </div>
              </div>

              {/* Mobile Menu Button for Sticky Nav */}
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 flex items-center justify-center"
                onClick={toggleStickyMenu}
              >
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  {isStickyMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Section */}
      <section className="pt-32 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-5xl md:text-6xl font-display font-bold text-gray-900 mb-6 leading-tight">
              Privacy Policy
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
              Your privacy is important to us. This policy explains how we collect, use, and protect your information.
            </p>
            <div className="text-sm text-gray-500 font-display">
              Last updated: January 15, 2025
            </div>
          </motion.div>
        </div>
      </section>

      {/* Content Section */}
      <section className="pb-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white rounded-[30px] p-8 md:p-12 shadow-lg"
          >
            <div className="prose prose-lg max-w-none">
              {/* Introduction */}
              <div className="mb-12">
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-4">Introduction</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Welcome to Meeting Copilot ("we," "our," or "us"). We are committed to protecting your privacy and ensuring you understand how your information is collected, used, and shared when you use our AI-powered meeting assistance service.
                </p>
                <p className="text-gray-700 leading-relaxed">
                  This Privacy Policy describes our practices regarding the collection, use, and disclosure of information that we receive through our website and desktop application when you use our services.
                </p>
              </div>

              {/* Information We Collect */}
              <div className="mb-12">
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-6">Information We Collect</h2>
                
                <h3 className="text-xl font-display font-medium text-gray-800 mb-4">Personal Information</h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  When you create an account or use our services, we may collect:
                </p>
                <ul className="list-disc list-inside text-gray-700 leading-relaxed mb-6 space-y-2">
                  <li>Name and email address</li>
                  <li>Account credentials and authentication data</li>
                  <li>Billing and payment information</li>
                  <li>Communication preferences</li>
                </ul>

                <h3 className="text-xl font-display font-medium text-gray-800 mb-4">Usage Data</h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We automatically collect certain information when you use our service:
                </p>
                <ul className="list-disc list-inside text-gray-700 leading-relaxed mb-6 space-y-2">
                  <li>Device information and operating system details</li>
                  <li>Application usage patterns and feature interactions</li>
                  <li>Performance data and error logs</li>
                  <li>General location information (country/region level)</li>
                </ul>

                <h3 className="text-xl font-display font-medium text-gray-800 mb-4">Meeting Content</h3>
                <p className="text-gray-700 leading-relaxed mb-6">
                  Our service processes audio and screen content during meetings to provide AI assistance. This data is processed locally on your device and in our secure cloud infrastructure to generate responses and insights.
                </p>
              </div>

              {/* How We Use Information */}
              <div className="mb-12">
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-6">How We Use Your Information</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We use the information we collect for various purposes:
                </p>
                <ul className="list-disc list-inside text-gray-700 leading-relaxed mb-6 space-y-2">
                  <li>To provide, maintain, and improve our AI meeting assistance services</li>
                  <li>To process your account registration and manage your subscription</li>
                  <li>To communicate with you about updates, security alerts, and support</li>
                  <li>To analyze usage patterns and enhance user experience</li>
                  <li>To detect, prevent, and address technical issues and security threats</li>
                  <li>To comply with legal obligations and protect our rights</li>
                </ul>
              </div>

              {/* Data Sharing and Disclosure */}
              <div className="mb-12">
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-6">Data Sharing and Disclosure</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We do not sell, trade, or otherwise transfer your personal information to third parties, except in the following circumstances:
                </p>
                <ul className="list-disc list-inside text-gray-700 leading-relaxed mb-6 space-y-2">
                  <li><strong>Service Providers:</strong> We may share data with trusted third-party services that help us operate our platform</li>
                  <li><strong>Legal Requirements:</strong> When required by law, regulation, legal process, or enforceable governmental request</li>
                  <li><strong>Business Transfers:</strong> In the event of a merger, acquisition, or sale of assets</li>
                  <li><strong>Security:</strong> To protect against fraud, security threats, or other harmful activities</li>
                </ul>
              </div>

              {/* Data Security */}
              <div className="mb-12">
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-6">Data Security</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We implement appropriate technical and organizational security measures to protect your personal information:
                </p>
                <ul className="list-disc list-inside text-gray-700 leading-relaxed mb-6 space-y-2">
                  <li>End-to-end encryption for sensitive data transmission</li>
                  <li>Secure data storage with industry-standard encryption</li>
                  <li>Regular security audits and vulnerability assessments</li>
                  <li>Access controls and authentication protocols</li>
                  <li>Employee training on data protection practices</li>
                </ul>
              </div>

              {/* Data Retention */}
              <div className="mb-12">
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-6">Data Retention</h2>
                <p className="text-gray-700 leading-relaxed mb-6">
                  We retain your personal information only for as long as necessary to fulfill the purposes outlined in this policy, comply with legal obligations, resolve disputes, and enforce our agreements. Meeting content is processed in real-time and is not stored permanently unless you explicitly choose to save specific insights or summaries.
                </p>
              </div>

              {/* Your Rights */}
              <div className="mb-12">
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-6">Your Rights</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Depending on your location, you may have certain rights regarding your personal information:
                </p>
                <ul className="list-disc list-inside text-gray-700 leading-relaxed mb-6 space-y-2">
                  <li><strong>Access:</strong> Request a copy of the personal information we hold about you</li>
                  <li><strong>Correction:</strong> Update or correct inaccurate personal information</li>
                  <li><strong>Deletion:</strong> Request deletion of your personal information</li>
                  <li><strong>Portability:</strong> Request transfer of your data to another service</li>
                  <li><strong>Objection:</strong> Object to certain processing of your personal information</li>
                  <li><strong>Withdrawal:</strong> Withdraw consent where processing is based on consent</li>
                </ul>
              </div>

              {/* International Transfers */}
              <div className="mb-12">
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-6">International Transfers</h2>
                <p className="text-gray-700 leading-relaxed mb-6">
                  Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place to protect your personal information in accordance with applicable data protection laws, including the use of standard contractual clauses or adequacy decisions.
                </p>
              </div>

              {/* Children's Privacy */}
              <div className="mb-12">
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-6">Children's Privacy</h2>
                <p className="text-gray-700 leading-relaxed mb-6">
                  Our services are not intended for children under the age of 13 (or 16 in the European Union). We do not knowingly collect personal information from children. If we become aware that we have collected personal information from a child, we will take steps to delete such information promptly.
                </p>
              </div>

              {/* Changes to This Policy */}
              <div className="mb-12">
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-6">Changes to This Policy</h2>
                <p className="text-gray-700 leading-relaxed mb-6">
                  We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page and updating the "Last updated" date. We encourage you to review this policy periodically for any changes.
                </p>
              </div>

              {/* Contact Information */}
              <div className="mb-8">
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-6">Contact Us</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  If you have any questions about this Privacy Policy or our data practices, please contact us:
                </p>
                <div className="bg-gray-50 rounded-[15px] p-6">
                  <p className="text-gray-700 leading-relaxed mb-2">
                    <strong>Email:</strong> privacy@meetingcopilot.com
                  </p>
                  <p className="text-gray-700 leading-relaxed mb-2">
                    <strong>Address:</strong> 123 AI Avenue, Tech District, San Francisco, CA 94102
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    <strong>Data Protection Officer:</strong> dpo@meetingcopilot.com
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white rounded-[60px] py-[60px] mx-5">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Logo Section */}
          <div className="text-center mb-12">
            <Link href="/" className="flex items-center justify-center gap-3 mb-4 cursor-pointer">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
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
              <span className="text-xl font-display font-medium text-heading">Meeting Copilot</span>
            </Link>
            <p className="text-sm text-gray-600 font-display">
              Lovingly crafted ❤️ by Webbuddy
            </p>
          </div>

          {/* Main Footer Content - Newsletter and Navigation */}
          <div className="grid lg:grid-cols-6 gap-8 items-start">
            {/* Newsletter Section */}
            <div className="lg:col-span-2">
              <h3 className="text-lg font-display font-semibold text-gray-900 mb-4">Stay Updated</h3>
              <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                Get the latest updates on new features and improvements.
              </p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-[12px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <motion.button 
                  className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-[12px] hover:bg-gray-800 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Subscribe
                </motion.button>
              </div>
              
              {/* Social Links */}
              <div className="flex gap-4 mt-6">
                <a href="#" className="text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.097.118.112.222.083.343-.09.367-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.748-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24c6.624 0 11.99-5.367 11.99-11.987C24.007 5.367 18.641.001 12.017.001z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Three Navigation Columns */}
            <div className="lg:col-span-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Get Started */}
              <div>
                <h3 className="text-xs font-medium text-gray-500 mb-4 tracking-wider uppercase">GET STARTED</h3>
                <ul className="space-y-3">
                  <li><Link href="/auth/signup" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Sign up</Link></li>
                  <li><Link href="/contact" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Talk to sales</Link></li>
                  <li><Link href="/auth/login" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Login</Link></li>
                </ul>
              </div>

              {/* Solutions */}
              <div>
                <h3 className="text-xs font-medium text-gray-500 mb-4 tracking-wider uppercase">SOLUTIONS</h3>
                <ul className="space-y-3">
                  <li><Link href="/#capabilities" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">How it works</Link></li>
                  <li><Link href="/#three-ways" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Use cases</Link></li>
                  <li><Link href="/pricing" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Pricing</Link></li>
                </ul>
              </div>

              {/* Legal */}
              <div>
                <h3 className="text-xs font-medium text-gray-500 mb-4 tracking-wider uppercase">LEGAL</h3>
                <ul className="space-y-3">
                  <li><Link href="/privacy-policy" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Privacy Policy</Link></li>
                  <li><Link href="/terms-of-service" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Terms of Service</Link></li>
                </ul>
              </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
} 