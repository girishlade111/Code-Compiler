"use client";

import { useRef, useEffect } from "react";
import { useCodeStore, type BottomPanelTab } from "@/store/code-store";
import {
  Trash2,
  ChevronUp,
  Terminal,
  AlertTriangle,
  X,
} from "lucide-react";

const PANEL_TABS: { key: BottomPanelTab; label: string; icon: typeof Terminal }[] = [
  { key: "console", label: "Console", icon: Terminal },
  { key: "problems", label: "Problems", icon: AlertTriangle },
];

export function ConsolePanel() {
  const {
    consoleEntries,
    clearConsole,
    bottomPanelOpen,
    bottomPanelTab,
    setBottomPanelTab,
    toggleBottomPanel,
    setBottomPanelOpen,
  } = useCodeStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new entries
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [consoleEntries]);

  const getEntryStyle = (type: string) => {
    switch (type) {
      case "error":
        return "text-[#f44747]";
      case "warn":
        return "text-[#cca700]";
      case "info":
        return "text-[#3794ff]";
      default:
        return "text-[#cccccc]";
    }
  };

  const getEntryPrefix = (type: string) => {
    switch (type) {
      case "error":
        return "✕";
      case "warn":
        return "⚠";
      case "info":
        return "ℹ";
      default:
        return "›";
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e]">
      {/* Panel Header - VS Code style */}
      <div className="flex items-center h-[35px] bg-[#1e1e1e] border-t border-[#252526] shrink-0">
        {/* Tab items */}
        <div className="flex items-center flex-1">
          {PANEL_TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setBottomPanelTab(key)}
              className={`
                flex items-center gap-1.5 px-3 h-full text-[12px] font-medium tracking-wide
                border-b-[1px] transition-colors
                ${
                  bottomPanelTab === key
                    ? "text-white border-b-white"
                    : "text-[#858585] border-b-transparent hover:text-[#cccccc]"
                }
              `}
            >
              <Icon className="size-3.5" strokeWidth={1.5} />
              {label}
              {key === "console" && consoleEntries.length > 0 && (
                <span className="ml-0.5 text-[10px] bg-[#3c3c3c] px-1 py-px rounded-sm text-[#cccccc]">
                  {consoleEntries.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-0.5 pr-1">
          {bottomPanelTab === "console" && (
            <button
              onClick={clearConsole}
              className="flex items-center justify-center size-6 text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded-sm transition-colors"
              title="Clear console"
            >
              <Trash2 className="size-3" />
            </button>
          )}
          <button
            onClick={() => setBottomPanelOpen(false)}
            className="flex items-center justify-center size-6 text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded-sm transition-colors"
            title="Close panel"
          >
            <X className="size-3" />
          </button>
        </div>
      </div>

      {/* Panel Content */}
      {bottomPanelTab === "console" && (
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 py-1 font-mono text-[13px] min-h-0"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#444 transparent",
          }}
        >
          {consoleEntries.length === 0 ? (
            <div className="text-[#5a5a5a] italic py-2 text-[12px]">
              Console output will appear here...
            </div>
          ) : (
            consoleEntries.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-start gap-2 py-[2px] border-b border-[#2d2d2d] ${getEntryStyle(
                  entry.type
                )}`}
              >
                <span className="shrink-0 opacity-70 w-3 text-center text-[11px] mt-[2px]">
                  {getEntryPrefix(entry.type)}
                </span>
                <pre className="whitespace-pre-wrap break-all flex-1 text-[13px] leading-5">{entry.content}</pre>
              </div>
            ))
          )}
        </div>
      )}

      {bottomPanelTab === "problems" && (
        <div className="flex-1 flex items-center justify-center text-[#5a5a5a] text-[12px]">
          No problems detected
        </div>
      )}
    </div>
  );
}
