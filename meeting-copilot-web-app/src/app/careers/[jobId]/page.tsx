"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function JobDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isStickyMenuOpen, setIsStickyMenuOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    resume: File | null;
    school: string;
    linkedin: string;
    github: string;
    programmingAnswer: string;
    authorized: string;
  }>({
    name: "",
    email: "",
    resume: null,
    school: "",
    linkedin: "",
    github: "",
    programmingAnswer: "",
    authorized: ""
  });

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

  // Job data - in real app this would come from API
  const jobData = {
    "engineering-intern": {
      title: "Engineering Intern",
      location: "San Francisco",
      employmentType: "Intern",
      locationType: "On-site",
      department: "Engineering",
      compensation: "$200.00",
      description: "Meeting Copilot is launching the highest-paying engineering internship in the world ($200/hr), and we are looking for the seven best programmers in the world to help us build the first true desktop copilot: an always-on, real time, invisible AI assistant with continuous access to your screen and audio that can proactively offer help and manage work.",
      mission: "Our company mission is AI maximalism: everywhere AI can be used, it should be used. Some will view it as cheating, but you will be contributing to a world where humans never have to think alone again.",
      usage: "Users are using us for assistance on sales calls, for help coaching clients, and advice when navigating complicated enterprise software environments. Since launching at the end of 2024, we have:",
      achievements: [
        "Achieved strong product-market fit in both consumer and enterprise settings; we crossed $1m in ARR among consumers in less than three weeks, and separately have over $1m in ARR among enterprise pilots and commitments.",
        "Assembled one of the strongest growth and marketing teams in recent memory, comprising ten people who have independently grown personal audiences of over 100,000 people.",
        "Raised an unannounced round led by a Tier 1 VC, who are investors in Cursor and Viz - previously two of the fastest companies to hit $100m in ARR."
      ],
      additionalInfo: "We are also offering a $10,000 intern referral bonus. ONLY if you would bet your life that someone you know fits this description, send them our way.",
      aboutRole: "Our vision is to create the ultimate desktop assistant that goes beyond chat, proactively predicting intent and surfacing information before you need it. We aim to make Meeting Copilot the default way people reach for AI help. This will involve difficult technical challenges. Some examples of problems we are working on right now at Meeting Copilot include:",
      challenges: [
        "Sub-100ms response times",
        "Multimodal context compression/stitching",
        "Delivering contextually accurate, proactive responses"
      ],
      teamInfo: "We are assembling an engineering team to match the caliber of our growth and marketing organizations, and to service the growth we are experiencing. We offer free housing, free food, and a fun, youthful culture. We are in-person and work hard six days a week. If you're interested in pioneering the cutting edge of human-computer interaction, we would love to chat.",
      responsibilities: [
        "Architect and implement cutting-edge desktop applications using Electron",
        "Develop and maintain the core infrastructure for our AI desktop application",
        "Optimize application performance, memory usage, and startup time across platforms",
        "Implement seamless API integrations between our AI backend and desktop frontend",
        "Design and build robust update mechanisms and deployment pipelines",
        "Create performant, native-like experiences using web technologies in Electron"
      ],
      requirements: [
        "Experience with Electron/TypeScript/React OR building native Mac apps in Swift",
        "Experience with Docker/Kubernetes/DevOps",
        "Have 1-3+ years of full-time experience at a hypergrowth startup"
      ],
      strongCandidates: [
        "Prior work on AI, multimodal, or real-time products",
        "Deep experience in audio, visual, or multichannel engineering"
      ]
    },
    "founding-engineer": {
      title: "Founding Engineer",
      location: "San Francisco",
      employmentType: "Full-time",
      locationType: "On-site",
      department: "Engineering",
      compensation: "$300k-$1M",
      description: "Join us as a founding engineer and shape the future of AI-powered productivity. You'll be among our first engineers with significant equity and the opportunity to make critical architectural decisions that will define Meeting Copilot's technical foundation.",
      mission: "As a founding engineer, you'll be instrumental in building the world's first true desktop copilot. This is an opportunity to work on technology that will fundamentally change how humans interact with computers and AI.",
      usage: "You'll work directly with our founders and early customers to build features that have immediate impact. Our users depend on Meeting Copilot for:",
      achievements: [
        "Building systems that handle millions of AI interactions daily",
        "Creating seamless integrations with enterprise software environments",
        "Developing real-time processing capabilities that work at sub-100ms latency",
        "Architecting scalable infrastructure that supports rapid user growth"
      ],
      additionalInfo: "As a founding engineer, you'll receive significant equity (0.25%-1%) and have the opportunity to build and lead teams as we scale.",
      aboutRole: "You'll be responsible for core platform decisions and will work across the full stack. This role involves both deep technical work and strategic product decisions. Key focus areas include:",
      challenges: [
        "Real-time AI inference optimization",
        "Cross-platform desktop application architecture",
        "Scalable backend systems design",
        "Privacy-focused data processing pipelines"
      ],
      teamInfo: "You'll work directly with our founding team in our San Francisco office. We believe in focused, in-person collaboration and provide comprehensive benefits including housing, food, and significant equity participation.",
      responsibilities: [
        "Design and implement core platform architecture",
        "Lead technical decision-making for critical systems",
        "Build scalable AI processing infrastructure",
        "Mentor and eventually hire additional engineering talent",
        "Drive product development from conception to deployment",
        "Collaborate directly with founders on product strategy"
      ],
      requirements: [
        "5+ years of software engineering experience",
        "Strong background in distributed systems and architecture",
        "Experience with AI/ML systems at scale",
        "Proven track record at high-growth startups",
        "Expertise in modern programming languages (Python, TypeScript, Rust, Go)"
      ],
      strongCandidates: [
        "Previous founding engineer or early employee experience",
        "Experience building developer tools or productivity software",
        "Background in computer graphics, multimedia, or real-time systems",
        "Open source contributions and technical leadership experience"
      ]
    },
    "growth-intern": {
      title: "Growth Intern",
      location: "San Francisco",
      employmentType: "Full-time",
      locationType: "On-site",
      department: "Growth",
      compensation: "$50/hr",
      description: "Join our world-class growth team as an intern and learn from some of the best growth marketers in the industry. You'll work on experiments that directly impact our user acquisition and help scale Meeting Copilot to millions of users.",
      mission: "Growth is at the heart of Meeting Copilot's success. You'll contribute to strategies that help more people discover the power of AI-assisted productivity, ultimately helping humans think better and work more effectively.",
      usage: "Our growth team focuses on data-driven acquisition, retention, and expansion. You'll work on campaigns and experiments across:",
      achievements: [
        "Scaling user acquisition from thousands to millions of users",
        "Achieving industry-leading conversion rates through A/B testing",
        "Building viral growth loops that drive organic user acquisition",
        "Creating content that reaches millions of potential users across platforms"
      ],
      additionalInfo: "This internship includes a potential $50K performance bonus based on the impact of your growth experiments and campaigns.",
      aboutRole: "You'll work alongside our growth team to design, execute, and analyze growth experiments. This role combines creativity with analytical rigor. Key areas you'll work on:",
      challenges: [
        "Multi-channel growth campaign optimization",
        "Conversion rate optimization across the user funnel",
        "Content creation and viral marketing strategies",
        "Data analysis and growth modeling"
      ],
      teamInfo: "Our growth team includes experts who have scaled products at major tech companies. You'll learn cutting-edge growth techniques while contributing to real campaigns with significant budgets and impact.",
      responsibilities: [
        "Execute A/B tests and growth experiments",
        "Analyze user acquisition metrics and identify optimization opportunities",
        "Create content for social media and marketing campaigns",
        "Support influencer partnerships and collaborations",
        "Help develop and implement viral growth strategies",
        "Contribute to product-led growth initiatives"
      ],
      requirements: [
        "Strong analytical and quantitative skills",
        "Experience with social media platforms and content creation",
        "Basic understanding of marketing metrics and funnels",
        "Excellent written and verbal communication skills",
        "Familiarity with tools like Google Analytics, Facebook Ads, or similar"
      ],
      strongCandidates: [
        "Previous internship or experience in marketing or growth",
        "Personal experience building social media presence",
        "Background in psychology, economics, or data science",
        "Experience with creative tools (Figma, video editing, etc.)"
      ]
    },
    "ugc-creator": {
      title: "UGC Creator",
      location: "San Francisco",
      employmentType: "Full-time",
      locationType: "On-site",
      department: "Growth",
      compensation: "$0-$50/hr",
      description: "Become the face of Meeting Copilot and help millions of people discover how AI can transform their productivity. You'll create authentic, engaging content that showcases real Meeting Copilot use cases while building your personal brand as a productivity expert.",
      mission: "Content is how we connect with our community. You'll help people understand not just what Meeting Copilot does, but how it can fundamentally change their relationship with work and productivity.",
      usage: "As our UGC creator, you'll develop content strategies that resonate with different audiences. Your content will help people discover Meeting Copilot through:",
      achievements: [
        "Creating viral content that reaches millions of people",
        "Building authentic communities around productivity and AI",
        "Establishing thought leadership in the productivity space",
        "Driving significant user acquisition through engaging storytelling"
      ],
      additionalInfo: "Compensation includes commission up to $1M based on the direct impact of your content on user acquisition and engagement metrics.",
      aboutRole: "You'll have creative freedom to develop content that authentically represents both Meeting Copilot and your personal brand. This role spans multiple platforms and content types:",
      challenges: [
        "Cross-platform content strategy development",
        "Real-time trend identification and response",
        "Community building and engagement optimization",
        "Performance tracking and content optimization"
      ],
      teamInfo: "You'll work closely with our growth and product teams while having significant creative autonomy. We provide resources, equipment, and support to help you create the best possible content.",
      responsibilities: [
        "Create daily content across multiple social media platforms",
        "Develop and execute content series that showcase Meeting Copilot features",
        "Engage with community members and respond to feedback",
        "Collaborate with the growth team on campaign strategies",
        "Track content performance and optimize based on analytics",
        "Represent Meeting Copilot at industry events and conferences"
      ],
      requirements: [
        "Strong social media presence with engaged following",
        "Experience creating video content and storytelling",
        "Understanding of productivity tools and workflows",
        "Excellent communication and presentation skills",
        "Creative mindset with ability to work independently"
      ],
      strongCandidates: [
        "Previous experience as a content creator or influencer",
        "Background in productivity, technology, or business content",
        "Experience with content creation tools and video editing",
        "Understanding of social media algorithms and growth strategies"
      ]
    },
    "anything-else": {
      title: "Anything Else",
      location: "San Francisco",
      employmentType: "Full-time",
      locationType: "On-site",
      department: "Various",
      compensation: "$0-$1M",
      description: "Have a unique skill set that doesn't fit into traditional categories? We're always looking for exceptional people who can contribute to Meeting Copilot in unexpected ways. If you have expertise that could help us build the future of AI-powered productivity, we want to hear from you.",
      mission: "Innovation happens at the intersection of different disciplines. We believe that diverse perspectives and unconventional backgrounds often lead to breakthrough solutions.",
      usage: "Past 'anything else' hires have contributed in various ways:",
      achievements: [
        "A former chef who redesigned our user onboarding flow",
        "A musician who created our notification sound system",
        "A therapist who helped design our user wellness features",
        "A teacher who revolutionized our help documentation"
      ],
      additionalInfo: "Compensation and equity (0%-5%) will be determined based on your unique background and the value you can bring to our team.",
      aboutRole: "This isn't a traditional role - it's an opportunity for exceptional individuals to define their own path at Meeting Copilot. We're looking for people who:",
      challenges: [
        "Can identify problems others don't see",
        "Bring fresh perspectives to technical challenges",
        "Have expertise in domains we haven't explored",
        "Can bridge different fields and disciplines"
      ],
      teamInfo: "You'll work directly with our founding team to identify where your skills can have the most impact. We provide the resources and support needed for you to succeed in whatever capacity makes sense.",
      responsibilities: [
        "Identify unique opportunities based on your expertise",
        "Collaborate across different teams and functions",
        "Bring fresh perspectives to existing challenges",
        "Help define new roles and processes as we scale",
        "Mentor other team members in your area of expertise",
        "Contribute to our culture and values as we grow"
      ],
      requirements: [
        "Exceptional skills or expertise in your domain",
        "Demonstrated ability to apply your skills in new contexts",
        "Strong problem-solving and analytical abilities",
        "Passion for AI, technology, and productivity",
        "Ability to work in a fast-paced, evolving environment"
      ],
      strongCandidates: [
        "Industry experts looking to transition into tech",
        "Interdisciplinary thinkers with diverse backgrounds",
        "Creative professionals with technical interests",
        "Researchers or academics interested in practical applications"
      ]
    }
  };

  const job = jobData[params.jobId as keyof typeof jobData];

  if (!job) {
    return <div>Job not found</div>;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        resume: file
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    console.log("Form submitted:", formData);
  };

  return (
    <div className="min-h-screen bg-[#f0f1f5]">
      {/* Add CSS for styling */}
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
          src: url("/fonts/ppneuemontreal-italic.otf") format("opentype");
          font-weight: 400;
          font-style: italic;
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
          src: url("/fonts/ppneuemontreal-semibolditalic.otf") format("opentype");
          font-weight: 600;
          font-style: italic;
          font-display: swap;
        }

        @font-face {
          font-family: "PP Neue Montreal";
          src: url("/fonts/ppneuemontreal-bold.otf") format("opentype");
          font-weight: 700;
          font-style: normal;
          font-display: swap;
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
          color: #6b7280;
          font-size: 16px;
          line-height: 1.5;
        }

        .font-display {
          font-family: "PP Neue Montreal", -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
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
                const isActive = link.href === '/careers';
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
                  const isActive = link.href === '/careers';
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

      {/* Header */}
      <section className="pt-20 pb-8 px-4">
        <div className="container mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-between mb-8"
          >
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/careers')}
                className="p-2 rounded-full hover:bg-white/50 transition-colors duration-200"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-3xl sm:text-4xl font-display font-medium text-heading">
                {job.title}
              </h1>
            </div>

            {/* Tab Navigation - Moved to right side */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex"
            >
              <div className="bg-white/80 backdrop-blur-lg rounded-[20px] p-3 shadow-xl border border-white/20">
                <div className="flex gap-3">
                  {[
                    { id: "overview", label: "Overview" },
                    { id: "application", label: "Application" }
                  ].map((tab) => (
                    <motion.button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`
                        relative h-[40px] px-6 rounded-[15px] font-display font-medium transition-all duration-300 overflow-hidden group
                        ${activeTab === tab.id 
                          ? 'bg-gray-900 text-white shadow-lg' 
                          : 'text-gray-600 hover:text-gray-900 bg-transparent border border-gray-200 hover:border-gray-300'
                        }
                      `}
                      whileHover={{ scale: activeTab === tab.id ? 1 : 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="relative z-20 text-sm transition-all duration-300">
                        {tab.label}
                      </span>

                      {/* Active tab indicator */}
                      {activeTab === tab.id && (
                        <motion.div
                          className="absolute inset-0 bg-gray-900 rounded-[15px]"
                          layoutId="activeJobTab"
                          transition={{ type: "spring", duration: 0.5 }}
                        />
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Tab Content */}
      <section className="pb-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="grid lg:grid-cols-3 gap-8 items-start">
            {/* Sidebar */}
            <div className="lg:col-span-1 relative">
              <div className="sticky top-24 z-10">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="bg-white rounded-[20px] p-6 shadow-lg border border-white/20"
                >
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2 tracking-wider uppercase">Location</h3>
                    <p className="text-heading font-display font-medium">{job.location}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2 tracking-wider uppercase">Employment Type</h3>
                    <p className="text-heading font-display font-medium">{job.employmentType}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2 tracking-wider uppercase">Location Type</h3>
                    <p className="text-heading font-display font-medium">{job.locationType}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2 tracking-wider uppercase">Department</h3>
                    <p className="text-heading font-display font-medium">{job.department}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2 tracking-wider uppercase">Compensation</h3>
                    <p className="text-heading font-display font-medium">{job.compensation}</p>
                    {job.title === "Engineering Intern" && (
                      <p className="text-sm text-gray-600 mt-1">Looking for the 7 best engineering students in the world.</p>
                    )}
                    {job.title === "Founding Engineer" && (
                      <p className="text-sm text-gray-600 mt-1">Plus 0.25%-1% equity as a founding team member.</p>
                    )}
                    {job.title === "Growth Intern" && (
                      <p className="text-sm text-gray-600 mt-1">Plus potential $50K performance bonus.</p>
                    )}
                    {job.title === "UGC Creator" && (
                      <p className="text-sm text-gray-600 mt-1">Commission based on direct impact and results.</p>
                    )}
                    {job.title === "Anything Else" && (
                      <p className="text-sm text-gray-600 mt-1">Compensation determined by unique value and expertise.</p>
                    )}
                  </div>
                </div>
              </motion.div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2">
              <AnimatePresence mode="wait">
                {activeTab === "overview" && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="bg-white rounded-[20px] p-8 shadow-lg border border-white/20"
                  >
                    <div className="space-y-8">
                      <div>
                        <p className="text-paragraph-16 leading-relaxed">{job.description}</p>
                      </div>

                      <div>
                        <p className="text-paragraph-16 leading-relaxed">{job.mission}</p>
                      </div>

                      <div>
                        <p className="text-paragraph-16 leading-relaxed">{job.usage}</p>
                        <ul className="mt-4 space-y-3">
                          {job.achievements.map((achievement, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <div className="w-2 h-2 rounded-full bg-gray-400 mt-2 flex-shrink-0" />
                              <span className="text-paragraph-16 leading-relaxed">{achievement}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-paragraph-16 leading-relaxed">
                          You can see more details about our team so far <a href="#" className="text-blue-600 hover:underline">here</a>.
                        </p>
                        <p className="text-paragraph-16 leading-relaxed mt-2">
                          {job.additionalInfo}
                        </p>
                      </div>

                      <div>
                        <h3 className="text-xl font-display font-medium text-heading mb-4">About the Role</h3>
                        <p className="text-paragraph-16 leading-relaxed mb-4">{job.aboutRole}</p>
                        <ul className="space-y-2">
                          {job.challenges.map((challenge, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <div className="w-2 h-2 rounded-full bg-gray-400 mt-2 flex-shrink-0" />
                              <span className="text-paragraph-16">{challenge}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-paragraph-16 leading-relaxed">{job.teamInfo}</p>
                      </div>

                      <div>
                        <h3 className="text-xl font-display font-medium text-heading mb-4">Responsibilities</h3>
                        <ul className="space-y-3">
                          {job.responsibilities.map((responsibility, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <div className="w-2 h-2 rounded-full bg-gray-400 mt-2 flex-shrink-0" />
                              <span className="text-paragraph-16">{responsibility}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-xl font-display font-medium text-heading mb-4">You might be a good fit if you have:</h3>
                        <ul className="space-y-3">
                          {job.requirements.map((requirement, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <div className="w-2 h-2 rounded-full bg-gray-400 mt-2 flex-shrink-0" />
                              <span className="text-paragraph-16">{requirement}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-xl font-display font-medium text-heading mb-4">Strong candidates may also have:</h3>
                        <ul className="space-y-3">
                          {job.strongCandidates.map((candidate, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <div className="w-2 h-2 rounded-full bg-gray-400 mt-2 flex-shrink-0" />
                              <span className="text-paragraph-16">{candidate}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-6 border-t border-gray-100">
                        <motion.button
                          onClick={() => setActiveTab("application")}
                          className="bg-gray-900 hover:bg-gray-800 hover:shadow-lg text-white rounded-[15px] font-display font-medium transition-all duration-300 flex items-center justify-center h-[52px] w-[240px] px-4"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <span className="text-sm whitespace-nowrap">Apply for this job</span>
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "application" && (
                  <motion.div
                    key="application"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="bg-white rounded-[20px] p-8 shadow-lg border border-white/20"
                  >
                    <form onSubmit={handleSubmit} className="space-y-6">
                      {/* Autofill Notice */}
                      <div className="bg-purple-50 border border-purple-200 rounded-[15px] p-4 flex items-center gap-3">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-purple-900">Autofill from resume</p>
                          <p className="text-sm text-purple-700">Upload your resume here to autofill key application fields.</p>
                        </div>
                        <button
                          type="button"
                          className="px-4 py-2 bg-white border border-purple-300 text-purple-700 rounded-[10px] text-sm font-medium hover:bg-purple-50 transition-colors shadow-sm"
                        >
                          Upload file
                        </button>
                      </div>

                      {/* Name Field */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Name*</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Type here..."
                          className="w-full px-4 py-3 text-sm border border-gray-200 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400 bg-white text-gray-900"
                          required
                        />
                      </div>

                      {/* Email Field */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email*</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="hello@example.com"
                          className="w-full px-4 py-3 text-sm border border-gray-200 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400 bg-white text-gray-900"
                          required
                        />
                      </div>

                      {/* Resume Upload */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Resume*</label>
                        <div className="border-2 border-dashed border-gray-300 rounded-[15px] p-8 text-center hover:border-gray-400 transition-colors bg-gray-50">
                          <input
                            type="file"
                            onChange={handleFileUpload}
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                            id="resume-upload"
                          />
                          <label
                            htmlFor="resume-upload"
                            className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-[15px] hover:bg-gray-50 transition-colors font-medium shadow-sm"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Upload File
                          </label>
                          <p className="text-sm text-gray-500 mt-3">or drag and drop here</p>
                        </div>
                      </div>

                      {/* School Field */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Current School/University</label>
                        <input
                          type="text"
                          name="school"
                          value={formData.school}
                          onChange={handleInputChange}
                          placeholder="Type here..."
                          className="w-full px-4 py-3 text-sm border border-gray-200 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400 bg-white text-gray-900"
                        />
                      </div>

                      {/* LinkedIn Field */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn*</label>
                        <input
                          type="url"
                          name="linkedin"
                          value={formData.linkedin}
                          onChange={handleInputChange}
                          placeholder="Type here..."
                          className="w-full px-4 py-3 text-sm border border-gray-200 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400 bg-white text-gray-900"
                          required
                        />
                      </div>

                      {/* GitHub Field */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">GitHub*</label>
                        <input
                          type="url"
                          name="github"
                          value={formData.github}
                          onChange={handleInputChange}
                          placeholder="Type here..."
                          className="w-full px-4 py-3 text-sm border border-gray-200 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400 bg-white text-gray-900"
                          required
                        />
                      </div>

                      {/* Programming Question */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Why are you one of the best programmers of our generation? (under 75 words)*
                        </label>
                        <textarea
                          name="programmingAnswer"
                          value={formData.programmingAnswer}
                          onChange={handleInputChange}
                          placeholder="Type here..."
                          rows={4}
                          className="w-full px-4 py-3 text-sm border border-gray-200 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400 bg-white text-gray-900 resize-none"
                          required
                        />
                      </div>

                      {/* Work Authorization */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-4">
                          Are you legally authorized to work in the United States on a full-time basis for any employer without requiring sponsorship now or in the future?*
                        </label>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="authorized"
                              value="yes"
                              checked={formData.authorized === "yes"}
                              onChange={handleInputChange}
                              className="w-4 h-4 text-purple-500 border-gray-300 focus:ring-purple-500"
                              required
                            />
                            <span className="text-sm text-gray-700">Yes</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="authorized"
                              value="no"
                              checked={formData.authorized === "no"}
                              onChange={handleInputChange}
                              className="w-4 h-4 text-purple-500 border-gray-300 focus:ring-purple-500"
                              required
                            />
                            <span className="text-sm text-gray-700">No</span>
                          </label>
                        </div>
                      </div>

                      {/* Submit Button */}
                      <div className="pt-6">
                        <motion.button
                          type="submit"
                          className="w-full bg-gray-900 hover:bg-gray-800 hover:shadow-lg text-white rounded-[15px] font-display font-medium transition-all duration-300 flex items-center justify-center h-[52px] px-4"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <span className="text-sm">
                            Submit Application
                          </span>
                        </motion.button>
                      </div>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                      <p className="text-xs text-gray-500">
                        This site is protected by reCAPTCHA and the Google{" "}
                        <a href="#" className="text-purple-600 hover:underline transition-colors">Privacy Policy</a> and{" "}
                        <a href="#" className="text-purple-600 hover:underline transition-colors">Terms of Service</a> apply.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
} 