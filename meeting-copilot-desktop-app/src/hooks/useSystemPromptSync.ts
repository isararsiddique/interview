import { useState, useEffect, useCallback } from "react";
import { apiClient } from "@/lib/api-client";
import { STORAGE_KEYS } from "@/config";
import { safeLocalStorage } from "@/lib";

interface SystemPromptData {
  preset: string;
  customPrompt: string;
  isActive: boolean;
}

export const useSystemPromptSync = (isAuthenticated: boolean) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const fetchSystemPrompt = useCallback(async () => {
    if (!isAuthenticated) {
      return null;
    }

    try {
      setIsSyncing(true);
      setSyncError(null);

      const response = await apiClient.get<SystemPromptData>("/users/system-prompt");

      if (response.success && response.data) {
        const systemPromptData = response.data;
        
        if (systemPromptData.isActive && systemPromptData.customPrompt) {
          safeLocalStorage.setItem(
            STORAGE_KEYS.SYSTEM_PROMPT,
            systemPromptData.customPrompt
          );
          return systemPromptData.customPrompt;
        }
      }

      return null;
    } catch (error) {
      console.error("[useSystemPromptSync] Failed to fetch system prompt:", error);
      setSyncError(error instanceof Error ? error.message : "Failed to sync system prompt");
      return null;
    } finally {
      setIsSyncing(false);
    }
  }, [isAuthenticated]);

  const updateSystemPrompt = useCallback(
    async (customPrompt: string, isActive: boolean = true) => {
      if (!isAuthenticated) {
        return false;
      }

      try {
        setIsSyncing(true);
        setSyncError(null);

        const response = await apiClient.put("/users/system-prompt", {
          customPrompt,
          isActive,
        });

        if (response.success) {
          if (isActive && customPrompt) {
            safeLocalStorage.setItem(STORAGE_KEYS.SYSTEM_PROMPT, customPrompt);
          }
          return true;
        }

        return false;
      } catch (error) {
        console.error("[useSystemPromptSync] Failed to update system prompt:", error);
        setSyncError(error instanceof Error ? error.message : "Failed to update system prompt");
        return false;
      } finally {
        setIsSyncing(false);
      }
    },
    [isAuthenticated]
  );

  useEffect(() => {
    if (isAuthenticated) {
      fetchSystemPrompt();
    }
  }, [isAuthenticated, fetchSystemPrompt]);

  return {
    fetchSystemPrompt,
    updateSystemPrompt,
    isSyncing,
    syncError,
  };
};

