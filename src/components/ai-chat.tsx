"use client";

import { useState, useRef, useEffect, useCallback } from "react";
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
  { label: "Explain", action: "explain", icon: Code2, desc: "Understand code logic", needsCode: true, needsInput: false, color: "#73c991" },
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
  { label: "Convert Code", action: "convert", icon: Copy, desc: "CSS→Tailwind, HTML→JSX", needsCode: true, needsInput: true, inputPlaceholder: "e.g. Convert CSS to Tailwind", color: "#e5c07b" },
];

const CHECK_ACTIONS: ActionDef[] = [
  { label: "Accessibility", action: "a11y", icon: Accessibility, desc: "WCAG compliance check", needsCode: true, needsInput: false, color: "#56b6c2" },
  { label: "Responsive", action: "responsive", icon: Smartphone, desc: "Mobile-friendly fix", needsCode: true, needsInput: false, color: "#e06c75" },
  { label: "Explain Error", action: "explainError", icon: AlertCircle, desc: "Decode error messages", needsCode: false, needsInput: true, inputPlaceholder: "Paste the error message...", color: "#f44747" },
  { label: "Style It", action: "snippet", icon: Palette, desc: "Beautify your UI", needsCode: true, needsInput: true, inputPlaceholder: "e.g. modern glassmorphism style", color: "#c678dd" },
];

const ALL_ACTIONS = [...CODE_ACTIONS, ...GENERATE_ACTIONS, ...CHECK_ACTIONS];

let followUpId = 0;

