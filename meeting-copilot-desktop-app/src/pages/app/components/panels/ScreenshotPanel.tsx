import { ScreenshotConfigs } from "@/pages/screenshot/components";
import { useSettings } from "@/hooks";

export const ScreenshotPanel = () => {
  const settings = useSettings();
  return (
    <div className="space-y-6">
      <ScreenshotConfigs {...settings} />
    </div>
  );
};

