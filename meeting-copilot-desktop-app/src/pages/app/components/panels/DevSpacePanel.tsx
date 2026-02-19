import { AIProviders, STTProviders } from "@/pages/dev/components";
import { useSettings } from "@/hooks";

export const DevSpacePanel = () => {
  const settings = useSettings();

  return (
    <div className="space-y-6">
      <AIProviders {...settings} />
      <STTProviders {...settings} />
    </div>
  );
};

