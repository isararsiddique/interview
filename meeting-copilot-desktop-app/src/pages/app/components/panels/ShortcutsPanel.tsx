import { CursorSelection, ShortcutManager } from "@/pages/shortcuts/components";

export const ShortcutsPanel = () => {
  return (
    <div className="flex flex-col gap-6">
      <CursorSelection />
      <ShortcutManager />
    </div>
  );
};

