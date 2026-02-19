import { cn } from "@/lib/utils";
import { useLocation, useNavigate } from "react-router-dom";
import { useMenuItems, useVersion } from "@/hooks";
import { invoke } from "@tauri-apps/api/core";

export const Sidebar = () => {
  const { version, isLoading } = useVersion();
  const { menu, footerItems } = useMenuItems();

  const navigate = useNavigate();
  const activeRoute = useLocation().pathname;
  return (
    <aside className="flex w-56 flex-col select-none pt-2 border-r border-border/50">
      {/* Logo */}
      <div
        onClick={() => navigate("/settings")}
        className="flex h-16 items-center px-4 pt-10 gap-2 cursor-pointer hover:opacity-80 transition-opacity"
      >
        <div className="flex size-8 items-center justify-center">
          <img src="/logo.png" alt="MeetingCopilot" className="size-8 object-contain" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-sm font-semibold text-foreground">
            MeetingCopilot
          </h1>
          <span className="text-[10px] text-muted-foreground">
            {isLoading ? "Loading..." : `v${version}`}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-6">
        {menu.map((item, index) => (
          <button
            onClick={() => navigate(item.href)}
            key={`${item.label}-${index}`}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/70 transition-all hover:bg-white hover:text-primary-foreground",
              activeRoute.includes(item.href)
                ? "font-medium bg-primary text-primary-foreground shadow-sm"
                : "font-normal"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon className="size-4" />
              {item.label}
            </div>
            {item.count ? (
              <span className="flex size-5 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
                {item.count}
              </span>
            ) : null}
          </button>
        ))}
      </nav>

      <div className="flex flex-col space-y-2 px-3 pb-4 border-t border-border/50 pt-3">
        <button
          onClick={async () => {
            const webUrl = import.meta.env.VITE_WEB_URL ;
            try {
              await invoke("open_url", { url: webUrl });
            } catch (error) {
              console.error("Failed to open URL:", error);
            }
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 transition-all shadow-sm"
        >
          <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
          </svg>
          Visit Web Dashboard
        </button>
        
        {footerItems.map((item, index) => (
          <button
            onClick={item.action}
            key={`${item.label}-${index}`}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
              item.label === "Quit MeetingCopilot"
                ? "text-destructive/80 hover:bg-destructive/10 hover:text-destructive"
                : "text-sidebar-foreground/70 hover:bg-white hover:text-primary-foreground"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon className="size-4" />
              {item.label}
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
};
