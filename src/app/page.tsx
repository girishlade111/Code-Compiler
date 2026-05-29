"use client";

import { useEffect, useSyncExternalStore, useState, useCallback } from "react";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { ActivityBar } from "@/components/activity-bar";
import { Sidebar } from "@/components/sidebar";
import { CodeEditor } from "@/components/code-editor";
import { PreviewPanel } from "@/components/preview-panel";
import { ConsolePanel } from "@/components/console-panel";
import { StatusBar } from "@/components/status-bar";
import { TitleBar } from "@/components/title-bar";
import { useCodeStore, type PreviewDevice, type MaximizedPanel } from "@/store/code-store";
import { lintCode } from "@/lib/linter";
import { Maximize2, Minimize2 } from "lucide-react";

const emptySubscribe = () => () => {};

function useHasMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

const DEVICE_WIDTHS: Record<PreviewDevice, string | undefined> = {
  responsive: undefined,
  mobile: "375px",
  tablet: "768px",
  desktop: "1200px",
};

const DEVICE_LABELS: Record<PreviewDevice, string> = {
  responsive: "Responsive",
  mobile: "iPhone SE — 375px",
  tablet: "iPad — 768px",
  desktop: "Desktop — 1200px",
};

export default function Home() {
  const { layoutDirection, bottomPanelOpen, previewDevice, maximizedPanel, html, css, javascript, setProblems } = useCodeStore();
  const mounted = useHasMounted();

  // Listen for manual run events
  useEffect(() => {
    const handleRun = () => {
      window.dispatchEvent(new CustomEvent("preview-refresh"));
    };
    window.addEventListener("run-code", handleRun);
    return () => window.removeEventListener("run-code", handleRun);
  }, []);

  // Lint code on changes
  useEffect(() => {
    const problems = lintCode(html, css, javascript);
    setProblems(problems);
  }, [html, css, javascript, setProblems]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#1e1e1e]">
        <div className="flex items-center gap-3">
          <div className="animate-spin h-5 w-5 border-2 border-[#007acc] border-t-transparent rounded-full" />
          <span className="text-[#858585]">Loading Code Playground...</span>
        </div>
      </div>
    );
  }

  const isEditorMax = maximizedPanel === "editor";
  const isPreviewMax = maximizedPanel === "preview";
  const isConsoleMax = maximizedPanel === "console";

  return (
    <div className="flex flex-col h-screen bg-[#1e1e1e] overflow-hidden">
      {/* Title Bar */}
      <TitleBar />

      {/* Main Layout */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Activity Bar */}
        <ActivityBar />

        {/* Sidebar - hidden when any panel is maximized */}
        {maximizedPanel === "none" && <Sidebar />}

        {/* ===== MAXIMIZED CONSOLE - renders standalone ===== */}
        {isConsoleMax && (
          <div className="flex-1 min-w-0 h-full">
            <ConsolePanel />
          </div>
        )}

        {/* ===== MAXIMIZED EDITOR - renders standalone ===== */}
        {isEditorMax && (
          <div className="flex-1 min-w-0 h-full relative">
            <CodeEditor />
            <MaximizeButton panel="editor" isMaximized={isEditorMax} />
          </div>
        )}

        {/* ===== MAXIMIZED PREVIEW - renders standalone ===== */}
        {isPreviewMax && (
          <div className="flex-1 min-w-0 h-full">
            <PreviewFullView previewDevice={previewDevice} isPreviewMax={isPreviewMax} />
          </div>
        )}

        {/* ===== NORMAL LAYOUT - all panels visible ===== */}
        {maximizedPanel === "none" && (
          <ResizablePanelGroup
            direction={layoutDirection}
            className="flex-1 min-w-0"
          >
            {/* Editor Group */}
            <ResizablePanel
              defaultSize={50}
              minSize={25}
              order={1}
            >
              <ResizablePanelGroup direction="vertical" className="h-full">
                {/* Editor */}
                <ResizablePanel
                  defaultSize={bottomPanelOpen ? 70 : 100}
                  minSize={30}
                >
                  <div className="relative h-full">
                    <CodeEditor />
                    {/* Maximize button overlay */}
                    <MaximizeButton panel="editor" isMaximized={isEditorMax} />
                  </div>
                </ResizablePanel>

                {/* Bottom Panel (Console) */}
                {bottomPanelOpen && (
                  <>
                    <ResizableHandle className="bg-[#252526] data-[panel-group-direction=vertical]:h-[2px] data-[panel-group-direction=vertical]:after:h-2 data-[panel-group-direction=vertical]:after:w-8 data-[panel-group-direction=vertical]:after:bg-[#4f4f4f] data-[panel-group-direction=vertical]:after:rounded-full data-[panel-group-direction=vertical]:after:-translate-y-1/2" />
                    <ResizablePanel
                      defaultSize={30}
                      minSize={15}
                      maxSize={60}
                    >
                      <ConsolePanel />
                    </ResizablePanel>
                  </>
                )}
              </ResizablePanelGroup>
            </ResizablePanel>

            <ResizableHandle
              className="bg-[#252526] data-[panel-group-direction=horizontal]:w-[2px] data-[panel-group-direction=horizontal]:after:w-2 data-[panel-group-direction=horizontal]:after:h-8 data-[panel-group-direction=horizontal]:after:bg-[#4f4f4f] data-[panel-group-direction=horizontal]:after:rounded-full data-[panel-group-direction=horizontal]:after:-translate-x-1/2"
            />

            {/* Preview Panel */}
            <ResizablePanel
              defaultSize={50}
              minSize={25}
              order={2}
            >
              <PreviewFullView previewDevice={previewDevice} isPreviewMax={false} />
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}

// Preview full/normal view component
function PreviewFullView({ previewDevice, isPreviewMax }: { previewDevice: PreviewDevice; isPreviewMax: boolean }) {
  return (
    <div className="flex flex-col h-full bg-[#1e1e1e]">
      {/* Preview Tab Header */}
      <div className="flex items-center h-[35px] bg-[#252526] border-b border-[#1e1e1e] shrink-0">
        <div className="flex items-center h-full px-3 border-t-[2px] border-t-[#007acc] bg-[#1e1e1e] text-white text-[13px]">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="mr-1.5 text-[#007acc]">
            <path d="M6.4 8L3 11.4 1.6 10l4-4 4 4L8.2 11.4 6.4 8zm3.2 0L6.4 4.6 5 6l4 4 4-4L11.8 4.6 9.6 8z" />
          </svg>
          Preview
        </div>
        <div className="flex-1" />
        {previewDevice !== "responsive" && (
          <div className="flex items-center mr-2 bg-[#094771] rounded-sm px-2 py-0.5 text-[11px] text-[#73c991] font-mono">
            {DEVICE_LABELS[previewDevice]}
          </div>
        )}
        {/* Maximize/Restore Preview */}
        <button
          onClick={() => useCodeStore.getState().setMaximizedPanel("preview")}
          className="flex items-center justify-center size-7 text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded-sm transition-colors mr-1"
          title={isPreviewMax ? "Restore" : "Maximize Preview"}
        >
          {isPreviewMax ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
        </button>
        <div className="flex items-center mr-2 bg-[#3c3c3c] rounded-sm px-2 py-0.5 text-[11px] text-[#858585] font-mono">
          localhost:3000
        </div>
      </div>

      {/* Browser chrome dots */}
      <div className="flex items-center h-[22px] px-3 bg-[#1e1e1e] border-b border-[#2d2d2d] shrink-0">
        <div className="flex gap-1.5">
          <div className="size-2 rounded-full bg-[#f44747] opacity-70" />
          <div className="size-2 rounded-full bg-[#cca700] opacity-70" />
          <div className="size-2 rounded-full bg-[#73c991] opacity-70" />
        </div>
      </div>

      {/* Preview iframe */}
      <div className="flex-1 min-h-0 overflow-auto flex justify-center">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: DEVICE_WIDTHS[previewDevice] || "100%",
            maxWidth: "100%",
            borderLeft: previewDevice !== "responsive" ? "1px solid #3c3c3c" : undefined,
            borderRight: previewDevice !== "responsive" ? "1px solid #3c3c3c" : undefined,
          }}
        >
          <PreviewPanelWithRefresh />
        </div>
      </div>
    </div>
  );
}

// Maximize button for editor
function MaximizeButton({ panel, isMaximized }: { panel: MaximizedPanel; isMaximized: boolean }) {
  return (
    <button
      onClick={() => useCodeStore.getState().setMaximizedPanel(panel)}
      className="absolute top-[70px] right-2 z-10 flex items-center justify-center size-7 bg-[#252526] border border-[#3c3c3c] text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded-sm transition-colors"
      title={isMaximized ? "Restore" : "Maximize Editor"}
    >
      {isMaximized ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
    </button>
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
