"use client";

import { useState, useRef, useEffect } from "react";
import { useCodeStore } from "@/store/code-store";
import { Send, Trash2, Sparkles, Code2, Bug, MessageSquare, Wand2, Bot, User } from "lucide-react";

const QUICK_ACTIONS = [
  { label: "Explain Code", action: "explain" as const, icon: Code2 },
  { label: "Find Bugs", action: "debug" as const, icon: Bug },
  { label: "Review Code", action: "review" as const, icon: MessageSquare },
  { label: "Improve Code", action: "improve" as const, icon: Wand2 },
];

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

  const getCode = () => {
    switch (activeTab) {
      case "html": return html;
      case "css": return css;
      case "javascript": return javascript;
    }
  };

  const getLanguage = () => {
    switch (activeTab) {
      case "html": return "HTML";
      case "css": return "CSS";
      case "javascript": return "JavaScript";
    }
  };

  const sendToAI = async (action: string, message?: string) => {
    const userMessage = message || input.trim();
    if (!userMessage && action === "chat") return;

    if (action === "chat") {
      addAIMessage({ role: "user", content: userMessage });
      setInput("");
    } else {
      addAIMessage({
        role: "user",
        content: action === "explain" ? "Explain this code" :
                 action === "debug" ? "Find bugs in this code" :
                 action === "review" ? "Review this code" :
                 "Improve this code",
      });
    }

    setAiLoading(true);

    try {
      const code = action === "chat" ? "" : getCode();
      const language = action === "chat" ? "" : getLanguage();

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          code,
          language,
          messages: action === "chat" ? [{ role: "user", content: userMessage }] : [],
        }),
      });

      const data = await res.json();
      if (data.success) {
        addAIMessage({ role: "assistant", content: data.response });
      } else {
        addAIMessage({ role: "assistant", content: `Error: ${data.error || "AI request failed"}` });
      }
    } catch {
      addAIMessage({ role: "assistant", content: "Error: Could not connect to AI service." });
    } finally {
      setAiLoading(false);
    }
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

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center h-9 px-2 text-[11px] font-semibold tracking-wider text-[#bbbbbb] uppercase shrink-0">
        AI Assistant
      </div>

      {/* Quick Actions */}
      <div className="px-2 pb-2 grid grid-cols-2 gap-1">
        {QUICK_ACTIONS.map(({ label, action, icon: Icon }) => (
          <button
            key={action}
            onClick={() => sendToAI(action)}
            disabled={aiLoading}
            className="flex items-center gap-1 px-2 py-1 bg-[#094771] hover:bg-[#0e5a94] text-[#73c991] text-[10px] rounded-sm transition-colors disabled:opacity-50"
          >
            <Icon className="size-3" />
            {label}
          </button>
        ))}
      </div>

      <div className="h-px bg-[#3c3c3c]" />

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-2 py-2 space-y-2 min-h-0"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#444 transparent" }}
      >
        {aiMessages.length === 0 && !aiLoading && (
          <div className="text-center py-4">
            <Sparkles className="size-6 text-[#007acc] mx-auto mb-2" />
            <p className="text-[12px] text-[#858585] mb-1">AI Coding Assistant</p>
            <p className="text-[11px] text-[#5a5a5a]">
              Ask questions, explain code, find bugs, or get code reviews.
            </p>
          </div>
        )}

        {aiMessages.map((msg) => (
          <div key={msg.id} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : ""}`}>
            {msg.role === "assistant" && (
              <div className="shrink-0 size-5 rounded-full bg-[#094771] flex items-center justify-center mt-0.5">
                <Bot className="size-3 text-[#73c991]" />
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-lg px-2.5 py-1.5 text-[12px] leading-4 overflow-hidden ${
                msg.role === "user"
                  ? "bg-[#094771] text-[#e0e0e0]"
                  : "bg-[#2d2d2d] text-[#cccccc]"
              }`}
            >
              <div className="whitespace-pre-wrap break-words [&_pre]:bg-[#1e1e1e] [&_pre]:rounded [&_pre]:p-2 [&_pre]:my-1 [&_pre]:overflow-x-auto [&_code]:text-[11px] [&_code]:font-mono [&_p]:mb-1 [&_h1]:text-[13px] [&_h1]:font-bold [&_h2]:text-[12px] [&_h2]:font-bold [&_h3]:text-[12px] [&_h3]:font-semibold [&_ul]:pl-3 [&_ol]:pl-3 [&_li]:mb-0.5 [&_strong]:text-white [&_a]:text-[#3794ff]" dangerouslySetInnerHTML={{ __html: formatMarkdown(msg.content) }} />
            </div>
            {msg.role === "user" && (
              <div className="shrink-0 size-5 rounded-full bg-[#3c3c3c] flex items-center justify-center mt-0.5">
                <User className="size-3 text-[#858585]" />
              </div>
            )}
          </div>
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

      {/* Input */}
      <div className="px-2 py-2 border-t border-[#3c3c3c] shrink-0">
        <div className="flex items-center gap-1">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI anything..."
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
          <button
            onClick={clearAIMessages}
            className="flex items-center justify-center size-7 bg-[#3c3c3c] hover:bg-[#505050] text-[#858585] rounded-sm transition-colors"
            title="Clear chat"
          >
            <Trash2 className="size-3" />
          </button>
        </div>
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
