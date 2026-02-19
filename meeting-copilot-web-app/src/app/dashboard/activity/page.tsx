'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { apiService } from '@/lib/api';
import { 
  ChatBubbleLeftRightIcon,
  ClockIcon,
  UserIcon,
  ArrowUpIcon,
  MagnifyingGlassIcon,
  ChevronRightIcon,
  CalendarIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

interface Conversation {
  _id: string;
  conversationId: string;
  messages: Array<{
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: string;
    type: 'text' | 'audio' | 'screen' | 'multimodal';
  }>;
  summary: {
    totalMessages: number;
    duration: number;
    keyTopics: string[];
    sentiment: 'positive' | 'neutral' | 'negative';
  };
  createdAt: string;
  endedAt?: string;
  isActive: boolean;
}

interface ConversationAnalytics {
  totalConversations: number;
  totalMessages: number;
  averageMessagesPerConversation: number;
  totalAiRequests: number;
  totalTokensUsed: number;
  estimatedTotalCost: number;
  topTopics: string[];
}

interface CurrentSubscription {
  plan: string;
  status: string;
}

export default function ActivityPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [analytics, setAnalytics] = useState<ConversationAnalytics | null>(null);
  const [subscription, setSubscription] = useState<CurrentSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  const loadConversations = useCallback(async () => {
    try {
      const response = await apiService.getUserConversations<Conversation>(currentPage, 10);
      if (response.success && response.data) {
        setConversations(response.data.conversations);
        setTotalPages(response.data.totalPages);
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  }, [currentPage]);

  const loadAnalytics = useCallback(async () => {
    try {
      const response = await apiService.getConversationAnalytics(30);
      if (response.success && response.data) {
        setAnalytics(response.data);
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      setError(null);
      
      // Load subscription status first
      const subscriptionResponse = await apiService.getCurrentSubscription();
      if (subscriptionResponse.success && subscriptionResponse.data) {
        setSubscription({
          plan: subscriptionResponse.data.plan,
          status: subscriptionResponse.data.status
        });
        
        // Only load conversations for pro/enterprise users
        if (subscriptionResponse.data.plan !== 'free') {
          await Promise.all([loadConversations(), loadAnalytics()]);
        }
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
      setError('Failed to load activity data');
    } finally {
      setIsLoading(false);
    }
  }, [loadAnalytics, loadConversations]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadConversations();
      return;
    }

    try {
      const response = await apiService.searchConversations<Conversation>(searchQuery);
      if (response.success && response.data) {
        setConversations(response.data.conversations);
      }
    } catch (error) {
      console.error('Error searching conversations:', error);
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  // Show upgrade prompt for free users
  if (subscription?.plan === 'free') {
    return (
      <DashboardLayout>
        <div className="h-full flex flex-col items-center justify-center bg-white p-4 sm:p-6">
          <div className="max-w-lg w-full mx-auto text-center py-8 sm:py-16 px-4 sm:px-8 bg-white rounded-[15px] sm:rounded-[25px] shadow-sm border border-gray-100">
            {/* Icon */}
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <SparklesIcon className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600" />
            </div>
            
            {/* Title */}
            <h2 className="text-xl sm:text-2xl font-display font-medium text-gray-900 mb-3 sm:mb-4">
              Unlock Your Activity History
            </h2>
            
            {/* Description */}
            <p className="text-gray-600 font-sans mb-6 sm:mb-8 max-w-md mx-auto text-sm sm:text-base">
              Upgrade to Pro or Enterprise to access detailed conversation
              history, analytics, and advanced search capabilities.
            </p>

            {/* Features */}
            <div className="space-y-3 sm:space-y-4 mb-8 sm:mb-10 max-w-sm mx-auto text-left">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <ChatBubbleLeftRightIcon className="w-3.5 h-3.5 text-purple-600" />
                </div>
                <span className="text-xs sm:text-sm text-gray-600 font-sans">Complete conversation history</span>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <ClockIcon className="w-3.5 h-3.5 text-purple-600" />
                </div>
                <span className="text-xs sm:text-sm text-gray-600 font-sans">Detailed session analytics</span>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <MagnifyingGlassIcon className="w-3.5 h-3.5 text-purple-600" />
                </div>
                <span className="text-xs sm:text-sm text-gray-600 font-sans">Advanced search & filtering</span>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <CalendarIcon className="w-3.5 h-3.5 text-purple-600" />
                </div>
                <span className="text-xs sm:text-sm text-gray-600 font-sans">Historical data insights</span>
              </div>
            </div>

            {/* Button */}
            <Link
              href="/dashboard/settings/billing"
              className="inline-flex h-10 sm:h-12 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-medium transition-all duration-300 group relative overflow-hidden items-center px-3 sm:px-4 font-display"
            >
              <div className="flex items-center gap-2 sm:gap-3 relative z-20 transition-all duration-300 ease-out group-hover:opacity-0">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white rounded-[15px] flex items-center justify-center flex-shrink-0">
                  <ArrowUpIcon className="w-3 h-3 text-gray-900" />
                </div>
                <span className="text-xs sm:text-sm whitespace-nowrap">Upgrade Now</span>
              </div>
              <div className="absolute inset-1 bg-white rounded-[13px] flex items-center justify-center gap-1 opacity-0 transition-all duration-300 ease-out group-hover:opacity-100 z-10">
                <ArrowUpIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900" />
                <ArrowUpIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900" />
                <ArrowUpIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900" />
                <ArrowUpIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-900" />
              </div>
            </Link>

            {/* Subtext */}
            <p className="text-xs text-gray-500 mt-3 sm:mt-4 font-sans">
              Choose from Pro or Enterprise plans to get started
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col custom-scrollbar">
        {/* Header with Search */}
        <div className="bg-white border-b border-gray-100 px-4 sm:px-6 py-4 sm:py-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <div>
              <h1 className="text-lg sm:text-xl font-display font-medium text-gray-900">Activity</h1>
              <p className="text-xs sm:text-sm font-sans text-gray-600 mt-1">
                View your conversation history and analytics
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="w-4 h-4 sm:w-5 sm:h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-8 sm:pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-full focus:ring-1 focus:ring-purple-500 focus:border-purple-500 font-sans"
              />
            </div>
            <button
              onClick={handleSearch}
              className="h-9 sm:h-10 bg-gray-900 hover:bg-gray-800 text-white rounded-[15px] font-medium transition-all duration-300 group relative overflow-hidden flex items-center px-3 sm:px-4 justify-center sm:justify-start font-display"
            >
              <div className="flex items-center gap-2 relative z-20 transition-all duration-300 ease-out group-hover:opacity-0">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-white rounded-[12px] flex items-center justify-center flex-shrink-0">
                  <MagnifyingGlassIcon className="w-3 h-3 text-gray-900" />
                </div>
                <span className="text-xs sm:text-sm whitespace-nowrap">Search</span>
              </div>
              <div className="absolute inset-1 bg-white rounded-[13px] flex items-center justify-center gap-1 opacity-0 transition-all duration-300 ease-out group-hover:opacity-100 z-10">
                <MagnifyingGlassIcon className="w-3 h-3 text-gray-900" />
                <MagnifyingGlassIcon className="w-3 h-3 text-gray-900" />
                <MagnifyingGlassIcon className="w-3 h-3 text-gray-900" />
              </div>
            </button>
          </div>
        </div>

        {/* Analytics Overview */}
        {analytics && (
          <div className="bg-white border-b border-gray-100 px-4 sm:px-6 py-4 sm:py-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="text-center p-2 sm:p-3 bg-white border border-gray-200 rounded-[15px] hover:shadow-sm transition-shadow">
                <div className="text-lg sm:text-2xl font-medium text-purple-600 font-display">{analytics.totalConversations}</div>
                <div className="text-xs sm:text-sm text-gray-600 font-sans">Total Conversations</div>
              </div>
              <div className="text-center p-2 sm:p-3 bg-white border border-gray-200 rounded-[15px] hover:shadow-sm transition-shadow">
                <div className="text-lg sm:text-2xl font-medium text-purple-600 font-display">{analytics.totalMessages}</div>
                <div className="text-xs sm:text-sm text-gray-600 font-sans">Total Messages</div>
              </div>
              <div className="text-center p-2 sm:p-3 bg-white border border-gray-200 rounded-[15px] hover:shadow-sm transition-shadow">
                <div className="text-lg sm:text-2xl font-medium text-purple-600 font-display">{Math.round(analytics.averageMessagesPerConversation)}</div>
                <div className="text-xs sm:text-sm text-gray-600 font-sans">Avg Messages</div>
              </div>
              <div className="text-center p-2 sm:p-3 bg-white border border-gray-200 rounded-[15px] hover:shadow-sm transition-shadow">
                <div className="text-lg sm:text-2xl font-medium text-purple-600 font-display">{analytics.totalAiRequests}</div>
                <div className="text-xs sm:text-sm text-gray-600 font-sans">AI Requests</div>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6">
          {error ? (
            <div className="p-4 sm:p-6">
              <div className="bg-white border border-red-200 rounded-[15px] p-4">
                <p className="text-red-800 text-sm font-sans">{error}</p>
              </div>
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center px-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white border border-purple-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ChatBubbleLeftRightIcon className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500" />
                </div>
                <h3 className="text-base sm:text-lg font-display font-medium text-gray-900 mb-2">No conversations yet</h3>
                <p className="text-gray-600 font-sans text-sm">Start using Meeting Copilot to see your conversation history here.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {conversations.map((conversation) => (
                <div
                  key={conversation._id}
                  className="bg-white border border-gray-200 rounded-[15px] p-3 sm:p-4 hover:shadow-md hover:border-purple-200 transition-all cursor-pointer"
                  onClick={() => setSelectedConversation(conversation)}
                >
                  <div className="flex flex-col space-y-2 sm:space-y-0 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <div className="flex items-center space-x-1">
                          <UserIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                          <span className="text-xs sm:text-sm text-gray-600 font-sans">
                            {formatDate(conversation.createdAt)}
                          </span>
                        </div>
                        {conversation.summary?.sentiment && (
                          <span className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium font-sans ${
                            conversation.summary.sentiment === 'positive' 
                              ? 'bg-white border border-green-200 text-green-600' 
                              : conversation.summary.sentiment === 'negative'
                              ? 'bg-white border border-red-200 text-red-600'
                              : 'bg-white border border-gray-200 text-gray-600'
                          }`}>
                            {conversation.summary.sentiment}
                          </span>
                        )}
                        <span className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium font-sans ${
                          conversation.isActive 
                            ? 'bg-white border border-green-200 text-green-600' 
                            : 'bg-white border border-gray-200 text-gray-600'
                        }`}>
                          {conversation.isActive ? 'Active' : 'Ended'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-600 mb-2 font-sans">
                        <div className="flex items-center space-x-1">
                          <ChatBubbleLeftRightIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span>{conversation.summary?.totalMessages || conversation.messages.length} messages</span>
                        </div>
                        {conversation.summary?.duration && (
                          <div className="flex items-center space-x-1">
                            <ClockIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                            <span>{formatDuration(conversation.summary.duration)}</span>
                          </div>
                        )}
                      </div>

                      {conversation.summary?.keyTopics && conversation.summary.keyTopics.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {conversation.summary.keyTopics.slice(0, 3).map((topic, index) => (
                            <span
                              key={index}
                              className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-white border border-purple-200 text-purple-700 text-xs rounded-full font-sans"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      )}

                      {conversation.messages.length > 0 && (
                        <p className="text-sm text-gray-700 line-clamp-2">
                          {conversation.messages[0].content}
                        </p>
                      )}
                    </div>

                    <ChevronRightIcon className="w-5 h-5 text-gray-400 ml-4" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm border border-gray-200 rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 hover:border-purple-200 transition-colors"
              >
                Previous
              </button>
              <span className="px-3 py-2 text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 text-sm border border-gray-200 rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 hover:border-purple-200 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Conversation Detail Modal */}
      {selectedConversation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-medium">Conversation Details</h3>
              <button
                onClick={() => setSelectedConversation(null)}
                className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:border-purple-200 transition-colors"
              >
                ✕
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto max-h-[calc(80vh-120px)] custom-scrollbar">
              <div className="space-y-4">
                {selectedConversation.messages.map((message, index) => (
                  <div
                    key={message.id || index}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-[15px] ${
                        message.role === 'user'
                          ? 'bg-purple-600 text-white'
                          : message.role === 'assistant'
                          ? 'bg-white border border-gray-200 text-gray-900'
                          : 'bg-white border border-yellow-200 text-yellow-800'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      <p className="text-xs mt-1 opacity-70">
                        {formatDate(message.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
} 