"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useCodeStore, type AIMessage, type FollowUpQuestion, type CodeBlock, type TabType, type ToolCall, type AgentMode } from "@/store/code-store";
import {
  Sparkles,
  Code2,
  Bug,
  User,
  ChevronRight,
  Zap,
  Lightbulb,
  AlertCircle,
  ArrowDownToLine,
  Copy,
  Check,
  ArrowUp,
  RotateCcw,
  CornerDownLeft,
  Terminal,
  Wrench,
  Eye,
  Search,
  FileCode2,
  Shield,
  Gauge,
  BookOpen,
  ListTree,
  CheckCircle2,
  XCircle,
  Hammer,
  LayoutGrid,
  Play,
  ClipboardCheck,
} from "lucide-react";

// ─── Slash Commands ────────────────────────────────────────────────────
interface SlashCommand {
  command: string;
  label: string;
  description: string;
  icon: typeof Code2;
  action: string;
  needsCode: boolean;
  mode?: AgentMode;
}

const SLASH_COMMANDS: SlashCommand[] = [
  { command: "/explain", label: "/explain", description: "Explain the current code", icon: BookOpen, action: "explain", needsCode: true },
  { command: "/fix", label: "/fix", description: "Find and fix bugs", icon: Bug, action: "fix", needsCode: true, mode: "debug" },
  { command: "/review", label: "/review", description: "Review code quality", icon: Eye, action: "review", needsCode: true },
  { command: "/improve", label: "/improve", description: "Improve & refactor code", icon: Hammer, action: "improve", needsCode: true },
  { command: "/optimize", label: "/optimize", description: "Optimize performance", icon: Gauge, action: "optimize", needsCode: true },
  { command: "/document", label: "/document", description: "Add documentation", icon: FileCode2, action: "document", needsCode: true },
  { command: "/test", label: "/test", description: "Generate test cases", icon: Shield, action: "test", needsCode: true },
  { command: "/a11y", label: "/a11y", description: "Check accessibility", icon: AlertCircle, action: "a11y", needsCode: true },
  { command: "/responsive", label: "/responsive", description: "Make responsive", icon: Code2, action: "responsive", needsCode: true },
  { command: "/generate", label: "/generate", description: "Generate code from description", icon: Lightbulb, action: "generate", needsCode: false },
  { command: "/snippet", label: "/snippet", description: "Create a UI snippet", icon: Code2, action: "snippet", needsCode: false },
  { command: "/debug", label: "/debug", description: "Systematic debugging", icon: Bug, action: "debug", needsCode: true, mode: "debug" },
  { command: "/error", label: "/error", description: "Explain an error message", icon: AlertCircle, action: "explainError", needsCode: false },
  { command: "/plan", label: "/plan", description: "Plan before coding", icon: ListTree, action: "chat", needsCode: false, mode: "architect" },
  { command: "/ask", label: "/ask", description: "Ask a question (no changes)", icon: Search, action: "chat", needsCode: false, mode: "ask" },
];

// ─── Agent Mode Definitions ────────────────────────────────────────────
const AGENT_MODES: { mode: AgentMode; label: string; icon: typeof Code2; desc: string; color: string }[] = [
  { mode: "code", label: "Code", icon: Code2, desc: "Write & modify code", color: "#73c991" },
  { mode: "architect", label: "Architect", icon: ListTree, desc: "Plan before coding", color: "#e5c07b" },
  { mode: "debug", label: "Debug", icon: Bug, desc: "Find & fix bugs", color: "#f44747" },
  { mode: "ask", label: "Ask", icon: Search, desc: "Questions only", color: "#61afef" },
];

// ─── Tool Display Config ───────────────────────────────────────────────
const TOOL_DISPLAY: Record<string, { label: string; icon: typeof Code2; color: string }> = {
  write_to_editor: { label: "Write Code", icon: Hammer, color: "#73c991" },
  read_file: { label: "Read File", icon: FileCode2, color: "#73c991" },
  search_code: { label: "Search", icon: Search, color: "#e5c07b" },
  analyze_errors: { label: "Analyze Errors", icon: AlertCircle, color: "#f44747" },
  list_structure: { label: "List Structure", icon: ListTree, color: "#61afef" },
};

let followUpId = 0;

