'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { config } from '@/lib/config';
import { apiService } from '@/lib/api';

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isStickyMenuOpen, setIsStickyMenuOpen] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  const navLinks = [
    { label: 'Use cases', href: '#three-ways', scrollTo: 'three-ways' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Enterprise', href: '/enterprise' },
    { label: 'Careers', href: '/careers' },
  ];

  const trackAndOpenDownload = useCallback(
    (platformKey: string, downloadUrl: string, source: string) => {
      apiService
        .trackDownloadEvent({
          platform: platformKey,
          url: downloadUrl,
          fileName: downloadUrl.split('/').pop(),
          source,
        })
        .catch(() => undefined);

      window.open(downloadUrl, '_blank');
    },
    [],
  );

  const businessFeatures = [
    {
      id: 1,
      title: "Doesn't join meetings",
      description: "Meeting Copilot never shows up in shared screens, recordings, or external meeting tools. It's fully hidden from everyone but you.",
      icon: "M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L12 21l-7.5-7.5L12 6l7.5 7.5-.364.364z",
      bgColor: "from-blue-400 to-purple-500",
      iconBgColor: "bg-blue-100",
      iconColor: "text-blue-600"
    },
    {
      id: 2,
      title: "Invisible to screen-share",
      description: "Meeting Copilot never shows up in shared screens, recordings, or external meeting tools. It's fully hidden from everyone but you.",
      icon: "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21",
      bgColor: "from-blue-400 to-purple-500",
      iconBgColor: "bg-purple-100",
      iconColor: "text-purple-600"
    },
    {
      id: 3,
      title: "Follow your eyes",
      description: "Meeting Copilot's window is fully moveable so you can position it exactly where you're looking — without ever breaking concentration.",
      icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
      bgColor: "from-blue-400 to-purple-500",
      iconBgColor: "bg-blue-100",
      iconColor: "text-purple-600"
    }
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

  // Handle hash-based navigation
  useEffect(() => {
    const handleHashNavigation = () => {
      const hash = window.location.hash.substring(1);
      if (hash) {
        setTimeout(() => {
          const element = document.getElementById(hash);
          if (element) {
            element.scrollIntoView({ 
              behavior: 'smooth',
              block: 'start'
            });
          }
        }, 100);
      }
    };

    handleHashNavigation();
    window.addEventListener('hashchange', handleHashNavigation);
    return () => window.removeEventListener('hashchange', handleHashNavigation);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  const handleNavClick = (e: React.MouseEvent, link: { scrollTo?: string }) => {
    if (link.scrollTo) {
      e.preventDefault();
      scrollToSection(link.scrollTo);
    }
  };

  const toggleStickyMenu = () => {
    setIsStickyMenuOpen(!isStickyMenuOpen);
  };

  // Three Ways Section Component
  const ThreeWaysSection = () => {
    const [activeTab, setActiveTab] = useState(0);

    const threeWaysContent = [
      {
        id: 1,
        title: "Meetings",
        description: "Meeting Copilot hears the conversation and gives you live, context-aware responses to questions, and recalls information from earlier in the transcript so you never lose the thread.",
        image: "/images/three-ways/meeting.png",
        alt: "Meeting Copilot in meetings",
        gradient: "from-blue-500 to-purple-600",
        color: "blue",
        features: ["Real-time responses", "Context awareness", "Meeting transcripts"]
      },
      {
        id: 2,
        title: "Sales calls",
        description: "Meeting Copilot helps you handle objections and arms non-technical sales reps with product info exactly when it's needed.",
        image: "/images/three-ways/sales.png",
        alt: "Meeting Copilot in sales calls",
        gradient: "from-emerald-500 to-teal-600",
        color: "emerald",
        features: ["Objection handling", "Product information", "Sales support"]
      },
      {
        id: 3,
        title: "Solo deep work",
        description: "Even without audio, Meeting Copilot reads your screen and responds to prompts or context. Whether you're studying, debugging, writing, or researching, Meeting Copilot helps you think.",
        image: "/images/three-ways/deep.png",
        alt: "Meeting Copilot for solo deep work",
        gradient: "from-purple-500 to-pink-600",
        color: "purple",
        features: ["Screen reading", "Context prompts", "Deep focus"]
      }
    ];

  return (
      <div className="relative">
        {/* Tab Navigation */}
        <div className="relative z-10 mb-8 lg:mb-16">
          <div className="flex justify-center">
            <div className="bg-white/80 backdrop-blur-lg rounded-[20px] p-2 lg:p-3 shadow-xl border border-white/20">
              <div className="flex gap-1 lg:gap-3 overflow-x-auto scrollbar-hide">
                {threeWaysContent.map((item, index) => (
                  <motion.button
                    key={item.id}
                    onClick={() => setActiveTab(index)}
                    className={`
                      relative h-[40px] px-5 sm:px-8 rounded-[15px] font-display font-medium transition-all duration-300 overflow-hidden group flex-shrink-0
                      ${activeTab === index 
                        ? 'bg-gray-900 text-white shadow-lg' 
                        : 'text-gray-600 hover:text-gray-900 bg-transparent border border-gray-200 hover:border-gray-300'
                      }
                    `}
                    whileHover={{ scale: activeTab === index ? 1 : 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {/* Default State Content */}
                    <span className={`relative z-20 text-xs sm:text-sm transition-all duration-300 whitespace-nowrap ${
                      activeTab === index ? '' : 'group-hover:opacity-0'
                    }`}>
                      {item.title}
                    </span>

                    {/* Hover State Content for inactive tabs */}
                    {activeTab !== index && (
                      <div className="absolute inset-1 bg-white rounded-[13px] flex items-center justify-center gap-1 opacity-0 transition-all duration-300 ease-out group-hover:opacity-100 z-10">
                        <svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                        <svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                        <svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                        <svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      </div>
                    )}

                    {/* Active tab indicator */}
                    {activeTab === index && (
                      <motion.div
                        className="absolute inset-0 bg-gray-900 rounded-[15px]"
                        layoutId="activeTab"
                        transition={{ type: "spring", duration: 0.5 }}
                      />
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center"
            >
              {/* Left Side - Content */}
              <div className="space-y-6 lg:space-y-8">
                {/* Number Badge */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center transform rotate-3" style={{ backgroundColor: '#f0f1f5' }}>
                    <span className="text-2xl font-bold text-gray-900">
                      {threeWaysContent[activeTab].id}
                    </span>
                  </div>
                  <div className="h-0.5 flex-1 bg-gradient-to-r from-gray-300 to-transparent rounded-full" />
                </div>

                {/* Title */}
                <h3 className="text-2xl sm:text-3xl lg:text-[40px] font-medium font-display text-heading leading-tight">
                  {threeWaysContent[activeTab].title}
                </h3>

                {/* Description */}
                <p className="leading-relaxed max-w-lg text-paragraph-16 text-sm sm:text-base">
                  {threeWaysContent[activeTab].description}
                </p>

                {/* Feature List */}
                <div className="space-y-4">
                  {threeWaysContent[activeTab].features.map((feature, index) => (
                    <motion.div
                      key={feature}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + index * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <div className="w-2 h-2 rounded-full bg-gray-800" />
                      <span className="text-gray-700 font-medium">{feature}</span>
                    </motion.div>
                  ))}
                </div>

                {/* CTA Button */}
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="bg-gray-900 hover:bg-gray-800 hover:shadow-lg text-white rounded-[15px] font-display font-medium transition-all duration-300 flex items-center justify-center h-[48px] sm:h-[52px] w-full sm:w-[240px] px-4"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="text-sm whitespace-nowrap">
                    Try {threeWaysContent[activeTab].title}
                  </span>
                </motion.button>
              </div>

              {/* Right Side - Interactive Image */}
              <div className="relative mt-8 lg:mt-0">
                {/* Main Image Container */}
                <motion.div
                  className="relative group"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Image */}
                  <div className="relative bg-white rounded-3xl p-4 border border-white/20">
                    <div className="relative overflow-hidden rounded-2xl">
                      <Image
                        src={threeWaysContent[activeTab].image}
                        alt={threeWaysContent[activeTab].alt}
                        width={600}
                        height={400}
                        className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      
                      {/* Overlay Gradient */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-2xl" style={{ backgroundColor: '#f0f1f5' }} />
                    </div>
                  </div>

                  {/* Floating Elements */}
                  <motion.div
                    className="absolute -top-6 -right-6 w-12 h-12 bg-white rounded-full shadow-xl flex items-center justify-center"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  >
                    <div className="w-6 h-6 rounded-full" style={{ backgroundColor: '#f0f1f5' }} />
                  </motion.div>

                  <motion.div
                    className="absolute -bottom-4 -left-4 w-8 h-8 bg-white rounded-lg shadow-lg flex items-center justify-center"
                    animate={{ y: [-5, 5, -5] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: '#f0f1f5' }} />
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    );
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { 
      opacity: 0, 
      y: 30,
    },
    visible: { 
      opacity: 1, 
      y: 0,
    },
  };

  const imageVariants = {
    hidden: { 
      opacity: 0, 
      x: 40,
      scale: 0.95,
    },
    visible: { 
      opacity: 1, 
      x: 0,
      scale: 1,
    },
  };

  return (
    <div className="min-h-screen bg-[#f0f1f5]">
      {/* Add CSS for infinite scroll animation */}
      <style jsx>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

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
          color: #374151;
          font-size: 16px;
          line-height: 1.5;
        }

        /* Custom styles for this page */
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      
      {/* Main Navigation */}
      <nav className="bg-transparent relative z-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center py-6">
            {/* Logo */}
            <div className="flex items-center gap-3">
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
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link)}
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-200 font-display leading-none cursor-pointer"
                >
                  {link.label}
                </a>
              ))}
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
              <motion.svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                animate={isMenuOpen ? { rotate: 180 } : { rotate: 0 }}
                transition={{ duration: 0.2 }}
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
              </motion.svg>
              </button>
          </div>

          {/* Mobile Navigation */}
          <AnimatePresence>
          {isMenuOpen && (
              <motion.div
                className="lg:hidden border-t border-gray-200 py-4"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
              <div className="flex flex-col space-y-4">
                  {navLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={(e) => {
                        handleNavClick(e, link);
                        setIsMenuOpen(false);
                      }}
                      className="text-gray-600 hover:text-gray-900 font-display font-medium cursor-pointer"
                    >
                      {link.label}
                    </a>
                  ))}
                  <Link href="/auth/login" className="text-gray-600 hover:text-gray-900 font-display font-medium">
                    Login
                  </Link>
                  <Link href="/auth/signup" className="bg-gray-900 text-white px-4 py-3 rounded-lg font-display font-medium hover:bg-gray-800 text-center transition-colors">
                    Signup
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      {/* Sticky Navigation */}
      {isScrolled && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-30 w-full max-w-7xl">
          <div className="bg-white rounded-[20px] shadow-lg h-[72px] flex items-center px-8">
            <div className="max-w-7xl mx-auto flex items-center justify-between w-full">
              
              {/* Logo - Same as default nav */}
              <div className="flex items-center gap-3 h-full">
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
              </div>

              {/* Navigation Links */}
              <div className="hidden lg:flex items-center gap-8 h-full">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-200 font-display leading-none flex items-center h-full cursor-pointer"
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              {/* CTA Button - Same as default nav */}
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
                <motion.svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  animate={isStickyMenuOpen ? { rotate: 180 } : { rotate: 0 }}
                  transition={{ duration: 0.2 }}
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
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm border">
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
                  </div>
                  <button
                    onClick={toggleStickyMenu}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                  >
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto py-6">
                  <div className="px-6 space-y-1">
                    {navLinks.map((link, index) => (
                      <motion.a
                        key={link.href}
                        href={link.href}
                        className="block px-4 py-3 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors duration-200 font-display cursor-pointer"
                        onClick={(e) => {
                          handleNavClick(e, link);
                          toggleStickyMenu();
                        }}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        {link.label}
                      </motion.a>
                    ))}
                  </div>
                </div>

                <div className="p-6 border-t border-gray-200 space-y-3">
                  <Link
                    href="/auth/login"
                    className="block w-full text-center px-4 py-3 rounded-lg border border-gray-300 text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-display font-medium transition-colors duration-200"
                    onClick={toggleStickyMenu}
                  >
                    Login
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="block w-full text-center px-4 py-3 rounded-lg bg-gray-900 text-white hover:bg-gray-800 font-display font-medium transition-colors duration-200"
                    onClick={toggleStickyMenu}
                  >
                    Signup
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="min-h-screen flex items-start relative overflow-hidden hero-bg">
        <div className="container mx-auto px-4 max-w-7xl relative z-10 pb-12">
          <div className="grid lg:grid-cols-5 gap-12 lg:gap-16 items-center min-h-[70vh]">
            
            {/* Left Side - Content */}
            <motion.div 
              className="text-left lg:col-span-2"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              
              {/* Main Headline */}
              <motion.div className="space-y-6" variants={itemVariants}>
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display tracking-tight leading-tight text-heading xl:text-[64px] max-w-5xl">
                  <span className="block whitespace-nowrap">Everything You Need.</span>
                  <span className="block">Before You <motion.span 
                    className="relative bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent cursor-pointer inline-block"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Ask
                    <motion.svg 
                      className="absolute -bottom-2 left-0 w-full h-2" 
                      viewBox="0 0 100 8" 
                      fill="none" 
                      xmlns="http://www.w3.org/2000/svg"
                      whileHover={{ pathLength: 1, transition: { duration: 0.3 } }}
                      initial={{ pathLength: 0.8 }}
                    >
                      <motion.path 
                        d="M0 4 Q25 0 50 4 T100 4" 
                        stroke="url(#gradient)" 
                        strokeWidth="2" 
                        fill="none"
                        initial={{ pathLength: 0.8 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 2, delay: 2 }}
                      />
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#60A5FA" />
                          <stop offset="100%" stopColor="#A855F7" />
                        </linearGradient>
                      </defs>
                    </motion.svg>
                  </motion.span>.</span>
            </h1>
              </motion.div>

              {/* Subheading */}
              <motion.p 
                className="leading-relaxed max-w-lg text-gray-700 text-lg mt-8 font-sans"
                variants={itemVariants}
              >
                Meeting Copilot is an undetectable AI that sees your screen, hears your calls, and feeds you answers — in real time.
              </motion.p>

              {/* CTA Buttons with Platform Detection */}
              <motion.div 
                className="flex flex-col sm:flex-row gap-4 mt-8"
                variants={itemVariants}
              >
                <motion.button 
                onClick={() => {
                  const detected = apiService.detectOS();
                  trackAndOpenDownload(detected.platform, detected.downloadUrl, 'landing-primary-auto');
                }}
                  className="bg-white hover:bg-gray-50 px-8 py-3 rounded-[15px] font-display font-medium transition-all duration-200 flex items-center justify-center gap-2 group h-[46px] text-paragraph shadow-lg hover:shadow-xl"
                  whileHover={{ 
                    scale: 1.05, 
                    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" 
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                Download for Mac
                </motion.button>
              
                <motion.button 
                onClick={() =>
                  trackAndOpenDownload(
                    'latest-windows.msi',
                    `${config.apiBaseUrl}/downloads/latest-windows.msi`,
                    'landing-primary-windows',
                  )
                }
                  className="px-8 py-3 rounded-[15px] hover:bg-white hover:shadow-lg font-display font-medium transition-all duration-200 flex items-center justify-center text-gray-700 hover:text-gray-900 h-[46px] border border-transparent hover:border-gray-200"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
              >
                Download for Windows
                </motion.button>
              </motion.div>

            </motion.div>

            {/* Right Side - Hero Image */}
            <motion.div 
              className="relative lg:block lg:col-span-3"
              variants={imageVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.div 
                className="relative"
                animate={{ 
                  y: [0, -10, 0] 
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 2
                }}
              >
                <img 
                  src="/hero_right_image.png" 
                  alt="Meeting Copilot AI Interface Demo" 
                  className="w-full h-auto rounded-2xl scale-90"
                />

                {/* Floating Icons */}
                <motion.div
                  className="absolute top-1/3 left-14 w-28 h-28 z-10 -translate-y-1/2"
                  initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
                  animate={{ 
                    opacity: 1, 
                    scale: 1, 
                    rotate: 0,
                    y: [0, -8, 0]
                  }}
                  transition={{
                    opacity: { duration: 0.8, delay: 1 },
                    scale: { duration: 0.8, delay: 1 },
                    rotate: { duration: 0.8, delay: 1 },
                    y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2 }
                  }}
                >
                  <img 
                    src="/images/floating/1.png" 
                    alt="Floating icon 1" 
                    className="w-full h-full object-contain drop-shadow-lg"
                  />
                </motion.div>

                <motion.div
                  className="absolute top-0 -right-1 w-28 h-28 z-10"
                  initial={{ opacity: 0, scale: 0.5, rotate: 45 }}
                  animate={{ 
                    opacity: 1, 
                    scale: 1, 
                    rotate: 0,
                    y: [0, -6, 0]
                  }}
                  transition={{
                    opacity: { duration: 0.8, delay: 1.2 },
                    scale: { duration: 0.8, delay: 1.2 },
                    rotate: { duration: 0.8, delay: 1.2 },
                    y: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 3 }
                  }}
                >
                  <img 
                    src="/images/floating/2.png" 
                    alt="Floating icon 2" 
                    className="w-full h-full object-contain drop-shadow-lg"
                  />
                </motion.div>

                <motion.div
                  className="absolute -bottom-1 -left-1 w-28 h-28 z-10"
                  initial={{ opacity: 0, scale: 0.5, rotate: -30 }}
                  animate={{ 
                    opacity: 1, 
                    scale: 1, 
                    rotate: 0,
                    y: [0, -10, 0]
                  }}
                  transition={{
                    opacity: { duration: 0.8, delay: 1.4 },
                    scale: { duration: 0.8, delay: 1.4 },
                    rotate: { duration: 0.8, delay: 1.4 },
                    y: { duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }
                  }}
                >
                  <img 
                    src="/images/floating/3.png" 
                    alt="Floating icon 3" 
                    className="w-full h-full object-contain drop-shadow-lg"
                  />
                </motion.div>

                <motion.div
                  className="absolute bottom-0 -right-1 w-28 h-28 z-10"
                  initial={{ opacity: 0, scale: 0.5, rotate: 60 }}
                  animate={{ 
                    opacity: 1, 
                    scale: 1, 
                    rotate: 0,
                    y: [0, -12, 0]
                  }}
                  transition={{
                    opacity: { duration: 0.8, delay: 1.6 },
                    scale: { duration: 0.8, delay: 1.6 },
                    rotate: { duration: 0.8, delay: 1.6 },
                    y: { duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 2.5 }
                  }}
                >
                  <img 
                    src="/images/floating/4.png" 
                    alt="Floating icon 4" 
                    className="w-full h-full object-contain drop-shadow-lg"
                  />
                </motion.div>
              </motion.div>
            </motion.div>
            </div>
            
                    {/* Trusted By Section */}
          <motion.div 
            className="flex flex-col items-center justify-center py-16 relative z-10"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
          >
            {/* Full width background overlay */}
            <div 
              className="absolute left-1/2 top-0 w-screen h-full -translate-x-1/2 pointer-events-none opacity-60 z-[-1]"
              style={{
                backgroundImage: 'url(/shadow-line-background.jpg)',
                backgroundSize: 'contain',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              }}
            />
            
            <div className="text-center mb-8">
              <p className="text-sm font-medium text-paragraph opacity-60 tracking-wider uppercase">
                Trusted by
            </p>
          </div>

            <div className="relative w-full">
              <div className="relative bg-white rounded-2xl h-18 overflow-hidden shadow-lg flex items-center">
                <div className="absolute left-0 top-0 w-32 h-full bg-gradient-to-r from-white via-white to-transparent z-10 pointer-events-none"></div>
                <div className="absolute right-0 top-0 w-32 h-full bg-gradient-to-l from-white via-white to-transparent z-10 pointer-events-none"></div>
                
                <div className="px-12 overflow-hidden">
                  <div 
                    className="flex items-center gap-12 animate-scroll w-fit"
                    style={{
                      animation: "scroll 25s linear infinite"
                    }}
                  >
                    <div className="flex items-center gap-12 min-w-max">
                      <img src="/images/logos/Provineer.svg" alt="Provineer" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Barclays.svg" alt="Barclays" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Mozilla.svg" alt="Mozilla" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Rockwell-Automation.svg" alt="Rockwell Automation" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Playhera.svg" alt="Playhera" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/AndroidAuthority.svg" alt="Android Authority" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Bank-Al-Etihad.svg" alt="Bank Al Etihad" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Staq.svg" alt="Staq" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Pepsico.svg" alt="Pepsico" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/WPEngine-1.svg" alt="WP Engine" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                  </div>
                    
                    <div className="flex items-center gap-12 min-w-max">
                      <img src="/images/logos/Provineer.svg" alt="Provineer" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Barclays.svg" alt="Barclays" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Mozilla.svg" alt="Mozilla" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Rockwell-Automation.svg" alt="Rockwell Automation" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Playhera.svg" alt="Playhera" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/AndroidAuthority.svg" alt="Android Authority" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Bank-Al-Etihad.svg" alt="Bank Al Etihad" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Staq.svg" alt="Staq" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/Pepsico.svg" alt="Pepsico" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                      <img src="/images/logos/WPEngine-1.svg" alt="WP Engine" className="h-6 w-auto opacity-40 hover:opacity-70 transition-opacity duration-200" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
          </motion.div>
              </div>
      </section>

      {/* Capabilities Section */}
      <section id="capabilities" className="bg-white capabilities-section rounded-[20px] sm:rounded-[60px] py-[40px] sm:py-[60px] mx-2 sm:mx-5">
        <div className="container mx-auto px-4 sm:px-6 max-w-7xl">
          <div className="text-center mb-10">
            <div className="flex justify-center mb-6">
              <div className="bg-gray-100 rounded-full px-6 py-3 inline-flex items-center">
                <p className="text-xs font-medium text-gray-600 tracking-wider uppercase">
                  THE TURNING POINT OF THOUGHT
                </p>
            </div>
          </div>
            <h2 className="text-[1.8rem] sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display mb-6 text-heading max-w-4xl mx-auto leading-tight xl:text-[48px]">
              Meeting Copilot Helps with<br />
              Anything it Sees or Hears.
            </h2>
            <p className="leading-relaxed max-w-lg text-paragraph-16 mx-auto">
              From hands-free voice interaction to intelligent screen analysis
            </p>
        </div>

          <div className="relative">
            {/* Main Feature Card - Sees what you see */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              viewport={{ once: true }}
              className="rounded-3xl p-8 relative overflow-hidden mb-4 bg-[#ece9e4]"
            >
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                
                <div>
                  <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 text-sm font-medium text-gray-700 mb-6">
                    <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Smart Recommendations
                    </div>
                  
                  <h3 className="text-2xl md:text-3xl lg:text-4xl font-medium font-display text-heading mb-6 leading-tight">
                    Sees What You See
                  </h3>
                  
                  <p className="leading-relaxed max-w-lg text-paragraph-16 mb-8">
                    Meeting Copilot sees and understands all the content on your screen — code, slides, questions, docs, dashboards.
                  </p>

                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center flex-shrink-0 mt-1">
                        <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-lg md:text-xl lg:text-2xl font-medium font-display text-heading mb-2">
                          Private and Secure
                        </h4>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          Your data stays yours. We prioritize your privacy with secure processing and no tracking.
                        </p>
                    </div>
                  </div>
                  
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center flex-shrink-0 mt-1">
                        <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </div>
                      <div>
                        <h4 className="text-lg md:text-xl lg:text-2xl font-medium font-display text-heading mb-2">
                          Personalized Feed
                        </h4>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          Our AI learns what you like and curates a custom feed of articles, so you're always reading.
                        </p>
                    </div>
                  </div>
                </div>
              </div>
              
                <div className="relative">
                  <img 
                    src="/images/capabilities/sees_what_you_see.png" 
                    alt="Screen Analysis Demo" 
                    className="w-full h-auto rounded-2xl object-contain"
                  />
              </div>
            </div>
            </motion.div>

            {/* Centered Logo */}
            <div className="flex justify-center relative">
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                viewport={{ once: true }}
                className="absolute -top-10 z-10"
              >
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center">
                  <motion.img 
                    src="/logo.png" 
                    alt="Meeting Copilot Logo" 
                    className="w-12 h-12 object-contain animate-spin"
                    style={{
                      animationDuration: "8s"
                    }}
                  />
                    </div>
              </motion.div>
                    </div>

            {/* Bottom Cards */}
            <div className="grid lg:grid-cols-2 gap-8 mt-4">
              
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                viewport={{ once: true }}
                className="rounded-3xl p-8 relative overflow-hidden bg-[#e5eef5]"
              >
                <div className="mb-8">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-6">
                    <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                  </div>
                  
                  <h4 className="text-2xl md:text-3xl lg:text-4xl font-medium font-display text-heading mb-4">
                    Hears What You Hear
                  </h4>
                  
                  <p className="leading-relaxed max-w-lg text-paragraph-16 mb-6">
                    Meeting Copilot listens silently in the background and understands your meetings in real time — without ever joining them.
                  </p>
                    </div>

                <img 
                  src="/images/capabilities/Hears what you hear.png" 
                  alt="Audio Demo" 
                  className="w-full h-auto rounded-xl object-contain"
                />
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
                viewport={{ once: true }}
                className="rounded-3xl p-8 relative overflow-hidden bg-[#e6e6e6]"
              >
                <div className="mb-8">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-6">
                    <svg className="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
              </div>
              
                  <h4 className="text-2xl md:text-3xl lg:text-4xl font-medium font-display text-heading mb-4">
                    Answers Anything
                  </h4>
                  
                  <p className="leading-relaxed max-w-lg text-paragraph-16 mb-6">
                    Just press a key. Meeting Copilot knows what you're doing and responds with exactly what matters — no switching tabs, no guesswork.
                </p>
              </div>

                <img 
                  src="/images/capabilities/answers-anything.png" 
                  alt="Response Demo" 
                  className="w-full h-auto rounded-xl object-contain"
                />
              </motion.div>
              
            </div>
          </div>
        </div>
      </section>

      {/* Undetectable by Design Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <div className="mb-8">
            <h2 className="text-[1.8rem] sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display mb-6 text-heading max-w-4xl mx-auto leading-tight xl:text-[48px]">
              Undetectable by design.
            </h2>
          </div>

          <div className="mb-8">
            <p className="leading-relaxed max-w-lg text-paragraph-16 mx-auto">
              No bots in the room. No Zoom guests. No screen-share trails. Works on everything.
              </p>
            </div>

          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-4 mb-8 flex-wrap">
              <div className="bg-white rounded-full px-4 py-2 flex items-center gap-3 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200" style={{transform: 'rotate(-12deg)'}}>
                <Image 
                  src="/images/connecting logo/zoom.png" 
                  alt="Zoom" 
                  width={24} 
                  height={24} 
                  className="w-6 h-6"
                />
                <span className="text-sm font-medium text-gray-700">Zoom</span>
              </div>

              <div className="bg-white rounded-full px-4 py-2 flex items-center gap-3 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200" style={{transform: 'rotate(1deg)'}}>
                <Image 
                  src="/images/connecting logo/Google_Meet.svg" 
                  alt="Google Meet" 
                  width={24} 
                  height={24} 
                  className="w-6 h-6"
                />
                <span className="text-sm font-medium text-gray-700">Google Meet</span>
            </div>

              <div className="bg-white rounded-full px-4 py-2 flex items-center gap-3 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200" style={{transform: 'rotate(-7deg)'}}>
                <Image 
                  src="/images/connecting logo/Microsoft_Teams.png" 
                  alt="Microsoft Teams" 
                  width={24} 
                  height={24} 
                  className="w-6 h-6"
                />
                <span className="text-sm font-medium text-gray-700">Teams</span>
              </div>

              <div className="bg-white rounded-full px-4 py-2 flex items-center gap-3 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200" style={{transform: 'rotate(16deg)'}}>
                <Image 
                  src="/images/connecting logo/Slack.svg" 
                  alt="Slack" 
                  width={24} 
                  height={24} 
                  className="w-6 h-6"
                />
                <span className="text-sm font-medium text-gray-700">Slack</span>
            </div>
          </div>
        </div>
          </div>

        {/* Use Cases Section - Exact match from main project */}
        <section className="mt-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="space-y-20">
              {/* Interactive Business Features Section */}
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  {/* Business Features List - Clickable */}
                  {businessFeatures.map((feature, index) => (
                    <div 
                      key={feature.id}
                      className={`flex ${activeFeature === index ? 'items-start' : 'items-center'} gap-4 cursor-pointer transition-all duration-300 p-4 rounded-[16px] ${
                        activeFeature === index 
                          ? 'bg-white border-l-4 border-purple-500' 
                          : 'hover:bg-white'
                      }`}
                      style={{
                        backgroundColor: activeFeature === index ? undefined : '#f0f1f5'
                      }}
                      onClick={() => setActiveFeature(index)}
                    >
                      <div className={`${
                        activeFeature === index ? 'text-purple-500' : 'text-gray-900'
                      } rounded-lg p-2 min-w-[48px] h-12 flex items-center justify-center text-sm font-medium transition-all duration-300`}
                      style={{
                        backgroundColor: activeFeature === index ? '#f0f1f5' : 'white'
                      }}>
                        0{feature.id}
              </div>
                      <div>
                        <h4 className={`text-lg font-medium font-display mb-2 transition-all duration-300 ${
                          activeFeature === index ? 'bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent' : 'text-gray-900'
                        }`}>
                          {feature.title}
                        </h4>
                        {/* Show description only for active feature */}
                        <AnimatePresence mode="wait">
                          {activeFeature === index && (
                            <motion.p 
                              key={`desc-${index}`}
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              transition={{ duration: 0.2, ease: "easeOut" }}
                              className="text-gray-600 text-sm leading-relaxed"
                            >
                              {feature.description}
                            </motion.p>
                          )}
                        </AnimatePresence>
            </div>
              </div>
                  ))}
            </div>

                {/* Dynamic Visual based on active feature */}
                <div>
                  {/* Feature Image - Centered */}
                  <div className="w-full h-full flex items-center justify-center">
                    <motion.img 
                      key={activeFeature}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      src={`/images/Undetectable/${
                        activeFeature === 0 ? 'meeting.png' : 
                        activeFeature === 1 ? 'screen.png' : 'eyes.png'
                      }`}
                      alt={`${businessFeatures[activeFeature].title} demonstration`}
                      className="w-full h-full object-contain rounded-xl"
                    />
              </div>
                </div>
            </div>
          </div>
        </div>
        </section>
      </section>

      {/* Three Ways Section */}
      <section id="three-ways" className="bg-white rounded-[20px] sm:rounded-[60px] py-[40px] sm:py-[60px] mx-2 sm:mx-5">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-[1.8rem] sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display mb-6 text-heading max-w-4xl mx-auto leading-tight xl:text-[48px]">
              Three ways Meeting Copilot <br />changes how you think.
            </h2>
          </div>

          {/* Three Ways Section Component */}
          <ThreeWaysSection />
            </div>
      </section>



      {/* Download Section */}
      <section className="py-[100px] bg-[#f0f1f5]">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <div className="flex justify-center mb-8">
              <div className="bg-white rounded-full px-6 py-3 shadow-sm inline-flex items-center">
                <p className="text-xs font-medium text-gray-600 tracking-wider uppercase">
                  WELCOME TO
                </p>
              </div>
                  </div>
                  
            <h2 className="text-[1.8rem] sm:text-5xl md:text-6xl lg:text-7xl font-medium font-display mb-6 text-heading max-w-4xl mx-auto leading-tight xl:text-[48px]">
              The Turning Point of Thought.
            </h2>

            <div className="flex flex-col items-center space-y-4">
              <motion.button 
                      onClick={() => {
                  const detected = apiService.detectOS();
                  trackAndOpenDownload(detected.platform, detected.downloadUrl, 'landing-secondary-auto');
                }}
                className="bg-white hover:bg-gray-50 px-8 py-3 rounded-[15px] font-display font-medium transition-all duration-200 flex items-center justify-center gap-2 group h-[46px] text-gray-900 shadow-lg hover:shadow-xl"
                whileHover={{ 
                  scale: 1.05, 
                  boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" 
                }}
                whileTap={{ scale: 0.95 }}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                Download for Mac
              </motion.button>

                <motion.button 
                onClick={() =>
                  trackAndOpenDownload(
                    'latest-windows.msi',
                    `${config.apiBaseUrl}/downloads/latest-windows.msi`,
                    'landing-secondary-windows',
                  )
                }
                className="text-gray-600 hover:text-gray-900 transition-colors duration-300 text-lg underline underline-offset-4 hover:underline-offset-8"
                whileHover={{ y: -2 }}
              >
                Download for Windows
              </motion.button>
                </div>
            </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white rounded-[20px] sm:rounded-[60px] py-[40px] sm:py-[60px] mx-2 sm:mx-5">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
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
            
          <div className="grid grid-cols-1 lg:grid-cols-6 gap-8 items-start">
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
                    <span className="text-sm">Subscribe</span>
                  </button>
              </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  By subscribing you agree to with our Privacy Policy and provide consent to receive updates from our company.
              </p>
            </div>
            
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
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.966 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.097.118.112.222.083.343-.09.367-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.748-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24c6.624 0 11.99-5.367 11.99-11.987C24.007 5.367 18.641.001 12.017.001z"/>
                  </svg>
                </a>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <div>
                <h3 className="text-xs font-medium text-gray-500 mb-4 tracking-wider uppercase">GET STARTED</h3>
                <ul className="space-y-3">
                  <li><Link href="/auth/signup" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Sign up</Link></li>
                  <li><Link href="/contact" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Talk to sales</Link></li>
                  <li><Link href="/auth/login" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Login</Link></li>
              </ul>
            </div>
            
            <div>
                <h3 className="text-xs font-medium text-gray-500 mb-4 tracking-wider uppercase">SOLUTIONS</h3>
                <ul className="space-y-3">
                  <li><Link href="/#capabilities" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">How it works</Link></li>
                  <li><Link href="/#three-ways" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Use cases</Link></li>
                  <li><a href="#pricing" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Pricing</a></li>
              </ul>
            </div>
            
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

          
   