import React, { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { Button, Card } from "@/components";
import { Loader2 } from "lucide-react";
import { logger } from "@/lib/logger";

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

export const LoginScreen = ({ onLoginSuccess }: LoginScreenProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualToken, setManualToken] = useState("");

  const handleWindowDrag = async (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    if (event.button !== 0) return;
    try {
      await invoke("start_window_drag");
    } catch {
      // ignore drag errors on login
    }
  };

  useEffect(() => {
    console.log("[LoginScreen] Component mounted");
    document.documentElement.style.setProperty('--cursor-type', 'default');
  }, []);

  useEffect(() => {
    console.log("[LoginScreen] Setting up token polling");
    const checkForStoredToken = () => {
      const stored = localStorage.getItem("meetingCopilot_auth_token");
      if (stored) {
        try {
          const tokenData = JSON.parse(stored);
          if (tokenData.token) {
            console.log("[LoginScreen] Found stored token via polling, calling onLoginSuccess", {
              tokenLength: tokenData.token.length,
              hasRefreshToken: !!tokenData.refresh_token
            });
            onLoginSuccess();
          }
        } catch (e) {
          console.error("[LoginScreen] Error parsing stored token:", e);
        }
      }
    };
    
    checkForStoredToken();
    const interval = setInterval(checkForStoredToken, 300);
    
    return () => {
      console.log("[LoginScreen] Cleaning up token polling");
      clearInterval(interval);
    };
  }, [onLoginSuccess]);

  useEffect(() => {
    console.log("[LoginScreen] Setting up auth:login-success listener");
    
    const unlisten = listen<{ token: string; refresh_token?: string; expires_at?: number }>(
      "auth:login-success", 
      async (event) => {
        console.log("[LoginScreen] auth:login-success event received!", event);
        
        try {
          await logger.info("[LoginScreen] Login success event received", { 
            hasToken: !!event.payload?.token,
            hasRefreshToken: !!event.payload?.refresh_token,
            hasExpiresAt: !!event.payload?.expires_at,
            tokenLength: event.payload?.token?.length,
            expiresAt: event.payload?.expires_at,
            fullPayload: event.payload
          });
          
          if (!event.payload?.token) {
            throw new Error("Token is missing from login success event");
          }
        
        const tokenData = {
          token: event.payload.token,
          refresh_token: event.payload.refresh_token,
          expires_at: event.payload.expires_at || Math.floor(Date.now() / 1000) + 86400 * 30,
        };
          
          console.log("[LoginScreen] Storing token data:", { 
            tokenLength: tokenData.token.length,
            hasRefreshToken: !!tokenData.refresh_token,
            expiresAt: tokenData.expires_at
          });
        
        localStorage.setItem("meetingCopilot_auth_token", JSON.stringify(tokenData));
        
          await logger.info("[LoginScreen] Token stored successfully, calling onLoginSuccess", { 
            tokenLength: tokenData.token.length,
            expiresAt: tokenData.expires_at 
          });
          
          console.log("[LoginScreen] Calling onLoginSuccess callback");
        setIsLoading(false);
        onLoginSuccess();
          console.log("[LoginScreen] onLoginSuccess called, should trigger re-render");
        } catch (error) {
          const errorDetails = error instanceof Error ? {
            message: error.message,
            stack: error.stack,
            name: error.name
          } : { rawError: String(error) };
          
          console.error("[LoginScreen] Error handling login success:", error);
          await logger.error("[LoginScreen] Failed to handle login success", { 
            error: String(error),
            errorDetails,
            payload: event.payload
          });
          setError("Failed to complete login");
          setIsLoading(false);
        }
      }
    );

    return () => {
      console.log("[LoginScreen] Cleaning up auth:login-success listener");
      unlisten.then((fn) => fn());
    };
  }, [onLoginSuccess]);

  const handleLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await logger.info("Opening login page");
      await invoke("open_login_page");
      await logger.info("Login page opened successfully");
    } catch (err) {
      const errorMsg = err as string;
      const errorDetails = err instanceof Error ? {
        message: err.message,
        stack: err.stack,
        name: err.name
      } : { rawError: String(err) };
      
      await logger.error("Failed to open login page", { 
        error: errorMsg,
        errorDetails 
      });
      setError(errorMsg);
      setIsLoading(false);
    }
  };

  const handleManualTokenSubmit = async () => {
    if (!manualToken.trim()) {
      setError("Please enter a valid token");
      await logger.warn("Manual token submission attempted with empty token");
      return;
    }

    try {
      await logger.info("Manual token submission", { tokenLength: manualToken.trim().length });

    const tokenData = {
      token: manualToken.trim(),
      refresh_token: undefined,
      expires_at: Math.floor(Date.now() / 1000) + 86400 * 30,
    };

    localStorage.setItem("meetingCopilot_auth_token", JSON.stringify(tokenData));
      await logger.info("Manual token stored successfully");
    onLoginSuccess();
    } catch (error) {
      await logger.error("Failed to store manual token", { error: String(error) });
      setError("Failed to store token");
    }
  };

  return (
    <div 
      className="w-screen h-screen flex items-center justify-center p-6" 
      style={{ cursor: 'default' }}
      data-tauri-drag-region
      data-login-screen="true"
      onMouseDown={handleWindowDrag}
    >
      <Card className="w-full max-w-md p-6 space-y-4 overflow-y-auto">
        <div className="space-y-2 text-center" data-tauri-drag-region>
          <div className="flex justify-center mb-3" data-tauri-drag-region>
            <img src="/logo.png" alt="MeetingCopilot" className="h-14 w-14 object-contain" />
          </div>
          <h1 className="text-xl font-bold tracking-tight" data-tauri-drag-region>
            Welcome to MeetingCopilot
          </h1>
          <p className="text-xs text-muted-foreground" data-tauri-drag-region>
            Sign in to access your AI assistant
          </p>
        </div>

        {error && (
          <div className="p-2.5 rounded-lg bg-destructive/10 border border-destructive/20" data-tauri-drag-region>
            <p className="text-xs text-destructive">{error}</p>
          </div>
        )}

        <div className="space-y-2">
          <Button
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full cursor-pointer"
            size="lg"
            style={{ cursor: 'pointer' }}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Opening browser...
              </>
            ) : (
              "Sign in with MeetingCopilot"
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground" data-tauri-drag-region>
            You'll be redirected to your browser to sign in
          </p>
        </div>

        <div className="pt-3 border-t border-border">
          {!showManualInput ? (
            <button
              onClick={() => setShowManualInput(true)}
              className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              style={{ cursor: 'pointer' }}
            >
              Or paste token manually (for development)
            </button>
          ) : (
            <div className="space-y-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium" data-tauri-drag-region>
                  Paste Token Here
                </label>
                <textarea
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  placeholder="Paste your JWT token here..."
                  className="w-full h-20 px-2.5 py-2 text-xs border border-input rounded-md bg-background resize-none cursor-text"
                  style={{ cursor: 'text' }}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleManualTokenSubmit}
                  className="flex-1 cursor-pointer"
                  size="sm"
                  style={{ cursor: 'pointer' }}
                >
                  Continue
                </Button>
                <Button
                  onClick={() => {
                    setShowManualInput(false);
                    setManualToken("");
                  }}
                  variant="outline"
                  className="cursor-pointer"
                  size="sm"
                  style={{ cursor: 'pointer' }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
