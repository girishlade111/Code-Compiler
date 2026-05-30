"use client";

import { useRef, useEffect } from "react";
import { useCodeStore, type BottomPanelTab, type ConsoleFilter } from "@/store/code-store";
import {
  Trash2,
  Terminal,
  AlertTriangle,
  X,
  Filter,
  Maximize2,
  Minimize2,
  FileCode2,
  FileType,
  FileJson,
  ChevronRight,
} from "lucide-react";
import type { TabType } from "@/store/code-store";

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

const SOURCE_ICONS: Record<TabType, typeof FileCode2> = {
  html: FileCode2,
  css: FileType,
  javascript: FileJson,
};

const SOURCE_COLORS: Record<TabType, string> = {
  html: "#e44d26",
  css: "#2965f1",
  javascript: "#f7df1e",
};

export function ConsolePanel() {
  const {
    consoleEntries,
    problems,
    clearConsole,
    clearProblems,
    bottomPanelTab,
    consoleFilter,
    setBottomPanelTab,
    setBottomPanelOpen,
    setConsoleFilter,
    setMaximizedPanel,
    maximizedPanel,
    setActiveTab,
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
      case "warning":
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
      case "warning":
        return "⚠";
      case "info":
        return "ℹ";
      default:
        return "›";
    }
  };

  const getEntryBg = (type: string) => {
    switch (type) {
      case "error":
        return "bg-[#f4474710]";
      case "warn":
      case "warning":
        return "bg-[#cca70010]";
      default:
        return "";
    }
  };

  // Filter console entries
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
  const infoCount = consoleEntries.filter((e) => e.type === "info" || e.type === "log").length;

  const problemErrors = problems.filter((p) => p.type === "error").length;
  const problemWarnings = problems.filter((p) => p.type === "warning").length;

  const isMaximized = maximizedPanel === "console";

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
              {key === "console" && (
                <span className="flex items-center gap-1 ml-1">
                  {errorCount > 0 && (
                    <span className="text-[10px] bg-[#f4474730] text-[#f44747] px-1 py-px rounded-sm">{errorCount}</span>
                  )}
                  {warnCount > 0 && (
                    <span className="text-[10px] bg-[#cca70030] text-[#cca700] px-1 py-px rounded-sm">{warnCount}</span>
                  )}
                  {errorCount === 0 && warnCount === 0 && consoleEntries.length > 0 && (
                    <span className="text-[10px] bg-[#3c3c3c] px-1 py-px rounded-sm text-[#cccccc]">{infoCount}</span>
                  )}
                </span>
              )}
              {key === "problems" && (problemErrors > 0 || problemWarnings > 0) && (
                <span className="flex items-center gap-1 ml-1">
                  {problemErrors > 0 && (
                    <span className="text-[10px] bg-[#f4474730] text-[#f44747] px-1 py-px rounded-sm">{problemErrors}</span>
                  )}
                  {problemWarnings > 0 && (
                    <span className="text-[10px] bg-[#cca70030] text-[#cca700] px-1 py-px rounded-sm">{problemWarnings}</span>
                  )}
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
          {bottomPanelTab === "problems" && (
            <button
              onClick={clearProblems}
              className="flex items-center justify-center size-6 text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded-sm transition-colors"
              title="Clear problems"
            >
              <Trash2 className="size-3" />
            </button>
          )}
          <button
            onClick={() => setMaximizedPanel("console")}
            className="flex items-center justify-center size-6 text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded-sm transition-colors"
            title={isMaximized ? "Restore" : "Maximize"}
          >
            {isMaximized ? <Minimize2 className="size-3" /> : <Maximize2 className="size-3" />}
          </button>
          <button
            onClick={() => setBottomPanelOpen(false)}
            className="flex items-center justify-center size-6 text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded-sm transition-colors"
            title="Close panel"
          >
            <X className="size-3" />
          </button>
        </div>
      </div>

      {/* Console Content */}
      {bottomPanelTab === "console" && (
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 py-1 font-mono text-[13px] min-h-0"
          style={{ scrollbarWidth: "thin", scrollbarColor: "#444 transparent" }}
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
                className={`flex items-start gap-2 py-[3px] border-b border-[#2d2d2d] ${getEntryStyle(entry.type)} ${getEntryBg(entry.type)} px-1 -mx-1 rounded-sm`}
              >
                <span className="shrink-0 opacity-70 w-3 text-center text-[11px] mt-[2px]">
                  {getEntryPrefix(entry.type)}
                </span>
                <pre className="whitespace-pre-wrap break-all flex-1 text-[13px] leading-5">{entry.content}</pre>
                {entry.source && (
                  <span className="shrink-0 text-[10px] text-[#5a5a5a] mt-[3px]">{entry.source}</span>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Problems Content */}
      {bottomPanelTab === "problems" && (
        <div className="flex-1 overflow-y-auto font-mono text-[13px] min-h-0" style={{ scrollbarWidth: "thin", scrollbarColor: "#444 transparent" }}>
          {problems.length === 0 ? (
            <div className="flex items-center justify-center h-full text-[#5a5a5a] text-[12px]">
              No problems detected in workspace
            </div>
          ) : (
            <div className="py-1">
              {problems.map((problem) => {
                const SourceIcon = SOURCE_ICONS[problem.source];
                return (
                  <button
                    key={problem.id}
                    onClick={() => setActiveTab(problem.source)}
                    className={`flex items-start gap-2 w-full px-3 py-[4px] border-b border-[#2d2d2d] text-left hover:bg-[#2a2d2e] transition-colors ${getEntryBg(problem.type)}`}
                  >
                    <span className={`shrink-0 mt-[3px] text-[11px] ${getEntryStyle(problem.type)}`}>
                      {getEntryPrefix(problem.type)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className={`text-[12px] leading-4 ${getEntryStyle(problem.type)}`}>
                        {problem.message}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <SourceIcon
                          className="size-3 shrink-0"
                          style={{ color: SOURCE_COLORS[problem.source] }}
                          strokeWidth={1.5}
                        />
                        <span className="text-[10px] text-[#858585]">
                          {problem.source === "html" ? "index.html" : problem.source === "css" ? "style.css" : "script.js"}
                          {problem.line ? `:${problem.line}` : ""}
                          {problem.column ? `:${problem.column}` : ""}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="size-3 text-[#5a5a5a] shrink-0 mt-1" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
