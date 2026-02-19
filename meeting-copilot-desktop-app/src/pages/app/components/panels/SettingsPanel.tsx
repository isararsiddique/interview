import {
  Theme,
  AlwaysOnTopToggle,
  AppIconToggle,
  AutostartToggle,
} from "@/pages/settings/components";

export const SettingsPanel = () => {
  return (
    <div className="space-y-6">
      <Theme />
      <AutostartToggle />
      <AppIconToggle />
      <AlwaysOnTopToggle />
    </div>
  );
};

