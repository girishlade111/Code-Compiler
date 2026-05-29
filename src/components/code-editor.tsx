"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { useCodeStore, type TabType } from "@/store/code-store";

const LANGUAGE_MAP: Record<TabType, string> = {
  html: "html",
  css: "css",
  javascript: "javascript",
};

const TAB_ICONS: Record<TabType, string> = {
  html: "🌐",
  css: "🎨",
  javascript: "⚡",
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
    autoRun,
    fontSize,
    wordWrap,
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

  const tabs: { key: TabType; label: string }[] = [
    { key: "html", label: "HTML" },
    { key: "css", label: "CSS" },
    { key: "javascript", label: "JavaScript" },
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Tab Bar */}
      <div className="flex items-center border-b border-border bg-muted/30 shrink-0">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`
              flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors
              border-b-2 relative
              ${
                activeTab === tab.key
                  ? "border-primary text-foreground bg-background"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }
            `}
          >
            <span className="text-xs">{TAB_ICONS[tab.key]}</span>
            {tab.label}
          </button>
        ))}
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
          theme="vs-dark"
          options={{
            fontSize,
            fontFamily: "'Geist Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
            fontLigatures: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: wordWrap ? "on" : "off",
            automaticLayout: true,
            tabSize: 2,
            padding: { top: 12 },
            lineNumbers: "on",
            renderLineHighlight: "all",
            bracketPairColorization: { enabled: true },
            smoothScrolling: true,
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            formatOnPaste: true,
            suggestOnTriggerCharacters: true,
            quickSuggestions: true,
            folding: true,
            foldingHighlight: true,
            links: true,
            colorDecorators: true,
          }}
          loading={
            <div className="flex items-center justify-center h-full bg-[#1e1e1e] text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="animate-spin h-4 w-4 border-2 border-muted-foreground border-t-transparent rounded-full" />
                Loading editor...
              </div>
            </div>
          }
        />
      </div>
    </div>
  );
}
