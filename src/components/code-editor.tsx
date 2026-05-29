"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { useCodeStore, type TabType } from "@/store/code-store";
import {
  FileCode2,
  FileType,
  FileJson,
  X,
  type LucideIcon,
} from "lucide-react";

const LANGUAGE_MAP: Record<TabType, string> = {
  html: "html",
  css: "css",
  javascript: "javascript",
};

const FILE_INFO: Record<TabType, { name: string; icon: LucideIcon; color: string }> = {
  html: { name: "index.html", icon: FileCode2, color: "#e44d26" },
  css: { name: "style.css", icon: FileType, color: "#2965f1" },
  javascript: { name: "script.js", icon: FileJson, color: "#f7df1e" },
};

const BREADCRUMB_MAP: Record<TabType, string> = {
  html: "my-project > index.html",
  css: "my-project > style.css",
  javascript: "my-project > script.js",
};

const FONT_FAMILY_MAP: Record<string, string> = {
  "Geist Mono": "'Geist Mono', 'Fira Code', Consolas, monospace",
  "Fira Code": "'Fira Code', Consolas, monospace",
  "Cascadia Code": "'Cascadia Code', Consolas, monospace",
  "JetBrains Mono": "'JetBrains Mono', Consolas, monospace",
  "Source Code Pro": "'Source Code Pro', Consolas, monospace",
  Consolas: "Consolas, 'Courier New', monospace",
  "Courier New": "'Courier New', monospace",
  monospace: "monospace",
};

export function CodeEditor() {
  const {
    activeTab,
    setActiveTab,
    html,
    css,
    javascript,
    setHtml,
    setCss,
    setJavascript,
    fontSize,
    fontFamily,
    tabSize,
    wordWrap,
    minimap,
    lineNumbers,
    renderWhitespace,
    cursorStyle,
    cursorBlinking,
    bracketPairColorization,
    smoothScrolling,
    autoClosingBrackets,
    autoIndent,
    formatOnPaste,
    fontLigatures,
    editorTheme,
    showLineHighlight,
  } = useCodeStore();

  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const [isEditorReady, setIsEditorReady] = useState(false);

  const getCode = useCallback(() => {
    switch (activeTab) {
      case "html":
        return html;
      case "css":
        return css;
      case "javascript":
        return javascript;
    }
  }, [activeTab, html, css, javascript]);

  const setCode = useCallback(
    (value: string | undefined) => {
      const val = value ?? "";
      switch (activeTab) {
        case "html":
          setHtml(val);
          break;
        case "css":
          setCss(val);
          break;
        case "javascript":
          setJavascript(val);
          break;
      }
    },
    [activeTab, setHtml, setCss, setJavascript]
  );

  const handleEditorMount: OnMount = useCallback((editor) => {
    editorRef.current = editor;
    setIsEditorReady(true);
    editor.focus();
  }, []);

  // Update editor model when tab changes
  useEffect(() => {
    if (editorRef.current && isEditorReady) {
      const model = editorRef.current.getModel();
      if (model) {
        const lang = LANGUAGE_MAP[activeTab];
        import("monaco-editor").then((monaco) => {
          monaco.editor.setModelLanguage(model, lang);
        });
      }
      editorRef.current.focus();
    }
  }, [activeTab, isEditorReady]);

  const tabs: TabType[] = ["html", "css", "javascript"];

  const resolvedFontFamily = FONT_FAMILY_MAP[fontFamily] || FONT_FAMILY_MAP["Geist Mono"];

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[#1e1e1e]">
      {/* VS Code-style Tabs */}
      <div className="flex items-center h-[35px] bg-[#252526] shrink-0 overflow-x-auto">
        {tabs.map((key) => {
          const file = FILE_INFO[key];
          const Icon = file.icon;
          const isActive = activeTab === key;
          return (
            <div
              key={key}
              className={`
                group flex items-center h-full px-3 cursor-pointer border-r border-[#252526] min-w-0
                ${
                  isActive
                    ? "bg-[#1e1e1e] text-white border-t-[2px] border-t-[#007acc]"
                    : "bg-[#2d2d2d] text-[#969696] hover:bg-[#2d2d2d] border-t-[2px] border-t-transparent"
                }
              `}
              onClick={() => setActiveTab(key)}
            >
              <Icon
                className="size-3.5 mr-1.5 shrink-0"
                style={{ color: file.color }}
                strokeWidth={1.5}
              />
              <span className="text-[13px] whitespace-nowrap truncate">{file.name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (isActive) {
                    const otherTabs = tabs.filter((t) => t !== key);
                    if (otherTabs.length > 0) setActiveTab(otherTabs[0]);
                  }
                }}
                className="ml-2 opacity-0 group-hover:opacity-100 hover:bg-[#3c3c3c] rounded-sm p-0.5 transition-opacity"
                title="Close"
              >
                <X className="size-3" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Breadcrumbs */}
      <div className="flex items-center h-[22px] px-3 bg-[#1e1e1e] border-b border-[#2d2d2d] shrink-0">
        <span className="text-[12px] text-[#858585]">
          {BREADCRUMB_MAP[activeTab]}
        </span>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 min-h-0">
        <Editor
          key={activeTab}
          height="100%"
          language={LANGUAGE_MAP[activeTab]}
          value={getCode()}
          onChange={(value) => setCode(value)}
          onMount={handleEditorMount}
          theme={editorTheme}
          options={{
            fontSize,
            fontFamily: resolvedFontFamily,
            fontLigatures,
            minimap: { enabled: minimap, scale: 1, showSlider: "mouseover" },
            scrollBeyondLastLine: false,
            wordWrap: wordWrap ? "on" : "off",
            automaticLayout: true,
            tabSize,
            padding: { top: 8 },
            lineNumbers,
            renderLineHighlight: showLineHighlight ? "all" : "none",
            bracketPairColorization: { enabled: bracketPairColorization },
            smoothScrolling,
            cursorBlinking,
            cursorStyle,
            cursorSmoothCaretAnimation: cursorBlinking === "smooth" ? "on" : "off",
            formatOnPaste,
            autoClosingBrackets: autoClosingBrackets ? "always" : "never",
            autoIndent: autoIndent ? "full" : "none",
            suggestOnTriggerCharacters: true,
            quickSuggestions: true,
            folding: true,
            foldingHighlight: true,
            links: true,
            colorDecorators: true,
            overviewRulerBorder: false,
            hideCursorInOverviewRuler: true,
            renderWhitespace,
            guides: {
              bracketPairs: bracketPairColorization,
              indentation: true,
            },
          }}
          loading={
            <div className="flex items-center justify-center h-full bg-[#1e1e1e] text-[#858585]">
              <div className="flex items-center gap-2">
                <div className="animate-spin h-4 w-4 border-2 border-[#858585] border-t-transparent rounded-full" />
                Loading editor...
              </div>
            </div>
          }
        />
      </div>
    </div>
  );
}
