import { NextRequest, NextResponse } from "next/server";

interface ChatMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

const FOLLOW_UP_INSTRUCTION = `\n\nAfter your response, always end with 2-3 specific follow-up questions the user might want to ask, formatted as:\n---FOLLOW_UP---\n1. [question]\n2. [question]\n3. [question]\n---END_FOLLOW_UP---`;

export async function POST(req: NextRequest) {
  try {
    const { messages, action, code, language, conversationHistory, allCode } = await req.json();

    const ZAI = (await import("z-ai-web-dev-sdk")).default;
    const zai = await ZAI.create();

    let systemPrompt: string;
    let userPrompt: string;

    // Build conversation messages for multi-turn context
    const conversationMessages: { role: "user" | "assistant"; content: string }[] = [];

    switch (action) {
      case "explain":
        systemPrompt = `You are an expert coding teacher. Explain code clearly and concisely. Use markdown formatting. Focus on what the code does, how it works, and key concepts. Break down complex logic step by step.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Explain this ${language} code:\n\n${code}`;
        break;

      case "debug":
        systemPrompt = `You are an expert debugger. Find bugs, errors, and potential issues in code. Provide clear explanations of problems and suggest fixes with corrected code in code blocks. Use markdown formatting. Always provide the fixed code in a code block with the language specified.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Find bugs and issues in this ${language} code:\n\n${code}`;
        break;

      case "review":
        systemPrompt = `You are an expert code reviewer. Review code for best practices, performance, accessibility, and maintainability. Provide specific suggestions with improved code examples. Use markdown formatting. Always provide improved code in code blocks with the language specified.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Review this ${language} code and suggest improvements:\n\n${code}`;
        break;

      case "improve":
        systemPrompt = `You are an expert developer. Improve the given code by optimizing, refactoring, and applying best practices. Return the complete improved code in a code block, then explain what you changed. Use markdown formatting. Always provide the full improved code in a single code block with the language specified.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Improve this ${language} code:\n\n${code}`;
        break;

      case "generate":
        systemPrompt = `You are an expert web developer. Generate clean, well-structured, and modern code based on the user's description. Provide complete, working code in code blocks with the language specified (html, css, or javascript). If the request involves multiple languages, provide separate code blocks for each. Use markdown formatting. Make the code production-ready with proper styling, accessibility, and best practices.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = messages?.map((m: ChatMessage) => m.content).join("\n") || "";
        break;

      case "fix":
        systemPrompt = `You are an expert code fixer. Given code with errors or problems, provide the COMPLETE fixed version in a code block with the language specified. Explain what was wrong and how you fixed it. Use markdown formatting. Always provide the full corrected code in a single code block so it can be directly applied.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Fix the errors in this ${language} code:\n\n${code}`;
        break;

      case "addFeature":
        systemPrompt = `You are an expert web developer. Add the requested feature to the existing code. Provide the COMPLETE updated code in a code block with the language specified, not just the new parts. The code should work as a drop-in replacement. Use markdown formatting.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Current ${language} code:\n\n${code}\n\nAdd this feature: ${messages?.map((m: ChatMessage) => m.content).join("\n") || ""}`;
        break;

      case "convert":
        systemPrompt = `You are an expert code converter. Convert the given code as requested. Provide the converted code in a code block with the appropriate language specified. Use markdown formatting. Explain key differences.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = messages?.map((m: ChatMessage) => m.content).join("\n") || "";
        break;

      case "optimize":
        systemPrompt = `You are a performance optimization expert. Analyze the code for performance issues and provide an optimized version. Focus on: rendering performance, memory usage, algorithmic efficiency, and user-perceived performance. Provide the complete optimized code in a code block. Use markdown formatting.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Optimize this ${language} code for performance:\n\n${code}`;
        break;

      case "a11y":
        systemPrompt = `You are a web accessibility (WCAG) expert. Review the code for accessibility issues and provide fixes. Cover: ARIA attributes, semantic HTML, keyboard navigation, screen reader support, color contrast, focus management. Provide the complete fixed code in a code block. Use markdown formatting.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Check and fix accessibility issues in this code:\n\nHTML:\n${allCode?.html || code}\n\nCSS:\n${allCode?.css || ""}\n\nJavaScript:\n${allCode?.javascript || ""}`;
        break;

      case "responsive":
        systemPrompt = `You are a responsive design expert. Make the given code fully responsive for mobile, tablet, and desktop. Use modern CSS techniques (flexbox, grid, clamp, media queries). Provide the complete responsive code in a code block. Use markdown formatting.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Make this code responsive:\n\nHTML:\n${allCode?.html || code}\n\nCSS:\n${allCode?.css || ""}`;
        break;

      case "document":
        systemPrompt = `You are a documentation expert. Add clear, concise comments and JSDoc-style documentation to the code. Explain the purpose of functions, parameters, return values, and complex logic. Provide the complete documented code in a code block with the language specified. Use markdown formatting.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Add documentation to this ${language} code:\n\n${code}`;
        break;

      case "test":
        systemPrompt = `You are a testing expert. Generate comprehensive test cases for the given code. Cover edge cases, error handling, and typical usage. Provide the test code in a code block. Use markdown formatting.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Generate tests for this ${language} code:\n\n${code}`;
        break;

      case "snippet":
        systemPrompt = `You are a web development expert. Provide a clean, modern, production-ready code snippet for the requested UI component or pattern. Include HTML structure, CSS styling, and JavaScript behavior as separate code blocks. Make it visually polished and functional. Use markdown formatting.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = `Create a snippet for: ${messages?.map((m: ChatMessage) => m.content).join("\n") || ""}`;
        break;

      case "explainError":
        systemPrompt = `You are an expert at diagnosing and explaining programming errors. Given an error message and the relevant code, explain what the error means, why it occurred, and how to fix it. Provide the fixed code in a code block if applicable. Use markdown formatting.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = messages?.map((m: ChatMessage) => m.content).join("\n") || "";
        break;

      case "followup":
        systemPrompt = `You are an AI coding assistant embedded in a code playground. You help users with HTML, CSS, and JavaScript. You are continuing a conversation — reference previous context when answering. Be concise and practical. Use markdown formatting for code blocks. When showing code, always specify the language. If providing code that should replace the user's current code, put it in a code block with the language specified (html, css, or javascript).${FOLLOW_UP_INSTRUCTION}`;
        if (conversationHistory && conversationHistory.length > 0) {
          for (const msg of conversationHistory) {
            const cleanContent = stripFollowUpMarkers(msg.content);
            const role: "user" | "assistant" = msg.role === "user" ? "user" : "assistant";
            conversationMessages.push({ role, content: cleanContent });
          }
        }
        userPrompt = messages?.map((m: ChatMessage) => m.content).join("\n") || "";
        break;

      case "chat":
      default:
        systemPrompt = `You are an AI coding assistant embedded in a code playground. You help users with HTML, CSS, and JavaScript questions. Be concise and practical. Use markdown formatting for code blocks. When showing code, always specify the language (html, css, or javascript). If providing code that should replace the user's current code, put it in a code block with the language specified.${FOLLOW_UP_INSTRUCTION}`;
        userPrompt = messages?.map((m: ChatMessage) => m.content).join("\n") || "";
        break;
    }

    // Build final messages array
    const finalMessages: { role: "user" | "assistant"; content: string }[] = [
      { role: "assistant", content: systemPrompt },
    ];

    if (action === "followup" && conversationMessages.length > 0) {
      finalMessages.push(...conversationMessages);
    }

    finalMessages.push({ role: "user", content: userPrompt });

    const completion = await zai.chat.completions.create({
      messages: finalMessages,
      thinking: { type: "disabled" },
    });

    let response = completion.choices[0]?.message?.content || "No response from AI.";

    // Extract follow-up questions
    const followUpQuestions = extractFollowUpQuestions(response);

    // Remove follow-up markers from visible response
    response = stripFollowUpMarkers(response);

    // Extract code blocks for apply-to-editor functionality
    const codeBlocks = extractCodeBlocks(response);

    return NextResponse.json({
      success: true,
      response,
      followUpQuestions,
      codeBlocks,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// Extract code blocks from AI response for apply-to-editor
function extractCodeBlocks(text: string): { language: string; code: string; targetTab?: string }[] {
  const blocks: { language: string; code: string; targetTab?: string }[] = [];
  const regex = /```(\w+)?\n([\s\S]*?)```/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const lang = (match[1] || "").toLowerCase();
    const code = match[2].trim();

    // Map language to target tab
    let targetTab: string | undefined;
    if (lang === "html" || lang === "htm") targetTab = "html";
    else if (lang === "css" || lang === "scss" || lang === "less") targetTab = "css";
    else if (lang === "javascript" || lang === "js" || lang === "typescript" || lang === "ts") targetTab = "javascript";

    blocks.push({
      language: lang,
      code,
      targetTab,
    });
  }

  return blocks;
}

// Extract follow-up questions from AI response
function extractFollowUpQuestions(text: string): string[] {
  let match = text.match(/---FOLLOW_UP---\s*\n?([\s\S]*?)---END_FOLLOW_UP---/);
  if (!match) {
    match = text.match(/---FOLLOW_UP---\s*\n?([\s\S]*)/);
  }
  if (!match) return [];

  const questions: string[] = [];
  const lines = match[1].trim().split("\n");

  for (const line of lines) {
    const qMatch = line.match(/^\d+\.\s*(.+)/);
    if (qMatch && qMatch[1].trim()) {
      questions.push(qMatch[1].trim());
    }
  }

  return questions.slice(0, 3);
}

// Remove follow-up markers from the visible response
function stripFollowUpMarkers(text: string): string {
  let result = text.replace(/---FOLLOW_UP---\s*\n?[\s\S]*?---END_FOLLOW_UP---/, "").trim();
  if (result === text) {
    result = text.replace(/---FOLLOW_UP---\s*\n?[\s\S]*/, "").trim();
  }
  return result;
}
