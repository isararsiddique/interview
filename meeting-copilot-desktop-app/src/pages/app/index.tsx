import React, { useCallback, useEffect } from "react";
import { Card, Updater, DragButton, CustomCursor, Button, LoginScreen } from "@/components";
import { SubscriptionBlocker } from "@/components/SubscriptionBlocker";
import {
  SystemAudio,
  Completion,
  AudioVisualizer,
  StatusIndicator,
} from "./components";
import { useApp, useAuth } from "@/hooks";
import { useApp as useAppContext } from "@/contexts";
import { LayoutDashboard, Loader2 } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { ErrorBoundary } from "react-error-boundary";
import { ErrorLayout } from "@/layouts";
import { getPlatform, logger } from "@/lib";

const App = () => {
  const { isHidden, systemAudio } = useApp();
  const { customizable } = useAppContext();
  const platform = getPlatform();
  const { isAuthenticated, isLoading: authLoading, checkAuth, subscription, hasActiveSubscription } = useAuth();

  const handleWindowDrag = useCallback(
    async (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.button !== 0) return;
      const target = event.target as HTMLElement;
      if (target.closest('[data-no-drag="true"]')) {
        return;
      }
      try {
        await invoke("start_window_drag");
      } catch (_) {}
    },
    []
  );

  useEffect(() => {
    logger.getLogFilePath().then((path) => {
      if (path) {
        console.log(`Log file location: ${path}`);
        console.log(`You can open this file to view login errors and debug information`);
      }
    });
  }, []);

  const openDashboard = async () => {
    try {
      await invoke("open_dashboard");
    } catch (error) {
      console.error("[App] Failed to open dashboard:", error);
    }
  };

  const handleUpgrade = async () => {
    try {
      const webUrl = import.meta.env.VITE_WEB_URL || "http://localhost:3002";
      await invoke("open_url", { url: `${webUrl}/dashboard/billing` });
    } catch (error) {
      console.error("[App] Failed to open upgrade page:", error);
    }
  };

  if (authLoading) {
    return (
      <div 
        className="w-screen h-screen flex items-center justify-center" 
        data-tauri-drag-region
        data-login-screen="true"
      >
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log("[App] Not authenticated, showing LoginScreen. isAuthenticated:", isAuthenticated, "authLoading:", authLoading);
    return <LoginScreen onLoginSuccess={checkAuth} />;
  }
  
  console.log("[App] Authenticated! Showing main app. isAuthenticated:", isAuthenticated, "hasActiveSubscription:", hasActiveSubscription);

  const showSubscriptionBlocker = !hasActiveSubscription && isAuthenticated;

  return (
    <ErrorBoundary
      fallbackRender={() => {
        return <ErrorLayout isCompact />;
      }}
      resetKeys={["app-error"]}
      onReset={() => {
        console.log("Reset");
      }}
    >
      <div
        className={`w-screen h-screen flex justify-center items-start transition-opacity duration-150 ${
          isHidden ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        onMouseDown={handleWindowDrag}
      >
        {!showSubscriptionBlocker && (
          <Card className="w-full flex flex-row items-center gap-2 p-2">
          <SystemAudio {...systemAudio} />
          {systemAudio?.capturing ? (
            <div className="flex flex-row items-center gap-2 justify-between w-full" data-tauri-drag-region>
              <div className="flex flex-1 items-center gap-2" data-tauri-drag-region>
                <AudioVisualizer
                  stream={systemAudio?.stream}
                  isRecording={systemAudio?.capturing}
                />
              </div>
              <div className="flex !w-fit items-center gap-2">
                <StatusIndicator
                  setupRequired={systemAudio.setupRequired}
                  error={systemAudio.error}
                  isProcessing={systemAudio.isProcessing}
                  isAIProcessing={systemAudio.isAIProcessing}
                  capturing={systemAudio.capturing}
                />
              </div>
            </div>
          ) : null}

          <div
            className={`${
              systemAudio?.capturing
                ? "hidden w-full fade-out transition-all duration-300"
                : "w-full flex flex-row gap-2 items-center"
            }`}
          >
            <Completion isHidden={isHidden} />
            <Button
              size="icon"
              onClick={openDashboard}
              aria-label="Open Dashboard"
              className="h-8 w-8"
            >
              <LayoutDashboard className="h-4 w-4" />
            </Button>
          </div>

          <Updater />
          <DragButton />
          </Card>
        )}
        {customizable.cursor.type === "invisible" && platform !== "linux" ? (
          <CustomCursor />
        ) : null}
        
        {showSubscriptionBlocker && (
          <SubscriptionBlocker subscription={subscription} onUpgrade={handleUpgrade} />
        )}
      </div>
    </ErrorBoundary>
  );
};

export default App;
