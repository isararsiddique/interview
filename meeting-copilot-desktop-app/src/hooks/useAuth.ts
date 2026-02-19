import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { apiClient } from "@/lib/api-client";
import { STORAGE_KEYS } from "@/config";
import { safeLocalStorage } from "@/lib";
import { SubscriptionData, canUseApp } from "@/types/subscription";
import { logger } from "@/lib/logger";

interface AuthToken {
  token: string;
  refresh_token?: string;
  expires_at?: number;
}

const STORAGE_KEY = "meetingCopilot_auth_token";
const SUBSCRIPTION_STORAGE_KEY = "meetingCopilot_subscription";

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [hasActiveSubscription, setHasActiveSubscription] = useState<boolean>(false);

  const checkAuth = useCallback(async () => {
    setIsLoading(true);
    try {
      await logger.debug("Checking authentication");
      const storedData = localStorage.getItem(STORAGE_KEY);
      
      if (!storedData) {
        await logger.info("No stored auth token found - user needs to login");
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      const authData: AuthToken = JSON.parse(storedData);
      
      if (authData.expires_at && Date.now() / 1000 >= authData.expires_at) {
        await logger.warn("Auth token expired", { expiresAt: authData.expires_at });
        localStorage.removeItem(STORAGE_KEY);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      try {
        await logger.debug("Verifying auth token", { 
          tokenLength: authData.token.length,
          hasExpiresAt: !!authData.expires_at,
          expiresAt: authData.expires_at 
        });
        
        const verified = await invoke<boolean>("verify_auth_token", { 
          token: authData.token 
        });
        
        if (verified) {
          await logger.info("Auth token verified successfully");
          setIsAuthenticated(true);
          setToken(authData.token);
          
          try {
            await Promise.all([
              fetchAndSyncSystemPrompt(),
              fetchSubscription()
            ]);
            await logger.info("System prompt and subscription synced successfully");
          } catch (syncError) {
            await logger.error("Error syncing system prompt or subscription", { 
              error: String(syncError),
              errorDetails: syncError instanceof Error ? {
                message: syncError.message,
                stack: syncError.stack
              } : syncError
            });
          }
        } else {
          await logger.error("Auth token verification failed", {
            tokenLength: authData.token.length,
            tokenPreview: authData.token.substring(0, 20) + "..."
          });
          localStorage.removeItem(STORAGE_KEY);
          setIsAuthenticated(false);
        }
      } catch (error) {
        await logger.error("Error verifying auth token", { 
          error: String(error),
          errorType: error instanceof Error ? error.constructor.name : typeof error,
          errorMessage: error instanceof Error ? error.message : String(error),
          errorStack: error instanceof Error ? error.stack : undefined,
          tokenLength: authData.token?.length
        });
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(SUBSCRIPTION_STORAGE_KEY);
        setIsAuthenticated(false);
        setToken(null);
        setSubscription(null);
        setHasActiveSubscription(false);
      }
    } catch (error) {
      await logger.error("Error in checkAuth", { error: String(error) });
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchSubscription = useCallback(async () => {
    try {
      const response = await apiClient.get<SubscriptionData>("/subscription/current");

      if (response.success && response.data) {
        const subscriptionData = response.data;
        setSubscription(subscriptionData);
        setHasActiveSubscription(canUseApp(subscriptionData));
        localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, JSON.stringify(subscriptionData));
      } else {
        setHasActiveSubscription(false);
      }
    } catch (error) {
      setHasActiveSubscription(false);
    }
  }, []);

  const fetchAndSyncSystemPrompt = useCallback(async () => {
    try {
      const response = await apiClient.get<{
        preset: string;
        customPrompt: string;
        isActive: boolean;
      }>("/users/system-prompt");

      if (response.success && response.data) {
        const systemPromptData = response.data;
        
        if (systemPromptData.isActive && systemPromptData.customPrompt) {
          safeLocalStorage.setItem(
            STORAGE_KEYS.SYSTEM_PROMPT,
            systemPromptData.customPrompt
          );
        }
      }
    } catch (error) {
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/auth/logout", {});
    } catch (error) {
      console.error("Logout API error:", error);
    }

    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SUBSCRIPTION_STORAGE_KEY);
    safeLocalStorage.removeItem(STORAGE_KEYS.SYSTEM_PROMPT);
    setIsAuthenticated(false);
    setToken(null);
    setSubscription(null);
    setHasActiveSubscription(false);
  }, []);

  useEffect(() => {
    checkAuth();

    console.log("[useAuth] Setting up auth:login-success listener");
    
    const unlistenPromise = listen<{ token: string; refresh_token?: string; expires_at?: number }>("auth:login-success", async (event) => {
      console.log("[useAuth] auth:login-success event received!", event);
      
      try {
        await logger.info("[useAuth] Login success event received in useAuth", { 
          hasToken: !!event.payload?.token,
          hasPayload: !!event.payload,
          fullPayload: event.payload
        });
        
        if (event.payload) {
          const payload = event.payload;
          const tokenData = {
            token: payload.token,
            refresh_token: payload.refresh_token,
            expires_at: payload.expires_at || Math.floor(Date.now() / 1000) + 86400 * 30,
          };
          
          console.log("[useAuth] Storing token:", { tokenLength: tokenData.token.length });
          localStorage.setItem(STORAGE_KEY, JSON.stringify(tokenData));
          await logger.info("[useAuth] Token stored in useAuth, calling checkAuth");
          
          console.log("[useAuth] Calling checkAuth to verify and update state");
          await checkAuth();
          console.log("[useAuth] checkAuth completed");
        } else {
          console.error("[useAuth] Login success event received but payload is empty");
          await logger.error("[useAuth] Login success event received but payload is empty");
        }
      } catch (error) {
        console.error("[useAuth] Error handling login success:", error);
        await logger.error("[useAuth] Error handling login success in useAuth", { error: String(error) });
      }
    });

    return () => {
      unlistenPromise.then((unlisten) => unlisten());
    };
  }, [checkAuth]);

  return {
    isAuthenticated,
    isLoading,
    token,
    subscription,
    hasActiveSubscription,
    checkAuth,
    logout,
    refreshSubscription: fetchSubscription,
  };
};

