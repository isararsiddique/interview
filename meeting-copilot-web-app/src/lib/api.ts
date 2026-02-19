const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

type UnknownRecord = Record<string, unknown>;

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface SignupRequest {
  email: string;
  password: string;
  profile: {
    firstName: string;
    lastName: string;
    role?: string;
    company?: string;
    industry?: string;
  };
}

interface AuthResponse {
  user: UserProfile;
  accessToken: string;
  refreshToken?: string;
}

interface UserProfile extends UnknownRecord {
  id?: string;
  email: string;
  profile?: {
    firstName?: string;
    lastName?: string;
    role?: string;
    company?: string;
    industry?: string;
    avatar?: string;
  };
  preferences?: {
    theme?: string;
    [key: string]: unknown;
  };
}

interface UserStats {
  totalMeetings: number;
  totalMinutes: number;
  meetingsThisMonth: number;
  subscriptionStatus: string;
  accountAge: number;
}

interface AuthSessionSummary {
  id: string;
  deviceInfo?: {
    deviceName?: string;
    platform?: string;
    browser?: string;
    ipAddress?: string;
  };
  lastActivityAt?: string;
  createdAt?: string;
  expiresAt?: string;
  isCurrent?: boolean;
}

// Payment and Subscription interfaces
interface SubscriptionPlan {
  plan: string;
  billingCycle: string;
  name: string;
  description: string;
  price: {
    amount: number;
    currency: string;
    interval: string;
    formatted: string;
  };
  features: Record<string, boolean | number>;
  metadata: Record<string, string>;
  priceId: string;
  productId: string;
  trialDays?: number;
}

interface CurrentSubscription {
  subscription: object | null;
  plan: string;
  status: string;
  usage: {
    aiResponsesUsed: number;
    aiResponsesLimit?: number;
    aiResponsesRemaining?: number;
    charactersUsed: number;
    charactersLimit?: number;
    charactersRemaining?: number;
    conversationsUsed: number;
    conversationsLimit?: number;
  };
  features: Record<string, boolean>;
  billing?: {
    currentPeriodStart: Date;
    currentPeriodEnd: Date;
    cancelAtPeriodEnd: boolean;
    daysUntilRenewal: number;
    amount: number;
    currency: string;
    billingCycle: string;
  };
}

interface BillingInvoice {
  id: string;
  number: string;
  status: string;
  total: number;
  currency: string;
  created: Date;
  dueDate: Date | null;
  paidAt: Date | null;
  hostedInvoiceUrl: string;
  invoicePdf: string;
  description: string;
  amount: number;
  amountDue: number;
  amountRemaining: number;
  subtotal: number;
  customerEmail: string;
  customerName: string;
  lines: Array<{
    id: string;
    description: string;
    amount: number;
    currency: string;
    quantity: number;
    period: {
      start: Date;
      end: Date;
    } | null;
  }>;
}

// Downloads interfaces
interface ReleaseInfo {
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  platform: string;
  version: string;
  downloadCount?: number;
}

interface AvailableReleases {
  version: string;
  releases: ReleaseInfo[];
}

interface DownloadStats {
  totalDownloads: number;
  downloadsByPlatform: Record<string, number>;
  downloadsBySource?: Record<string, number>;
  popularFiles: Array<{
    fileName: string;
    platform: string;
    downloads: number;
  }>;
}

interface UpdateCheckResponse {
  hasUpdate: boolean;
  latestVersion: string;
  downloadUrls?: Record<string, string>;
}

interface SessionSummary {
  id: string;
  title: string;
  date: string;
  duration: string;
  type: string;
  participants: number;
  aiQuestions: number;
  transcript: string;
}

