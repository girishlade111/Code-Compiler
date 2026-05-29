"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useCodeStore, type TabType } from "@/store/code-store";
import { templates } from "@/lib/templates";

export function TitleBar() {
  const { activeTab, html, css, javascript } = useCodeStore();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const FILE_NAMES: Record<TabType, string> = {
    html: "index.html",
    css: "style.css",
    javascript: "script.js",
  };

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const downloadAsZip = useCallback(() => {
    // Create combined HTML file
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Project</title>
  <style>
${css}
  </style>
</head>
<body>
${html}
  <script>
${javascript}
  </script>
</body>
</html>`;

    // Download combined HTML
    const blob = new Blob([fullHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "project.html";
    a.click();
    URL.revokeObjectURL(url);
    setOpenMenu(null);
  }, [html, css, javascript]);

  const downloadSeparate = useCallback(() => {
    const files = [
      { name: "index.html", content: html, type: "text/html" },
      { name: "style.css", content: css, type: "text/css" },
      { name: "script.js", content: javascript, type: "text/javascript" },
    ];

    files.forEach((file) => {
      const blob = new Blob([file.content], { type: file.type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
    });
    setOpenMenu(null);
  }, [html, css, javascript]);

  const downloadMarkdown = useCallback(() => {
    const md = `# My Code Project

## HTML
\`\`\`html
${html}
\`\`\`

## CSS
\`\`\`css
${css}
\`\`\`

## JavaScript
\`\`\`javascript
${javascript}
\`\`\`
`;
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "project.md";
    a.click();
    URL.revokeObjectURL(url);
    setOpenMenu(null);
  }, [html, css, javascript]);

  const copyToClipboard = useCallback(async () => {
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
${css}
  </style>
</head>
<body>
${html}
  <script>
${javascript}
  </script>
</body>
</html>`;
    await navigator.clipboard.writeText(fullHtml);
    setOpenMenu(null);
  }, [html, css, javascript]);

  const newProject = useCallback(() => {
    useCodeStore.getState().loadTemplate(templates[4]); // Blank template
    setOpenMenu(null);
  }, []);

  const loadTemplateByIndex = useCallback((index: number) => {
    useCodeStore.getState().loadTemplate(templates[index]);
    setOpenMenu(null);
  }, []);

  const menus: {
    key: string;
    label: string;
    items: {
      label: string;
      shortcut?: string;
      action: () => void;
      separator?: boolean;
      disabled?: boolean;
    }[];
  }[] = [
    {
      key: "file",
      label: "File",
      items: [
        { label: "New Project", shortcut: "Ctrl+Shift+N", action: newProject },
        { label: "Download Combined HTML", shortcut: "Ctrl+S", action: downloadAsZip, separator: true },
        { label: "Download Separate Files", action: downloadSeparate },
        { label: "Download as Markdown", action: downloadMarkdown },
        { label: "Copy All to Clipboard", shortcut: "Ctrl+Shift+C", action: copyToClipboard, separator: true },
        { label: "Load: Welcome", action: () => loadTemplateByIndex(0), separator: true },
        { label: "Load: Clock", action: () => loadTemplateByIndex(1) },
        { label: "Load: Todo App", action: () => loadTemplateByIndex(2) },
        { label: "Load: Animation", action: () => loadTemplateByIndex(3) },
        { label: "Load: Blank", action: () => loadTemplateByIndex(4) },
      ],
    },
    {
      key: "edit",
      label: "Edit",
      items: [
        { label: "Undo", shortcut: "Ctrl+Z", action: () => setOpenMenu(null), disabled: true },
        { label: "Redo", shortcut: "Ctrl+Y", action: () => setOpenMenu(null), disabled: true },
        { label: "Find", shortcut: "Ctrl+F", action: () => setOpenMenu(null), separator: true, disabled: true },
        { label: "Replace", shortcut: "Ctrl+H", action: () => setOpenMenu(null), disabled: true },
      ],
    },
    {
      key: "view",
      label: "View",
      items: [
        {
          label: "Toggle Sidebar",
          shortcut: "Ctrl+B",
          action: () => {
            useCodeStore.getState().toggleSidebar();
            setOpenMenu(null);
          },
        },
        {
          label: "Toggle Console",
          shortcut: "Ctrl+`",
          action: () => {
            useCodeStore.getState().toggleBottomPanel();
            setOpenMenu(null);
          },
        },
        {
          label: "Switch Layout",
          shortcut: "Ctrl+Shift+L",
          action: () => {
            const s = useCodeStore.getState();
            s.setLayoutDirection(s.layoutDirection === "horizontal" ? "vertical" : "horizontal");
            setOpenMenu(null);
          },
          separator: true,
        },
        {
          label: "Toggle Minimap",
          action: () => {
            const s = useCodeStore.getState();
            s.setMinimap(!s.minimap);
            setOpenMenu(null);
          },
        },
        {
          label: "Toggle Word Wrap",
          action: () => {
            const s = useCodeStore.getState();
            s.setWordWrap(!s.wordWrap);
            setOpenMenu(null);
          },
        },
      ],
    },
    {
      key: "run",
      label: "Run",
      items: [
        {
          label: "Run Code",
          shortcut: "F5",
          action: () => {
            window.dispatchEvent(new CustomEvent("run-code"));
            setOpenMenu(null);
          },
        },
        {
          label: "Toggle Auto Run",
          action: () => {
            const s = useCodeStore.getState();
            s.setAutoRun(!s.autoRun);
            setOpenMenu(null);
          },
          separator: true,
        },
        {
          label: "Clear Console",
          action: () => {
            useCodeStore.getState().clearConsole();
            setOpenMenu(null);
          },
        },
      ],
    },
    {
      key: "help",
      label: "Help",
      items: [
        { label: "Keyboard Shortcuts", action: () => setOpenMenu(null), disabled: true },
        { label: "About Code Playground", action: () => setOpenMenu(null), disabled: true },
      ],
    },
  ];

  return (
    <div className="flex items-center h-[30px] bg-[#323233] text-[#cccccc] text-[12px] shrink-0 select-none border-b border-[#252526]">
      {/* App icon */}
      <div className="flex items-center px-3 h-full">
        <div className="size-4 rounded bg-gradient-to-br from-[#007acc] to-[#0098ff] flex items-center justify-center">
          <span className="text-[7px] text-white font-bold">&lt;/&gt;</span>
        </div>
      </div>

      {/* Menu items */}
      <div ref={menuRef} className="flex items-center h-full">
        {menus.map((menu) => (
          <div key={menu.key} className="relative h-full">
            <button
              onClick={() => setOpenMenu(openMenu === menu.key ? null : menu.key)}
              className={`flex items-center h-full px-2.5 transition-colors ${
                openMenu === menu.key ? "bg-[#505050]" : "hover:bg-[#505050]"
              }`}
            >
              {menu.label}
            </button>

            {/* Dropdown */}
            {openMenu === menu.key && (
              <div className="absolute top-full left-0 z-50 min-w-[220px] bg-[#252526] border border-[#454545] shadow-lg py-1 rounded-sm">
                {menu.items.map((item, idx) => (
                  <div key={idx}>
                    {item.separator && idx > 0 && <div className="h-px bg-[#454545] my-1" />}
                    <button
                      onClick={item.action}
                      disabled={item.disabled}
                      className={`flex items-center justify-between w-full px-3 py-1 text-[12px] text-left ${
                        item.disabled
                          ? "text-[#5a5a5a] cursor-not-allowed"
                          : "text-[#cccccc] hover:bg-[#094771]"
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.shortcut && (
                        <span className="text-[#858585] ml-6 text-[11px]">{item.shortcut}</span>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Title - centered */}
      <div className="flex-1 text-center text-[#999999]">
        {FILE_NAMES[activeTab]} — Code Playground
      </div>

      {/* Window controls placeholder */}
      <div className="flex items-center h-full">
        <div className="w-[46px] h-full flex items-center justify-center hover:bg-[#3c3c3c]">
          <span className="text-[#999]">─</span>
        </div>
        <div className="w-[46px] h-full flex items-center justify-center hover:bg-[#3c3c3c]">
          <span className="text-[#999]">□</span>
        </div>
        <div className="w-[46px] h-full flex items-center justify-center hover:bg-[#e81123] hover:text-white">
          <span className="text-[#999]">✕</span>
        </div>
      </div>
    </div>
  );
}
