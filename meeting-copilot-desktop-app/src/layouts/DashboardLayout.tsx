import { Sidebar } from "@/components";
import { Outlet } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import { ErrorLayout } from "./ErrorLayout";
import { invoke } from "@tauri-apps/api/core";
import React from "react";

export const DashboardLayout = () => {
  const handleWindowDrag = async (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest('[data-no-drag="true"]')) {
      return;
    }
    try {
      await invoke("start_window_drag");
    } catch {
      // ignore drag errors on dashboard
    }
  };

  return (
    <ErrorBoundary
      fallbackRender={() => {
        return <ErrorLayout />;
      }}
      resetKeys={["dashboard-error"]}
      onReset={() => {
        console.log("Reset");
      }}
    >
      <div
        className="relative flex h-screen w-screen overflow-hidden text-foreground transition-colors duration-300 bg-background"
        style={{
          backgroundImage:
            "linear-gradient(135deg, var(--background) 0%, var(--muted) 45%, var(--card) 100%)",
        }}
        onMouseDown={handleWindowDrag}
      >

        {/* Sidebar */}
        <Sidebar />
        {/* Main Content */}
        <main className="flex flex-1 flex-col overflow-hidden px-8">
          <Outlet />
        </main>
      </div>
    </ErrorBoundary>
  );
};