interface ConversationListResponse<T = UnknownRecord> {
  conversations: T[];
  total: number;
  page: number;
  totalPages: number;
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      let token;
      if (typeof window !== 'undefined') {
        token = localStorage.getItem('meetingcopilot_access_token');
      }
      
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
          ...options.headers,
        },
        ...options,
      });

      // Handle different response types
      let data;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        if (response.status === 401 && typeof window !== 'undefined') {
          localStorage.removeItem('meetingcopilot_access_token');
          localStorage.removeItem('meetingcopilot_refresh_token');
          localStorage.removeItem('meetingcopilot_user');

          if (!window.location.pathname.startsWith('/auth/')) {
            const redirectUrl = '/auth/login?sessionExpired=1';
            window.location.href = redirectUrl;
          }
        }

        return {
          success: false,
          error: data.message || data.error || data || 'An error occurred',
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      console.error('API Error:', error);
      return {
        success: false,
        error: 'Network error. Please check your connection.',
      };
    }
  }

  async login(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    const deviceInfo = typeof window !== 'undefined' ? {
      deviceName: navigator.platform || 'Unknown',
      platform: navigator.platform || 'Unknown',
      browser: navigator.userAgent.match(/(Chrome|Safari|Firefox|Edge|Opera)\/([\d.]+)/)?.[1] || 'Unknown',
      userAgent: navigator.userAgent,
    } : {};

    const response = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ ...credentials, deviceInfo }),
    });

    if (response.success && response.data && typeof window !== 'undefined') {
      localStorage.setItem('meetingcopilot_access_token', response.data.accessToken);
      if (response.data.refreshToken) {
        localStorage.setItem('meetingcopilot_refresh_token', response.data.refreshToken);
      }
      
      localStorage.setItem('meetingcopilot_user', JSON.stringify(response.data.user));
    }

    return response;
  }

  async signup(userData: SignupRequest): Promise<ApiResponse<{ message: string; emailSent: boolean }>> {
    const response = await this.request<{ message: string; emailSent: boolean }>('/users/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    // Don't store tokens for signup since email verification is required
    return response;
  }

  async logout(): Promise<ApiResponse<void>> {
    try {
      await this.request<void>('/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('meetingcopilot_access_token');
      localStorage.removeItem('meetingcopilot_refresh_token');
      localStorage.removeItem('meetingcopilot_user');
    }
    
    return {
      success: true,
    };
  }

  async getCurrentUser(): Promise<ApiResponse<UserProfile>> {
    // First try to get from localStorage
    let cachedUser;
    let token;
    
    if (typeof window !== 'undefined') {
      cachedUser = localStorage.getItem('meetingcopilot_user');
      token = localStorage.getItem('meetingcopilot_access_token');
    }
    
    if (!token) {
      return {
        success: false,
        error: 'No authentication token found',
      };
    }

    if (cachedUser) {
      try {
        const user = JSON.parse(cachedUser) as UserProfile;
        return {
          success: true,
          data: user,
        };
      } catch {
        // If cached data is corrupted, fetch from server
      }
    }

    // Fetch from server
    const response = await this.request<UserProfile>('/users/profile');
    
    if (response.success && response.data && typeof window !== 'undefined') {
      localStorage.setItem('meetingcopilot_user', JSON.stringify(response.data));
    }

    return response;
  }

  async refreshToken(): Promise<ApiResponse<{ accessToken: string }>> {
    let refreshToken;
    
    if (typeof window !== 'undefined') {
      refreshToken = localStorage.getItem('meetingcopilot_refresh_token');
    }
    
    if (!refreshToken) {
      return {
        success: false,
        error: 'No refresh token found',
      };
    }

    const response = await this.request<{ accessToken: string }>('/users/refresh-token', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });

    if (response.success && response.data && typeof window !== 'undefined') {
      localStorage.setItem('meetingcopilot_access_token', response.data.accessToken);
    }

    return response;
  }

  async updateProfile(userData: Partial<AuthResponse['user']>): Promise<ApiResponse<AuthResponse['user']>> {
    const response = await this.request<AuthResponse['user']>('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });

    if (response.success && response.data && typeof window !== 'undefined') {
      localStorage.setItem('meetingcopilot_user', JSON.stringify(response.data));
    }

    return response;
  }

  async getUserStats(): Promise<ApiResponse<UserStats>> {
    return this.request<UserStats>('/users/stats');
  }

  async getUsageLimits(): Promise<ApiResponse<{
    canUseMeeting: boolean;
    remainingMinutes: number;
    resetDate: string;
  }>> {
    return this.request('/users/usage-limits');
  }

  async updateOnboarding(step: string, isCompleted: boolean = true): Promise<ApiResponse<{ step: string; isCompleted: boolean }>> {
    return this.request<{ step: string; isCompleted: boolean }>(`/users/onboarding/${step}`, {
      method: 'PUT',
      body: JSON.stringify({ isCompleted }),
    });
  }

  async getSessions(): Promise<ApiResponse<SessionSummary[]>> {
    // This would be a sessions endpoint - for now return mock data
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const mockSessions = [
      {
        id: '1',
        title: 'Team Standup Meeting',
        date: '2024-01-15',
        duration: '30 min',
        type: 'meeting',
        participants: 5,
        aiQuestions: 12,
        transcript: 'Available'
      },
      {
        id: '2',
        title: 'Client Presentation',
        date: '2024-01-14',
        duration: '45 min',
        type: 'presentation',
        participants: 8,
        aiQuestions: 7,
        transcript: 'Available'
      },
      {
        id: '3',
        title: 'Product Review Call',
        date: '2024-01-13',
        duration: '60 min',
        type: 'call',
        participants: 3,
        aiQuestions: 15,
        transcript: 'Available'
      }
    ];

    return {
      success: true,
      data: mockSessions,
    };
  }

  // Helper method to check if user is authenticated
  isAuthenticated(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    
    const token = localStorage.getItem('meetingcopilot_access_token');
    const user = localStorage.getItem('meetingcopilot_user');
    return !!(token && user);
  }

  // Helper method to get stored user data
  getStoredUser(): AuthResponse['user'] | null {
    if (typeof window === 'undefined') {
      return null;
    }
    
    const user = localStorage.getItem('meetingcopilot_user');
    if (user) {
      try {
        return JSON.parse(user);
      } catch {
        return null;
      }
    }
    return null;
  }

  // Helper method to handle token expiration and auto-refresh
  async handleTokenExpiration(): Promise<boolean> {
    try {
      const response = await this.refreshToken();
      return response.success;
    } catch {
      // If refresh fails, logout user
      await this.logout();
      return false;
    }
  }

  // System Prompt API methods
  async getSystemPrompt(): Promise<ApiResponse<{
    preset: string;
    customPrompt: string;
    isActive: boolean;
  }>> {
    return this.request('/users/system-prompt');
  }

  async updateSystemPrompt(promptData: Partial<{ preset: string; customPrompt: string; isActive: boolean }>): Promise<ApiResponse<{ preset: string; customPrompt: string; isActive: boolean }>> {
    return this.request<{ preset: string; customPrompt: string; isActive: boolean }>('/users/system-prompt', {
      method: 'PUT',
      body: JSON.stringify(promptData),
    });
  }

  async updatePreferences(preferences: UnknownRecord): Promise<ApiResponse<UnknownRecord>> {
    return this.request<UnknownRecord>('/users/preferences', {
      method: 'PUT',
      body: JSON.stringify(preferences),
    });
  }

  async deleteAccount(): Promise<ApiResponse<{ message?: string }>> {
    const response = await this.request<{ message?: string }>('/users/account', {
      method: 'DELETE',
    });

    if (response.success && typeof window !== 'undefined') {
      localStorage.removeItem('meetingcopilot_access_token');
      localStorage.removeItem('meetingcopilot_refresh_token');
      localStorage.removeItem('meetingcopilot_user');
    }

    return response;
  }

  // Change password
  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/users/change-password', {
      method: 'PUT',
      body: JSON.stringify({
        currentPassword,
        newPassword,
      }),
    });
  }

  async getActiveSessions(): Promise<ApiResponse<{ sessions: AuthSessionSummary[] }>> {
    return this.request<{ sessions: AuthSessionSummary[] }>('/auth/sessions');
  }

  // Terminate session
  async terminateSession(sessionId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>(`/auth/sessions/${sessionId}`, {
      method: 'DELETE',
    });
  }

  async updateUser(userData: Partial<UserProfile>): Promise<ApiResponse<UserProfile>> {
    try {
      const response = await this.request<UserProfile>('/users/profile', {
        method: 'PUT',
        body: JSON.stringify(userData),
      });

      if (response.success && response.data && typeof window !== 'undefined') {
        localStorage.setItem('meetingcopilot_user', JSON.stringify(response.data));
      }

      return response;
    } catch (error) {
      console.error('Update user error:', error);
      return {
        success: false,
        error: 'Network error occurred',
      };
    }
  }

  // ==================== SUBSCRIPTION & BILLING API METHODS ====================

  async getCurrentSubscription(): Promise<ApiResponse<CurrentSubscription>> {
    return this.request<CurrentSubscription>('/subscription/current');
  }

  async getAvailablePlans(billingCycle?: 'monthly' | 'yearly'): Promise<ApiResponse<{ plans: SubscriptionPlan[] }>> {
    const params = billingCycle ? `?billingCycle=${billingCycle}` : '';
    return this.request<{ plans: SubscriptionPlan[] }>(`/subscription/plans${params}`);
  }

  async createCheckoutSession(checkoutData: {
    priceId: string;
    successUrl?: string;
    cancelUrl?: string;
    couponId?: string;
    allowPromotionCodes?: boolean;
    trialDays?: number;
  }): Promise<ApiResponse<{ sessionId: string; url: string; sessionUrl: string }>> {
    return this.request<{ sessionId: string; url: string; sessionUrl: string }>('/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify(checkoutData),
    });
  }

  async updateSubscription(updateData: {
    priceId?: string;
    cancelAtPeriodEnd?: boolean;
    couponId?: string;
    quantity?: number;
  }): Promise<ApiResponse<{ success: boolean; subscription: object; message: string }>> {
    return this.request<{ success: boolean; subscription: object; message: string }>('/subscription/update', {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async cancelSubscription(immediately: boolean = false): Promise<ApiResponse<{ success: boolean; message: string }>> {
    return this.request<{ success: boolean; message: string }>('/subscription/cancel', {
      method: 'POST',
      body: JSON.stringify({ immediately }),
    });
  }

  async reactivateSubscription(): Promise<ApiResponse<{ success: boolean; subscription: object; message: string }>> {
    return this.request<{ success: boolean; subscription: object; message: string }>('/subscription/reactivate', {
      method: 'POST',
    });
  }

  async getUsageStats(startDate?: string, endDate?: string): Promise<ApiResponse<{ usage: Record<string, number>; period: { start: string; end: string } }>> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    
    return this.request<{ usage: Record<string, number>; period: { start: string; end: string } }>(`/subscription/usage${queryString}`);
  }

  async getInvoiceHistory(limit: number = 10): Promise<ApiResponse<{ invoices: BillingInvoice[] }>> {
    return this.request<{ invoices: BillingInvoice[] }>(`/subscription/invoices?limit=${limit}`);
  }

  async checkFeatureAccess(feature: string): Promise<ApiResponse<{ hasAccess: boolean; reason?: string }>> {
    return this.request<{ hasAccess: boolean; reason?: string }>(`/subscription/features/${feature}`);
  }

  async checkUsageLimit(type: string, quantity: number = 1, characters: number = 0): Promise<ApiResponse<{ allowed: boolean; usage: Record<string, number>; limit: Record<string, number> }>> {
    const params = new URLSearchParams();
    params.append('quantity', quantity.toString());
    params.append('characters', characters.toString());
    
    return this.request<{ allowed: boolean; usage: Record<string, number>; limit: Record<string, number> }>(`/subscription/usage/${type}?${params.toString()}`);
  }

  // ==================== BILLING API METHODS ====================

  async createCustomerPortalSession(returnUrl?: string): Promise<ApiResponse<{ url: string; sessionId: string }>> {
    return this.request<{ url: string; sessionId: string }>('/billing/portal', {
      method: 'POST',
      body: JSON.stringify({ returnUrl }),
    });
  }

  async getBillingInvoices(limit: number = 10): Promise<ApiResponse<{ invoices: BillingInvoice[] }>> {
    return this.request<{ invoices: BillingInvoice[] }>(`/billing/invoices?limit=${limit}`);
  }

  async getUpcomingInvoice(): Promise<ApiResponse<{ upcomingInvoice: BillingInvoice | null }>> {
    return this.request<{ upcomingInvoice: BillingInvoice | null }>('/billing/upcoming-invoice');
  }

  async getPaymentMethods(): Promise<ApiResponse<{ paymentMethods: object[]; defaultPaymentMethod: object | null }>> {
    return this.request<{ paymentMethods: object[]; defaultPaymentMethod: object | null }>('/billing/payment-methods');
  }

  async getBillingSummary(): Promise<ApiResponse<{
    subscription: object | null;
    nextBilling: object | null;
    totalSpent: number;
    status: string;
    invoiceCount: number;
  }>> {
    return this.request<{
      subscription: object | null;
      nextBilling: object | null;
      totalSpent: number;
      status: string;
      invoiceCount: number;
    }>('/billing/summary');
  }

  // ==================== STRIPE ELEMENTS API METHODS ====================

  // Create payment intent for Stripe Elements
  async createPaymentIntent(data: {
    priceId: string;
    paymentMethodId?: string;
  }): Promise<ApiResponse<{ clientSecret: string; paymentIntentId: string }>> {
    return this.request<{ clientSecret: string; paymentIntentId: string }>('/billing/create-payment-intent', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Confirm payment intent
  async confirmPaymentIntent(paymentIntentId: string): Promise<ApiResponse<{ success: boolean; message: string }>> {
    return this.request<{ success: boolean; message: string }>(`/billing/confirm-payment-intent/${paymentIntentId}`, {
      method: 'POST',
    });
  }

  // Conversations and Activity APIs
  async getUserConversations<T = UnknownRecord>(page: number = 1, limit: number = 10): Promise<ApiResponse<ConversationListResponse<T>>> {
    return this.request<ConversationListResponse<T>>(`/conversations?page=${page}&limit=${limit}`);
  }

  async getConversation<T = UnknownRecord>(conversationId: string): Promise<ApiResponse<{ conversation: T }>> {
    return this.request<{ conversation: T }>(`/conversations/${conversationId}`);
  }

  async searchConversations<T = UnknownRecord>(query: string, limit: number = 10): Promise<ApiResponse<{ conversations: T[] }>> {
    return this.request<{ conversations: T[] }>(`/conversations/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  }

  async getConversationAnalytics(days: number = 30): Promise<ApiResponse<{
    totalConversations: number;
    totalMessages: number;
    averageMessagesPerConversation: number;
    totalAiRequests: number;
    totalTokensUsed: number;
    estimatedTotalCost: number;
    topTopics: string[];
  }>> {
    return this.request<{
      totalConversations: number;
      totalMessages: number;
      averageMessagesPerConversation: number;
      totalAiRequests: number;
      totalTokensUsed: number;
      estimatedTotalCost: number;
      topTopics: string[];
    }>(`/conversations/analytics?days=${days}`);
  }

  // Email Verification APIs
  async sendVerificationEmail(email: string): Promise<ApiResponse<{ message: string; emailSent: boolean }>> {
    return this.request<{ message: string; emailSent: boolean }>('/users/send-verification-email', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async verifyEmail(token: string): Promise<ApiResponse<{ message: string; user: UserProfile }>> {
    return this.request<{ message: string; user: UserProfile }>('/users/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  async resendVerificationEmail(email: string): Promise<ApiResponse<{ message: string; emailSent: boolean }>> {
    return this.request<{ message: string; emailSent: boolean }>('/users/resend-verification-email', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  // Password Reset APIs
  async forgotPassword(email: string): Promise<ApiResponse<{ message: string; emailSent: boolean }>> {
    return this.request<{ message: string; emailSent: boolean }>('/users/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/users/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  }

  // ==================== DOWNLOADS API ====================
  
  /**
   * Get available releases for all platforms
   */
  async getAvailableReleases(): Promise<ApiResponse<AvailableReleases>> {
    return this.request<AvailableReleases>('/downloads/releases');
  }

  /**
   * Download the latest release for a specific platform
   */
  downloadLatestRelease(platform: string): string {
    // Use the new direct download endpoints
    return `${API_BASE_URL}/downloads/${platform}`;
  }

  /**
   * Get download statistics (admin only)
   */
  async getDownloadStats(): Promise<ApiResponse<DownloadStats>> {
    return this.request<DownloadStats>('/downloads/stats');
  }

  async trackDownloadEvent(payload: {
    platform?: string;
    fileName?: string;
    source?: string;
    version?: string;
    arch?: string;
    url?: string;
  }): Promise<ApiResponse<{ success: boolean }>> {
    return this.request<{ success: boolean }>('/downloads/track', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  /**
   * Check for app updates
   */
  async checkForUpdates(currentVersion: string): Promise<ApiResponse<UpdateCheckResponse>> {
    return this.request<UpdateCheckResponse>(`/downloads/check-updates/${currentVersion}`);
  }

  /**
   * Detect user's operating system
   */
  detectOS(): { platform: string; name: string; downloadUrl: string } {
    const userAgent = navigator.userAgent.toLowerCase();
    const platform = navigator.platform.toLowerCase();

    // macOS detection with ARM/Intel detection
    if (platform.includes('mac') || userAgent.includes('mac')) {
      // Try to detect ARM vs Intel Mac
      const isArm = userAgent.includes('arm') || platform.includes('arm');
      if (isArm) {
        return {
          platform: 'latest-mac-arm64.zip',
          name: 'macOS (Apple Silicon)',
          downloadUrl: this.downloadLatestRelease('latest-mac-arm64.zip'),
        };
      } else {
        return {
          platform: 'latest-mac-intel.zip', 
          name: 'macOS (Intel)',
          downloadUrl: this.downloadLatestRelease('latest-mac-intel.zip'),
        };
      }
    }

    // Windows detection
    if (platform.includes('win') || userAgent.includes('windows')) {
      return {
        platform: 'latest-windows.msi',
        name: 'Windows',
        downloadUrl: this.downloadLatestRelease('latest-windows.msi'),
      };
    }

    // Linux detection
    if (platform.includes('linux') || userAgent.includes('linux')) {
      return {
        platform: 'latest-linux.AppImage',
        name: 'Linux',
        downloadUrl: this.downloadLatestRelease('latest-linux.AppImage'),
      };
    }

    // Default to macOS ARM (most common now)
    return {
      platform: 'latest-mac-arm64.zip',
      name: 'macOS (Apple Silicon)',
      downloadUrl: this.downloadLatestRelease('latest-mac-arm64.zip'),
    };
  }

  /**
   * Get all download options for current OS
   */
  getDownloadOptions(): Array<{ platform: string; name: string; downloadUrl: string; description: string }> {
    const currentOS = this.detectOS();
    
    const allOptions = [
      {
        platform: 'latest-mac-arm64.zip',
        name: 'macOS (Apple Silicon)',
        downloadUrl: this.downloadLatestRelease('latest-mac-arm64.zip'),
        description: 'For M1, M2, M3 Macs - ZIP format (recommended for unsigned apps)',
      },
      {
        platform: 'latest-mac-arm64.dmg',
        name: 'macOS (Apple Silicon DMG)',
        downloadUrl: this.downloadLatestRelease('latest-mac-arm64.dmg'),
        description: 'For M1, M2, M3 Macs - DMG installer',
      },
      {
        platform: 'latest-mac-intel.zip',
        name: 'macOS (Intel)',
        downloadUrl: this.downloadLatestRelease('latest-mac-intel.zip'),
        description: 'For Intel Macs - ZIP format (recommended for unsigned apps)',
      },
      {
        platform: 'latest-mac-intel.dmg',
        name: 'macOS (Intel DMG)',
        downloadUrl: this.downloadLatestRelease('latest-mac-intel.dmg'),
        description: 'For Intel Macs - DMG installer',
      },
      {
        platform: 'latest-windows.msi',
        name: 'Windows',
        downloadUrl: this.downloadLatestRelease('latest-windows.msi'),
        description: 'Windows installer for Windows 10/11',
      },
      {
        platform: 'latest-linux.AppImage',
        name: 'Linux',
        downloadUrl: this.downloadLatestRelease('latest-linux.AppImage'),
        description: 'Linux AppImage - works on most distributions',
      },
    ];

    // Sort so current OS appears first
    return allOptions.sort((a, b) => {
      if (a.platform === currentOS.platform) return -1;
      if (b.platform === currentOS.platform) return 1;
      return 0;
    });
  }

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

export const apiService = new ApiService();
export type { LoginRequest, SignupRequest, AuthResponse, UserStats, DownloadStats, AvailableReleases, UserProfile };