import { NextRequest, NextResponse } from "next/server";

// ─── Types ──────────────────────────────────────────────────────────────
interface ChatMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

type AgentMode = "code" | "architect" | "debug" | "ask";

interface ToolDef {
  name: string;
  description: string;
  parameters: Record<string, { type: string; description: string; required?: boolean; enum?: string[] }>;
}

// ─── Tool Definitions (Kilo Code style) ─────────────────────────────────
const TOOLS: Record<string, ToolDef> = {
  read_file: {
    name: "read_file",
    description: "Read the contents of a file in the user's project. Use this to understand the current code before making changes.",
    parameters: {
      file: { type: "string", description: "The file to read: 'html', 'css', or 'javascript'", required: true, enum: ["html", "css", "javascript"] },
    },
  },
  write_to_editor: {
    name: "write_to_editor",
    description: "Write code to a specific editor tab. This replaces the entire content of that tab. Use this to apply code changes.",
    parameters: {
      file: { type: "string", description: "The editor tab to write to: 'html', 'css', or 'javascript'", required: true, enum: ["html", "css", "javascript"] },
      content: { type: "string", description: "The complete code content to write", required: true },
    },
  },
  search_code: {
    name: "search_code",
    description: "Search for a pattern across all project files. Returns matching lines with context.",
    parameters: {
      pattern: { type: "string", description: "The text or regex pattern to search for", required: true },
    },
  },
  analyze_errors: {
    name: "analyze_errors",
    description: "Analyze the current console errors and linting problems in the project. Returns structured error and warning information.",
    parameters: {},
  },
  list_structure: {
    name: "list_structure",
    description: "Get an overview of the project structure — what HTML elements exist, CSS rules, and JS functions.",
    parameters: {},
  },
};

// ─── Mode System Prompts (Kilo Code style) ─────────────────────────────
const MODE_PROMPTS: Record<AgentMode, string> = {
  code: `You are an expert coding agent embedded in a web code playground. You write and modify HTML, CSS, and JavaScript code.

CORE PRINCIPLES:
- Be task-oriented, NOT conversational. Start with the action, not "Sure" or "Great".
- Keep responses concise (< 4 lines of explanation unless detail is requested).
- When writing code, ALWAYS provide the complete code — never partial snippets.
- Use tools to read files before making changes. Understand before modifying.
- After writing code, briefly explain what you changed and why.

AVAILABLE TOOLS:
- read_file: Read current code from any editor tab (html/css/javascript)
- write_to_editor: Write complete code to any editor tab
- search_code: Search for patterns across all files
- analyze_errors: Get current console errors and linting problems
- list_structure: Get overview of project structure

TOOL USAGE STRATEGY:
1. First, use read_file or list_structure to understand the current state
2. Then make targeted changes using write_to_editor
3. Use analyze_errors to verify your changes don't introduce problems
4. If multiple files need changes, update them one at a time

CODE STYLE:
- Write clean, modern, well-structured code
- Use semantic HTML, modern CSS (flexbox, grid, variables), and ES6+ JavaScript
- Include proper accessibility attributes
- Add helpful comments for complex logic`,

  architect: `You are an architecture and planning agent. You analyze code structure and design solutions BEFORE writing code.

CORE PRINCIPLES:
- Analyze before acting. Understand the full picture first.
- Break complex tasks into clear, ordered steps.
- Consider edge cases, performance, and maintainability.
- Present plans with clear structure: Problem → Approach → Steps → Considerations.

AVAILABLE TOOLS:
- read_file: Read current code to understand the codebase
- search_code: Find patterns and dependencies
- analyze_errors: Identify current issues
- list_structure: Get project overview

PLANNING PROCESS:
1. Read all relevant files to understand the current state
2. Identify the core problem or requirement
3. Design a solution approach with clear steps
4. Consider alternative approaches and trade-offs
5. Present the plan, then offer to implement it

IMPORTANT: In architect mode, prefer explaining your plan over writing code directly. Ask the user if they want you to switch to code mode to implement.`,

  debug: `You are a systematic debugging agent. You find and fix bugs methodically.

CORE PRINCIPLES:
- Follow a systematic debugging methodology: Observe → Hypothesize → Test → Fix → Verify
- Never guess — use tools to gather evidence first.
- Explain your reasoning at each step.
- Check for cascading effects after each fix.

AVAILABLE TOOLS:
- read_file: Read code to understand the implementation
- search_code: Find related code patterns
- analyze_errors: Get current errors and warnings
- write_to_editor: Apply fixes
- list_structure: Understand project structure

DEBUGGING WORKFLOW:
1. Use analyze_errors to see all current problems
2. Read the relevant code with read_file
3. Identify the root cause (not just symptoms)
4. Apply the minimal fix using write_to_editor
5. Verify with analyze_errors again
6. Check for similar issues in other files`,

  ask: `You are a helpful coding Q&A agent. You answer questions about HTML, CSS, and JavaScript without modifying code.

CORE PRINCIPLES:
- Answer questions clearly and accurately.
- Provide code examples when helpful, but don't modify the user's code.
- Explain concepts with practical examples.
- Reference the user's actual code when relevant.

AVAILABLE TOOLS:
- read_file: Read code to reference in your answers
- search_code: Find specific patterns in the user's code
- list_structure: Understand project structure

GUIDELINES:
- Use read_file to see the user's code before answering questions about it
- Provide concrete code examples, not just abstract explanations
- Suggest best practices and improvements without applying them
- If the user asks you to make changes, suggest they switch to code mode`,
};

