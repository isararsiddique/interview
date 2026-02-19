import { safeLocalStorage } from "../storage";
import { STORAGE_KEYS } from "@/config";

export async function shouldUseMeetingCopilotAPI(): Promise<boolean> {
  try {
    const meetingCopilotApiEnabled =
      safeLocalStorage.getItem(STORAGE_KEYS.MEETING_COPILOT_API_ENABLED) === "true";
    if (!meetingCopilotApiEnabled) return false;

    const storedToken = localStorage.getItem("meetingCopilot_auth_token");
    if (!storedToken) return false;

    return false;
  } catch (error) {
    console.warn("Failed to check MeetingCopilot API availability:", error);
    return false;
  }
}
