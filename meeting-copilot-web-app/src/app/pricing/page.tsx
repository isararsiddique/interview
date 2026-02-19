"use client";

import React from "react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import Link from "next/link";
import { apiService } from '@/lib/api';

export default function PricingPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('monthly');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isStickyMenuOpen, setIsStickyMenuOpen] = useState(false);

  const trackAndOpenDownload = React.useCallback((source: string) => {
    const detected = apiService.detectOS();
    apiService
      .trackDownloadEvent({
        platform: detected.platform,
        url: detected.downloadUrl,
        fileName: detected.downloadUrl.split('/').pop(),
        source,
      })
      .catch(() => undefined);

    window.open(detected.downloadUrl, '_blank');
  }, []);

  const navLinks = [
    { label: 'Use cases', href: '/#three-ways' },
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

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { 
      opacity: 0, 
      y: 20,
      filter: "blur(4px)"
    },
    visible: { 
      opacity: 1, 
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
      },
    },
  };

  const getPricingPlans = () => [
    {
      name: "Free",
      price: "$0",
      period: billingCycle === 'monthly' ? "/mo" : "/yr",
      description: "Get a taste for how Meeting Copilot works with a few responses on us.",
      features: [
        "Limited AI responses per day",
        "Unlimited real-time notetaking",
        "Personalize with custom system prompt",
        "Generate post-call follow-up emails",
        "AI chat with your meeting summaries"
      ],
      buttonText: "Download for Mac",
      buttonStyle: "primary",
      isPopular: false
    },
    {
      name: "Pro",
      price: billingCycle === 'monthly' ? "$20" : "$100",
      period: billingCycle === 'monthly' ? "/mo" : "/yr",
      description: "Unlimited access to Meeting Copilot. Use the latest models, get response output, and play with your own custom prompts.",
      features: [
        "Unlimited AI responses",
        "Unlimited access to latest models",
        "Priority support",
        "Plus everything in Free"
      ],
      buttonText: "Subscribe",
      buttonStyle: "primary",
      isPopular: false,
      badge: "Coming Soon"
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "",
      description: "Specifically made for teams who need full customization.",
      features: [
        "Admin dashboard with detailed usage analytics",
        "Team-wide knowledge and system prompts",
        "Post-call AI suggestions and coaching insights",
        "Centralized team billing",
        "Data privacy and advanced security"
      ],
      buttonText: "Talk to Sales",
      buttonStyle: "secondary",
      isPopular: false,
      isDark: true
    }
  ];

  const comparisonFeatures = [
    {
      category: "Features",
      items: [
        { name: "Custom system prompt", free: true, pro: true, enterprise: true },
        { name: "Pro Responses / day", free: "Limited", pro: "Unlimited", enterprise: "Unlimited" },
        { name: "Token limit", free: "Limited", pro: "Unlimited", enterprise: "Unlimited" },
        { name: "Model", free: "GPT-4.1 mini", pro: "GPT-4.1, Claude 4 Sonnet", enterprise: "GPT-4.1, Claude 4 Sonnet" },
        { name: "Team-wide knowledge and system prompts", free: false, pro: false, enterprise: true },
        { name: "Post-call AI suggestions and coaching insights", free: false, pro: false, enterprise: true }
      ]
    },
    {
      category: "Platform",
      items: [
        { name: "AI chat with your meeting summaries", free: true, pro: true, enterprise: true },
        { name: "Post-call AI suggestions and coaching insights", free: false, pro: false, enterprise: true },
        { name: "Centralized team billing", free: false, pro: false, enterprise: true },
        { name: "Data privacy and advanced security", free: false, pro: false, enterprise: true }
      ]
    },
    {
      category: "Support",
      items: [
        { name: "Chatbot + email support", free: true, pro: true, enterprise: true },
        { name: "Priority support", free: false, pro: true, enterprise: true },
        { name: "Customized onboarding", free: false, pro: false, enterprise: true }
      ]
    }
  ];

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
          color: #374151;
        }

        .text-paragraph-16 {
          color: #374151;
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
                const isActive = link.href === '/pricing';
                return (
                  <a
                    key={link.label}
                    href={link.href}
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
                  const isActive = link.href === '/pricing';
                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      className={`text-sm font-medium ${
                        isActive
                          ? 'text-heading border-2 border-gray-300 px-3 py-2 rounded-full'
                          : 'text-gray-600 hover:text-gray-900'
                      } transition-all duration-200 font-display leading-none flex items-center h-full`}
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

      {/* Main Content */}
      <main className="pt-16 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="text-center mb-16"
          >
            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-display mb-6 text-gray-900 max-w-4xl mx-auto leading-tight xl:text-[48px]"
            >
              Start for free.
              <br />
              Get used to winning.
            </motion.h1>
            <motion.p
              variants={itemVariants}
              className="text-gray-700 text-lg mb-8 max-w-2xl mx-auto font-sans leading-relaxed"
            >
              Whether you&apos;re using Meeting Copilot for meetings, homework, sales calls, or just curious, it&apos;s always free to start.
            </motion.p>

            {/* Billing Toggle */}
            <motion.div
              variants={itemVariants}
              className="flex items-center justify-center gap-4 mb-12"
            >
              <div className="flex items-center bg-gray-900 rounded-[15px] p-1">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-2 rounded-[12px] text-sm font-display font-medium transition-all duration-200 ${
                    billingCycle === 'monthly' 
                      ? 'bg-white text-gray-900' 
                      : 'text-white hover:text-gray-300'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('annually')}
                  className={`px-4 py-2 rounded-[12px] text-sm font-display font-medium transition-all duration-200 ${
                    billingCycle === 'annually' 
                      ? 'bg-white text-gray-900' 
                      : 'text-white hover:text-gray-300'
                  }`}
                >
                  Annually
                </button>
              </div>
            </motion.div>
          </motion.div>

          {/* Pricing Cards */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20"
          >
            {getPricingPlans().map((plan) => (
              <motion.div
                key={plan.name}
                variants={itemVariants}
                className={`rounded-[20px] p-8 relative overflow-hidden ${
                  plan.isDark 
                    ? 'bg-gray-900 text-white' 
                    : 'bg-white'
                }`}
              >
                {plan.badge && (
                  <div className="absolute top-4 right-4 bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-display font-medium">
                    {plan.badge}
                  </div>
                )}

                <div className="mb-8">
                  <h3 className={`text-2xl font-display font-medium mb-2 ${
                    plan.isDark ? 'text-white' : 'text-heading'
                  }`}>
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className={`text-4xl font-display font-bold ${
                      plan.isDark ? 'text-white' : 'text-heading'
                    }`}>
                      {plan.price}
                    </span>
                    <span className={`text-lg ${
                      plan.isDark ? 'text-gray-400' : 'text-paragraph'
                    }`}>
                      {plan.period}
                    </span>
                  </div>
                  <p className={`text-paragraph-16 ${
                    plan.isDark ? 'text-white' : 'text-paragraph'
                  }`}>
                    {plan.description}
                  </p>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3">
                      <svg 
                        className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                          plan.isDark ? 'text-green-400' : 'text-green-500'
                        }`} 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className={`text-sm ${
                        plan.isDark ? 'text-white' : 'text-paragraph'
                      }`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="w-full h-12">
                  {plan.buttonText === 'Talk to Sales' ? (
                    <a
                      href="/contact"
                      className={`w-full h-full font-display font-medium transition-all duration-300 group relative overflow-hidden flex items-center justify-center rounded-[15px] ${
                        plan.buttonStyle === 'primary'
                          ? plan.isDark 
                            ? 'bg-white text-gray-900 hover:bg-gray-100 shadow-sm hover:shadow-md'
                            : 'bg-gray-900 hover:bg-gray-800 text-white shadow-sm hover:shadow-md'
                          : plan.isDark
                            ? 'border-2 border-white text-white hover:bg-white hover:text-gray-900 shadow-sm hover:shadow-md'
                            : 'border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white shadow-sm hover:shadow-md'
                      }`}
                    >
                      <span className="text-sm font-medium">
                        {plan.buttonText}
                      </span>
                    </a>
                  ) : plan.buttonText === 'Download for Mac' ? (
                    <button
                      onClick={() => trackAndOpenDownload('pricing-plan-download')}
                      className={`w-full h-full font-display font-medium transition-all duration-300 group relative overflow-hidden flex items-center justify-center rounded-[15px] ${
                        plan.buttonStyle === 'primary'
                          ? plan.isDark 
                            ? 'bg-white text-gray-900 hover:bg-gray-100 shadow-sm hover:shadow-md'
                            : 'bg-gray-900 hover:bg-gray-800 text-white shadow-sm hover:shadow-md'
                          : plan.isDark
                            ? 'border-2 border-white text-white hover:bg-white hover:text-gray-900 shadow-sm hover:shadow-md'
                            : 'border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white shadow-sm hover:shadow-md'
                      }`}
                    >
                      <span className="text-sm font-medium">
                        {plan.buttonText}
                      </span>
                    </button>
                  ) : (
                    <Link
                      href="/auth/login"
                      className={`w-full h-full font-display font-medium transition-all duration-300 group relative overflow-hidden flex items-center justify-center rounded-[15px] ${
                        plan.buttonStyle === 'primary'
                          ? plan.isDark 
                            ? 'bg-white text-gray-900 hover:bg-gray-100 shadow-sm hover:shadow-md'
                            : 'bg-gray-900 hover:bg-gray-800 text-white shadow-sm hover:shadow-md'
                          : plan.isDark
                            ? 'border-2 border-white text-white hover:bg-white hover:text-gray-900 shadow-sm hover:shadow-md'
                            : 'border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white shadow-sm hover:shadow-md'
                      }`}
                    >
                      <span className="text-sm font-medium">
                        {plan.buttonText}
                      </span>
                    </Link>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Comparison Table */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="bg-white rounded-[20px] p-6 md:p-8 overflow-hidden shadow-sm"
          >
            <motion.h2
              variants={itemVariants}
              className="text-2xl md:text-3xl font-display font-medium text-heading mb-12 text-center"
            >
              Compare Plans
            </motion.h2>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-4 font-display font-medium text-heading">Features</th>
                    <th className="text-center py-3 px-4 font-display font-medium text-heading">Free</th>
                    <th className="text-center py-3 px-4 font-display font-medium text-heading">Pro</th>
                    <th className="text-center py-3 px-4 font-display font-medium text-heading">Enterprise</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonFeatures.map((category, categoryIndex) => (
                    <React.Fragment key={`category-${categoryIndex}`}>
                      <tr className="border-b border-gray-50">
                        <td className="py-3 px-4 font-display font-semibold text-heading bg-gray-50" colSpan={4}>
                          {category.category}
                        </td>
                      </tr>
                      {category.items.map((item, itemIndex) => (
                        <motion.tr
                          key={`${categoryIndex}-${itemIndex}`}
                          variants={itemVariants}
                          className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-3 px-4 text-paragraph font-display">
                            {item.name}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {typeof item.free === 'boolean' ? (
                              item.free ? (
                                <svg className="w-4 h-4 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )
                            ) : (
                              <span className="text-sm text-paragraph font-display">{item.free}</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {typeof item.pro === 'boolean' ? (
                              item.pro ? (
                                <svg className="w-4 h-4 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )
                            ) : (
                              <span className="text-sm text-paragraph font-display">{item.pro}</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {typeof item.enterprise === 'boolean' ? (
                              item.enterprise ? (
                                <svg className="w-4 h-4 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )
                            ) : (
                              <span className="text-sm text-paragraph font-display">{item.enterprise}</span>
                            )}
                          </td>
                        </motion.tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
} 