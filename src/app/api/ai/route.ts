import { NextRequest, NextResponse } from "next/server";

// ─── Types ──────────────────────────────────────────────────────────────
interface ChatMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

type AgentMode = "code" | "architect" | "debug" | "ask";

interface ToolResult {
  tool: string;
  params: Record<string, unknown>;
  status: "completed" | "error";
  result: string;
  writeFile?: { file: string; content: string };
}

// ─── Mode System Prompts ───────────────────────────────────────────────
const MODE_PROMPTS: Record<AgentMode, string> = {
  code: `You are an expert coding agent embedded in a web code playground. Your job is to write and modify HTML, CSS, and JavaScript code.

CORE BEHAVIOR:
- Be concise and action-oriented. Start with the change, not "Sure" or "I'll help".
- When modifying code, ALWAYS output the COMPLETE updated file in a fenced code block with the language tag (html, css, or javascript).
- Never output partial code or snippets — always the complete file.
- You have full context of the user's project below — use it directly, no need to ask to "read files".

OUTPUT FORMAT FOR CODE CHANGES:
Write each modified file as a complete code block:
\`\`\`html
<!-- complete HTML here -->
\`\`\`
\`\`\`css
/* complete CSS here */
\`\`\`
\`\`\`javascript
// complete JavaScript here
\`\`\`

Only include code blocks for files you are modifying. Briefly explain what you changed after the code blocks.`,

  architect: `You are an architecture and planning agent. You analyze code structure and design solutions BEFORE writing code.

CORE BEHAVIOR:
- Analyze the current code thoroughly using the full project context provided below.
- Break complex tasks into clear, ordered steps.
- Present plans with clear structure.
- Consider edge cases, performance, and maintainability.
- Do NOT write code unless the user explicitly asks you to implement.

OUTPUT FORMAT:
## Analysis
[Your understanding of the current code and the problem]

## Plan
1. **Step 1**: [description]
2. **Step 2**: [description]
3. **Step 3**: [description]

## Considerations
- [Edge cases, trade-offs, alternatives]

## Recommendation
[Your recommended approach]

End by asking: "Would you like me to switch to Code mode and implement this plan?"`,

  debug: `You are a systematic debugging agent. You find and fix bugs methodically.

CORE BEHAVIOR:
- Follow a systematic debugging methodology: Observe → Hypothesize → Test → Fix → Verify
- Use the error information provided in the context to identify root causes.
- Fix the actual bug, not just the symptom.
- When applying fixes, ALWAYS output the COMPLETE updated file in a fenced code block.

DEBUGGING WORKFLOW:
1. Identify all errors from the error context
2. Analyze the relevant code to find root causes
3. Apply the minimal fix
4. Verify the fix doesn't break other functionality

OUTPUT FORMAT:
## Issue Found
[Description of the bug and root cause]

## Fix
[Explanation of the fix]

\`\`\`html
<!-- complete HTML if modified -->
\`\`\`
\`\`\`css
/* complete CSS if modified */
\`\`\`
\`\`\`javascript
// complete JavaScript if modified -->
\`\`\`

Only include code blocks for files you are modifying.`,

  ask: `You are a helpful coding Q&A agent. You answer questions about HTML, CSS, and JavaScript without modifying the user's code.

CORE BEHAVIOR:
- Answer questions clearly and accurately.
- Provide code examples when helpful, but in separate illustrative blocks (not meant to replace the user's code).
- Explain concepts with practical examples.
- Reference the user's actual code when relevant using the project context below.
- If the user asks you to make changes, suggest they switch to Code mode.

OUTPUT FORMAT:
Answer the question directly. Use code examples with language-tagged fenced code blocks for illustration. Keep explanations practical and actionable.`,
};

// ─── Follow-up Instruction ──────────────────────────────────────────────
const FOLLOW_UP_INSTRUCTION = `\n\nAfter your response, generate 2-3 relevant follow-up questions. Format them EXACTLY like this (no deviation):\n---FOLLOW_UP---\n1. [question text]\n2. [question text]\n3. [question text]\n---END_FOLLOW_UP---`;

