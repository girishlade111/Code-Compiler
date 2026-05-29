"use client";

import { useCodeStore, type TabType, type PreviewDevice } from "@/store/code-store";

const LANGUAGE_LABELS: Record<TabType, string> = {
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

const DEVICE_LABELS: Record<PreviewDevice, string> = {
  responsive: "Responsive",
  mobile: "375px",
  tablet: "768px",
  desktop: "1200px",
};

export function StatusBar() {
  const { activeTab, autoRun, fontSize, fontFamily, tabSize, editorTheme, previewDevice, layoutDirection, consoleEntries } = useCodeStore();

  const errorCount = consoleEntries.filter((e) => e.type === "error").length;
  const warnCount = consoleEntries.filter((e) => e.type === "warn").length;

  return (
    <div className="flex items-center h-[22px] bg-[#007acc] text-white text-[12px] shrink-0 select-none">
      {/* Left section */}
      <div className="flex items-center gap-0">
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

        {errorCount > 0 && (
          <StatusItem>
            <span className="flex items-center gap-1">
              ✕ {errorCount}
            </span>
          </StatusItem>
        )}

        {warnCount > 0 && (
          <StatusItem>
            <span className="flex items-center gap-1">
              ⚠ {warnCount}
            </span>
          </StatusItem>
        )}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right section */}
      <div className="flex items-center gap-0">
        <StatusItem>
          {DEVICE_LABELS[previewDevice]}
        </StatusItem>
        <StatusItem>
          Spaces: {tabSize}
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
        <StatusItem title="Font Family">
          {fontFamily}
        </StatusItem>
        <StatusItem>
          {editorTheme === "vs-dark" ? "🌙" : editorTheme === "vs" ? "☀️" : "🔲"}{" "}
          {editorTheme === "vs-dark" ? "Dark+" : editorTheme === "vs" ? "Light+" : "HC"}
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

function StatusItem({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <div
      className="flex items-center h-full px-2 hover:bg-[#1f8ad2] cursor-default transition-colors whitespace-nowrap"
      title={title}
    >
      {children}
    </div>
  );
}
