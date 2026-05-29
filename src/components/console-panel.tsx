"use client";

import { useRef, useEffect } from "react";
import { useCodeStore } from "@/store/code-store";
import { Trash2, ChevronDown, ChevronUp, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ConsolePanel() {
  const { consoleEntries, clearConsole, showConsole, setShowConsole } = useCodeStore();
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
        return "text-red-400";
      case "warn":
        return "text-yellow-400";
      case "info":
        return "text-sky-400";
      default:
        return "text-gray-300";
    }
  };

  const getEntryPrefix = (type: string) => {
    switch (type) {
      case "error":
        return "❌";
      case "warn":
        return "⚠️";
      case "info":
        return "ℹ️";
      default:
        return "›";
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e]">
      {/* Console Header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border bg-muted/30 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="size-3.5 text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground">Console</span>
          {consoleEntries.length > 0 && (
            <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded-full text-muted-foreground">
              {consoleEntries.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-6"
            onClick={clearConsole}
            title="Clear console"
          >
            <Trash2 className="size-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-6"
            onClick={() => setShowConsole(!showConsole)}
            title={showConsole ? "Hide console" : "Show console"}
          >
            {showConsole ? (
              <ChevronDown className="size-3" />
            ) : (
              <ChevronUp className="size-3" />
            )}
          </Button>
        </div>
      </div>

      {/* Console Output */}
      {showConsole && (
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-3 py-1 font-mono text-xs min-h-0"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#444 transparent",
          }}
        >
          {consoleEntries.length === 0 ? (
            <div className="text-muted-foreground/50 italic py-2">
              Console output will appear here...
            </div>
          ) : (
            consoleEntries.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-start gap-2 py-0.5 border-b border-border/30 ${getEntryStyle(
                  entry.type
                )}`}
              >
                <span className="shrink-0 opacity-60">
                  {getEntryPrefix(entry.type)}
                </span>
                <pre className="whitespace-pre-wrap break-all flex-1">{entry.content}</pre>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
