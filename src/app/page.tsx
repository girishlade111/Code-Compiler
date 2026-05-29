"use client";

import { useEffect, useSyncExternalStore, useState } from "react";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { CodeEditor } from "@/components/code-editor";
import { PreviewPanel } from "@/components/preview-panel";
import { ConsolePanel } from "@/components/console-panel";
import { Toolbar } from "@/components/toolbar";
import { useCodeStore } from "@/store/code-store";

const emptySubscribe = () => () => {};

function useHasMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export default function Home() {
  const { layoutDirection, showConsole, autoRun } = useCodeStore();
  const mounted = useHasMounted();

  // Listen for manual run events
  useEffect(() => {
    const handleRun = () => {
      window.dispatchEvent(new CustomEvent("preview-refresh"));
    };

    window.addEventListener("run-code", handleRun);
    return () => window.removeEventListener("run-code", handleRun);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="flex items-center gap-3">
          <div className="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full" />
          <span className="text-muted-foreground">Loading Code Playground...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Toolbar */}
      <Toolbar />

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <ResizablePanelGroup
          direction={layoutDirection}
          className="h-full"
        >
          {/* Editor Panel */}
          <ResizablePanel defaultSize={50} minSize={25}>
            <CodeEditor />
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Preview + Console Panel */}
          <ResizablePanel defaultSize={50} minSize={25}>
            <ResizablePanelGroup direction="vertical" className="h-full">
              {/* Preview */}
              <ResizablePanel defaultSize={showConsole ? 70 : 100} minSize={30}>
                <div className="flex items-center px-3 py-1.5 border-b border-border bg-muted/30 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <div className="flex gap-1">
                      <div className="size-2.5 rounded-full bg-red-500/70" />
                      <div className="size-2.5 rounded-full bg-yellow-500/70" />
                      <div className="size-2.5 rounded-full bg-green-500/70" />
                    </div>
                    <span className="text-xs text-muted-foreground ml-2">
                      Preview
                    </span>
                  </div>
                </div>
                <div className="flex-1 min-h-0">
                  <PreviewPanelWithRefresh />
                </div>
              </ResizablePanel>

              {/* Console */}
              {showConsole && (
                <>
                  <ResizableHandle withHandle />
                  <ResizablePanel defaultSize={30} minSize={15} maxSize={60}>
                    <ConsolePanel />
                  </ResizablePanel>
                </>
              )}
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between px-3 py-1 border-t border-border bg-muted/20 text-[11px] text-muted-foreground shrink-0">
        <div className="flex items-center gap-3">
          <span>HTML • CSS • JavaScript</span>
          <span>•</span>
          <span>Monaco Editor</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            {autoRun ? "Auto-run ON" : "Manual run"}
          </span>
          <span>Code Playground v1.0</span>
        </div>
      </footer>
    </div>
  );
}

// Wrapper component that handles refresh events
function PreviewPanelWithRefresh() {
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const handleRefresh = () => {
      setRefreshKey((prev) => prev + 1);
    };
    window.addEventListener("preview-refresh", handleRefresh);
    return () => window.removeEventListener("preview-refresh", handleRefresh);
  }, []);

  return <PreviewPanel key={refreshKey} />;
}
