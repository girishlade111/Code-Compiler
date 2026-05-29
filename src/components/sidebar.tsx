"use client";

import { useCodeStore, type TabType, type CursorStyle, type CursorBlinking, type LineNumbersType, type RenderWhitespace, type EditorTheme, type ConsoleFilter, type PreviewDevice } from "@/store/code-store";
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
  Monitor,
  Smartphone,
  Tablet,
  MonitorDot,
  Eraser,
  Filter,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { templates } from "@/lib/templates";
import { AIChatSection } from "@/components/ai-chat";

const FILE_MAP: Record<TabType, { name: string; icon: LucideIcon; color: string }> = {
  html: { name: "index.html", icon: FileCode2, color: "#e44d26" },
  css: { name: "style.css", icon: FileType, color: "#2965f1" },
  javascript: { name: "script.js", icon: FileJson, color: "#f7df1e" },
};

export function Sidebar() {
  const { activeActivity, sidebarOpen } = useCodeStore();

  if (!sidebarOpen) return null;

  return (
    <div className="flex flex-col w-60 bg-[#252526] border-r border-[#1e1e1e] shrink-0 overflow-hidden">
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin", scrollbarColor: "#444 transparent" }}>
        {activeActivity === "explorer" && <ExplorerSection />}
        {activeActivity === "search" && <SearchSection />}
        {activeActivity === "run" && <RunSection />}
        {activeActivity === "ai" && <AIChatSection />}
        {activeActivity === "extensions" && <ExtensionsSection />}
      </div>
    </div>
  );
}

// ─── Toggle Switch ────────────────────────────────────────────────
function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={`relative w-8 h-4 rounded-full transition-colors ${checked ? "bg-[#388a34]" : "bg-[#3c3c3c]"}`}
    >
      <div
        className={`absolute top-0.5 size-3 rounded-full bg-white transition-transform ${checked ? "left-4" : "left-0.5"}`}
      />
    </button>
  );
}

// ─── Section Header ────────────────────────────────────────────────
function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center h-9 px-2 text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase shrink-0">
      {children}
    </div>
  );
}

// ─── Divider ────────────────────────────────────────────────────────
function Divider() {
  return <div className="h-px bg-[#3c3c3c] my-3" />;
}

// ─── Select Dropdown ────────────────────────────────────────────────
function SelectOption<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (val: T) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[12px] text-[#cccccc]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="bg-[#3c3c3c] text-[11px] text-[#cccccc] border border-[#3c3c3c] hover:border-[#007acc] focus:border-[#007acc] rounded-sm px-1.5 py-0.5 outline-none cursor-pointer appearance-none min-w-[80px] text-right"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' fill='%23858585' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10z'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 4px center",
          paddingRight: 16,
        }}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// ─── Slider ────────────────────────────────────────────────────────
