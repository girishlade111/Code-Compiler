"use client";

import { useCodeStore, type TabType } from "@/store/code-store";
import {
  ChevronRight,
  ChevronDown,
  FileCode2,
  FileType,
  FileJson,
  Search,
  RotateCcw,
  Columns2,
  Rows2,
  Minimize2,
  Play,
  WrapText,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { templates } from "@/lib/templates";

const FILE_MAP: Record<TabType, { name: string; icon: LucideIcon; color: string }> = {
  html: { name: "index.html", icon: FileCode2, color: "#e44d26" },
  css: { name: "style.css", icon: FileType, color: "#2965f1" },
  javascript: { name: "script.js", icon: FileJson, color: "#f7df1e" },
};

export function Sidebar() {
  const { activeActivity, activeTab, setActiveTab, sidebarOpen } = useCodeStore();

  if (!sidebarOpen) return null;

  return (
    <div className="flex flex-col w-60 bg-[#252526] border-r border-[#1e1e1e] shrink-0 overflow-hidden">
      {activeActivity === "explorer" && <ExplorerSection />}
      {activeActivity === "search" && <SearchSection />}
      {activeActivity === "run" && <RunSection />}
      {activeActivity === "extensions" && <ExtensionsSection />}
    </div>
  );
}

function ExplorerSection() {
  const { activeTab, setActiveTab } = useCodeStore();
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="flex flex-col h-full">
      {/* Section header */}
      <div className="flex items-center h-9 px-2 text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase shrink-0">
        Explorer
      </div>

      {/* Project folder */}
      <div className="flex flex-col">
        {/* Folder header */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center h-[22px] px-2 text-[13px] text-[#cccccc] hover:bg-[#2a2d2e] w-full text-left"
        >
          {expanded ? (
            <ChevronDown className="size-3.5 mr-0.5 shrink-0" />
          ) : (
            <ChevronRight className="size-3.5 mr-0.5 shrink-0" />
          )}
          <span className="ml-0.5 font-medium">my-project</span>
        </button>

        {/* Files */}
        {expanded && (
          <div className="flex flex-col">
            {(Object.keys(FILE_MAP) as TabType[]).map((key) => {
              const file = FILE_MAP[key];
              const Icon = file.icon;
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`
                    flex items-center h-[22px] pl-6 pr-2 text-[13px] w-full text-left
                    ${isActive ? "bg-[#37373d] text-white" : "text-[#cccccc] hover:bg-[#2a2d2e]"}
                  `}
                >
                  <Icon
                    className="size-4 mr-1.5 shrink-0"
                    style={{ color: file.color }}
                    strokeWidth={1.5}
                  />
                  <span className="truncate">{file.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Templates section */}
      <div className="mt-2">
        <div className="flex items-center h-9 px-2 text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase">
          Templates
        </div>
        <div className="flex flex-col">
          {templates.map((template) => (
            <TemplateItem key={template.name} template={template} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TemplateItem({ template }: { template: { name: string } }) {
  const { loadTemplate } = useCodeStore();
  return (
    <button
      onClick={() => loadTemplate(template as any)}
      className="flex items-center h-[22px] pl-4 pr-2 text-[13px] text-[#cccccc] hover:bg-[#2a2d2e] w-full text-left"
    >
      <FileCode2 className="size-3.5 mr-1.5 shrink-0 text-[#858585]" strokeWidth={1.5} />
      <span className="truncate">{template.name}</span>
    </button>
  );
}

function SearchSection() {
  const { activeTab, setActiveTab } = useCodeStore();
  const [searchTerm, setSearchTerm] = useState("");

  const files: { key: TabType; name: string }[] = [
    { key: "html", name: "index.html" },
    { key: "css", name: "style.css" },
    { key: "javascript", name: "script.js" },
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center h-9 px-2 text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase">
        Search
      </div>
      <div className="px-2 pb-2">
        <div className="flex items-center bg-[#3c3c3c] border border-[#3c3c3c] focus-within:border-[#007acc] rounded-sm px-2 py-1">
          <Search className="size-3.5 text-[#858585] mr-1.5 shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search files..."
            className="bg-transparent text-[13px] text-[#cccccc] placeholder-[#858585] outline-none w-full"
          />
        </div>
      </div>
      <div className="flex flex-col">
        {files.map((file) => (
          <button
            key={file.key}
            onClick={() => setActiveTab(file.key)}
            className={`flex items-center h-[22px] pl-4 pr-2 text-[13px] w-full text-left ${
              activeTab === file.key ? "bg-[#37373d] text-white" : "text-[#cccccc] hover:bg-[#2a2d2e]"
            }`}
          >
            <span className="truncate">{file.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function RunSection() {
  const {
    autoRun,
    setAutoRun,
    layoutDirection,
    setLayoutDirection,
    fontSize,
    setFontSize,
    wordWrap,
    setWordWrap,
    minimap,
    setMinimap,
  } = useCodeStore();

  const handleRun = () => {
    window.dispatchEvent(new CustomEvent("run-code"));
  };

  const handleReset = () => {
    loadTemplateDefault();
  };

  const loadTemplateDefault = () => {
    useCodeStore.getState().loadTemplate(templates[0]);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center h-9 px-2 text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase">
        Run and Debug
      </div>

      <div className="px-3 space-y-4">
        {/* Run button */}
        <button
          onClick={handleRun}
          className="flex items-center gap-2 w-full px-3 py-1.5 bg-[#388a34] hover:bg-[#45a040] text-white text-[13px] rounded-sm transition-colors"
        >
          <Play className="size-3.5" />
          Run Code
        </button>

        {/* Auto-run toggle */}
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-[#cccccc]">Auto Run</span>
          <button
            onClick={() => setAutoRun(!autoRun)}
            className={`
              relative w-8 h-4 rounded-full transition-colors
              ${autoRun ? "bg-[#388a34]" : "bg-[#3c3c3c]"}
            `}
          >
            <div
              className={`
                absolute top-0.5 size-3 rounded-full bg-white transition-transform
                ${autoRun ? "left-4" : "left-0.5"}
              `}
            />
          </button>
        </div>

        {/* Reset */}
        <button
          onClick={handleReset}
          className="flex items-center gap-2 w-full px-3 py-1.5 bg-[#3c3c3c] hover:bg-[#505050] text-[#cccccc] text-[13px] rounded-sm transition-colors"
        >
          <RotateCcw className="size-3.5" />
          Reset to Default
        </button>
      </div>

      <div className="h-px bg-[#3c3c3c] my-3" />

      {/* Settings */}
      <div className="px-3 space-y-3">
        <div className="text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase">
          Editor Settings
        </div>

        {/* Font Size */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-[#cccccc]">Font Size</span>
            <span className="text-[11px] text-[#858585]">{fontSize}px</span>
          </div>
          <input
            type="range"
            min={10}
            max={24}
            value={fontSize}
            onChange={(e) => setFontSize(parseInt(e.target.value))}
            className="w-full accent-[#007acc] h-1"
          />
        </div>

        {/* Word Wrap */}
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-[#cccccc] flex items-center gap-1.5">
            <WrapText className="size-3" />
            Word Wrap
          </span>
          <button
            onClick={() => setWordWrap(!wordWrap)}
            className={`
              relative w-8 h-4 rounded-full transition-colors
              ${wordWrap ? "bg-[#388a34]" : "bg-[#3c3c3c]"}
            `}
          >
            <div
              className={`
                absolute top-0.5 size-3 rounded-full bg-white transition-transform
                ${wordWrap ? "left-4" : "left-0.5"}
              `}
            />
          </button>
        </div>

        {/* Minimap */}
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-[#cccccc] flex items-center gap-1.5">
            <Minimize2 className="size-3" />
            Minimap
          </span>
          <button
            onClick={() => setMinimap(!minimap)}
            className={`
              relative w-8 h-4 rounded-full transition-colors
              ${minimap ? "bg-[#388a34]" : "bg-[#3c3c3c]"}
            `}
          >
            <div
              className={`
                absolute top-0.5 size-3 rounded-full bg-white transition-transform
                ${minimap ? "left-4" : "left-0.5"}
              `}
            />
          </button>
        </div>

        {/* Layout */}
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-[#cccccc] flex items-center gap-1.5">
            {layoutDirection === "horizontal" ? (
              <Columns2 className="size-3" />
            ) : (
              <Rows2 className="size-3" />
            )}
            Layout
          </span>
          <button
            onClick={() =>
              setLayoutDirection(
                layoutDirection === "horizontal" ? "vertical" : "horizontal"
              )
            }
            className="flex items-center gap-1 px-2 py-0.5 bg-[#3c3c3c] hover:bg-[#505050] text-[11px] text-[#cccccc] rounded-sm transition-colors"
          >
            {layoutDirection === "horizontal" ? (
              <Columns2 className="size-3" />
            ) : (
              <Rows2 className="size-3" />
            )}
            {layoutDirection === "horizontal" ? "Side" : "Stack"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ExtensionsSection() {
  const { fontSize, setFontSize, wordWrap, setWordWrap, minimap, setMinimap } = useCodeStore();

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center h-9 px-2 text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase">
        Settings
      </div>
      <div className="px-3 space-y-3">
        <div className="text-[12px] text-[#858585]">
          Configure editor preferences from the Run and Debug panel.
        </div>
        
        <div className="h-px bg-[#3c3c3c] my-2" />
        
        <div className="text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase mb-2">
          Quick Settings
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[12px] text-[#cccccc]">Font Size: {fontSize}px</span>
          <div className="flex gap-1">
            <button
              onClick={() => setFontSize(Math.max(10, fontSize - 1))}
              className="w-6 h-5 flex items-center justify-center bg-[#3c3c3c] hover:bg-[#505050] text-[#cccccc] text-xs rounded-sm"
            >
              -
            </button>
            <button
              onClick={() => setFontSize(Math.min(24, fontSize + 1))}
              className="w-6 h-5 flex items-center justify-center bg-[#3c3c3c] hover:bg-[#505050] text-[#cccccc] text-xs rounded-sm"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[12px] text-[#cccccc]">Word Wrap</span>
          <button
            onClick={() => setWordWrap(!wordWrap)}
            className={`px-2 py-0.5 text-[11px] rounded-sm transition-colors ${
              wordWrap ? "bg-[#388a34] text-white" : "bg-[#3c3c3c] text-[#858585]"
            }`}
          >
            {wordWrap ? "ON" : "OFF"}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[12px] text-[#cccccc]">Minimap</span>
          <button
            onClick={() => setMinimap(!minimap)}
            className={`px-2 py-0.5 text-[11px] rounded-sm transition-colors ${
              minimap ? "bg-[#388a34] text-white" : "bg-[#3c3c3c] text-[#858585]"
            }`}
          >
            {minimap ? "ON" : "OFF"}
          </button>
        </div>
      </div>
    </div>
  );
}