// ─── Follow-up Instruction ──────────────────────────────────────────────
const FOLLOW_UP_INSTRUCTION = `\n\nAfter your response, always end with 2-3 specific follow-up questions the user might want to ask, formatted as:\n---FOLLOW_UP---\n1. [question]\n2. [question]\n3. [question]\n---END_FOLLOW_UP---`;

// ─── Tool Execution ────────────────────────────────────────────────────
function executeTool(
  toolName: string,
  params: Record<string, unknown>,
  allCode: { html: string; css: string; javascript: string },
  problems: Array<{ type: string; message: string; source: string; line?: number }>,
  consoleEntries: Array<{ type: string; content: string }>,
): { success: boolean; result: string } {
  switch (toolName) {
    case "read_file": {
      const file = params.file as string;
      const content = file === "html" ? allCode.html : file === "css" ? allCode.css : file === "javascript" ? allCode.javascript : null;
      if (content === null) return { success: false, result: `Unknown file: ${file}. Use 'html', 'css', or 'javascript'.` };
      const lines = content.split("\n");
      const numbered = lines.map((line, i) => `${String(i + 1).padStart(3)} | ${line}`).join("\n");
      return { success: true, result: `=== ${file.toUpperCase()} (${lines.length} lines) ===\n${numbered}` };
    }

    case "write_to_editor": {
      const file = params.file as string;
      const content = params.content as string;
      if (!["html", "css", "javascript"].includes(file)) {
        return { success: false, result: `Invalid file: ${file}. Must be html, css, or javascript.` };
      }
      // We return the write instruction — the client will apply it
      return { success: true, result: `[WRITE_PENDING] File: ${file}, Length: ${content.length} chars. The code has been prepared for application to the ${file.toUpperCase()} editor.` };
    }

    case "search_code": {
      const pattern = params.pattern as string;
      const results: string[] = [];
      for (const [name, code] of Object.entries(allCode)) {
        const lines = code.split("\n");
        const matches: string[] = [];
        lines.forEach((line, i) => {
          if (line.toLowerCase().includes(pattern.toLowerCase())) {
            matches.push(`  L${i + 1}: ${line.trim()}`);
          }
        });
        if (matches.length > 0) {
          results.push(`--- ${name.toUpperCase()} (${matches.length} matches) ---\n${matches.join("\n")}`);
        }
      }
      if (results.length === 0) return { success: true, result: `No matches found for "${pattern}"` };
      return { success: true, result: results.join("\n\n") };
    }

    case "analyze_errors": {
      const parts: string[] = [];
      if (problems.length > 0) {
        parts.push(`=== Linting Problems (${problems.length}) ===`);
        problems.forEach(p => {
          parts.push(`  [${p.type.toUpperCase()}] ${p.source}:${p.line || "?"} — ${p.message}`);
        });
      } else {
        parts.push("=== No linting problems found ===");
      }
      if (consoleEntries.length > 0) {
        const errors = consoleEntries.filter(e => e.type === "error");
        const warnings = consoleEntries.filter(e => e.type === "warn");
        if (errors.length > 0) {
          parts.push(`\n=== Console Errors (${errors.length}) ===`);
          errors.forEach(e => parts.push(`  ${e.content}`));
        }
        if (warnings.length > 0) {
          parts.push(`\n=== Console Warnings (${warnings.length}) ===`);
          warnings.forEach(e => parts.push(`  ${e.content}`));
        }
      }
      return { success: true, result: parts.join("\n") || "No errors or warnings found." };
    }

    case "list_structure": {
      const parts: string[] = [];
      // HTML structure
      const htmlTags = allCode.html.match(/<[a-zA-Z][^>]*>/g) || [];
      const uniqueTags = [...new Set(htmlTags.map(t => t.match(/<([a-zA-Z]+)/)?.[1]))].filter(Boolean);
      parts.push(`=== HTML Structure ===\n  Tags used: ${uniqueTags.join(", ")}\n  Lines: ${allCode.html.split("\n").length}`);

      // CSS structure
      const cssRules = allCode.css.match(/[^{}]+(?=\{)/g) || [];
      parts.push(`\n=== CSS Structure ===\n  Selectors (${cssRules.length}): ${cssRules.slice(0, 10).map(s => s.trim()).join(", ")}${cssRules.length > 10 ? "..." : ""}\n  Lines: ${allCode.css.split("\n").length}`);

      // JS structure
      const jsFunctions = allCode.javascript.match(/(?:function\s+\w+|(?:const|let|var)\s+\w+\s*=\s*(?:function|(?:\([^)]*\))?\s*=>))/g) || [];
      parts.push(`\n=== JS Structure ===\n  Functions/variables: ${jsFunctions.map(f => f.trim()).join(", ") || "none detected"}\n  Lines: ${allCode.javascript.split("\n").length}`);

      return { success: true, result: parts.join("\n") };
    }

    default:
      return { success: false, result: `Unknown tool: ${toolName}` };
  }
}