// ─── Main AI Chat Component ────────────────────────────────────────────
export function AIChatSection() {
  const {
    aiMessages, aiLoading, addAIMessage, clearAIMessages, setAiLoading,
    html, css, javascript, activeTab, setHtml, setCss, setJavascript, setActiveTab,
    aiMode, setAiMode, problems, consoleEntries,
  } = useCodeStore();

  const [input, setInput] = useState("");
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashFilter, setSlashFilter] = useState("");
  const [selectedSlashIndex, setSelectedSlashIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const slashMenuRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [aiMessages, aiLoading]);

  // Auto-resize textarea
  const adjustTextareaHeight = useCallback(() => {
    const textarea = inputRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  }, []);

  useEffect(() => { adjustTextareaHeight(); }, [input, adjustTextareaHeight]);

  // Close slash menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (slashMenuRef.current && !slashMenuRef.current.contains(e.target as Node)) {
        setShowSlashMenu(false);
      }
    };
    if (showSlashMenu) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [showSlashMenu]);

  const getCode = useCallback(() => {
    switch (activeTab) { case "html": return html; case "css": return css; case "javascript": return javascript; }
  }, [activeTab, html, css, javascript]);

  const getLanguage = useCallback(() => {
    switch (activeTab) { case "html": return "html"; case "css": return "css"; case "javascript": return "javascript"; }
  }, [activeTab]);

  // Filtered slash commands
  const filteredCommands = useMemo(() => {
    if (!slashFilter) return SLASH_COMMANDS;
    return SLASH_COMMANDS.filter(
      c => c.command.includes(slashFilter.toLowerCase()) || c.description.toLowerCase().includes(slashFilter.toLowerCase())
    );
  }, [slashFilter]);

  useEffect(() => { setSelectedSlashIndex(0); }, [slashFilter]);

  const sendToAI = async (action: string, message?: string, isFollowUp = false, overrideMode?: AgentMode) => {
    const userMessage = message || input.trim();
    if (!userMessage) return;

    const currentMode = overrideMode || aiMode;

    addAIMessage({
      role: "user",
      content: userMessage,
      action: action === "chat" || action === "followup" ? undefined : action,
      isFollowUp: action === "followup",
      mode: currentMode,
    });
    setInput("");
    setShowSlashMenu(false);
    setAiLoading(true);

    try {
      const code = getCode();
      const language = getLanguage();

      const conversationHistory = (action === "followup" || action === "chat")
        ? aiMessages.map((msg) => ({ role: msg.role, content: msg.content }))
        : [];

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          code,
          language,
          messages: [{ role: "user" as const, content: userMessage }],
          conversationHistory,
          allCode: { html, css, javascript },
          mode: currentMode,
          problems: problems.map(p => ({ type: p.type, message: p.message, source: p.source, line: p.line })),
          consoleEntries: consoleEntries.filter(e => e.type === "error" || e.type === "warn").map(e => ({ type: e.type, content: e.content })),
        }),
      });

      const data = await res.json();
      if (data.success) {
        const followUps: FollowUpQuestion[] = (data.followUpQuestions || []).map((q: string) => ({
          id: String(++followUpId), question: q,
        }));

        const codeBlocks: CodeBlock[] = (data.codeBlocks || []).map((b: { language: string; code: string; targetTab?: string; isAutoApply?: boolean }) => ({
          language: b.language, code: b.code, targetTab: b.targetTab as TabType | undefined, isAutoApply: b.isAutoApply,
        }));

        const toolCalls: ToolCall[] = (data.toolCalls || []).map((tc: { tool: string; params: Record<string, unknown>; status: string; result?: string }, i: number) => ({
          id: `tc-${Date.now()}-${i}`,
          tool: tc.tool,
          params: tc.params,
          status: tc.status as "running" | "completed" | "error",
          result: tc.result,
        }));

        addAIMessage({
          role: "assistant",
          content: data.response,
          action,
          followUpQuestions: followUps.length > 0 ? followUps : undefined,
          codeBlocks: codeBlocks.length > 0 ? codeBlocks : undefined,
          toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
          mode: currentMode,
        });

        // Auto-apply code blocks marked for auto-apply
        const autoApplyBlocks = codeBlocks.filter(b => b.isAutoApply && b.targetTab);
        for (const block of autoApplyBlocks) {
          if (block.targetTab) {
            switch (block.targetTab) {
              case "html": setHtml(block.code); break;
              case "css": setCss(block.code); break;
              case "javascript": setJavascript(block.code); break;
            }
          }
        }
      } else {
        addAIMessage({ role: "assistant", content: `⚠️ Error: ${data.error || "AI request failed"}` });
      }
    } catch {
      addAIMessage({ role: "assistant", content: "⚠️ Could not connect to AI service. Please try again." });
    } finally {
      setAiLoading(false);
    }
  };

  const handleSlashSelect = (cmd: SlashCommand) => {
    setShowSlashMenu(false);
    setSlashFilter("");
    inputRef.current?.focus();

    if (cmd.mode) setAiMode(cmd.mode);

    const needsInput = cmd.action === "generate" || cmd.action === "convert" || cmd.action === "snippet" || cmd.action === "explainError";
    if (needsInput) {
      setInput(`${cmd.command} `);
    } else {
      if (cmd.needsCode && !getCode().trim()) {
        sendToAI("chat", `${cmd.label} — (no code in active editor)`, false, cmd.mode);
      } else {
        const langLabel = activeTab === "html" ? "HTML" : activeTab === "css" ? "CSS" : "JavaScript";
        sendToAI(cmd.action, `${cmd.label} this ${langLabel} code`, false, cmd.mode);
      }
    }
  };

  const handleFollowUpClick = (question: string) => {
    if (aiLoading) return;
    sendToAI("followup", question, true);
  };

  const handleSend = () => {
    if (!input.trim() || aiLoading) return;

    const match = input.trim().match(/^\/(\w*)\s*(.*)/);
    if (match) {
      const cmdInput = match[1];
      const rest = match[2];
      const cmd = SLASH_COMMANDS.find(c => c.command === `/${cmdInput}`);
      if (cmd) {
        if (rest.trim()) {
          sendToAI(cmd.action, rest.trim(), false, cmd.mode);
        } else {
          const needsInput = cmd.action === "generate" || cmd.action === "convert" || cmd.action === "snippet" || cmd.action === "explainError";
          if (needsInput) return;
          if (cmd.needsCode && !getCode().trim()) {
            sendToAI("chat", `${cmd.label} — (no code in active editor)`, false, cmd.mode);
          } else {
            const langLabel = activeTab === "html" ? "HTML" : activeTab === "css" ? "CSS" : "JavaScript";
            sendToAI(cmd.action, `${cmd.label} this ${langLabel} code`, false, cmd.mode);
          }
        }
        return;
      }
    }
    sendToAI("chat");
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    if (value.startsWith("/") && !value.includes("\n")) {
      const parts = value.split(" ");
      if (parts.length === 1) {
        setShowSlashMenu(true);
        setSlashFilter(value.slice(1));
      } else {
        setShowSlashMenu(false);
      }
    } else {
      setShowSlashMenu(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showSlashMenu && filteredCommands.length > 0) {
      if (e.key === "ArrowDown") { e.preventDefault(); setSelectedSlashIndex(prev => Math.min(prev + 1, filteredCommands.length - 1)); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); setSelectedSlashIndex(prev => Math.max(prev - 1, 0)); return; }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); handleSlashSelect(filteredCommands[selectedSlashIndex]); return; }
      if (e.key === "Escape") { e.preventDefault(); setShowSlashMenu(false); return; }
    }
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const applyCodeBlock = (block: CodeBlock) => {
    if (!block.targetTab) return;
    switch (block.targetTab) {
      case "html": setHtml(block.code); break;
      case "css": setCss(block.code); break;
      case "javascript": setJavascript(block.code); break;
    }
    setActiveTab(block.targetTab);
  };

  const applyAllCodeBlocks = (blocks: CodeBlock[]) => {
    for (const block of blocks) {
      if (block.targetTab) {
        switch (block.targetTab) {
          case "html": setHtml(block.code); break;
          case "css": setCss(block.code); break;
          case "javascript": setJavascript(block.code); break;
        }
      }
    }
    // Switch to the first modified tab
    const firstTab = blocks.find(b => b.targetTab)?.targetTab;
    if (firstTab) setActiveTab(firstTab);
  };

  useEffect(() => { inputRef.current?.focus(); }, []);

  const lastAssistantMsg = useMemo(() =>
    [...aiMessages].reverse().find(m => m.role === "assistant"), [aiMessages]
  );
  const hasFollowUps = lastAssistantMsg?.followUpQuestions && lastAssistantMsg.followUpQuestions.length > 0;
  const isEmpty = aiMessages.length === 0 && !aiLoading;

  const currentModeDef = AGENT_MODES.find(m => m.mode === aiMode) || AGENT_MODES[0];

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e]">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between h-9 px-2 border-b border-[#3c3c3c] shrink-0">
        <div className="flex items-center gap-2">
          <div className="size-5 rounded-md bg-[#094771] flex items-center justify-center">
            <Sparkles className="size-3 text-[#73c991]" />
          </div>
          <span className="text-[11px] font-semibold text-[#cccccc]">AI Agent</span>
          {/* Mode badge */}
          <div
            className="flex items-center gap-0.5 ml-1 px-1.5 py-0.5 rounded-sm border"
            style={{
              backgroundColor: `${currentModeDef.color}15`,
              borderColor: `${currentModeDef.color}40`,
            }}
          >
            <currentModeDef.icon className="size-2.5" style={{ color: currentModeDef.color }} />
            <span className="text-[9px] font-medium" style={{ color: currentModeDef.color }}>{currentModeDef.label}</span>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          <button
            onClick={clearAIMessages}
            className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded transition-colors"
            title="New chat"
          >
            <RotateCcw className="size-2.5" />
            New
          </button>
        </div>
      </div>

      {/* ─── Mode Selector ─── */}
      <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-[#2d2d2d] shrink-0">
        {AGENT_MODES.map(({ mode, label, icon: Icon, desc, color }) => (
          <button
            key={mode}
            onClick={() => setAiMode(mode)}
            className={`flex items-center gap-1 px-2 py-1 text-[10px] font-medium rounded-sm transition-all duration-150 flex-1 justify-center ${
              aiMode === mode
                ? "border"
                : "text-[#858585] hover:text-[#cccccc] hover:bg-[#2a2d2e] border border-transparent"
            }`}
            style={aiMode === mode ? {
              backgroundColor: `${color}15`,
              borderColor: `${color}40`,
              color: color,
            } : undefined}
            title={desc}
          >
            <Icon className="size-2.5" />
            {label}
          </button>
        ))}
      </div>

      {/* ─── Messages Area ─── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto min-h-0"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#444 transparent" }}
      >
        {isEmpty ? (
          <EmptyState
            onSuggestionClick={(text) => { setInput(text); inputRef.current?.focus(); }}
            onSlashCommandClick={(cmd) => handleSlashSelect(cmd)}
            currentMode={aiMode}
          />
        ) : (
          <div className="py-2">
            {aiMessages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                onFollowUpClick={handleFollowUpClick}
                onApplyCode={applyCodeBlock}
                onApplyAll={applyAllCodeBlocks}
                aiLoading={aiLoading}
              />
            ))}

            {/* Typing indicator */}
            {aiLoading && (
              <div className="flex items-center gap-2 px-4 py-2">
                <div className="size-5 rounded-md bg-[#094771] flex items-center justify-center shrink-0">
                  <Sparkles className="size-2.5 text-[#73c991] animate-pulse" />
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="size-1 rounded-full bg-[#007acc] animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="size-1 rounded-full bg-[#007acc] animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="size-1 rounded-full bg-[#007acc] animate-bounce" style={{ animationDelay: "300ms" }} />
                  <span className="text-[10px] text-[#858585] ml-1">
                    {aiMode === "architect" ? "Analyzing..." : aiMode === "debug" ? "Investigating..." : aiMode === "ask" ? "Thinking..." : "Working..."}
                  </span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* ─── Follow-up Suggestions ─── */}
      {hasFollowUps && !aiLoading && lastAssistantMsg && (
        <div className="px-3 py-1.5 border-t border-[#3c3c3c] shrink-0">
          <div className="flex items-center gap-1 mb-1">
            <Zap className="size-2.5 text-[#cca700]" />
            <span className="text-[9px] font-semibold text-[#cca700] uppercase tracking-wider">Follow-up</span>
          </div>
          <div className="space-y-0.5">
            {lastAssistantMsg.followUpQuestions!.map((fq) => (
              <button
                key={fq.id}
                onClick={() => handleFollowUpClick(fq.question)}
                disabled={aiLoading}
                className="flex items-center gap-1.5 w-full text-left px-2 py-0.5 bg-[#1a2744] hover:bg-[#1e3a5f] border border-[#094771]/40 hover:border-[#007acc]/60 rounded-sm transition-colors group disabled:opacity-50"
              >
                <ChevronRight className="size-2.5 text-[#007acc] shrink-0 group-hover:text-[#4db8ff]" />
                <span className="text-[10px] text-[#8cc4e8] group-hover:text-white leading-3">{fq.question}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ─── Input Area ─── */}
      <div className="px-3 py-2 border-t border-[#3c3c3c] shrink-0 relative">
        {/* Slash Command Menu */}
        {showSlashMenu && filteredCommands.length > 0 && (
          <div
            ref={slashMenuRef}
            className="absolute bottom-full left-3 right-3 mb-1 bg-[#252526] border border-[#3c3c3c] rounded-lg shadow-xl overflow-hidden z-50"
          >
            <div className="px-2 py-1.5 border-b border-[#3c3c3c]">
              <span className="text-[10px] text-[#858585] font-medium">Commands</span>
            </div>
            <div className="max-h-48 overflow-y-auto py-0.5" style={{ scrollbarWidth: "thin", scrollbarColor: "#444 transparent" }}>
              {filteredCommands.map((cmd, idx) => {
                const Icon = cmd.icon;
                return (
                  <button
                    key={cmd.command}
                    onClick={() => handleSlashSelect(cmd)}
                    onMouseEnter={() => setSelectedSlashIndex(idx)}
                    className={`flex items-center gap-2.5 w-full px-3 py-1.5 text-left transition-colors ${
                      idx === selectedSlashIndex ? "bg-[#094771]" : "hover:bg-[#2a2d2e]"
                    }`}
                  >
                    <Icon className="size-3.5 shrink-0 text-[#007acc]" />
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] text-[#cccccc] font-medium">{cmd.command}</div>
                      <div className="text-[10px] text-[#858585]">{cmd.description}</div>
                    </div>
                    {cmd.mode && (
                      <span className="text-[9px] px-1 py-0.5 rounded-sm bg-[#094771]/40 text-[#007acc]">{cmd.mode}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="relative flex items-end gap-1.5">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={aiLoading ? `${currentModeDef.label} mode — working...` : `Ask ${currentModeDef.label} or type / for commands...`}
              disabled={aiLoading}
              rows={1}
              className="w-full bg-[#3c3c3c] text-[12px] text-[#cccccc] placeholder-[#858585] rounded-md px-3 py-1.5 pr-8 outline-none border border-[#3c3c3c] focus:border-[#007acc] transition-colors resize-none disabled:opacity-50 leading-4"
              style={{ maxHeight: "120px" }}
            />
            <div className="absolute right-2 bottom-1.5 text-[#858585]/40">
              <CornerDownLeft className="size-2.5" />
            </div>
          </div>
          <button
            onClick={handleSend}
            disabled={aiLoading || !input.trim()}
            className="flex items-center justify-center size-7 bg-[#007acc] hover:bg-[#1f8ad2] text-white rounded-md transition-colors disabled:opacity-50 shrink-0"
          >
            <ArrowUp className="size-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Empty State ────────────────────────────────────────────────────────
function EmptyState({
  onSuggestionClick,
  onSlashCommandClick,
  currentMode,
}: {
  onSuggestionClick: (text: string) => void;
  onSlashCommandClick: (cmd: SlashCommand) => void;
  currentMode: AgentMode;
}) {
  const [showCommands, setShowCommands] = useState(false);

  const modeConfig: Record<AgentMode, {
    suggestions: string[];
    description: string;
    capabilities: string[];
    icon: typeof Code2;
    color: string;
  }> = {
    code: {
      suggestions: ["Add a dark mode toggle button", "Make the layout responsive", "Generate a contact form", "Add smooth scroll animations"],
      description: "Writes and modifies your HTML, CSS, and JavaScript code directly",
      capabilities: ["Auto-applies code to editor", "Full project context awareness", "Multi-file code generation"],
      icon: Code2,
      color: "#73c991",
    },
    architect: {
      suggestions: ["Analyze my code structure", "Plan a redesign approach", "How should I organize the CSS?", "Plan adding a navigation system"],
      description: "Plans and designs solutions before writing any code",
      capabilities: ["Code structure analysis", "Step-by-step planning", "Trade-off evaluation"],
      icon: ListTree,
      color: "#e5c07b",
    },
    debug: {
      suggestions: ["Fix the console errors", "Why isn't the button working?", "Debug the JavaScript logic", "Check for CSS layout issues"],
      description: "Systematically finds and fixes bugs in your code",
      capabilities: ["Error analysis from console", "Root cause identification", "Auto-applies minimal fixes"],
      icon: Bug,
      color: "#f44747",
    },
    ask: {
      suggestions: ["What does this code do?", "Explain CSS grid vs flexbox", "How does event delegation work?", "What are ARIA attributes?"],
      description: "Answers questions about HTML, CSS, and JavaScript",
      capabilities: ["Code explanation", "Concept clarification", "Best practice suggestions"],
      icon: Search,
      color: "#61afef",
    },
  };

  const config = modeConfig[currentMode];
  const ModeIcon = config.icon;

  return (
    <div className="flex flex-col h-full px-4 py-6">
      {/* Hero */}
      <div className="flex flex-col items-center mb-5">
        <div
          className="size-10 rounded-xl flex items-center justify-center mb-3"
          style={{ backgroundColor: `${config.color}15`, border: `1px solid ${config.color}30` }}
        >
          <ModeIcon className="size-5" style={{ color: config.color }} />
        </div>
        <h3 className="text-[13px] font-semibold text-[#cccccc] mb-0.5">
          {AGENT_MODES.find(m => m.mode === currentMode)?.label} Mode
        </h3>
        <p className="text-[10px] text-[#858585] text-center leading-4 max-w-[200px]">
          {config.description}
        </p>
      </div>

      {/* Capabilities */}
      <div className="space-y-1 mb-4">
        <p className="text-[9px] uppercase tracking-wider text-[#858585] font-semibold mb-1.5 px-1">Capabilities</p>
        {config.capabilities.map((cap) => {
          const CapIcon = currentMode === "code" ? Play : currentMode === "architect" ? Eye : currentMode === "debug" ? Search : BookOpen;
          return (
            <div key={cap} className="flex items-center gap-2 px-2 py-1">
              <CapIcon className="size-2.5 shrink-0" style={{ color: config.color, opacity: 0.7 }} />
              <span className="text-[10px] text-[#858585]">{cap}</span>
            </div>
          );
        })}
      </div>

      {/* Mode-specific suggestions */}
      <div className="space-y-1 mb-4">
        <p className="text-[9px] uppercase tracking-wider text-[#858585] font-semibold mb-1.5 px-1">Try asking</p>
        {config.suggestions.map((text) => (
          <button
            key={text}
            onClick={() => onSuggestionClick(text)}
            className="flex items-center gap-2 w-full px-2.5 py-1.5 rounded-md text-left hover:bg-[#2a2d2e] transition-colors group"
          >
            <ChevronRight className="size-2.5 text-[#007acc]/50 group-hover:text-[#007acc] shrink-0 transition-colors" />
            <span className="text-[11px] text-[#858585] group-hover:text-[#cccccc] transition-colors">{text}</span>
          </button>
        ))}
      </div>

      {/* Slash commands */}
      <div className="mt-auto">
        <button
          onClick={() => setShowCommands(!showCommands)}
          className="flex items-center gap-1.5 w-full px-2.5 py-1.5 rounded-md text-left hover:bg-[#2a2d2e] transition-colors group"
        >
          <Terminal className="size-3 text-[#007acc]/60 group-hover:text-[#007acc] shrink-0 transition-colors" />
          <span className="text-[11px] text-[#858585] group-hover:text-[#cccccc] transition-colors">
            {showCommands ? "Hide commands" : "View all commands"}
          </span>
          <ChevronRight className={`size-2.5 text-[#858585] ml-auto transition-transform ${showCommands ? "rotate-90" : ""}`} />
        </button>

        {showCommands && (
          <div className="mt-0.5 space-y-0.5 pl-1">
            {SLASH_COMMANDS.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.command}
                  onClick={() => onSlashCommandClick(cmd)}
                  className="flex items-center gap-2 w-full px-2 py-1 rounded-md text-left hover:bg-[#2a2d2e] transition-colors group"
                >
                  <Icon className="size-3 text-[#007acc]/50 group-hover:text-[#007acc] shrink-0 transition-colors" />
                  <span className="text-[10px] text-[#73c991] font-mono">{cmd.command}</span>
                  <span className="text-[10px] text-[#858585] group-hover:text-[#aaaaaa] transition-colors">— {cmd.description}</span>
                  {cmd.mode && (
                    <span className="text-[9px] ml-auto px-1 py-0.5 rounded-sm bg-[#094771]/40 text-[#007acc]">{cmd.mode}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Message Bubble ─────────────────────────────────────────────────────
function MessageBubble({
  message,
  onFollowUpClick,
  onApplyCode,
  onApplyAll,
  aiLoading,
}: {
  message: AIMessage;
  onFollowUpClick: (question: string) => void;
  onApplyCode: (block: CodeBlock) => void;
  onApplyAll: (blocks: CodeBlock[]) => void;
  aiLoading: boolean;
}) {
  const isUser = message.role === "user";
  const [appliedBlocks, setAppliedBlocks] = useState<Set<string>>(new Set());
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [expandedBlocks, setExpandedBlocks] = useState<Set<string>>(new Set());
  const hasCodeBlocks = message.codeBlocks && message.codeBlocks.length > 0;
  const hasToolCalls = message.toolCalls && message.toolCalls.length > 0;
  const hasAutoApplied = message.codeBlocks?.some(b => b.isAutoApply);
  const manualBlocks = message.codeBlocks?.filter(b => b.targetTab && !b.isAutoApply) || [];

  const modeDef = message.mode ? AGENT_MODES.find(m => m.mode === message.mode) : null;

  const handleApply = (block: CodeBlock, blockId: string) => {
    onApplyCode(block);
    setAppliedBlocks(prev => new Set(prev).add(blockId));
  };

  const handleApplyAll = () => {
    const unapplied = manualBlocks.filter(b => !appliedBlocks.has(`${b.targetTab}-${b.code.length}`));
    onApplyAll(unapplied);
    setAppliedBlocks(prev => {
      const next = new Set(prev);
      unapplied.forEach(b => next.add(`${b.targetTab}-${b.code.length}`));
      return next;
    });
  };

  const handleCopy = async (code: string, blockId: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedBlock(blockId);
    setTimeout(() => setCopiedBlock(null), 2000);
  };

  const handleCopyMessage = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2000);
  };

  const toggleExpand = (blockId: string) => {
    setExpandedBlocks(prev => {
      const next = new Set(prev);
      if (next.has(blockId)) next.delete(blockId);
      else next.add(blockId);
      return next;
    });
  };

  if (isUser) {
    return (
      <div className="group px-4 py-1.5">
        <div className="flex gap-2 items-start">
          <div className="shrink-0 mt-0.5">
            <div className="size-5 rounded-md bg-[#3c3c3c] flex items-center justify-center">
              <User className="size-2.5 text-[#858585]" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] text-[#cccccc] leading-[1.5] break-words">{message.content}</div>
          </div>
        </div>
      </div>
    );
  }

  // Assistant message
  return (
    <div className="group">
      <div className="h-px bg-[#3c3c3c] mx-4 my-1" />
      <div className="px-4 py-2">
        <div className="flex gap-2 items-start">
          <div className="shrink-0 mt-0.5">
            <div className="size-5 rounded-md bg-[#094771] flex items-center justify-center">
              <Sparkles className="size-2.5 text-[#73c991]" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            {/* Mode badge + hover actions */}
            <div className="flex items-center gap-1.5 mb-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
              {modeDef && (
                <span
                  className="text-[9px] px-1 py-0.5 rounded-sm border flex items-center gap-0.5"
                  style={{
                    backgroundColor: `${modeDef.color}15`,
                    borderColor: `${modeDef.color}30`,
                    color: modeDef.color,
                  }}
                >
                  <modeDef.icon className="size-2" />
                  {modeDef.label}
                </span>
              )}
              <button onClick={handleCopyMessage} className="flex items-center gap-0.5 text-[10px] text-[#858585] hover:text-[#cccccc] transition-colors">
                {copiedMessage ? <Check className="size-2.5 text-[#73c991]" /> : <Copy className="size-2.5" />}
                {copiedMessage ? "Copied" : "Copy"}
              </button>
            </div>

            {/* Tool Calls Display */}
            {hasToolCalls && (
              <div className="mb-2 space-y-1">
                {message.toolCalls!.map((tc, idx) => {
                  const display = TOOL_DISPLAY[tc.tool] || { label: tc.tool, icon: Wrench, color: "#858585" };
                  const Icon = display.icon;
                  return (
                    <div
                      key={`${tc.tool}-${idx}`}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-[#2d2d2d] border border-[#3c3c3c]"
                    >
                      <Icon className="size-3 shrink-0" style={{ color: display.color }} />
                      <span className="text-[10px] font-medium" style={{ color: display.color }}>{display.label}</span>
                      <span className="text-[10px] text-[#858585] truncate flex-1">
                        {tc.tool === "write_to_editor" && `→ ${(tc.params.file as string)?.toUpperCase()} (${tc.params.content_length || (tc.params.content as string)?.length || 0} chars)`}
                        {tc.tool === "read_file" && `→ ${(tc.params.file as string)?.toUpperCase()}`}
                        {tc.tool === "search_code" && `"${tc.params.pattern as string}"`}
                        {tc.tool === "analyze_errors" && "Checking..."}
                        {tc.tool === "list_structure" && "Scanning..."}
                      </span>
                      {tc.status === "completed" && <CheckCircle2 className="size-3 text-[#73c991] shrink-0" />}
                      {tc.status === "error" && <XCircle className="size-3 text-[#f44747] shrink-0" />}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Auto-applied notification */}
            {hasAutoApplied && (
              <div className="mb-2 flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#388a34]/10 border border-[#388a34]/20">
                <ClipboardCheck className="size-3 text-[#73c991]" />
                <span className="text-[10px] text-[#73c991]">
                  Auto-applied to {message.codeBlocks!.filter(b => b.isAutoApply).map(b => b.targetTab?.toUpperCase()).join(", ")}
                </span>
              </div>
            )}

            {/* Content */}
            <div className="text-[12px] text-[#cccccc] leading-[1.6] break-words ai-message-content">
              <div
                className="[&_pre]:my-2 [&_pre]:rounded-md [&_pre]:border [&_pre]:border-[#3c3c3c] [&_pre]:bg-[#1e1e1e] [&_pre]:overflow-x-auto [&_code]:text-[11px] [&_code]:font-mono [&_p]:mb-1.5 [&_p:last-child]:mb-0 [&_h1]:text-[14px] [&_h1]:font-bold [&_h1]:text-[#e0e0e0] [&_h1]:mb-2 [&_h2]:text-[13px] [&_h2]:font-bold [&_h2]:text-[#e0e0e0] [&_h2]:mb-1.5 [&_h3]:text-[12px] [&_h3]:font-semibold [&_h3]:text-[#cccccc] [&_h3]:mb-1 [&_ul]:pl-4 [&_ol]:pl-4 [&_li]:mb-0.5 [&_li]:text-[#cccccc] [&_strong]:text-[#e0e0e0] [&_strong]:font-semibold [&_a]:text-[#3794ff] [&_a]:underline [&_a]:underline-offset-2"
                dangerouslySetInnerHTML={{ __html: formatMarkdown(message.content) }}
              />
            </div>

            {/* Code blocks with Apply buttons */}
            {manualBlocks.length > 0 && (
              <div className="mt-2 space-y-2">
                {/* Apply All button if multiple blocks */}
                {manualBlocks.length > 1 && (
                  <button
                    onClick={handleApplyAll}
                    disabled={aiLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-medium bg-[#094771] hover:bg-[#0e5a94] text-[#73c991] rounded-md transition-colors disabled:opacity-50 w-full justify-center"
                  >
                    <ArrowDownToLine className="size-3" />
                    Apply All Changes
                  </button>
                )}

                {manualBlocks.map((block, idx) => {
                  const blockId = `${message.id}-${idx}`;
                  const isApplied = appliedBlocks.has(blockId) || appliedBlocks.has(`${block.targetTab}-${block.code.length}`);
                  const isExpanded = expandedBlocks.has(blockId);
                  const langLabel = block.language?.toUpperCase() || "CODE";
                  const tabLabel = block.targetTab === "html" ? "HTML" : block.targetTab === "css" ? "CSS" : "JS";

                  return (
                    <div key={blockId} className="rounded-md border border-[#3c3c3c] bg-[#1e1e1e] overflow-hidden">
                      <div className="flex items-center justify-between px-2.5 py-1 bg-[#2d2d2d] border-b border-[#3c3c3c]">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] px-1.5 py-0.5 rounded-sm bg-[#3c3c3c] text-[#858585] font-mono font-semibold">{langLabel}</span>
                          {block.targetTab && (
                            <span className="text-[9px] text-[#858585]">→ {tabLabel}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => toggleExpand(blockId)}
                            className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded-sm transition-colors"
                          >
                            {isExpanded ? "Collapse" : "Expand"}
                          </button>
                          <button onClick={() => handleCopy(block.code, blockId)} className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded-sm transition-colors">
                            {copiedBlock === blockId ? <Check className="size-2.5 text-[#73c991]" /> : <Copy className="size-2.5" />}
                            {copiedBlock === blockId ? "Copied" : "Copy"}
                          </button>
                          {block.targetTab && (
                            <button onClick={() => handleApply(block, blockId)} disabled={aiLoading || isApplied}
                              className={`flex items-center gap-1 px-1.5 py-0.5 text-[10px] rounded-sm transition-colors ${
                                isApplied ? "bg-[#388a34]/30 text-[#73c991]" : "bg-[#094771] text-[#73c991] hover:bg-[#0e5a94]"
                              } disabled:opacity-50`}
                            >
                              <ArrowDownToLine className="size-2.5" />
                              {isApplied ? `Applied to ${tabLabel}` : `Apply to ${tabLabel}`}
                            </button>
                          )}
                        </div>
                      </div>
                      <div className={`px-3 py-2 overflow-hidden relative ${isExpanded ? "max-h-[400px] overflow-y-auto" : "max-h-24"}`}>
                        <pre className="text-[10px] font-mono text-[#858585] leading-4 whitespace-pre-wrap break-all">{isExpanded ? block.code : block.code.slice(0, 500)}</pre>
                        {!isExpanded && block.code.length > 500 && <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-[#1e1e1e] to-transparent" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Inline follow-up questions */}
            {message.followUpQuestions && message.followUpQuestions.length > 0 && (
              <div className="mt-2">
                <div className="space-y-0.5">
                  {message.followUpQuestions.map((fq) => (
                    <button key={fq.id} onClick={() => onFollowUpClick(fq.question)} disabled={aiLoading}
                      className="flex items-center gap-1.5 w-full text-left px-2 py-0.5 bg-[#1a2744]/50 hover:bg-[#1e3a5f] border border-[#094771]/20 hover:border-[#007acc]/40 rounded-sm transition-colors group disabled:opacity-50"
                    >
                      <ChevronRight className="size-2 text-[#007acc] shrink-0" />
                      <span className="text-[10px] text-[#8cc4e8] group-hover:text-white leading-3">{fq.question}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Markdown to HTML ───────────────────────────────────────────────────
function formatMarkdown(text: string): string {
  return text
    .replace(/```(\w+)?\n([\s\S]*?)```/g, (_match, lang, code) => {
      return `<pre><code class="language-${lang || "text"}">${escapeHtml(code.trim())}</code></pre>`;
    })
    .replace(/`([^`]+)`/g, '<code class="bg-[#2d2d2d] px-1 rounded text-[11px] text-[#ce9178] font-mono">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    .replace(/\n/g, '<br/>');
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
