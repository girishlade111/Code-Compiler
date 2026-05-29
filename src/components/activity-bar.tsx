"use client";

import { useCodeStore, type ActivityType } from "@/store/code-store";
import {
  Files,
  Search,
  Play,
  Settings,
} from "lucide-react";

const activities: { key: ActivityType; icon: typeof Files; label: string }[] = [
  { key: "explorer", icon: Files, label: "Explorer" },
  { key: "search", icon: Search, label: "Search" },
  { key: "run", icon: Play, label: "Run and Debug" },
  { key: "extensions", icon: Settings, label: "Settings" },
];

export function ActivityBar() {
  const { activeActivity, setActiveActivity } = useCodeStore();

  return (
    <div className="flex flex-col items-center w-12 bg-[#333333] border-r border-[#252526] shrink-0">
      {/* Activity icons */}
      <div className="flex flex-col items-center w-full">
        {activities.map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => setActiveActivity(key)}
            title={label}
            className={`
              flex items-center justify-center w-12 h-12 transition-colors relative
              ${
                activeActivity === key
                  ? "text-white"
                  : "text-[#858585] hover:text-white"
              }
            `}
          >
            {/* Active indicator bar on left */}
            {activeActivity === key && (
              <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-white" />
            )}
            <Icon className="size-5" strokeWidth={1.5} />
          </button>
        ))}
      </div>

      {/* Bottom spacer pushes settings to bottom if needed */}
    </div>
  );
}
