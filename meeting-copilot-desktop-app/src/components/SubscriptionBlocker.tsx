import { Button, Card } from "@/components";
import { SubscriptionData, SubscriptionPlan, SubscriptionStatus } from "@/types/subscription";
import { AlertCircle, CreditCard, ExternalLink, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "@/hooks";
import { invoke } from "@tauri-apps/api/core";

interface SubscriptionBlockerProps {
  subscription: SubscriptionData | null;
  onUpgrade: () => void;
}

export const SubscriptionBlocker = ({ subscription, onUpgrade }: SubscriptionBlockerProps) => {
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      await invoke("exit_app");
    } catch (error) {
      console.error("[SubscriptionBlocker] Failed to logout:", error);
      // Even if logout fails, still quit the app
      await invoke("exit_app");
    }
  };

  const handleOpenDashboard = async () => {
    try {
      await invoke("open_dashboard");
    } catch (error) {
      console.error("[SubscriptionBlocker] Failed to open dashboard:", error);
    }
  };

  const getBlockerMessage = () => {
    if (!subscription) {
      return {
        title: "No Active Subscription",
        description: "You don't have an active subscription. Please upgrade to continue using the app.",
        icon: AlertCircle,
      };
    }

    if (subscription.plan === SubscriptionPlan.FREE) {
      const remaining = subscription.usage.aiResponsesRemaining || 0;
      if (remaining <= 0) {
        return {
          title: "Free Tier Account",
          description: `You don't have an active subscription. Upgrade to continue.`,
          icon: AlertCircle,
        };
      }
    }

    switch (subscription.status) {
      case SubscriptionStatus.CANCELED:
        return {
          title: "Subscription Canceled",
          description: "Your subscription has been canceled. Reactivate to continue using the app.",
          icon: AlertCircle,
        };
      case SubscriptionStatus.PAST_DUE:
        return {
          title: "Payment Past Due",
          description: "Your payment is overdue. Please update your payment method to continue.",
          icon: CreditCard,
        };
      case SubscriptionStatus.UNPAID:
        return {
          title: "Subscription Unpaid",
          description: "Your subscription payment failed. Please update your payment method.",
          icon: CreditCard,
        };
      case SubscriptionStatus.INCOMPLETE:
      case SubscriptionStatus.INCOMPLETE_EXPIRED:
        return {
          title: "Subscription Incomplete",
          description: "Your subscription setup is incomplete. Please complete the payment process.",
          icon: AlertCircle,
        };
      case SubscriptionStatus.PAUSED:
        return {
          title: "Subscription Paused",
          description: "Your subscription is currently paused. Resume to continue using the app.",
          icon: AlertCircle,
        };
      default:
        return {
          title: "Subscription Required",
          description: "An active subscription is required to use the app.",
          icon: AlertCircle,
        };
    }
  };

  const blocker = getBlockerMessage();
  const Icon = blocker.icon;

  const handleUpgrade = () => {
    window.open("https://meetingcopilot.us/dashboard/settings/billing", "_blank");
    onUpgrade();
  };

  const getButtonText = () => {
    if (!subscription) return "Upgrade Now";
    if (subscription.status === SubscriptionStatus.CANCELED || subscription.status === SubscriptionStatus.PAUSED) {
      return "Reactivate Subscription";
    }
    if (subscription.status === SubscriptionStatus.PAST_DUE || subscription.status === SubscriptionStatus.UNPAID) {
      return "Update Payment Method";
    }
    return "Upgrade Now";
  };

  return (
    <div className="fixed inset-0 z-[100] w-screen h-screen">
      <Card className="flex flex-row w-screen h-screen items-center justify-between p-4">
        {/* Left Side - Icon */}
        <div className="flex size-8 items-center justify-center rounded-xl bg-foreground">
          <Icon className="size-5 text-background" />
        </div>

        {/* Middle - Message */}
        <div className="flex-1">
          <p className="text-sm md:text-xl">
           {blocker.description}
          </p>
          
        </div>

        {/* Right Side - Buttons */}
        <div className="flex-shrink-0 flex items-center gap-2">
          <Button
            onClick={handleOpenDashboard}
            size="icon"
            variant="outline"
            aria-label="Open Dashboard"
            className="h-8 w-8"
          >
            <LayoutDashboard className="h-4 w-4" />
          </Button>
          <Button
            onClick={handleLogout}
            size="icon"
            variant="outline"
            aria-label="Logout"
            className="h-8 w-8"
          >
            <LogOut className="h-4 w-4" />
          </Button>
          <Button onClick={handleUpgrade} size="lg" className="gap-2">
            {getButtonText()}
            <ExternalLink className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
};

