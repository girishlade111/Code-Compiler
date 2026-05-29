"use client";

import { useRef, useEffect } from "react";
import { useCodeStore, type BottomPanelTab, type ConsoleFilter } from "@/store/code-store";
import {
  Trash2,
  Terminal,
  AlertTriangle,
  X,
  Filter,
} from "lucide-react";

const PANEL_TABS: { key: BottomPanelTab; label: string; icon: typeof Terminal }[] = [
  { key: "console", label: "Console", icon: Terminal },
  { key: "problems", label: "Problems", icon: AlertTriangle },
];

const FILTER_OPTIONS: { key: ConsoleFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "errors", label: "Errors" },
  { key: "warnings", label: "Warnings" },
  { key: "info", label: "Info" },
];

export function ConsolePanel() {
  const {
    consoleEntries,
    clearConsole,
    bottomPanelTab,
    consoleFilter,
    setBottomPanelTab,
    setBottomPanelOpen,
    setConsoleFilter,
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

  // Filter entries based on console filter
  const filteredEntries = consoleEntries.filter((entry) => {
    switch (consoleFilter) {
      case "errors":
        return entry.type === "error";
      case "warnings":
        return entry.type === "warn";
      case "info":
        return entry.type === "info" || entry.type === "log";
      default:
        return true;
    }
  });

  const errorCount = consoleEntries.filter((e) => e.type === "error").length;
  const warnCount = consoleEntries.filter((e) => e.type === "warn").length;

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e]">
      {/* Panel Header */}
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
                  {filteredEntries.length}
                </span>
              )}
              {key === "problems" && (errorCount > 0 || warnCount > 0) && (
                <span className="ml-0.5 text-[10px] bg-[#3c3c3c] px-1 py-px rounded-sm text-[#cccccc]">
                  {errorCount + warnCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Filter buttons for console */}
        {bottomPanelTab === "console" && (
          <div className="flex items-center gap-0.5 mr-1">
            <Filter className="size-3 text-[#858585] mr-1" />
            {FILTER_OPTIONS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setConsoleFilter(key)}
                className={`px-1.5 py-0.5 text-[10px] rounded-sm transition-colors ${
                  consoleFilter === key
                    ? "bg-[#094771] text-white"
                    : "text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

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
          {filteredEntries.length === 0 ? (
            <div className="text-[#5a5a5a] italic py-2 text-[12px]">
              {consoleFilter !== "all"
                ? `No ${consoleFilter} in console`
                : "Console output will appear here..."}
            </div>
          ) : (
            filteredEntries.map((entry) => (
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
        <div className="flex-1 overflow-y-auto font-mono text-[13px] min-h-0">
          {errorCount === 0 && warnCount === 0 ? (
            <div className="flex items-center justify-center h-full text-[#5a5a5a] text-[12px]">
              No problems detected
            </div>
          ) : (
            consoleEntries
              .filter((e) => e.type === "error" || e.type === "warn")
              .map((entry) => (
                <div
                  key={entry.id}
                  className={`flex items-start gap-2 px-4 py-[2px] border-b border-[#2d2d2d] ${getEntryStyle(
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
    </div>
  );
}
