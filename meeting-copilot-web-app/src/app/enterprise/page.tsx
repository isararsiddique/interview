'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function EnterprisePage() {
  const router = useRouter();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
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

  const features = [
    {
      icon: (
        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      ),
      title: 'Sales Calls',
      description: 'Meeting Copilot is using hearing understanding technology to build comprehensive understanding of the sales call for best prospecting.'
    },
    {
      icon: (
        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
      title: 'Searching',
      description: 'Meeting Copilot provides searchable transcripts, capturing all key insights from meetings to real-time search throughout the conversation.'
    },
    {
      icon: (
        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: 'Questions Support',
      description: 'Receive how-to & helpful questions live pre-written, Meeting Copilot gives every support real-time helpful teams all aspects of your ongoing knowledge base.'
    },
    {
      icon: (
        <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      title: 'Team Meetings',
      description: 'Follow along meeting from live notes, suggest more questions, and create an organized and detailed review of the meeting.'
    }
  ];

  const insightCategories = [
    {
      title: 'AI meeting notes',
      description: 'Get live smart meeting summaries, talking points, and action items with no need to be transcribed.',
      icon: '📝',
      image: '/images/enterprises/summary.png'
    },
    {
      title: 'Unique highlights',
      description: 'Meeting Copilot filters out all the important information from the meeting and your knowledge base.',
      icon: '⭐',
      image: '/images/enterprises/teams.webp'
    },
    {
      title: 'Coaching insights',
      description: 'Get personalized coaching recommendations to improve meeting effectiveness and team performance.',
      icon: '🎯',
      image: '/images/enterprises/cross-call.webp'
    },
    {
      title: 'Organized chat',
      description: 'Keep all your conversation context organized and searchable for better knowledge management.',
      icon: '💬',
      image: '/images/enterprises/knowledge-base.webp'
    }
  ];

  const integrations = [
    { name: 'Slack', image: '/images/enterprises/slack.webp' },
    { name: 'Zoom', image: '/images/enterprises/zoom.0a67d826.png' },
    { name: 'Google Meet', image: '/images/enterprises/meet.webp' },
    { name: 'WebEx', image: '/images/enterprises/webex.webp' },
    { name: 'Microsoft', image: '/images/enterprises/microsoft.webp' }
  ];

  const faqs = [
    {
      question: 'What is Meeting Copilot for enterprise?',
      answer: 'Meeting Copilot for enterprise lets you use Meeting Copilot desktop application for real-time meeting intelligence with enterprise-grade security, team-level permissions, company knowledge upload, and AI coaching.'
    },
    {
      question: 'Whats the point of real-time AI?',
      answer: 'Meeting Copilot answers questions, defining terms, and handles objections DURING THE MEETING helping you close deals in the moment. Existing tools generally deliver AI insights after the call. You cant go back in time and change the outcome of a call.'
    },
    {
      question: 'How do I get started?',
      answer: 'Book a demo here, you can get started within 24 hours with a 7-day free pilot of the enterprise software.'
    },
    {
      question: 'How quickly can we get started with Meeting Copilot?',
      answer: 'Enterprise customers can get started within 24-48 hours with our dedicated onboarding team and custom setup process.'
    },
    {
      question: 'What kind of support do you provide during implementation?',
      answer: 'We offer 24/7 support throughout your trial and implementation, either via Slack, email, or phone. Our team works with you to input your company knowledge and scripts into Meeting Copilot and ensure smooth adoption across your organization.'
    },
    {
      question: 'Can you provide security documentation?',
      answer: 'Yes, we have policies in place for SOC II and ISO and are currently in the observability period. Our comprehensive security documentation is available at our Trust Center.'
    },
    {
      question: 'What HIPAA compliance option do you provide for healthcare organizations?',
      answer: 'We offer PHI and HIPAA compliance add-ons specifically designed for healthcare organizations. This enables you to confidently use Meeting Copilot when discussing patient information, ensuring all Protected Health Information is handled according to HIPAA requirements.'
    }
  ];

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen" style={{backgroundColor: '#f0f1f5'}}>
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

        .capabilities-section {
          margin: 0 20px;
        }

        .hero-bg {
          background: linear-gradient(135deg, #f0f1f5 0%, #e5e7eb 100%);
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
                const isActive = link.href === '/enterprise';
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      if (link.scrollTo) {
                        handleNavClick(e, link);
                      }
                    }}
                    className={`text-sm font-medium ${
                      isActive
                        ? 'text-heading border-2 border-gray-300 px-3 py-2 rounded-full'
                        : 'text-gray-600 hover:text-gray-900'
                    } transition-all duration-200 font-display leading-none cursor-pointer`}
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
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-30 w-full max-w-7xl">
          <div className="bg-white rounded-[20px] shadow-lg h-[72px] flex items-center px-8">
            <div className="max-w-7xl mx-auto flex items-center justify-between w-full">
              
              {/* Logo */}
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

              {/* Navigation Links */}
              <div className="hidden lg:flex items-center gap-8 h-full">
                {navLinks.map((link) => {
                  const isActive = link.href === '/enterprise';
                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={(e) => {
                        if (link.scrollTo) {
                          handleNavClick(e, link);
                        }
                      }}
                      className={`text-sm font-medium ${
                        isActive
                          ? 'text-heading border-2 border-gray-300 px-3 py-2 rounded-full'
                          : 'text-gray-600 hover:text-gray-900'
                      } transition-all duration-200 font-display leading-none flex items-center h-full cursor-pointer`}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </div>

              {/* CTA Button */}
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

              {/* Mobile Menu Button */}
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 flex items-center justify-center"
                onClick={toggleStickyMenu}
              >
                <motion.svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  animate={isStickyMenuOpen ? { rotate: 180 } : { rotate: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {isStickyMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </motion.svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Navigation Mobile Menu */}
      <AnimatePresence>
        {isScrolled && isStickyMenuOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-40 z-40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleStickyMenu}
            />
            <motion.div
              className="fixed top-0 right-0 h-full w-80 max-w-full bg-white shadow-xl z-50 lg:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                  <Link href="/" className="flex items-center gap-3 cursor-pointer">
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm border">
                      <motion.img src="/logo.png" alt="Meeting Copilot Logo" className="w-6 h-6 object-contain" />
                    </div>
                    <span className="text-lg font-display font-medium text-heading">Meeting Copilot</span>
                  </Link>
                  <button onClick={toggleStickyMenu} className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto py-6">
                  <div className="px-6 space-y-1">
                    {navLinks.map((link, index) => {
                      const isActive = link.href === '/enterprise';
                      return (
                        <motion.a
                          key={link.href}
                          href={link.href}
                          className={`block px-4 py-3 text-sm ${
                            isActive
                              ? 'text-heading border-2 border-gray-300 font-medium rounded-full'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg'
                          } transition-colors duration-200 font-display cursor-pointer`}
                          onClick={(e) => {
                            if (link.scrollTo) {
                              handleNavClick(e, link);
                            }
                            toggleStickyMenu();
                          }}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          {link.label}
                        </motion.a>
                      );
                    })}
                  </div>
                </div>
                <div className="p-6 border-t border-gray-200 space-y-3">
                  <Link href="/auth/login" className="block w-full text-center px-4 py-3 rounded-lg border border-gray-300 text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-display font-medium transition-colors duration-200" onClick={toggleStickyMenu}>
                    Login
                  </Link>
                  <Link href="/auth/signup" className="block w-full text-center px-4 py-3 rounded-lg bg-gray-900 text-white hover:bg-gray-800 font-display font-medium transition-colors duration-200" onClick={toggleStickyMenu}>
                    Signup
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      
      {/* Hero Section */}
      <section className="min-h-screen flex items-start relative overflow-hidden hero-bg pt-8">
        <div className="container mx-auto px-4 max-w-7xl relative z-10 py-12">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display mb-6 text-heading max-w-4xl mx-auto leading-tight xl:text-[64px]">
                Real-Time Meeting Intelligence
              </h1>
              <p className="leading-relaxed max-w-lg text-paragraph-16 mt-4 mx-auto mb-8">
                Transform your enterprise meetings with AI-powered insights that help teams deliver better outcomes and drive business success.
              </p>
              
              {/* CTA Buttons - Home Page Style */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                <motion.a
                  href="/contact"
                  className="bg-white hover:bg-gray-50 px-8 py-3 rounded-[15px] font-display font-medium transition-all duration-200 flex items-center justify-center gap-2 group h-[46px] text-paragraph shadow-lg hover:shadow-xl"
                  whileHover={{ 
                    scale: 1.05, 
                    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" 
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Talk to Sales
                </motion.a>
                <motion.a
                  href="#demo"
                  className="px-8 py-3 rounded-[15px] hover:bg-gray-50 font-display font-medium transition-all duration-200 flex items-center justify-center text-paragraph h-[46px]"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  Watch Demo
                </motion.a>
              </div>

              {/* Hero Summary Image */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="max-w-5xl mx-auto"
              >
                <div>
                  <div className="rounded-[15px] overflow-hidden">
                    <img 
                      src="/images/enterprises/summary.png" 
                      alt="Cluely Enterprise Dashboard - Real-time meeting intelligence and analytics"
                      className="w-full h-auto object-cover"
                    />
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section - Redesigned */}
      <section className="bg-white capabilities-section rounded-[60px] py-[60px] mx-5">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display mb-6 text-heading max-w-4xl mx-auto leading-tight xl:text-[48px]">
              Meeting Copilot Helps During the Meeting<br />
              — When It Matters Most.
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left side - Features Grid */}
            <div className="grid sm:grid-cols-2 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-left"
                >
                  <div className="w-12 h-12 bg-white rounded-[15px] flex items-center justify-center mb-4 shadow-sm border">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-medium font-display text-heading mb-3">
                    {feature.title}
                  </h3>
                  <p className="leading-relaxed max-w-lg text-paragraph-16">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Right side - Visual Demonstration */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="bg-white rounded-3xl p-8 shadow-lg relative overflow-hidden"
            >
              <div className="rounded-[15px] overflow-hidden">
                <img 
                  src="/images/enterprises/cross-call.webp" 
                  alt="Cluely Cross-Call Intelligence - Real-time meeting assistance and insights"
                  className="w-full h-auto object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Performance Insights Section */}
      <section className="px-6 py-16 md:py-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display mb-6 text-heading max-w-4xl mx-auto leading-tight xl:text-[48px]">
              Understand Your Team&apos;s Performance<br />
              — and Unlock More Wins.
            </h2>
          </motion.div>

          {/* Two Column Layout */}
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Left side - Feature List */}
            <div className="space-y-4">
              {insightCategories.map((category, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white rounded-[20px] p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] border border-gray-200"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-[15px] flex items-center justify-center text-xl flex-shrink-0">
                      {category.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-medium font-display mb-3 text-heading">
                        {category.title}
                      </h3>
                      <p className="leading-relaxed text-paragraph-16 text-gray-600">
                        {category.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Right side - Single Static Image */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="rounded-[15px] overflow-hidden">
                <img
                  src="/images/enterprises/teams.webp"
                  alt="Team performance dashboard - Enterprise feature showcase"
                  className="w-full h-auto object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Knowledge Base Section */}
      <section className="bg-white capabilities-section rounded-[60px] py-[60px] mx-5">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display mb-6 text-heading max-w-4xl mx-auto leading-tight xl:text-[48px]">
              Great Meetings Today. Tailored to Your Teams.<br />
              Built Around Your Knowledge.
            </h2>
          </motion.div>

          {/* Three Panel Layout */}
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Knowledge Base Panel */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white rounded-[20px] overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img 
                  src="/images/enterprises/knowledge-base.webp" 
                  alt="Shared knowledge base interface"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <h3 className="text-lg font-medium font-display text-heading mb-3">
                  Shared knowledge base.
                </h3>
                <p className="leading-relaxed text-paragraph-16 text-gray-600">
                  Input company information, product information, and sales scripts into Meeting Copilot&apos;s knowledge base
                </p>
              </div>
            </motion.div>

            {/* Team Settings Panel */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white rounded-[20px] overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img 
                  src="/images/enterprises/teams.webp" 
                  alt="Team-level settings and permissions interface"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <h3 className="text-lg font-medium font-display text-heading mb-3">
                  Team-level settings & permissions.
                </h3>
                <p className="leading-relaxed text-paragraph-16 text-gray-600">
                  Organize users into teams with custom instructions and controls for tailored use
                </p>
              </div>
            </motion.div>

            {/* Usage Analytics Panel */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white rounded-[20px] overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img 
                  src="/images/enterprises/analytics.png" 
                  alt="Usage analytics and meeting insights interface"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <h3 className="text-lg font-medium font-display text-heading mb-3">
                  Usage analytics.
                </h3>
                <p className="leading-relaxed text-paragraph-16 text-gray-600">
                  View rep-level and team-level analytics to identify top performers and areas for improvement
                </p>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Integrations Section */}
      <section className="px-6 py-16 md:py-20">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display mb-6 text-heading max-w-4xl mx-auto leading-tight xl:text-[48px]">
              Meeting Copilot Integrates with Your Tools,<br />
              and More Coming Soon.
            </h2>
          </motion.div>

          <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-12 mt-12">
            {integrations.map((integration, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="flex flex-col items-center"
              >
                <div className="w-16 h-16 mb-4 rounded-[15px] overflow-hidden bg-gray-50 flex items-center justify-center">
                  <img 
                    src={integration.image} 
                    alt={integration.name}
                    className="w-12 h-12 object-contain"
                  />
                </div>
                <p className="leading-relaxed text-paragraph-16 font-medium text-center">
                  {integration.name}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-white capabilities-section rounded-[60px] py-[60px] mx-5">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display mb-6 text-heading max-w-4xl mx-auto leading-tight xl:text-[48px]">
              Frequently Asked Questions
            </h2>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.05 }}
                className="border border-gray-200 rounded-[20px] overflow-hidden"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4 text-left font-display font-medium text-heading hover:bg-gray-50 transition-colors duration-300 flex items-center justify-between"
                >
                  <span>{faq.question}</span>
                  <svg
                    className={`w-5 h-5 transition-transform duration-300 ${
                      expandedFaq === index ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
                {expandedFaq === index && (
                  <div className="px-6 pb-4">
                    <p className="text-paragraph font-display text-sm leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-16 md:py-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display mb-6 text-heading max-w-4xl mx-auto leading-tight xl:text-[48px]">
              Boost productivity instantly with<br />
              something real-time, focused, and collaborative.
            </h2>
            <p className="text-gray-600 font-display text-lg mb-8">
              Join thousands of teams already using Meeting Copilot to transform their meetings and drive better business outcomes.
            </p>
            <motion.a
              href="/demo"
              className="bg-white hover:bg-gray-50 px-8 py-3 rounded-[15px] font-display font-medium transition-all duration-200 flex items-center justify-center gap-2 group h-[46px] text-paragraph shadow-lg hover:shadow-xl inline-flex"
              whileHover={{ 
                scale: 1.05, 
                boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" 
              }}
              whileTap={{ scale: 0.95 }}
              animate={{
                boxShadow: [
                  "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
                  "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                  "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)"
                ]
              }}
              transition={{
                boxShadow: {
                  duration: 4,
                  repeat: Infinity,
                  delay: 3
                }
              }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Contact Us
            </motion.a>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white rounded-[60px] py-[60px] mx-5">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Logo Section */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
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
            </div>
            <p className="text-sm text-gray-600 font-display">
              Lovingly crafted ❤️ by Webbuddy
            </p>
          </div>

          {/* Main Footer Content - Newsletter and Navigation */}
          <div className="grid grid-cols-1 lg:grid-cols-6 gap-8 items-start">
            {/* Newsletter Section - Smaller */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-lg font-medium text-heading font-display">Our newsletter</h3>
              <div className="space-y-4">
                <div className="flex flex-col gap-3">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full px-4 py-3 text-sm border border-gray-200 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent placeholder-gray-400"
                  />
                  <button className="bg-gray-900 hover:bg-gray-800 hover:shadow-lg text-white rounded-[15px] font-display font-medium transition-all duration-300 flex items-center justify-center h-[52px] w-full px-4">
                    <span className="text-sm">
                      Subscribe
                    </span>
                  </button>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  By subscribing you agree to with our Privacy Policy and provide consent to receive updates from our company.
                </p>
              </div>
              
              {/* Social Links */}
              <div className="flex gap-4">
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

            {/* Four Navigation Columns */}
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