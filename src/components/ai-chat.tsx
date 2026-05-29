"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useCodeStore, type AIMessage, type FollowUpQuestion } from "@/store/code-store";
import {
  Send,
  Trash2,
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
} from "lucide-react";

const QUICK_ACTIONS = [
  { label: "Explain Code", action: "explain" as const, icon: Code2, desc: "Understand what the code does" },
  { label: "Find Bugs", action: "debug" as const, icon: Bug, desc: "Identify issues and errors" },
  { label: "Review Code", action: "review" as const, icon: MessageSquare, desc: "Best practices & quality" },
  { label: "Improve Code", action: "improve" as const, icon: Wand2, desc: "Optimize & refactor" },
];

let followUpId = 0;

export function AIChatSection() {
  const { aiMessages, aiLoading, addAIMessage, clearAIMessages, setAiLoading, html, css, javascript, activeTab } = useCodeStore();
  const [input, setInput] = useState("");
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
    if (!userMessage && action === "chat") return;

    // Add user message
    if (action === "chat" || action === "followup") {
      addAIMessage({
        role: "user",
        content: userMessage,
        isFollowUp: action === "followup",
      });
      setInput("");
    } else {
      addAIMessage({
        role: "user",
        content: action === "explain" ? "Explain this code" :
                 action === "debug" ? "Find bugs in this code" :
                 action === "review" ? "Review this code" :
                 "Improve this code",
        action,
      });
    }

    setAiLoading(true);

    try {
      const code = (action === "chat" || action === "followup") ? "" : getCode();
      const language = (action === "chat" || action === "followup") ? "" : getLanguage();

      // Build conversation history for follow-up questions
      const conversationHistory = (action === "followup" || action === "chat")
        ? aiMessages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          }))
        : [];

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          code,
          language,
          messages: (action === "chat" || action === "followup") ? [{ role: "user", content: userMessage }] : [],
          conversationHistory,
        }),
      });

      const data = await res.json();
      if (data.success) {
        // Parse follow-up questions from the response
        const followUps: FollowUpQuestion[] = (data.followUpQuestions || []).map((q: string) => ({
          id: String(++followUpId),
          question: q,
        }));

        addAIMessage({
          role: "assistant",
          content: data.response,
          action,
          followUpQuestions: followUps.length > 0 ? followUps : undefined,
        });
      } else {
        addAIMessage({
          role: "assistant",
          content: `Error: ${data.error || "AI request failed"}`,
        });
      }
    } catch {
      addAIMessage({
        role: "assistant",
        content: "Error: Could not connect to AI service.",
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleFollowUpClick = (question: string) => {
    if (aiLoading) return;
    sendToAI("followup", question, true);
  };

  const handleSend = () => {
    if (!input.trim() || aiLoading) return;
    sendToAI("chat");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Get last assistant message's follow-ups
  const lastAssistantMsg = [...aiMessages].reverse().find(m => m.role === "assistant");
  const hasFollowUps = lastAssistantMsg?.followUpQuestions && lastAssistantMsg.followUpQuestions.length > 0;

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

      {/* Quick Actions */}
      <div className="px-2 pb-2 grid grid-cols-2 gap-1">
        {QUICK_ACTIONS.map(({ label, action, icon: Icon, desc }) => (
          <button
            key={action}
            onClick={() => sendToAI(action)}
            disabled={aiLoading}
            className="flex flex-col items-start gap-0.5 px-2 py-1.5 bg-[#094771]/60 hover:bg-[#0e5a94] text-left rounded-sm transition-colors disabled:opacity-50 group"
          >
            <div className="flex items-center gap-1.5">
              <Icon className="size-3 text-[#73c991] group-hover:text-[#a0e8b6]" />
              <span className="text-[10px] font-medium text-[#73c991] group-hover:text-[#a0e8b6]">{label}</span>
            </div>
            <span className="text-[9px] text-[#5a8aaa] group-hover:text-[#7ab0d0] pl-[18px]">{desc}</span>
          </button>
        ))}
      </div>

      <div className="h-px bg-[#3c3c3c]" />

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-2 py-2 space-y-1 min-h-0"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#444 transparent" }}
      >
        {aiMessages.length === 0 && !aiLoading && (
          <div className="text-center py-4">
            <div className="size-12 rounded-full bg-[#094771]/30 flex items-center justify-center mx-auto mb-3">
              <Sparkles className="size-5 text-[#007acc]" />
            </div>
            <p className="text-[12px] text-[#858585] mb-1 font-medium">AI Coding Assistant</p>
            <p className="text-[11px] text-[#5a5a5a] leading-4">
              Ask questions, explain code,<br />find bugs, or get code reviews.
            </p>
            <div className="mt-3 space-y-1">
              <p className="text-[9px] uppercase tracking-wider text-[#4a4a4a] font-semibold">Try asking</p>
              {["How do I center a div?", "Explain CSS flexbox", "Fix my JavaScript error"].map((q) => (
                <button
                  key={q}
                  onClick={() => { setInput(q); }}
                  className="block w-full text-[11px] text-[#5a8aaa] hover:text-[#7ab0d0] bg-[#1e1e1e] hover:bg-[#2d2d2d] rounded-sm px-2 py-1 transition-colors"
                >
                  &quot;{q}&quot;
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

      {/* Follow-up Quick Suggestions (when available) */}
      {hasFollowUps && !aiLoading && lastAssistantMsg && (
        <div className="px-2 py-1.5 border-t border-[#2d2d2d] shrink-0">
          <div className="flex items-center gap-1 mb-1.5">
            <Zap className="size-2.5 text-[#cca700]" />
            <span className="text-[9px] font-semibold text-[#cca700] uppercase tracking-wider">Follow-up</span>
          </div>
          <div className="space-y-1">
            {lastAssistantMsg.followUpQuestions!.map((fq) => (
              <button
                key={fq.id}
                onClick={() => handleFollowUpClick(fq.question)}
                disabled={aiLoading}
                className="flex items-center gap-1.5 w-full text-left px-2 py-1 bg-[#1a2744] hover:bg-[#1e3a5f] border border-[#094771]/40 hover:border-[#007acc]/60 rounded-sm transition-colors group disabled:opacity-50"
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
        <div className="flex items-center gap-1">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={aiLoading ? "AI is thinking..." : "Ask a follow-up or new question..."}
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
  aiLoading,
  isLast,
}: {
  message: AIMessage;
  onFollowUpClick: (question: string) => void;
  aiLoading: boolean;
  isLast: boolean;
}) {
  const isUser = message.role === "user";
  const [showFollowUps, setShowFollowUps] = useState(false);
  const hasFollowUps = message.followUpQuestions && message.followUpQuestions.length > 0;

  // Action label for user messages with actions
  const getActionLabel = (action?: string) => {
    switch (action) {
      case "explain": return "Explain";
      case "debug": return "Debug";
      case "review": return "Review";
      case "improve": return "Improve";
      default: return null;
    }
  };

  return (
    <div className={`group ${message.isFollowUp ? "ml-4" : ""}`}>
      {/* Follow-up connector line */}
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
              <span className="text-[9px] px-1.5 py-0.5 bg-[#094771]/60 text-[#73c991] rounded-sm font-medium">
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
              className="whitespace-pre-wrap break-words [&_pre]:bg-[#1e1e1e] [&_pre]:rounded [&_pre]:p-2 [&_pre]:my-1 [&_pre]:overflow-x-auto [&_code]:text-[11px] [&_code]:font-mono [&_p]:mb-1 [&_h1]:text-[13px] [&_h1]:font-bold [&_h2]:text-[12px] [&_h2]:font-bold [&_h3]:text-[12px] [&_h3]:font-semibold [&_ul]:pl-3 [&_ol]:pl-3 [&_li]:mb-0.5 [&_strong]:text-white [&_a]:text-[#3794ff]"
              dangerouslySetInnerHTML={{ __html: formatMarkdown(message.content) }}
            />
          </div>

          {/* Inline follow-up questions (inside assistant messages) */}
          {hasFollowUps && !isUser && (
            <div className="mt-1">
              <button
                onClick={() => setShowFollowUps(!showFollowUps)}
                className="flex items-center gap-1 text-[9px] text-[#007acc] hover:text-[#4db8ff] transition-colors"
              >
                <ChevronRight className={`size-2.5 transition-transform ${showFollowUps ? "rotate-90" : ""}`} />
                <span className="font-medium">
                  {showFollowUps ? "Hide" : "Show"} follow-up questions ({message.followUpQuestions!.length})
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
