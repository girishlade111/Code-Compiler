"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useCodeStore, type AIMessage, type FollowUpQuestion, type CodeBlock, type TabType } from "@/store/code-store";
import {
  Send,
  Sparkles,
  Code2,
  Bug,
  MessageSquare,
  Wand2,
  Bot,
  User,
  MessageCircle,
  ChevronRight,
  RotateCcw,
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
  Cpu,
} from "lucide-react";

// ─── Action Definitions ────────────────────────────────────────────────
type AIAction = "explain" | "debug" | "review" | "improve" | "generate" | "fix" | "addFeature" | "convert" | "optimize" | "a11y" | "responsive" | "document" | "test" | "snippet" | "explainError";

interface ActionDef {
  label: string;
  action: AIAction;
  icon: typeof Code2;
  desc: string;
  needsCode: boolean;
  needsInput: boolean;
  inputPlaceholder?: string;
  color: string;
}

const CODE_ACTIONS: ActionDef[] = [
  { label: "Explain", action: "explain", icon: Code2, desc: "Understand code logic & flow", needsCode: true, needsInput: false, color: "#73c991" },
  { label: "Find Bugs", action: "debug", icon: Bug, desc: "Identify issues & errors", needsCode: true, needsInput: false, color: "#f44747" },
  { label: "Fix Code", action: "fix", icon: Wrench, desc: "Auto-fix errors", needsCode: true, needsInput: false, color: "#e06c75" },
  { label: "Improve", action: "improve", icon: Wand2, desc: "Optimize & refactor", needsCode: true, needsInput: false, color: "#c678dd" },
  { label: "Review", action: "review", icon: MessageSquare, desc: "Best practices check", needsCode: true, needsInput: false, color: "#61afef" },
  { label: "Optimize", action: "optimize", icon: Play, desc: "Boost performance", needsCode: true, needsInput: false, color: "#e5c07b" },
  { label: "Document", action: "document", icon: FileText, desc: "Add comments & docs", needsCode: true, needsInput: false, color: "#56b6c2" },
  { label: "Generate Tests", action: "test", icon: TestTube2, desc: "Create test cases", needsCode: true, needsInput: false, color: "#98c379" },
];

const GENERATE_ACTIONS: ActionDef[] = [
  { label: "Generate Code", action: "generate", icon: Lightbulb, desc: "Describe what to build", needsCode: false, needsInput: true, inputPlaceholder: "Describe what you want to build...", color: "#73c991" },
  { label: "Add Feature", action: "addFeature", icon: Pencil, desc: "Add to existing code", needsCode: true, needsInput: true, inputPlaceholder: "Describe the feature to add...", color: "#61afef" },
  { label: "UI Snippet", action: "snippet", icon: Layout, desc: "Navbar, modal, card...", needsCode: false, needsInput: true, inputPlaceholder: "e.g. responsive navbar with dropdown", color: "#c678dd" },
  { label: "Convert Code", action: "convert", icon: Copy, desc: "CSS to Tailwind, HTML to JSX", needsCode: true, needsInput: true, inputPlaceholder: "e.g. Convert CSS to Tailwind", color: "#e5c07b" },
];

const CHECK_ACTIONS: ActionDef[] = [
  { label: "Accessibility", action: "a11y", icon: Accessibility, desc: "WCAG compliance check", needsCode: true, needsInput: false, color: "#56b6c2" },
  { label: "Responsive", action: "responsive", icon: Smartphone, desc: "Mobile-friendly fix", needsCode: true, needsInput: false, color: "#e06c75" },
  { label: "Explain Error", action: "explainError", icon: AlertCircle, desc: "Decode error messages", needsCode: false, needsInput: true, inputPlaceholder: "Paste the error message...", color: "#f44747" },
  { label: "Style It", action: "snippet", icon: Palette, desc: "Beautify your UI", needsCode: true, needsInput: true, inputPlaceholder: "e.g. modern glassmorphism style", color: "#c678dd" },
];

const ALL_ACTIONS = [...CODE_ACTIONS, ...GENERATE_ACTIONS, ...CHECK_ACTIONS];