function SliderOption({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[12px] text-[#cccccc]">{label}</span>
        <span className="text-[11px] text-[#858585]">{value}{unit || "px"}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full accent-[#007acc] h-1"
      />
    </div>
  );
}

// ─── Toggle Row ────────────────────────────────────────────────────────
function ToggleRow({
  label,
  icon: Icon,
  checked,
  onChange,
}: {
  label: string;
  icon?: LucideIcon;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[12px] text-[#cccccc] flex items-center gap-1.5">
        {Icon && <Icon className="size-3" />}
        {label}
      </span>
      <ToggleSwitch checked={checked} onChange={onChange} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// EXPLORER SECTION
// ════════════════════════════════════════════════════════════════════
function ExplorerSection() {
  const { activeTab, setActiveTab } = useCodeStore();
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="flex flex-col">
      <SectionHeader>Explorer</SectionHeader>

      {/* Project folder */}
      <div className="flex flex-col">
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
                  className={`flex items-center h-[22px] pl-6 pr-2 text-[13px] w-full text-left ${
                    isActive ? "bg-[#37373d] text-white" : "text-[#cccccc] hover:bg-[#2a2d2e]"
                  }`}
                >
                  <Icon className="size-4 mr-1.5 shrink-0" style={{ color: file.color }} strokeWidth={1.5} />
                  <span className="truncate">{file.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Templates section */}
      <div className="mt-2">
        <SectionHeader>Templates</SectionHeader>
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

// ════════════════════════════════════════════════════════════════════
// SEARCH SECTION
// ════════════════════════════════════════════════════════════════════
function SearchSection() {
  const { activeTab, setActiveTab } = useCodeStore();
  const [searchTerm, setSearchTerm] = useState("");

  const files: { key: TabType; name: string }[] = [
    { key: "html", name: "index.html" },
    { key: "css", name: "style.css" },
    { key: "javascript", name: "script.js" },
  ];

  return (
    <div className="flex flex-col">
      <SectionHeader>Search</SectionHeader>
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

// ════════════════════════════════════════════════════════════════════
// RUN AND DEBUG SECTION
// ════════════════════════════════════════════════════════════════════
function RunSection() {
  const {
    autoRun,
    setAutoRun,
    debounceDelay,
    setDebounceDelay,
    clearConsoleOnRun,
    setClearConsoleOnRun,
    consoleFilter,
    setConsoleFilter,
    previewDevice,
    setPreviewDevice,
    showLineHighlight,
    setShowLineHighlight,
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
    useCodeStore.getState().loadTemplate(templates[0]);
  };

  return (
    <div className="flex flex-col">
      <SectionHeader>Run and Debug</SectionHeader>

      <div className="px-3 space-y-3">
        {/* Run button */}
        <button
          onClick={handleRun}
          className="flex items-center justify-center gap-2 w-full px-3 py-1.5 bg-[#388a34] hover:bg-[#45a040] text-white text-[13px] rounded-sm transition-colors"
        >
          <Play className="size-3.5" />
          Run Code
        </button>

        {/* Auto-run */}
        <ToggleRow label="Auto Run" checked={autoRun} onChange={() => setAutoRun(!autoRun)} />

        {/* Debounce Delay */}
        {autoRun && (
          <SliderOption
            label="Delay"
            value={debounceDelay}
            min={200}
            max={2000}
            unit="ms"
            onChange={setDebounceDelay}
          />
        )}

        {/* Clear Console on Run */}
        <ToggleRow label="Clear on Run" icon={Eraser} checked={clearConsoleOnRun} onChange={() => setClearConsoleOnRun(!clearConsoleOnRun)} />

        {/* Console Filter */}
        <SelectOption<ConsoleFilter>
          label="Console Filter"
          value={consoleFilter}
          options={[
            { value: "all", label: "All" },
            { value: "errors", label: "Errors" },
            { value: "warnings", label: "Warnings" },
            { value: "info", label: "Info" },
          ]}
          onChange={setConsoleFilter}
        />

        <Divider />

        {/* Preview Device */}
        <div className="text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase">
          Preview Device
        </div>
        <div className="grid grid-cols-4 gap-1">
          {([
            { key: "responsive" as PreviewDevice, icon: Monitor, label: "Auto" },
            { key: "mobile" as PreviewDevice, icon: Smartphone, label: "Mobile" },
            { key: "tablet" as PreviewDevice, icon: Tablet, label: "Tablet" },
            { key: "desktop" as PreviewDevice, icon: MonitorDot, label: "Desktop" },
          ]).map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setPreviewDevice(key)}
              className={`flex flex-col items-center gap-0.5 py-1.5 rounded-sm text-[10px] transition-colors ${
                previewDevice === key
                  ? "bg-[#094771] text-white border border-[#007acc]"
                  : "bg-[#3c3c3c] text-[#858585] border border-transparent hover:bg-[#505050] hover:text-[#cccccc]"
              }`}
            >
              <Icon className="size-3.5" />
              {label}
            </button>
          ))}
        </div>

        <Divider />

        {/* Quick Editor Settings */}
        <div className="text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase">
          Quick Settings
        </div>

        <SliderOption label="Font Size" value={fontSize} min={10} max={24} onChange={setFontSize} />
        <ToggleRow label="Word Wrap" icon={WrapText} checked={wordWrap} onChange={() => setWordWrap(!wordWrap)} />
        <ToggleRow label="Minimap" icon={Minimize2} checked={minimap} onChange={() => setMinimap(!minimap)} />
        <ToggleRow label="Line Highlight" checked={showLineHighlight} onChange={() => setShowLineHighlight(!showLineHighlight)} />

        {/* Layout */}
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-[#cccccc] flex items-center gap-1.5">
            {layoutDirection === "horizontal" ? <Columns2 className="size-3" /> : <Rows2 className="size-3" />}
            Layout
          </span>
          <button
            onClick={() => setLayoutDirection(layoutDirection === "horizontal" ? "vertical" : "horizontal")}
            className="flex items-center gap-1 px-2 py-0.5 bg-[#3c3c3c] hover:bg-[#505050] text-[11px] text-[#cccccc] rounded-sm transition-colors"
          >
            {layoutDirection === "horizontal" ? <Columns2 className="size-3" /> : <Rows2 className="size-3" />}
            {layoutDirection === "horizontal" ? "Side" : "Stack"}
          </button>
        </div>

        <Divider />

        {/* Reset */}
        <button
          onClick={handleReset}
          className="flex items-center justify-center gap-2 w-full px-3 py-1.5 bg-[#3c3c3c] hover:bg-[#505050] text-[#cccccc] text-[13px] rounded-sm transition-colors"
        >
          <RotateCcw className="size-3.5" />
          Reset to Default
        </button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// EXTENSIONS / SETTINGS SECTION
// ════════════════════════════════════════════════════════════════════
function ExtensionsSection() {
  const {
    fontSize,
    setFontSize,
    fontFamily,
    setFontFamily,
    tabSize,
    setTabSize,
    wordWrap,
    setWordWrap,
    minimap,
    setMinimap,
    lineNumbers,
    setLineNumbers,
    renderWhitespace,
    setRenderWhitespace,
    cursorStyle,
    setCursorStyle,
    cursorBlinking,
    setCursorBlinking,
    bracketPairColorization,
    setBracketPairColorization,
    smoothScrolling,
    setSmoothScrolling,
    autoClosingBrackets,
    setAutoClosingBrackets,
    autoIndent,
    setAutoIndent,
    formatOnPaste,
    setFormatOnPaste,
    fontLigatures,
    setFontLigatures,
    editorTheme,
    setEditorTheme,
    showLineHighlight,
    setShowLineHighlight,
  } = useCodeStore();

  const fontFamilies = [
    { value: "Geist Mono", label: "Geist Mono" },
    { value: "Fira Code", label: "Fira Code" },
    { value: "Cascadia Code", label: "Cascadia Code" },
    { value: "JetBrains Mono", label: "JetBrains Mono" },
    { value: "Source Code Pro", label: "Source Code Pro" },
    { value: "Consolas", label: "Consolas" },
    { value: "Courier New", label: "Courier New" },
    { value: "monospace", label: "Monospace" },
  ];

  return (
    <div className="flex flex-col">
      <SectionHeader>Settings</SectionHeader>

      <div className="px-3 space-y-3">
        {/* ─── Appearance ──────────────────────── */}
        <div className="text-[11px] font-semibold tracking-wider text-[#007acc] uppercase">
          Appearance
        </div>

        <SelectOption<EditorTheme>
          label="Theme"
          value={editorTheme}
          options={[
            { value: "vs-dark", label: "Dark+" },
            { value: "vs", label: "Light+" },
            { value: "hc-black", label: "High Contrast" },
          ]}
          onChange={setEditorTheme}
        />

        <SelectOption<typeof fontFamily>
          label="Font Family"
          value={fontFamily}
          options={fontFamilies}
          onChange={setFontFamily}
        />

        <SliderOption label="Font Size" value={fontSize} min={10} max={24} onChange={setFontSize} />

        <SliderOption label="Tab Size" value={tabSize} min={1} max={8} onChange={setTabSize} />

        <Divider />

        {/* ─── Editor ──────────────────────── */}
        <div className="text-[11px] font-semibold tracking-wider text-[#007acc] uppercase">
          Editor
        </div>

        <ToggleRow label="Word Wrap" icon={WrapText} checked={wordWrap} onChange={() => setWordWrap(!wordWrap)} />
        <ToggleRow label="Minimap" icon={Minimize2} checked={minimap} onChange={() => setMinimap(!minimap)} />
        <ToggleRow label="Line Highlight" checked={showLineHighlight} onChange={() => setShowLineHighlight(!showLineHighlight)} />
        <ToggleRow label="Font Ligatures" checked={fontLigatures} onChange={() => setFontLigatures(!fontLigatures)} />
        <ToggleRow label="Bracket Pair Color" checked={bracketPairColorization} onChange={() => setBracketPairColorization(!bracketPairColorization)} />
        <ToggleRow label="Auto Closing Brackets" checked={autoClosingBrackets} onChange={() => setAutoClosingBrackets(!autoClosingBrackets)} />
        <ToggleRow label="Auto Indent" checked={autoIndent} onChange={() => setAutoIndent(!autoIndent)} />
        <ToggleRow label="Format on Paste" checked={formatOnPaste} onChange={() => setFormatOnPaste(!formatOnPaste)} />
        <ToggleRow label="Smooth Scrolling" checked={smoothScrolling} onChange={() => setSmoothScrolling(!smoothScrolling)} />

        <Divider />

        {/* ─── Line Numbers ──────────────────────── */}
        <div className="text-[11px] font-semibold tracking-wider text-[#007acc] uppercase">
          Line Numbers
        </div>

        <SelectOption<LineNumbersType>
          label="Display"
          value={lineNumbers}
          options={[
            { value: "on", label: "On" },
            { value: "off", label: "Off" },
            { value: "relative", label: "Relative" },
            { value: "interval", label: "Interval" },
          ]}
          onChange={setLineNumbers}
        />

        <SelectOption<RenderWhitespace>
          label="Whitespace"
          value={renderWhitespace}
          options={[
            { value: "none", label: "None" },
            { value: "boundary", label: "Boundary" },
            { value: "selection", label: "Selection" },
            { value: "trailing", label: "Trailing" },
            { value: "all", label: "All" },
          ]}
          onChange={setRenderWhitespace}
        />

        <Divider />

        {/* ─── Cursor ──────────────────────── */}
        <div className="text-[11px] font-semibold tracking-wider text-[#007acc] uppercase">
          Cursor
        </div>

        <SelectOption<CursorStyle>
          label="Style"
          value={cursorStyle}
          options={[
            { value: "line", label: "Line" },
            { value: "block", label: "Block" },
            { value: "underline", label: "Underline" },
            { value: "line-thin", label: "Line Thin" },
            { value: "block-outline", label: "Block Outline" },
            { value: "underline-thin", label: "Underline Thin" },
          ]}
          onChange={setCursorStyle}
        />

        <SelectOption<CursorBlinking>
          label="Blinking"
          value={cursorBlinking}
          options={[
            { value: "blink", label: "Blink" },
            { value: "smooth", label: "Smooth" },
            { value: "phase", label: "Phase" },
            { value: "expand", label: "Expand" },
            { value: "solid", label: "Solid" },
          ]}
          onChange={setCursorBlinking}
        />
      </div>
    </div>
  );
}
