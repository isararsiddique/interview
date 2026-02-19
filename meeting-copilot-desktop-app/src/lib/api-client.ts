const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
const AUTH_STORAGE_KEY = 'meetingCopilot_auth_token';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface AuthToken {
  token: string;
  refresh_token?: string;
  expires_at?: number;
}

class ApiClient {
  private getAuthToken(): string | null {
    try {
      const storedData = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!storedData) return null;

      const authData: AuthToken = JSON.parse(storedData);
      return authData.token;
    } catch (error) {
      console.error('[ApiClient] Failed to get auth token:', error);
      return null;
    }
  }

  async request<T = any>(
    endpoint: string,
    options: RequestInit = {},
    requireAuth: boolean = false
  ): Promise<ApiResponse<T>> {
    const token = this.getAuthToken();
    
    if (requireAuth && !token) {
      return {
        success: false,
        error: 'Authentication required. Please sign in to continue.',
      };
    }
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const contentType = response.headers.get('content-type');
      let data;

      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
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
      console.error('[ApiClient] Request failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error. Please check your connection.',
      };
    }
  }

  async get<T = any>(endpoint: string, requireAuth: boolean = true): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' }, requireAuth);
  }

  async post<T = any>(endpoint: string, data?: any, requireAuth: boolean = true): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }, requireAuth);
  }

  async put<T = any>(endpoint: string, data?: any, requireAuth: boolean = true): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }, requireAuth);
  }

  async delete<T = any>(endpoint: string, requireAuth: boolean = true): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' }, requireAuth);
  }
}

export const apiClient = new ApiClient();
export type { ApiResponse };