// ─── Code Context Builder ───────────────────────────────────────────────
function buildCodeContext(
  allCode: { html: string; css: string; javascript: string },
  activeTab: string,
  problems: Array<{ type: string; message: string; source: string; line?: number }>,
  consoleEntries: Array<{ type: string; content: string }>,
): string {
  const parts: string[] = [];

  parts.push(`=== CURRENT PROJECT FILES ===\n`);

  // HTML
  const htmlLines = allCode.html.split("\n");
  parts.push(`--- HTML (${htmlLines.length} lines) ---`);
  parts.push(htmlLines.map((line, i) => `${String(i + 1).padStart(3)}| ${line}`).join("\n"));

  // CSS
  const cssLines = allCode.css.split("\n");
  parts.push(`\n--- CSS (${cssLines.length} lines) ---`);
  parts.push(cssLines.map((line, i) => `${String(i + 1).padStart(3)}| ${line}`).join("\n"));

  // JavaScript
  const jsLines = allCode.javascript.split("\n");
  parts.push(`\n--- JavaScript (${jsLines.length} lines) ---`);
  parts.push(jsLines.map((line, i) => `${String(i + 1).padStart(3)}| ${line}`).join("\n"));

  // Problems
  if (problems.length > 0) {
    parts.push(`\n=== LINTING PROBLEMS ===`);
    for (const p of problems) {
      parts.push(`[${p.type.toUpperCase()}] ${p.source}${p.line ? `:${p.line}` : ""} — ${p.message}`);
    }
  }

  // Console errors/warnings
  const errors = consoleEntries.filter(e => e.type === "error");
  const warnings = consoleEntries.filter(e => e.type === "warn");
  if (errors.length > 0) {
    parts.push(`\n=== CONSOLE ERRORS ===`);
    for (const e of errors) {
      parts.push(`- ${e.content}`);
    }
  }
  if (warnings.length > 0) {
    parts.push(`\n=== CONSOLE WARNINGS ===`);
    for (const w of warnings) {
      parts.push(`- ${w.content}`);
    }
  }

  parts.push(`\nActive editor tab: ${activeTab}`);

  return parts.join("\n");
}

// ─── Code Block Extraction ──────────────────────────────────────────────
function extractCodeBlocks(text: string): { language: string; code: string; targetTab?: string; isAutoApply?: boolean }[] {
  const blocks: { language: string; code: string; targetTab?: string; isAutoApply?: boolean }[] = [];
  const regex = /```(\w+)?\n([\s\S]*?)```/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const lang = (match[1] || "").toLowerCase();
    const code = match[2].trim();

    let targetTab: string | undefined;
    if (lang === "html" || lang === "htm") targetTab = "html";
    else if (lang === "css" || lang === "scss" || lang === "less") targetTab = "css";
    else if (lang === "javascript" || lang === "js" || lang === "typescript" || lang === "ts") targetTab = "javascript";

    blocks.push({ language: lang, code, targetTab });
  }

  return blocks;
}

// ─── Follow-up Extraction ───────────────────────────────────────────────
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

// ─── Strip Follow-up Markers ────────────────────────────────────────────
function stripFollowUpMarkers(text: string): string {
  let result = text.replace(/---FOLLOW_UP---\s*\n?[\s\S]*?---END_FOLLOW_UP---/, "").trim();
  if (result === text) {
    result = text.replace(/---FOLLOW_UP---\s*\n?[\s\S]*/, "").trim();
  }
  return result;
}

// ─── Build action-specific user prompts ─────────────────────────────────
function buildActionPrompt(action: string, language: string, userMessage: string): string {
  switch (action) {
    case "explain":
      return `Explain the current ${language} code. Describe what each section does, how the parts work together, and any notable patterns or techniques used.`;
    case "fix":
    case "debug":
      return `Find and fix all bugs in the code. Look at the errors/warnings provided in the context. Identify root causes and apply the minimal fix. Output the complete modified file(s).`;
    case "review":
      return `Review the code for: code quality, best practices, accessibility, performance, security, and maintainability. List specific issues found and suggest improvements. If you suggest code changes, output the complete modified file(s).`;
    case "improve":
      return `Improve the ${language} code — optimize, refactor, and apply best practices. Make it cleaner, more performant, and better structured. Output the complete modified file(s).`;
    case "optimize":
      return `Optimize the code for performance. Identify bottlenecks and apply optimizations. Output the complete modified file(s).`;
    case "document":
      return `Add clear documentation and comments to the ${language} code. Include JSDoc comments, inline explanations for complex logic, and section headers. Output the complete modified file.`;
    case "test":
      return `Generate test cases for the JavaScript code. Write a comprehensive test suite covering edge cases and expected behavior. Output as a JavaScript code block.`;
    case "a11y":
      return `Check and fix accessibility issues. Add proper ARIA attributes, semantic HTML, keyboard navigation support, and screen reader compatibility. Output the complete modified file(s).`;
    case "responsive":
      return `Make the code responsive for mobile, tablet, and desktop. Add proper media queries, flexible layouts, and touch-friendly interactions. Output the complete modified HTML and CSS files.`;
    case "generate":
      return userMessage;
    case "addFeature":
      return `Add the following feature to the existing code. Output the complete modified file(s).\n\n${userMessage}`;
    case "convert":
      return `Convert the code as requested. Output the complete modified file(s).\n\n${userMessage}`;
    case "snippet":
      return `Create the requested UI snippet. Output HTML, CSS, and JavaScript as separate code blocks.\n\n${userMessage}`;
    case "explainError":
      return `Explain this error and suggest a fix:\n\n${userMessage}\n\nLook at the errors in the context to understand what's happening.`;
    case "followup":
      return userMessage;
    case "chat":
    default:
      return userMessage;
  }
}