export function AIChatSection() {
  const { aiMessages, aiLoading, addAIMessage, clearAIMessages, setAiLoading, html, css, javascript, activeTab, setHtml, setCss, setJavascript, setActiveTab } = useCodeStore();
  const [input, setInput] = useState("");
  const [actionMode, setActionMode] = useState<"code" | "generate" | "check">("code");
  const [pendingAction, setPendingAction] = useState<ActionDef | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [aiMessages, aiLoading]);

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

  const lastAssistantMsg = [...aiMessages].reverse().find(m => m.role === "assistant");
  const hasFollowUps = lastAssistantMsg?.followUpQuestions && lastAssistantMsg.followUpQuestions.length > 0;

  const currentActions = actionMode === "code" ? CODE_ACTIONS : actionMode === "generate" ? GENERATE_ACTIONS : CHECK_ACTIONS;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between h-9 px-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <Sparkles className="size-3.5 text-[#007acc]" />
          <span className="text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase">AI Assistant</span>
        </div>
        <button
          onClick={clearAIMessages}
          className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c] rounded-sm transition-colors"
          title="Clear chat"
        >
          <RotateCcw className="size-2.5" />
          Clear
        </button>
      </div>

      {/* Action Mode Tabs */}
      <div className="flex items-center gap-0.5 px-2 pb-1.5 shrink-0">
        {[
          { key: "code" as const, label: "Code", icon: Code2 },
          { key: "generate" as const, label: "Create", icon: Lightbulb },
          { key: "check" as const, label: "Check", icon: Accessibility },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActionMode(key)}
            className={`flex items-center gap-1 px-2 py-1 text-[10px] font-medium rounded-sm transition-colors ${
              actionMode === key
                ? "bg-[#094771] text-white"
                : "text-[#858585] hover:text-[#cccccc] hover:bg-[#3c3c3c]"
            }`}
          >
            <Icon className="size-2.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Quick Actions Grid */}
      <div className="px-2 pb-2 grid grid-cols-4 gap-0.5 shrink-0">
        {currentActions.map((actionDef) => {
          const Icon = actionDef.icon;
          return (
            <button
              key={actionDef.action + actionDef.label}
              onClick={() => handleActionClick(actionDef)}
              disabled={aiLoading}
              className="flex flex-col items-center gap-0.5 px-1 py-1.5 bg-[#2d2d2d] hover:bg-[#37373d] rounded-sm transition-colors disabled:opacity-50 group"
              title={actionDef.desc}
            >
              <Icon className="size-3.5 group-hover:scale-110 transition-transform" style={{ color: actionDef.color }} />
              <span className="text-[9px] text-[#bbbbbb] group-hover:text-white leading-tight text-center">{actionDef.label}</span>
            </button>
          );
        })}
      </div>

      <div className="h-px bg-[#3c3c3c]" />

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-2 py-2 space-y-1 min-h-0"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#444 transparent" }}
      >
        {aiMessages.length === 0 && !aiLoading && (
          <div className="text-center py-3">
            <div className="size-12 rounded-full bg-[#094771]/30 flex items-center justify-center mx-auto mb-3">
              <Sparkles className="size-5 text-[#007acc]" />
            </div>
            <p className="text-[12px] text-[#858585] mb-1 font-medium">AI Coding Assistant</p>
            <p className="text-[10px] text-[#5a5a5a] leading-4 mb-3">
              Code actions, generation & quality checks
            </p>
            <div className="space-y-1">
              <p className="text-[9px] uppercase tracking-wider text-[#4a4a4a] font-semibold">Quick start</p>
              {[
                "Explain this code",
                "Fix the bugs",
                "Add a dark mode toggle",
                "Make it responsive",
                "Check accessibility",
                "Generate a todo app",
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => { setInput(q); }}
                  className="block w-full text-[10px] text-[#5a8aaa] hover:text-[#7ab0d0] bg-[#1e1e1e] hover:bg-[#2d2d2d] rounded-sm px-2 py-1 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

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

        {aiLoading && (
          <div className="flex gap-2">
            <div className="shrink-0 size-5 rounded-full bg-[#094771] flex items-center justify-center mt-0.5">
              <Bot className="size-3 text-[#73c991]" />
            </div>
            <div className="bg-[#2d2d2d] rounded-lg px-3 py-2">
              <div className="flex gap-1">
                <div className="size-1.5 rounded-full bg-[#007acc] animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="size-1.5 rounded-full bg-[#007acc] animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="size-1.5 rounded-full bg-[#007acc] animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Follow-up Quick Suggestions */}
      {hasFollowUps && !aiLoading && lastAssistantMsg && (
        <div className="px-2 py-1.5 border-t border-[#2d2d2d] shrink-0">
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

      {/* Input */}
      <div className="px-2 py-2 border-t border-[#3c3c3c] shrink-0">
        {pendingAction && (
          <div className="flex items-center gap-1 mb-1 px-1">
            <pendingAction.icon className="size-2.5" style={{ color: pendingAction.color }} />
            <span className="text-[9px] font-medium" style={{ color: pendingAction.color }}>{pendingAction.label}</span>
            <button
              onClick={() => setPendingAction(null)}
              className="ml-auto text-[9px] text-[#858585] hover:text-white"
            >✕</button>
          </div>
        )}
        <div className="flex items-center gap-1">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              aiLoading ? "AI is thinking..." :
              pendingAction ? pendingAction.inputPlaceholder || "Describe what you need..." :
              "Ask anything or describe code to generate..."
            }
            disabled={aiLoading}
            className="flex-1 bg-[#3c3c3c] text-[12px] text-[#cccccc] placeholder-[#858585] rounded-sm px-2 py-1.5 outline-none border border-[#3c3c3c] focus:border-[#007acc] transition-colors disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={aiLoading || !input.trim()}
            className="flex items-center justify-center size-7 bg-[#007acc] hover:bg-[#1f8ad2] text-white rounded-sm transition-colors disabled:opacity-50"
          >
            <Send className="size-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Message Bubble Component ────────────────────────────────────────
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
  const hasFollowUps = message.followUpQuestions && message.followUpQuestions.length > 0;
  const hasCodeBlocks = message.codeBlocks && message.codeBlocks.length > 0;

  const getActionLabel = (action?: string) => {
    const found = ALL_ACTIONS.find(a => a.action === action);
    return found?.label || null;
  };

  const getActionColor = (action?: string) => {
    const found = ALL_ACTIONS.find(a => a.action === action);
    return found?.color || "#007acc";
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

  return (
    <div className={`group ${message.isFollowUp ? "ml-4" : ""}`}>
      {message.isFollowUp && (
        <div className="flex items-center gap-1 ml-2 mb-1">
          <div className="w-3 h-px bg-[#007acc]/40" />
          <MessageCircle className="size-2 text-[#007acc]/60" />
          <span className="text-[9px] text-[#007acc]/60 font-medium">follow-up</span>
        </div>
      )}

      <div className={`flex gap-2 ${isUser ? "justify-end" : ""}`}>
        {message.role === "assistant" && (
          <div className="shrink-0 size-5 rounded-full bg-[#094771] flex items-center justify-center mt-0.5">
            <Bot className="size-3 text-[#73c991]" />
          </div>
        )}
        <div className={`max-w-[88%] ${isUser ? "" : "flex flex-col"}`}>
          {/* Action badge */}
          {isUser && getActionLabel(message.action) && (
            <div className="flex items-center justify-end mb-0.5">
              <span className="text-[9px] px-1.5 py-0.5 rounded-sm font-medium" style={{ background: `${getActionColor(message.action)}20`, color: getActionColor(message.action) }}>
                {getActionLabel(message.action)}
              </span>
            </div>
          )}

          <div
            className={`rounded-lg px-2.5 py-1.5 text-[12px] leading-4 overflow-hidden ${
              isUser
                ? "bg-[#094771] text-[#e0e0e0]"
                : "bg-[#2d2d2d] text-[#cccccc]"
            }`}
          >
            <div
              className="whitespace-pre-wrap break-words [&_pre]:bg-[#1e1e1e] [&_pre]:rounded [&_pre]:p-2 [&_pre]:my-1 [&_pre]:overflow-x-auto [&_pre]:relative [&_code]:text-[11px] [&_code]:font-mono [&_p]:mb-1 [&_h1]:text-[13px] [&_h1]:font-bold [&_h2]:text-[12px] [&_h2]:font-bold [&_h3]:text-[12px] [&_h3]:font-semibold [&_ul]:pl-3 [&_ol]:pl-3 [&_li]:mb-0.5 [&_strong]:text-white [&_a]:text-[#3794ff]"
              dangerouslySetInnerHTML={{ __html: formatMarkdown(message.content) }}
            />
          </div>

          {/* Apply-to-editor buttons for code blocks */}
          {hasCodeBlocks && !isUser && (
            <div className="mt-1 space-y-1">
              {message.codeBlocks!.filter(b => b.targetTab).map((block, idx) => {
                const blockId = `${message.id}-${idx}`;
                const isApplied = appliedBlocks.has(block.code);
                const langLabel = block.language?.toUpperCase() || "CODE";
                const tabLabel = block.targetTab === "html" ? "HTML" : block.targetTab === "css" ? "CSS" : "JS";

                return (
                  <div key={blockId} className="flex items-center gap-1">
                    <span className="text-[9px] px-1 py-0.5 bg-[#3c3c3c] rounded-sm text-[#858585] font-mono">{langLabel}</span>
                    <button
                      onClick={() => handleApply(block)}
                      disabled={aiLoading || isApplied}
                      className={`flex items-center gap-1 px-1.5 py-0.5 text-[10px] rounded-sm transition-colors disabled:opacity-50 ${
                        isApplied
                          ? "bg-[#388a34]/30 text-[#73c991]"
                          : "bg-[#094771] text-[#73c991] hover:bg-[#0e5a94]"
                      }`}
                    >
                      <ArrowDownToLine className="size-2.5" />
                      {isApplied ? `Applied to ${tabLabel}` : `Apply to ${tabLabel}`}
                    </button>
                    <button
                      onClick={() => handleCopy(block.code, blockId)}
                      className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] bg-[#3c3c3c] hover:bg-[#505050] text-[#858585] hover:text-[#cccccc] rounded-sm transition-colors"
                    >
                      {copiedBlock === blockId ? <Check className="size-2.5 text-[#73c991]" /> : <Copy className="size-2.5" />}
                      {copiedBlock === blockId ? "Copied" : "Copy"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Inline follow-up questions */}
          {hasFollowUps && !isUser && (
            <div className="mt-1">
              <button
                onClick={() => setShowFollowUps(!showFollowUps)}
                className="flex items-center gap-1 text-[9px] text-[#007acc] hover:text-[#4db8ff] transition-colors"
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
                      className="flex items-center gap-1.5 w-full text-left px-2 py-0.5 bg-[#1a2744]/50 hover:bg-[#1e3a5f] border border-[#094771]/20 hover:border-[#007acc]/40 rounded-sm transition-colors disabled:opacity-50"
                    >
                      <ChevronRight className="size-2 text-[#007acc] shrink-0" />
                      <span className="text-[10px] text-[#8cc4e8] hover:text-white leading-3">{fq.question}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        {isUser && (
          <div className="shrink-0 size-5 rounded-full bg-[#3c3c3c] flex items-center justify-center mt-0.5">
            <User className="size-3 text-[#858585]" />
          </div>
        )}
      </div>
    </div>
  );
}

// Simple markdown to HTML converter
function formatMarkdown(text: string): string {
  return text
    // Code blocks with language
    .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code class="bg-[#1e1e1e] px-1 rounded text-[#ce9178]">$1</code>')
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
