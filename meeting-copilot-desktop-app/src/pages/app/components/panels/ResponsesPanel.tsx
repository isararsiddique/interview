import {
  ResponseLength,
  LanguageSelector,
  AutoScrollToggle,
} from "@/pages/responses/components";

export const ResponsesPanel = () => {
  // License check removed - JWT auth ensures authenticated users have full access
  return (
    <div className="space-y-6">
      <ResponseLength />
      <LanguageSelector />
      <AutoScrollToggle />
    </div>
  );
};