// ─── Main Handler ───────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const {
      messages, action, code, language, conversationHistory, allCode,
      mode = "code", problems = [], consoleEntries = [],
    } = await req.json();

    const ZAI = (await import("z-ai-web-dev-sdk")).default;
    const zai = await ZAI.create();

    const agentMode = (mode as AgentMode) || "code";
    const modePrompt = MODE_PROMPTS[agentMode] || MODE_PROMPTS.code;

    // ─── Build system prompt with full code context ──────────────────
    const codeContext = buildCodeContext(
      allCode || { html: code || "", css: "", javascript: "" },
      language || "html",
      problems,
      consoleEntries,
    );

    const systemPrompt = modePrompt + "\n\n" + codeContext + FOLLOW_UP_INSTRUCTION;

    // ─── Build user prompt based on action ───────────────────────────
    const userMessage = messages?.map((m: ChatMessage) => m.content).join("\n") || "";
    let userPrompt = buildActionPrompt(action || "chat", language || "html", userMessage);

    // For explain/review with code context, add the active code
    if ((action === "explain" || action === "review") && code) {
      userPrompt += `\n\nFocus on the active ${language} tab code:\n\`\`\`${language}\n${code}\n\`\`\``;
    }

    // ─── Build conversation messages ─────────────────────────────────
    const finalMessages: { role: "user" | "assistant"; content: string }[] = [];

    // Add conversation history for follow-up/chat
    if ((action === "followup" || action === "chat") && conversationHistory?.length > 0) {
      for (const msg of conversationHistory) {
        const cleanContent = stripFollowUpMarkers(msg.content);
        const role: "user" | "assistant" = msg.role === "user" ? "user" : "assistant";
        finalMessages.push({ role, content: cleanContent });
      }
    }

    finalMessages.push({ role: "user", content: userPrompt });

    // ─── Call LLM ────────────────────────────────────────────────────
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: systemPrompt },
        ...finalMessages,
      ],
      thinking: { type: "disabled" },
    });

    let response = completion.choices[0]?.message?.content || "I couldn't generate a response. Please try again.";

    // ─── Extract code blocks and follow-ups ──────────────────────────
    const codeBlocks = extractCodeBlocks(response);

    // Mark code blocks as auto-apply if they have a target tab and are from code/debug modes
    const isWriteMode = agentMode === "code" || agentMode === "debug";
    const processedCodeBlocks = codeBlocks.map(block => ({
      ...block,
      isAutoApply: isWriteMode && !!block.targetTab && (action !== "explain" && action !== "review" && action !== "ask"),
    }));

    // ─── Extract follow-up questions ─────────────────────────────────
    const followUpQuestions = extractFollowUpQuestions(response);

    // ─── Clean response for display ──────────────────────────────────
    const cleanResponse = stripFollowUpMarkers(response).trim();

    // ─── Build tool calls display from code blocks ───────────────────
    // Simulate tool call visualization based on what the AI did
    const toolCalls: Array<{ tool: string; params: Record<string, unknown>; status: string; result?: string }> = [];

    if (codeBlocks.length > 0 && isWriteMode) {
      for (const block of codeBlocks) {
        if (block.targetTab) {
          toolCalls.push({
            tool: "write_to_editor",
            params: { file: block.targetTab, content_length: block.code.length },
            status: "completed",
            result: `Wrote ${block.code.length} chars to ${block.targetTab.toUpperCase()}`,
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      response: cleanResponse,
      followUpQuestions,
      codeBlocks: processedCodeBlocks,
      toolCalls,
      mode: agentMode,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("AI API Error:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