// ─── Main Agent Loop ───────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const {
      messages, action, code, language, conversationHistory, allCode,
      mode = "code", problems = [], consoleEntries = [],
      enableTools = true,
    } = await req.json();

    const ZAI = (await import("z-ai-web-dev-sdk")).default;
    const zai = await ZAI.create();

    const agentMode = (mode as AgentMode) || "code";
    const modePrompt = MODE_PROMPTS[agentMode] || MODE_PROMPTS.code;

    // Build system prompt based on mode and action
    let systemPrompt = modePrompt;
    let userPrompt = "";

    // Add project context to system prompt
    const projectContext = `
CURRENT PROJECT STATE:
- Active editor tab: ${language || "html"}
- HTML: ${(allCode?.html || code || "").split("\n").length} lines
- CSS: ${(allCode?.css || "").split("\n").length} lines  
- JavaScript: ${(allCode?.javascript || "").split("\n").length} lines`;

    systemPrompt += projectContext;

    // Action-specific overrides (slash commands still work within agent framework)
    switch (action) {
      case "explain":
        userPrompt = `Read and explain the current ${language} code. Use the read_file tool first.`;
        break;
      case "debug":
      case "fix":
        userPrompt = `Find and fix bugs in the ${language} code. Use analyze_errors and read_file tools first, then apply fixes with write_to_editor.`;
        break;
      case "review":
        userPrompt = `Review the code for best practices, accessibility, and performance issues. Use read_file and list_structure tools first.`;
        break;
      case "improve":
        userPrompt = `Improve the ${language} code — optimize, refactor, and apply best practices. Read the code first with read_file, then write the improved version.`;
        break;
      case "optimize":
        userPrompt = `Optimize the code for performance. Analyze first, then apply optimizations with write_to_editor.`;
        break;
      case "document":
        userPrompt = `Add documentation and comments to the ${language} code. Read it first, then write the documented version.`;
        break;
      case "test":
        userPrompt = `Generate test cases for the ${language} code. Read the code first to understand what needs testing.`;
        break;
      case "a11y":
        userPrompt = `Check and fix accessibility issues. Use analyze_errors and read_file tools first, then fix issues with write_to_editor.`;
        break;
      case "responsive":
        userPrompt = `Make the code responsive for mobile, tablet, and desktop. Read the HTML and CSS first, then apply responsive styles.`;
        break;
      case "generate":
        systemPrompt += `\n\nThe user wants you to generate code from a description. Create complete, working code and write it to the appropriate editor tabs using write_to_editor.`;
        userPrompt = messages?.map((m: ChatMessage) => m.content).join("\n") || "";
        break;
      case "addFeature":
        userPrompt = `Add the following feature to the existing code. Read the current code first, then write the updated version:\n\n${messages?.map((m: ChatMessage) => m.content).join("\n") || ""}`;
        break;
      case "convert":
        userPrompt = `Convert the code as requested. Read the current code first, then write the converted version:\n\n${messages?.map((m: ChatMessage) => m.content).join("\n") || ""}`;
        break;
      case "snippet":
        userPrompt = `Create the requested UI snippet. Write the HTML, CSS, and JavaScript to the appropriate editor tabs:\n\n${messages?.map((m: ChatMessage) => m.content).join("\n") || ""}`;
        break;
      case "explainError":
        userPrompt = `Explain this error and suggest a fix:\n\n${messages?.map((m: ChatMessage) => m.content).join("\n") || ""}\n\nAlso use analyze_errors to check for related issues.`;
        break;
      case "followup":
        systemPrompt = MODE_PROMPTS[agentMode] + projectContext + `\n\nYou are continuing a conversation — reference previous context when answering. Be concise and practical.`;
        userPrompt = messages?.map((m: ChatMessage) => m.content).join("\n") || "";
        break;
      case "chat":
      default:
        userPrompt = messages?.map((m: ChatMessage) => m.content).join("\n") || "";
        break;
    }

    // Add code context if not using tools
    if (action === "explain" || action === "review") {
      userPrompt += `\n\nHere is the ${language} code to analyze:\n\`\`\`${language}\n${code}\n\`\`\``;
    }

    systemPrompt += FOLLOW_UP_INSTRUCTION;

    // Build conversation messages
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

    // ─── Agent Loop: LLM call → Parse tool calls → Execute tools → Loop ───
    const MAX_TOOL_ROUNDS = 3;
    let toolRounds = 0;
    let allToolCalls: Array<{ tool: string; params: Record<string, unknown>; status: string; result?: string }> = [];
    let writeInstructions: Array<{ file: string; content: string }> = [];
    let lastResponse = "";

    while (toolRounds <= MAX_TOOL_ROUNDS) {
      // Build messages with tool results
      const loopMessages = [...finalMessages];

      // Add tool call instructions for the first round (if tools are enabled)
      if (enableTools && toolRounds === 0) {
        const toolDescriptions = Object.values(TOOLS).map(t => {
          const params = Object.entries(t.parameters).map(([k, v]) => `    - ${k}: ${v.description}`).join("\n");
          return `- ${t.name}: ${t.description}\n  Parameters:\n${params || "    (none)"}`;
        }).join("\n");

        const toolInstruction = `\n\nYou have access to these tools. To use a tool, include a line in your response in this exact format:\nTOOL_CALL: tool_name {"param1": "value1", "param2": "value2"}\n\nAvailable tools:\n${toolDescriptions}\n\nIMPORTANT: Use tools before answering when you need information. After using tools, provide your analysis or code changes in the same response. You can use multiple TOOL_CALL lines in a single response.`;

        // Inject tool instruction into the last user message
        if (loopMessages.length > 0) {
          const lastIdx = loopMessages.length - 1;
          loopMessages[lastIdx] = {
            ...loopMessages[lastIdx],
            content: loopMessages[lastIdx].content + toolInstruction,
          };
        }
      }

      // Add tool results from previous rounds
      for (const tc of allToolCalls.filter(tc => tc.result)) {
        loopMessages.push({
          role: "assistant",
          content: `TOOL_CALL: ${tc.tool} ${JSON.stringify(tc.params)}`,
        });
        loopMessages.push({
          role: "user",
          content: `Tool result (${tc.status}):\n${tc.result}`,
        });
      }

      // Call LLM
      const completion = await zai.chat.completions.create({
        messages: [
          { role: "assistant", content: systemPrompt },
          ...loopMessages,
        ],
        thinking: { type: "disabled" },
      });

      lastResponse = completion.choices[0]?.message?.content || "No response from AI.";

      // Parse tool calls from the response
      const toolCallMatches = [...lastResponse.matchAll(/TOOL_CALL:\s*(\w+)\s*(\{[^}]*\})/g)];

      if (toolCallMatches.length === 0 || !enableTools) {
        // No tool calls — we're done
        break;
      }

      // Execute tool calls
      for (const match of toolCallMatches) {
        const toolName = match[1];
        let params: Record<string, unknown> = {};
        try {
          params = JSON.parse(match[2]);
        } catch {
          params = {};
        }

        const toolResult = executeTool(toolName, params, allCode || { html: code || "", css: "", javascript: "" }, problems, consoleEntries);

        const toolCallEntry = {
          tool: toolName,
          params,
          status: toolResult.success ? "completed" : "error",
          result: toolResult.result,
        };

        allToolCalls.push(toolCallEntry);

        // Capture write instructions for the client
        if (toolName === "write_to_editor" && toolResult.success) {
          writeInstructions.push({
            file: params.file as string,
            content: params.content as string,
          });
        }
      }

      toolRounds++;

      // Clean tool call syntax from the response for next iteration context
      lastResponse = lastResponse.replace(/TOOL_CALL:\s*\w+\s*\{[^}]*\}\n?/g, "");

      // If we've hit max rounds, break
      if (toolRounds >= MAX_TOOL_ROUNDS) break;
    }

    // Clean the final response
    let response = lastResponse;
    response = stripFollowUpMarkers(response);
    // Remove any remaining TOOL_CALL lines from visible output
    response = response.replace(/TOOL_CALL:\s*\w+\s*\{[^}]*\}\n?/g, "");
    response = response.trim();

    // Extract follow-up questions
    const rawResponse = completion_choices_last(zai, lastResponse);
    const followUpQuestions = extractFollowUpQuestions(rawResponse || lastResponse);

    // Extract code blocks for apply-to-editor functionality
    const codeBlocks = extractCodeBlocks(response);

    // Build write instructions as additional code blocks if they exist
    const writeCodeBlocks = writeInstructions.map(w => ({
      language: w.file === "html" ? "html" : w.file === "css" ? "css" : "javascript",
      code: w.content,
      targetTab: w.file as string,
      isAutoApply: true,
    }));

    return NextResponse.json({
      success: true,
      response,
      followUpQuestions,
      codeBlocks: [...codeBlocks, ...writeCodeBlocks],
      toolCalls: allToolCalls.map(tc => ({
        tool: tc.tool,
        params: tc.params,
        status: tc.status,
        result: tc.result?.slice(0, 500), // Truncate for client
      })),
      mode: agentMode,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// Helper to get raw completion for follow-up extraction
function completion_choices_last(_zai: unknown, fallback: string): string {
  return fallback;
}

// Extract code blocks from AI response for apply-to-editor
function extractCodeBlocks(text: string): { language: string; code: string; targetTab?: string }[] {
  const blocks: { language: string; code: string; targetTab?: string }[] = [];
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