let followUpId = 0;

// ─── Main AI Chat Component ────────────────────────────────────────────
export function AIChatSection() {
  const { aiMessages, aiLoading, addAIMessage, clearAIMessages, setAiLoading, html, css, javascript, activeTab, setHtml, setCss, setJavascript, setActiveTab } = useCodeStore();
  const [input, setInput] = useState("");
  const [actionMode, setActionMode] = useState<"code" | "generate" | "check">("code");
  const [pendingAction, setPendingAction] = useState<ActionDef | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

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

  const sendToAI = async (action: string, message?: string, isFollowUp = false) => {
    const userMessage = message || input.trim();
    if (!userMessage && (action === "chat" || action === "followup" || action === "generate" || action === "addFeature" || action === "convert" || action === "snippet" || action === "explainError")) return;

    const actionDef = ALL_ACTIONS.find(a => a.action === action);
    const displayName = actionDef?.label || action;

    // Add user message
    if (action === "chat" || action === "followup") {
      addAIMessage({ role: "user", content: userMessage, isFollowUp: action === "followup" });
      setInput("");
    } else if (actionDef?.needsInput) {
      addAIMessage({ role: "user", content: `${displayName}: ${userMessage}`, action });
      setInput("");
      setPendingAction(null);
    } else {
      addAIMessage({
        role: "user",
        content: action === "explain" ? "Explain this code" :
                 action === "debug" ? "Find bugs in this code" :
                 action === "fix" ? "Fix errors in this code" :
                 action === "improve" ? "Improve this code" :
                 action === "review" ? "Review this code" :
                 action === "optimize" ? "Optimize this code" :
                 action === "document" ? "Document this code" :
                 action === "test" ? "Generate tests for this code" :
                 action === "a11y" ? "Check accessibility" :
                 action === "responsive" ? "Make this responsive" :
                 userMessage,
        action,
      });
    }

    setAiLoading(true);
    setIsTyping(true);

    try {
      const code = actionDef?.needsCode ? getCode() : "";
      const language = actionDef?.needsCode ? getLanguage() : "";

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
          messages: (actionDef?.needsInput || action === "chat" || action === "followup") ? [{ role: "user", content: userMessage }] : [],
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
      setIsTyping(false);
    }
  };

  const handleActionClick = (actionDef: ActionDef) => {
    if (aiLoading) return;
    if (actionDef.needsInput) {
      setPendingAction(actionDef);
      inputRef.current?.focus();
    } else {
      sendToAI(actionDef.action);
    }
  };

  const handleFollowUpClick = (question: string) => {
    if (aiLoading) return;
    sendToAI("followup", question, true);
  };

  const handleSend = () => {
    if (!input.trim() || aiLoading) return;
    if (pendingAction) {
      sendToAI(pendingAction.action, input.trim());
    } else {
      sendToAI("chat");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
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

  const currentActions = actionMode === "code" ? CODE_ACTIONS : actionMode === "generate" ? GENERATE_ACTIONS : CHECK_ACTIONS;

  const isEmpty = aiMessages.length === 0 && !aiLoading;

  return (
    <div className="flex flex-col h-full bg-[#1a1a2e]">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between h-10 px-3 border-b border-white/[0.06] shrink-0 bg-[#1a1a2e]">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="size-6 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-500/20 flex items-center justify-center">
              <Sparkles className="size-3.5 text-violet-400" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-emerald-400 ring-1 ring-[#1a1a2e]" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-white/90 leading-none">AI Assistant</span>
            <span className="text-[9px] text-white/30 leading-tight mt-0.5">Powered by Gemini</span>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          <button
            onClick={clearAIMessages}
            className="flex items-center justify-center size-6 rounded-md text-white/25 hover:text-white/60 hover:bg-white/[0.06] transition-all duration-200"
            title="Clear chat"
          >
            <Trash2 className="size-3" />
          </button>
        </div>
      </div>

      {/* ─── Action Mode Tabs ─── */}
      <div className="px-3 pt-2 pb-1 shrink-0">
        <div className="flex items-center gap-0.5 p-0.5 bg-white/[0.04] rounded-lg">
          {([
            { key: "code" as const, label: "Analyze", icon: Code2 },
            { key: "generate" as const, label: "Create", icon: Lightbulb },
            { key: "check" as const, label: "Validate", icon: Accessibility },
          ]).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActionMode(key)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-medium rounded-md transition-all duration-200 flex-1 justify-center ${
                actionMode === key
                  ? "bg-white/[0.08] text-white/90 shadow-sm"
                  : "text-white/35 hover:text-white/55"
              }`}
            >
              <Icon className="size-2.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Quick Actions ─── */}
      <div className="px-3 pb-2 shrink-0">
        <div className="flex flex-wrap gap-1">
          {currentActions.map((actionDef) => {
            const Icon = actionDef.icon;
            return (
              <button
                key={actionDef.action + actionDef.label}
                onClick={() => handleActionClick(actionDef)}
                disabled={aiLoading}
                className="group flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.04] hover:border-white/[0.08] transition-all duration-200 disabled:opacity-40"
                title={actionDef.desc}
              >
                <Icon className="size-3 transition-transform group-hover:scale-110" style={{ color: actionDef.color }} />
                <span className="text-[10px] text-white/55 group-hover:text-white/80 font-medium">{actionDef.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-white/[0.04] shrink-0" />

      {/* ─── Messages Area ─── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto min-h-0"
        style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.08) transparent" }}
      >
        {isEmpty ? (
          <EmptyState onSuggestionClick={(q) => setInput(q)} />
        ) : (
          <div className="px-3 py-3 space-y-1">
            {aiMessages.map((msg, idx) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                onFollowUpClick={handleFollowUpClick}
                onApplyCode={applyCodeBlock}
                aiLoading={aiLoading}
                isLast={idx === aiMessages.length - 1}
              />
            ))}

            {/* Typing indicator */}
            {aiLoading && (
              <div className="flex gap-2.5 py-2">
                <div className="shrink-0 mt-0.5">
                  <div className="size-6 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-500/20 flex items-center justify-center">
                    <Cpu className="size-3 text-violet-400 animate-pulse" />
                  </div>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                  <div className="flex gap-1">
                    <div className="size-1.5 rounded-full bg-violet-400/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="size-1.5 rounded-full bg-cyan-400/60 animate-bounce" style={{ animationDelay: "120ms" }} />
                    <div className="size-1.5 rounded-full bg-emerald-400/60 animate-bounce" style={{ animationDelay: "240ms" }} />
                  </div>
                  <span className="text-[10px] text-white/30 ml-1">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* ─── Follow-up Quick Suggestions ─── */}
      {hasFollowUps && !aiLoading && lastAssistantMsg && (
        <div className="px-3 py-2 border-t border-white/[0.04] shrink-0">
          <div className="flex items-center gap-1.5 mb-1.5">
            <Zap className="size-2.5 text-amber-400/70" />
            <span className="text-[9px] font-semibold text-amber-400/70 uppercase tracking-wider">Suggested</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {lastAssistantMsg.followUpQuestions!.map((fq) => (
              <button
                key={fq.id}
                onClick={() => handleFollowUpClick(fq.question)}
                disabled={aiLoading}
                className="flex items-center gap-1 text-left px-2 py-1 bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] hover:border-violet-500/30 rounded-lg transition-all duration-200 group disabled:opacity-40"
              >
                <ChevronRight className="size-2.5 text-violet-400/60 group-hover:text-violet-400 shrink-0 transition-colors" />
                <span className="text-[10px] text-white/50 group-hover:text-white/80 leading-3 transition-colors">{fq.question}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ─── Input Area ─── */}
      <div className="px-3 py-2 border-t border-white/[0.06] shrink-0 bg-[#1a1a2e]">
        {pendingAction && (
          <div className="flex items-center gap-1.5 mb-1.5 px-1">
            <pendingAction.icon className="size-2.5" style={{ color: pendingAction.color }} />
            <span className="text-[10px] font-medium" style={{ color: pendingAction.color }}>{pendingAction.label}</span>
            <button
              onClick={() => setPendingAction(null)}
              className="ml-auto flex items-center justify-center size-4 rounded text-white/30 hover:text-white/60 hover:bg-white/[0.06] transition-colors"
            >
              <X className="size-2.5" />
            </button>
          </div>
        )}
        <div className="relative flex items-end gap-1.5">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                aiLoading ? "AI is thinking..." :
                pendingAction ? pendingAction.inputPlaceholder || "Describe what you need..." :
                "Ask anything about your code..."
              }
              disabled={aiLoading}
              rows={1}
              className="w-full bg-white/[0.04] text-[12px] text-white/85 placeholder-white/20 rounded-xl px-3 py-2 pr-8 outline-none border border-white/[0.06] focus:border-violet-500/40 focus:bg-white/[0.06] transition-all duration-200 resize-none disabled:opacity-40 leading-4"
              style={{ maxHeight: "120px" }}
            />
            <div className="absolute right-2 bottom-1.5 flex items-center gap-0.5 text-white/15">
              <CornerDownLeft className="size-2.5" />
            </div>
          </div>
          <button
            onClick={handleSend}
            disabled={aiLoading || !input.trim()}
            className="flex items-center justify-center size-8 rounded-xl bg-gradient-to-br from-violet-500/80 to-cyan-500/80 hover:from-violet-500 hover:to-cyan-500 text-white transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed shadow-lg shadow-violet-500/10"
          >
            <ArrowUp className="size-3.5" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Empty State Component ──────────────────────────────────────────────
function EmptyState({ onSuggestionClick }: { onSuggestionClick: (q: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-8">
      <div className="relative mb-4">
        <div className="size-14 rounded-2xl bg-gradient-to-br from-violet-500/15 to-cyan-500/15 flex items-center justify-center border border-white/[0.06]">
          <Sparkles className="size-6 text-violet-400/80" />
        </div>
        <div className="absolute -bottom-1 -right-1 size-4 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
          <Cpu className="size-2 text-white" />
        </div>
      </div>

      <h3 className="text-[13px] font-semibold text-white/80 mb-1">How can I help?</h3>
      <p className="text-[10px] text-white/30 text-center mb-5 leading-4">
        I can explain, debug, review, generate,<br />and improve your code
      </p>

      <div className="w-full space-y-1">
        {[
          { icon: Code2, text: "Explain this code", color: "#73c991" },
          { icon: Bug, text: "Find the bugs", color: "#f44747" },
          { icon: Wand2, text: "Add a dark mode toggle", color: "#c678dd" },
          { icon: Smartphone, text: "Make it responsive", color: "#e06c75" },
          { icon: Accessibility, text: "Check accessibility", color: "#56b6c2" },
          { icon: Lightbulb, text: "Generate a todo app", color: "#e5c07b" },
        ].map(({ icon: Icon, text, color }) => (
          <button
            key={text}
            onClick={() => onSuggestionClick(text)}
            className="flex items-center gap-2.5 w-full px-3 py-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.03] hover:border-white/[0.08] transition-all duration-200 group"
          >
            <Icon className="size-3 shrink-0 transition-transform group-hover:scale-110" style={{ color }} />
            <span className="text-[11px] text-white/40 group-hover:text-white/75 transition-colors">{text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Message Bubble Component ────────────────────────────────────────────
function MessageBubble({
  message,
  onFollowUpClick,
  onApplyCode,
  aiLoading,
  isLast,
}: {
  message: AIMessage;
  onFollowUpClick: (question: string) => void;
  onApplyCode: (block: CodeBlock) => void;
  aiLoading: boolean;
  isLast: boolean;
}) {
  const isUser = message.role === "user";
  const [showFollowUps, setShowFollowUps] = useState(false);
  const [appliedBlocks, setAppliedBlocks] = useState<Set<string>>(new Set());
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const hasFollowUps = message.followUpQuestions && message.followUpQuestions.length > 0;
  const hasCodeBlocks = message.codeBlocks && message.codeBlocks.length > 0;

  const getActionLabel = (action?: string) => {
    const found = ALL_ACTIONS.find(a => a.action === action);
    return found?.label || null;
  };

  const getActionColor = (action?: string) => {
    const found = ALL_ACTIONS.find(a => a.action === action);
    return found?.color || "#8b5cf6";
  };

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

  const timeStr = useMemo(() => {
    const d = new Date(message.timestamp);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }, [message.timestamp]);

  if (isUser) {
    return (
      <div className={`group py-1.5 ${message.isFollowUp ? "ml-6" : ""}`}>
        {message.isFollowUp && (
          <div className="flex items-center gap-1 ml-1 mb-1">
            <div className="w-4 h-px bg-violet-500/30" />
            <MessageCircle className="size-2 text-violet-400/50" />
            <span className="text-[9px] text-violet-400/50 font-medium">follow-up</span>
          </div>
        )}
        <div className="flex gap-2 items-start">
          <div className="shrink-0 mt-0.5">
            <div className="size-6 rounded-lg bg-white/[0.08] flex items-center justify-center border border-white/[0.06]">
              <User className="size-3 text-white/50" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            {/* Action badge */}
            {getActionLabel(message.action) && (
              <div className="flex items-center gap-1.5 mb-1">
                <span
                  className="text-[9px] px-1.5 py-0.5 rounded-md font-semibold"
                  style={{
                    background: `${getActionColor(message.action)}15`,
                    color: getActionColor(message.action),
                    border: `1px solid ${getActionColor(message.action)}20`,
                  }}
                >
                  {getActionLabel(message.action)}
                </span>
                <span className="text-[9px] text-white/20">{timeStr}</span>
              </div>
            )}
            <div className="text-[12px] text-white/75 leading-[1.5] break-words">
              {message.content}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Assistant message
  return (
    <div className="group py-1.5">
      <div className="flex gap-2 items-start">
        <div className="shrink-0 mt-0.5">
          <div className="size-6 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-500/20 flex items-center justify-center border border-violet-500/10">
            <Sparkles className="size-3 text-violet-400" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          {/* Header with time & copy */}
          <div className="flex items-center gap-2 mb-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <span className="text-[9px] text-white/20">{timeStr}</span>
            <button
              onClick={handleCopyMessage}
              className="flex items-center gap-0.5 text-[9px] text-white/20 hover:text-white/50 transition-colors"
            >
              {copiedMessage ? <Check className="size-2.5 text-emerald-400" /> : <Copy className="size-2.5" />}
              {copiedMessage ? "Copied" : "Copy"}
            </button>
          </div>

          {/* Content */}
          <div className="text-[12px] text-white/75 leading-[1.6] break-words ai-message-content">
            <div
              className="[&_pre]:my-2 [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-white/[0.06] [&_pre]:bg-[#0d1117] [&_pre]:overflow-x-auto [&_code]:text-[11px] [&_code]:font-mono [&_p]:mb-1.5 [&_p:last-child]:mb-0 [&_h1]:text-[14px] [&_h1]:font-bold [&_h1]:text-white/90 [&_h1]:mb-2 [&_h2]:text-[13px] [&_h2]:font-bold [&_h2]:text-white/85 [&_h2]:mb-1.5 [&_h3]:text-[12px] [&_h3]:font-semibold [&_h3]:text-white/80 [&_h3]:mb-1 [&_ul]:pl-4 [&_ol]:pl-4 [&_li]:mb-0.5 [&_li]:text-white/65 [&_strong]:text-white/90 [&_strong]:font-semibold [&_a]:text-violet-400 [&_a]:underline [&_a]:underline-offset-2"
              dangerouslySetInnerHTML={{ __html: formatMarkdown(message.content) }}
            />
          </div>

          {/* Code blocks with apply/copy actions */}
          {hasCodeBlocks && (
            <div className="mt-2 space-y-2">
              {message.codeBlocks!.filter(b => b.targetTab).map((block, idx) => {
                const blockId = `${message.id}-${idx}`;
                const isApplied = appliedBlocks.has(block.code);
                const langLabel = block.language?.toUpperCase() || "CODE";
                const tabLabel = block.targetTab === "html" ? "HTML" : block.targetTab === "css" ? "CSS" : "JS";

                return (
                  <div key={blockId} className="rounded-lg border border-white/[0.06] bg-[#0d1117] overflow-hidden">
                    {/* Code block header */}
                    <div className="flex items-center justify-between px-3 py-1.5 bg-white/[0.03] border-b border-white/[0.04]">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/[0.06] text-white/40 font-mono font-semibold">{langLabel}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleCopy(block.code, blockId)}
                          className="flex items-center gap-1 px-1.5 py-0.5 text-[9px] rounded-md bg-white/[0.04] hover:bg-white/[0.08] text-white/35 hover:text-white/65 transition-all duration-200"
                        >
                          {copiedBlock === blockId ? <Check className="size-2.5 text-emerald-400" /> : <Copy className="size-2.5" />}
                          {copiedBlock === blockId ? "Copied!" : "Copy"}
                        </button>
                        <button
                          onClick={() => handleApply(block)}
                          disabled={aiLoading || isApplied}
                          className={`flex items-center gap-1 px-1.5 py-0.5 text-[9px] rounded-md transition-all duration-200 ${
                            isApplied
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                              : "bg-violet-500/15 hover:bg-violet-500/25 text-violet-400 border border-violet-500/20 hover:border-violet-500/30"
                          } disabled:opacity-40`}
                        >
                          <ArrowDownToLine className="size-2.5" />
                          {isApplied ? `Applied to ${tabLabel}` : `Apply to ${tabLabel}`}
                        </button>
                      </div>
                    </div>
                    {/* Code preview (collapsed, 4 lines max) */}
                    <div className="px-3 py-2 max-h-20 overflow-hidden relative">
                      <pre className="text-[10px] font-mono text-white/50 leading-4 whitespace-pre-wrap break-all">{block.code.slice(0, 300)}{block.code.length > 300 ? "..." : ""}</pre>
                      {block.code.length > 300 && (
                        <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-[#0d1117] to-transparent" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Inline follow-up questions */}
          {hasFollowUps && (
            <div className="mt-2.5">
              <button
                onClick={() => setShowFollowUps(!showFollowUps)}
                className="flex items-center gap-1 text-[10px] text-violet-400/60 hover:text-violet-400 transition-colors duration-200"
              >
                <ChevronRight className={`size-2.5 transition-transform duration-200 ${showFollowUps ? "rotate-90" : ""}`} />
                <span className="font-medium">
                  {showFollowUps ? "Hide" : "Show"} suggestions ({message.followUpQuestions!.length})
                </span>
              </button>

              {showFollowUps && (
                <div className="mt-1.5 space-y-0.5">
                  {message.followUpQuestions!.map((fq) => (
                    <button
                      key={fq.id}
                      onClick={() => onFollowUpClick(fq.question)}
                      disabled={aiLoading}
                      className="flex items-center gap-1.5 w-full text-left px-2.5 py-1 bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.04] hover:border-violet-500/20 rounded-lg transition-all duration-200 group disabled:opacity-40"
                    >
                      <ChevronRight className="size-2.5 text-violet-400/50 group-hover:text-violet-400 shrink-0 transition-colors" />
                      <span className="text-[10px] text-white/45 group-hover:text-white/80 leading-3 transition-colors">{fq.question}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Markdown to HTML Converter ──────────────────────────────────────────
function formatMarkdown(text: string): string {
  return text
    // Code blocks with language - wrap in custom structure
    .replace(/```(\w+)?\n([\s\S]*?)```/g, (_match, lang, code) => {
      const language = lang || "text";
      return `<pre><code class="language-${language}">${escapeHtml(code.trim())}</code></pre>`;
    })
    // Inline code
    .replace(/`([^`]+)`/g, '<code class="bg-white/[0.06] px-1.5 py-0.5 rounded text-[11px] text-violet-300/80 font-mono">$1</code>')
    // Bold
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    // Headers
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    // Unordered lists
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    // Ordered lists
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    // Line breaks
    .replace(/\n/g, '<br/>');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
