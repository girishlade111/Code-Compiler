"use client";

import { useCodeStore, type TabType } from "@/store/code-store";

const LANGUAGE_LABELS: Record<TabType, string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

export function StatusBar() {
  const { activeTab, autoRun, fontSize, layoutDirection } = useCodeStore();

  return (
    <div className="flex items-center h-[22px] bg-[#007acc] text-white text-[12px] shrink-0 select-none">
      {/* Left section */}
      <div className="flex items-center gap-0">
        {/* Remote indicator */}
        <StatusItem>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="mr-1">
            <path d="M8 1.5a4.5 4.5 0 0 0-4.5 4.5c0 1.58.82 2.97 2.06 3.77L8 14.5l2.44-4.73A4.48 4.48 0 0 0 12.5 6 4.5 4.5 0 0 0 8 1.5z" />
          </svg>
          Code Playground
        </StatusItem>

        <StatusItem>
          <span className="flex items-center gap-1">
            <span className={`size-1.5 rounded-full ${autoRun ? "bg-[#73c991]" : "bg-[#cccccc]"}`} />
            {autoRun ? "Auto-run" : "Manual"}
          </span>
        </StatusItem>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right section */}
      <div className="flex items-center gap-0">
        <StatusItem>
          Ln 1, Col 1
        </StatusItem>
        <StatusItem>
          Spaces: 2
        </StatusItem>
        <StatusItem>
          UTF-8
        </StatusItem>
        <StatusItem>
          {LANGUAGE_LABELS[activeTab]}
        </StatusItem>
        <StatusItem>
          {fontSize}px
        </StatusItem>
        <StatusItem>
          {layoutDirection === "horizontal" ? "◫" : "⬓"}{" "}
          {layoutDirection === "horizontal" ? "Split" : "Stack"}
        </StatusItem>
        <StatusItem>
          Prettier
        </StatusItem>
      </div>
    </div>
  );
}

function StatusItem({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center h-full px-2 hover:bg-[#1f8ad2] cursor-default transition-colors whitespace-nowrap">
      {children}
    </div>
  );
}
