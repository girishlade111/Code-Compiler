"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useCodeStore, type AIMessage, type FollowUpQuestion, type CodeBlock, type TabType } from "@/store/code-store";
import {
  Sparkles,
  Code2,
  Bug,
  MessageSquare,
  Wand2,
  User,
  MessageCircle,
  ChevronRight,
  Zap,
  Play,
  Wrench,
  Accessibility,
  Smartphone,
  FileText,
  TestTube2,
  Layout,
  AlertCircle,
  ArrowDownToLine,
  Copy,
  Check,
  Lightbulb,
  Palette,
  Pencil,
  ArrowUp,
  Trash2,
  CornerDownLeft,
  X,
  RotateCcw,
  Search,
  Shield,
  Gauge,
  BookOpen,
  Terminal,
} from "lucide-react";

// ─── Slash Commands ────────────────────────────────────────────────────
interface SlashCommand {
  command: string;
  label: string;
  description: string;
  icon: typeof Code2;
  action: string;
  needsCode: boolean;
}

const SLASH_COMMANDS: SlashCommand[] = [
  { command: "/explain", label: "/explain", description: "Explain the current code", icon: Code2, action: "explain", needsCode: true },
  { command: "/fix", label: "/fix", description: "Find and fix bugs", icon: Bug, action: "fix", needsCode: true },
  { command: "/review", label: "/review", description: "Review code quality", icon: MessageSquare, action: "review", needsCode: true },
  { command: "/improve", label: "/improve", description: "Improve & refactor code", icon: Wand2, action: "improve", needsCode: true },
  { command: "/optimize", label: "/optimize", description: "Optimize performance", icon: Gauge, action: "optimize", needsCode: true },
  { command: "/document", label: "/document", description: "Add documentation", icon: BookOpen, action: "document", needsCode: true },
  { command: "/test", label: "/test", description: "Generate test cases", icon: TestTube2, action: "test", needsCode: true },
  { command: "/a11y", label: "/a11y", description: "Check accessibility", icon: Accessibility, action: "a11y", needsCode: true },
  { command: "/responsive", label: "/responsive", description: "Make responsive", icon: Smartphone, action: "responsive", needsCode: true },
  { command: "/generate", label: "/generate", description: "Generate code from description", icon: Lightbulb, action: "generate", needsCode: false },
  { command: "/snippet", label: "/snippet", description: "Create a UI snippet", icon: Layout, action: "snippet", needsCode: false },
  { command: "/convert", label: "/convert", description: "Convert code format", icon: Terminal, action: "convert", needsCode: true },
  { command: "/debug", label: "/debug", description: "Debug issues in code", icon: Wrench, action: "debug", needsCode: true },
  { command: "/style", label: "/style", description: "Beautify & style UI", icon: Palette, action: "snippet", needsCode: true },
  { command: "/error", label: "/error", description: "Explain an error message", icon: AlertCircle, action: "explainError", needsCode: false },
];

let followUpId = 0;

