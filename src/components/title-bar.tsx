"use client";

import { useCodeStore, type TabType } from "@/store/code-store";
import { templates } from "@/lib/templates";

export function TitleBar() {
  const { activeTab, loadTemplate } = useCodeStore();

  const FILE_NAMES: Record<TabType, string> = {
    html: "index.html",
    css: "style.css",
    javascript: "script.js",
  };

  return (
    <div className="flex items-center h-[30px] bg-[#323233] text-[#cccccc] text-[12px] shrink-0 select-none border-b border-[#252526]">
      {/* App icon */}
      <div className="flex items-center px-3 h-full">
        <div className="size-4 rounded bg-gradient-to-br from-[#007acc] to-[#0098ff] flex items-center justify-center">
          <span className="text-[7px] text-white font-bold">&lt;/&gt;</span>
        </div>
      </div>

      {/* Menu items */}
      <div className="flex items-center h-full">
        <MenuBarItem>File</MenuBarItem>
        <MenuBarItem>Edit</MenuBarItem>
        <MenuBarItem>View</MenuBarItem>
        <MenuBarItem>Run</MenuBarItem>
        <MenuBarItem>Help</MenuBarItem>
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

function MenuBarItem({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center h-full px-2.5 hover:bg-[#505050] cursor-default transition-colors">
      {children}
    </div>
  );
}
