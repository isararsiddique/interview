import { GetLicense } from "@/components";
import { useApp } from "@/contexts";

export const DashboardPanel = () => {
  const { hasActiveLicense } = useApp();

  return (
    <div className="space-y-6">
      {!hasActiveLicense && (
        <div className="flex justify-end">
          <GetLicense />
        </div>
      )}
    </div>
  );
};