// ─── Main AI Chat Component ────────────────────────────────────────────
export function AIChatSection() {
  const {
    aiMessages, aiLoading, addAIMessage, clearAIMessages, setAiLoading,
    html, css, javascript, activeTab, setHtml, setCss, setJavascript, setActiveTab,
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

  useEffect(() => {
    adjustTextareaHeight();
  }, [input, adjustTextareaHeight]);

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
    switch (activeTab) {
      case "html": return html;
      case "css": return css;
      case "javascript": return javascript;
    }
  }, [activeTab, html, css, javascript]);

  const getLanguage = useCallback(() => {
    switch (activeTab) {
      case "html": return "HTML";
      case "css": return "CSS";
      case "javascript": return "JavaScript";
    }
  }, [activeTab]);

  // Filtered slash commands
  const filteredCommands = useMemo(() => {
    if (!slashFilter) return SLASH_COMMANDS;
    return SLASH_COMMANDS.filter(
      c => c.command.includes(slashFilter.toLowerCase()) ||
           c.description.toLowerCase().includes(slashFilter.toLowerCase())
    );
  }, [slashFilter]);

  // Reset selected index when filter changes
  useEffect(() => {
    setSelectedSlashIndex(0);
  }, [slashFilter]);

  const sendToAI = async (action: string, message?: string, isFollowUp = false) => {
    const userMessage = message || input.trim();
    if (!userMessage) return;

    // Determine if this action needs code context
    const slashCmd = SLASH_COMMANDS.find(c => c.action === action);
    const needsCode = slashCmd?.needsCode ?? true;
    const needsInput = action === "generate" || action === "addFeature" || action === "convert" || action === "snippet" || action === "explainError" || action === "chat" || action === "followup";

    // Add user message
    addAIMessage({
      role: "user",
      content: userMessage,
      action: action === "chat" || action === "followup" ? undefined : action,
      isFollowUp: action === "followup",
    });
    setInput("");
    setShowSlashMenu(false);

    setAiLoading(true);

    try {
      const code = needsCode ? getCode() : "";
      const language = needsCode ? getLanguage() : "";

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
          messages: needsInput ? [{ role: "user", content: userMessage }] : [],
          conversationHistory,
          allCode: { html, css, javascript },
        }),
      });

      const data = await res.json();
      if (data.success) {
        const followUps: FollowUpQuestion[] = (data.followUpQuestions || []).map((q: string) => ({
          id: String(++followUpId),
          question: q,
        }));

        const codeBlocks: CodeBlock[] = (data.codeBlocks || []).map((b: { language: string; code: string; targetTab?: string }) => ({
          language: b.language,
          code: b.code,
          targetTab: b.targetTab as TabType | undefined,
        }));

        addAIMessage({
          role: "assistant",
          content: data.response,
          action,
          followUpQuestions: followUps.length > 0 ? followUps : undefined,
          codeBlocks: codeBlocks.length > 0 ? codeBlocks : undefined,
        });
      } else {
        addAIMessage({ role: "assistant", content: `Error: ${data.error || "AI request failed"}` });
      }
    } catch {
      addAIMessage({ role: "assistant", content: "Error: Could not connect to AI service." });
    } finally {
      setAiLoading(false);
    }
  };

  const handleSlashSelect = (cmd: SlashCommand) => {
    setShowSlashMenu(false);
    setSlashFilter("");
    inputRef.current?.focus();

    if (cmd.needsCode && !getCode().trim()) {
      // No code to act on — just send as chat with the command as context
      sendToAI("chat", `${cmd.label} — (no code in active editor)`);
      return;
    }

    // For commands that need additional input, put the slash command in input and let user type more
    const needsInput = cmd.action === "generate" || cmd.action === "convert" || cmd.action === "snippet" || cmd.action === "explainError";
    if (needsInput) {
      setInput(`${cmd.command} `);
    } else {
      // Execute immediately
      sendToAI(cmd.action, `${cmd.label} this ${getLanguage()} code`);
    }
  };

  const handleFollowUpClick = (question: string) => {
    if (aiLoading) return;
    sendToAI("followup", question, true);
  };

  const handleSend = () => {
    if (!input.trim() || aiLoading) return;

    // Check if input starts with a slash command
    const match = input.trim().match(/^\/(\w*)\s*(.*)/);
    if (match) {
      const cmdInput = match[1];
      const rest = match[2];
      const cmd = SLASH_COMMANDS.find(c => c.command === `/${cmdInput}`);
      if (cmd) {
        if (rest.trim()) {
          sendToAI(cmd.action, rest.trim());
        } else {
          // Slash command without text
          const needsInput = cmd.action === "generate" || cmd.action === "convert" || cmd.action === "snippet" || cmd.action === "explainError";
          if (needsInput) {
            // Need more input, keep the command in input
            return;
          }
          if (cmd.needsCode && !getCode().trim()) {
            sendToAI("chat", `${cmd.label} — (no code in active editor)`);
          } else {
            sendToAI(cmd.action, `${cmd.label} this ${getLanguage()} code`);
          }
        }
        return;
      }
    }

    // Regular chat
    sendToAI("chat");
  };

  const handleInputChange = (value: string) => {
    setInput(value);

    // Detect slash command typing
    if (value.startsWith("/") && !value.includes("\n")) {
      const parts = value.split(" ");
      if (parts.length === 1) {
        // Still typing the command
        setShowSlashMenu(true);
        setSlashFilter(value.slice(1));
      } else {
        // Command typed, space pressed — close menu
        setShowSlashMenu(false);
      }
    } else {
      setShowSlashMenu(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Slash menu navigation
    if (showSlashMenu && filteredCommands.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedSlashIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedSlashIndex(prev => Math.max(prev - 1, 0));
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        handleSlashSelect(filteredCommands[selectedSlashIndex]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setShowSlashMenu(false);
        return;
      }
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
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

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const lastAssistantMsg = useMemo(() =>
    [...aiMessages].reverse().find(m => m.role === "assistant"),
    [aiMessages]
  );
  const hasFollowUps = lastAssistantMsg?.followUpQuestions && lastAssistantMsg.followUpQuestions.length > 0;
  const isEmpty = aiMessages.length === 0 && !aiLoading;

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e]">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between h-9 px-3 border-b border-[#3c3c3c] shrink-0">
        <div className="flex items-center gap-2">
          <div className="size-5 rounded-md bg-[#094771] flex items-center justify-center">
            <Sparkles className="size-3 text-[#73c991]" />
          </div>
          <span className="text-[11px] font-semibold text-[#cccccc]">Copilot</span>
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

      {/* ─── Messages Area ─── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto min-h-0"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#444 transparent" }}
      >
        {isEmpty ? (
          <EmptyState
            onSuggestionClick={(text) => {
              setInput(text);
              inputRef.current?.focus();
            }}
            onSlashCommandClick={(cmd) => handleSlashSelect(cmd)}
          />
        ) : (
          <div className="py-2">
            {aiMessages.map((msg, idx) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                onFollowUpClick={handleFollowUpClick}
                onApplyCode={applyCodeBlock}
                aiLoading={aiLoading}
              />
            ))}

            {/* Typing indicator */}
            {aiLoading && (
              <div className="flex items-center gap-2 px-4 py-2">
                <div className="size-5 rounded-md bg-[#094771] flex items-center justify-center shrink-0">
                  <Sparkles className="size-2.5 text-[#73c991] animate-pulse" />
                </div>
                <div className="flex items-center gap-1">
                  <div className="size-1 rounded-full bg-[#007acc] animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="size-1 rounded-full bg-[#007acc] animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="size-1 rounded-full bg-[#007acc] animate-bounce" style={{ animationDelay: "300ms" }} />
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
              placeholder={aiLoading ? "Copilot is thinking..." : "Ask Copilot or type / for commands..."}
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
}: {
  onSuggestionClick: (text: string) => void;
  onSlashCommandClick: (cmd: SlashCommand) => void;
}) {
  const [showCommands, setShowCommands] = useState(false);

  return (
    <div className="flex flex-col h-full px-4 py-6">
      {/* Hero */}
      <div className="flex flex-col items-center mb-6">
        <div className="size-10 rounded-xl bg-[#094771] flex items-center justify-center mb-3">
          <Sparkles className="size-5 text-[#73c991]" />
        </div>
        <h3 className="text-[13px] font-semibold text-[#cccccc] mb-0.5">Copilot</h3>
        <p className="text-[10px] text-[#858585] text-center leading-4">
          Ask questions about your code<br />or type <code className="text-[#007acc] bg-[#3c3c3c] px-1 rounded text-[10px]">/</code> for commands
        </p>
      </div>

      {/* Suggestion prompts */}
      <div className="space-y-1 mb-4">
        <p className="text-[9px] uppercase tracking-wider text-[#858585] font-semibold mb-1.5 px-1">Try asking</p>
        {[
          "How can I improve this code?",
          "What does this function do?",
          "Add a dark mode toggle",
          "Make the layout responsive",
          "Fix the console errors",
          "Generate a contact form",
        ].map((text) => (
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

      {/* Slash commands quick access */}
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
                  <span className="text-[10px] text-[#73c991] font-mono group-hover:text-[#73c991]">{cmd.command}</span>
                  <span className="text-[10px] text-[#858585] group-hover:text-[#aaaaaa] transition-colors">— {cmd.description}</span>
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
  aiLoading,
}: {
  message: AIMessage;
  onFollowUpClick: (question: string) => void;
  onApplyCode: (block: CodeBlock) => void;
  aiLoading: boolean;
}) {
  const isUser = message.role === "user";
  const [showFollowUps, setShowFollowUps] = useState(false);
  const [appliedBlocks, setAppliedBlocks] = useState<Set<string>>(new Set());
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const hasFollowUps = message.followUpQuestions && message.followUpQuestions.length > 0;
  const hasCodeBlocks = message.codeBlocks && message.codeBlocks.length > 0;

  const handleApply = (block: CodeBlock) => {
    onApplyCode(block);
    setAppliedBlocks(prev => new Set(prev).add(block.code));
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

  // Find slash command for action badge
  const slashCmd = message.action ? SLASH_COMMANDS.find(c => c.action === message.action) : null;

  if (isUser) {
    return (
      <div className={`group px-4 py-1.5 ${message.isFollowUp ? "" : ""}`}>
        <div className="flex gap-2 items-start">
          <div className="shrink-0 mt-0.5">
            <div className="size-5 rounded-md bg-[#3c3c3c] flex items-center justify-center">
              <User className="size-2.5 text-[#858585]" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            {slashCmd && (
              <div className="flex items-center gap-1 mb-0.5">
                <span className="text-[9px] px-1.5 py-0.5 rounded-sm bg-[#094771]/50 text-[#73c991] font-mono">
                  {slashCmd.command}
                </span>
              </div>
            )}
            <div className="text-[12px] text-[#cccccc] leading-[1.5] break-words">
              {message.content}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Assistant message
  return (
    <div className="group">
      {/* Separator line between messages */}
      <div className="h-px bg-[#3c3c3c] mx-4 my-1" />

      <div className="px-4 py-2">
        <div className="flex gap-2 items-start">
          <div className="shrink-0 mt-0.5">
            <div className="size-5 rounded-md bg-[#094771] flex items-center justify-center">
              <Sparkles className="size-2.5 text-[#73c991]" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            {/* Hover actions */}
            <div className="flex items-center gap-1.5 mb-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
              <button
                onClick={handleCopyMessage}
                className="flex items-center gap-0.5 text-[10px] text-[#858585] hover:text-[#cccccc] transition-colors"
              >
                {copiedMessage ? <Check className="size-2.5 text-[#73c991]" /> : <Copy className="size-2.5" />}
                {copiedMessage ? "Copied" : "Copy"}
              </button>
            </div>

            {/* Content */}
            <div className="text-[12px] text-[#cccccc] leading-[1.6] break-words ai-message-content">
              <div
                className="[&_pre]:my-2 [&_pre]:rounded-md [&_pre]:border [&_pre]:border-[#3c3c3c] [&_pre]:bg-[#1e1e1e] [&_pre]:overflow-x-auto [&_code]:text-[11px] [&_code]:font-mono [&_p]:mb-1.5 [&_p:last-child]:mb-0 [&_h1]:text-[14px] [&_h1]:font-bold [&_h1]:text-[#e0e0e0] [&_h1]:mb-2 [&_h2]:text-[13px] [&_h2]:font-bold [&_h2]:text-[#e0e0e0] [&_h2]:mb-1.5 [&_h3]:text-[12px] [&_h3]:font-semibold [&_h3]:text-[#cccccc] [&_h3]:mb-1 [&_ul]:pl-4 [&_ol]:pl-4 [&_li]:mb-0.5 [&_li]:text-[#cccccc] [&_strong]:text-[#e0e0e0] [&_strong]:font-semibold [&_a]:text-[#3794ff] [&_a]:underline [&_a]:underline-offset-2"
                dangerouslySetInnerHTML={{ __html: formatMarkdown(message.content) }}
              />
            </div>

            {/* Code blocks with apply/copy */}
            {hasCodeBlocks && (
              <div className="mt-2 space-y-2">
                {message.codeBlocks!.filter(b => b.targetTab).map((block, idx) => {
                  const blockId = `${message.id}-${idx}`;
                  const isApplied = appliedBlocks.has(block.code);
                  const langLabel = block.language?.toUpperCase() || "CODE";
                  const tabLabel = block.targetTab === "html" ? "HTML" : block.targetTab === "css" ? "CSS" : "JS";

                  return (
                    <div key={blockId} className="rounded-md border border-[#3c3c3c] bg-[#1e1e1e] overflow-hidden">
                      <div className="flex items-center justify-between px-2.5 py-1 bg-[#2d2d2d] border-b border-[#3c3c3c]">
                        <span className="text-[9px] px-1.5 py-0.5 rounded-sm bg-[#3c3c3c] text-[#858585] font-mono font-semibold">{langLabel}</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleCopy(block.code, blockId)}
                            className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded-sm transition-colors"
                          >
                            {copiedBlock === blockId ? <Check className="size-2.5 text-[#73c991]" /> : <Copy className="size-2.5" />}
                            {copiedBlock === blockId ? "Copied" : "Copy"}
                          </button>
                          <button
                            onClick={() => handleApply(block)}
                            disabled={aiLoading || isApplied}
                            className={`flex items-center gap-1 px-1.5 py-0.5 text-[10px] rounded-sm transition-colors ${
                              isApplied
                                ? "bg-[#388a34]/30 text-[#73c991]"
                                : "bg-[#094771] text-[#73c991] hover:bg-[#0e5a94]"
                            } disabled:opacity-50`}
                          >
                            <ArrowDownToLine className="size-2.5" />
                            {isApplied ? `Applied to ${tabLabel}` : `Apply to ${tabLabel}`}
                          </button>
                        </div>
                      </div>
                      <div className="px-3 py-2 max-h-24 overflow-hidden relative">
                        <pre className="text-[10px] font-mono text-[#858585] leading-4 whitespace-pre-wrap break-all">{block.code.slice(0, 400)}{block.code.length > 400 ? "..." : ""}</pre>
                        {block.code.length > 400 && (
                          <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-[#1e1e1e] to-transparent" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Inline follow-up questions */}
            {hasFollowUps && (
              <div className="mt-2">
                <button
                  onClick={() => setShowFollowUps(!showFollowUps)}
                  className="flex items-center gap-1 text-[10px] text-[#007acc] hover:text-[#4db8ff] transition-colors"
                >
                  <ChevronRight className={`size-2.5 transition-transform ${showFollowUps ? "rotate-90" : ""}`} />
                  <span className="font-medium">
                    {showFollowUps ? "Hide" : "Show"} follow-up ({message.followUpQuestions!.length})
                  </span>
                </button>

                {showFollowUps && (
                  <div className="mt-1 space-y-0.5">
                    {message.followUpQuestions!.map((fq) => (
                      <button
                        key={fq.id}
                        onClick={() => onFollowUpClick(fq.question)}
                        disabled={aiLoading}
                        className="flex items-center gap-1.5 w-full text-left px-2 py-0.5 bg-[#1a2744]/50 hover:bg-[#1e3a5f] border border-[#094771]/20 hover:border-[#007acc]/40 rounded-sm transition-colors group disabled:opacity-50"
                      >
                        <ChevronRight className="size-2 text-[#007acc] shrink-0" />
                        <span className="text-[10px] text-[#8cc4e8] group-hover:text-white leading-3">{fq.question}</span>
                      </button>
                    ))}
                  </div>
                )}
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
      const language = lang || "text";
      return `<pre><code class="language-${language}">${escapeHtml(code.trim())}</code></pre>`;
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
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
