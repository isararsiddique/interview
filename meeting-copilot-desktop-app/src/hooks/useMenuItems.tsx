import {
  Settings,
  Code,
  AudioLinesIcon,
  SquareSlashIcon,
  MonitorIcon,
  PowerIcon,
  MessageSquareTextIcon,
  LogOut,
} from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { ANALYTICS_EVENTS, captureEvent } from "@/lib";
import { apiClient } from "@/lib/api-client";
import { STORAGE_KEYS } from "@/config";
import { safeLocalStorage } from "@/lib";

export const useMenuItems = () => {

  const menu: {
    icon: React.ElementType;
    label: string;
    href: string;
    count?: number;
  }[] = [
    {
      icon: Settings,
      label: "App Settings",
      href: "/settings",
    },
    {
      icon: MessageSquareTextIcon,
      label: "Responses",
      href: "/responses",
    },
    {
      icon: MonitorIcon,
      label: "Screenshot",
      href: "/screenshot",
    },
    {
      icon: AudioLinesIcon,
      label: "Audio",
      href: "/audio",
    },
    {
      icon: SquareSlashIcon,
      label: "Shortcuts",
      href: "/shortcuts",
    },

    {
      icon: Code,
      label: "LLM config",
      href: "/dev-space",
    },
  ];

  const footerItems = [
    {
      icon: LogOut,
      label: "Sign Out",
      action: async () => {
        try {
          await apiClient.post("/auth/logout", {});
        } catch (err) {
          console.error("Logout API error:", err);
        }
        
        localStorage.removeItem("meetingCopilot_auth_token");
        localStorage.removeItem("meetingCopilot_subscription");
        safeLocalStorage.removeItem(STORAGE_KEYS.SYSTEM_PROMPT);
        
        try {
          await captureEvent(ANALYTICS_EVENTS.SIGN_OUT);
        } catch (err) {
          console.error("Analytics error:", err);
        }
        
        await invoke("exit_app");
      },
    },
    {
      icon: PowerIcon,
      label: "Quit MeetingCopilot",
      action: async () => {
        await invoke("exit_app");
      },
    },
  ];

  const footerLinks: {
    title: string;
    icon: React.ElementType;
    link: string;
  }[] = [];

  return {
    menu,
    footerItems,
    footerLinks,
  };
};
