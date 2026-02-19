import { useState } from "react";
import { Button } from "@/components";
import { LogOut } from "lucide-react";
import { ANALYTICS_EVENTS, captureEvent } from "@/lib";
import { useAuth } from "@/hooks";
import { invoke } from "@tauri-apps/api/core";

export const GetLicense = ({
  setState,
  buttonText,
  buttonClassName = "",
}: {
  setState?: React.Dispatch<React.SetStateAction<boolean>>;
  buttonText?: string;
  buttonClassName?: string;
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const { logout } = useAuth();

  const handleSignOut = async () => {
    setIsLoading(true);

    try {
      await logout();
      setState?.(false);
      await captureEvent(ANALYTICS_EVENTS.SIGN_OUT);
      await invoke("exit_app");
    } catch (err) {
      console.error("Failed to sign out:", err);
      await invoke("exit_app");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleSignOut}
      disabled={isLoading}
      size="sm"
      variant="outline"
      className={buttonClassName}
    >
      <LogOut className="mr-2 h-4 w-4" />
      {isLoading ? "Signing out..." : buttonText || "Sign Out"}
    </Button>
  );
};
