import { NextRequest, NextResponse } from "next/server";

interface ChatMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const { messages, action, code, language, conversationHistory } = await req.json();

    const ZAI = (await import("z-ai-web-dev-sdk")).default;
    const zai = await ZAI.create();

    let systemPrompt: string;
    let userPrompt: string;

    // Build conversation messages for multi-turn context
    const conversationMessages: { role: "user" | "assistant"; content: string }[] = [];

    switch (action) {
      case "explain":
        systemPrompt = "You are an expert coding teacher. Explain code clearly and concisely. Use markdown formatting. Focus on what the code does, how it works, and key concepts. After your explanation, always end with 2-3 specific follow-up questions the user might want to ask, formatted as: ---FOLLOW_UP---\n1. [question]\n2. [question]\n3. [question]\n---END_FOLLOW_UP---";
        userPrompt = `Explain this ${language} code:\n\n${code}`;
        break;
      case "debug":
        systemPrompt = "You are an expert debugger. Find bugs, errors, and potential issues in code. Provide clear explanations of problems and suggest fixes with code examples. Use markdown formatting. After your analysis, always end with 2-3 specific follow-up questions the user might want to ask, formatted as: ---FOLLOW_UP---\n1. [question]\n2. [question]\n3. [question]\n---END_FOLLOW_UP---";
        userPrompt = `Find bugs and issues in this ${language} code:\n\n${code}`;
        break;
      case "review":
        systemPrompt = "You are an expert code reviewer. Review code for best practices, performance, accessibility, and maintainability. Provide specific suggestions with code examples. Use markdown formatting. After your review, always end with 2-3 specific follow-up questions the user might want to ask, formatted as: ---FOLLOW_UP---\n1. [question]\n2. [question]\n3. [question]\n---END_FOLLOW_UP---";
        userPrompt = `Review this ${language} code and suggest improvements:\n\n${code}`;
        break;
      case "improve":
        systemPrompt = "You are an expert developer. Improve the given code by optimizing, refactoring, and applying best practices. Return the improved code with explanations of changes. Use markdown formatting. After your improvements, always end with 2-3 specific follow-up questions the user might want to ask, formatted as: ---FOLLOW_UP---\n1. [question]\n2. [question]\n3. [question]\n---END_FOLLOW_UP---";
        userPrompt = `Improve this ${language} code:\n\n${code}`;
        break;
      case "followup":
        // Follow-up question with full conversation context
        systemPrompt = "You are an AI coding assistant embedded in a code playground. You help users with HTML, CSS, and JavaScript. You are continuing a conversation — reference previous context when answering. Be concise and practical. Use markdown formatting for code blocks. When showing code, always specify the language. After your response, always end with 2-3 specific follow-up questions the user might want to ask next, formatted as: ---FOLLOW_UP---\n1. [question]\n2. [question]\n3. [question]\n---END_FOLLOW_UP---";

        // Build conversation from history
        if (conversationHistory && conversationHistory.length > 0) {
          for (const msg of conversationHistory) {
            // Strip follow-up markers from history to keep it clean
            const cleanContent = stripFollowUpMarkers(msg.content);
            const role: "user" | "assistant" = msg.role === "user" ? "user" : "assistant";
            conversationMessages.push({
              role,
              content: cleanContent,
            });
          }
        }
        // Add the current follow-up question
        userPrompt = messages?.map((m: ChatMessage) => m.content).join("\n") || "";
        break;
      case "chat":
      default:
        systemPrompt = "You are an AI coding assistant embedded in a code playground. You help users with HTML, CSS, and JavaScript questions. Be concise and practical. Use markdown formatting for code blocks. When showing code, always specify the language. After your response, always end with 2-3 specific follow-up questions the user might want to ask, formatted as: ---FOLLOW_UP---\n1. [question]\n2. [question]\n3. [question]\n---END_FOLLOW_UP---";
        userPrompt = messages?.map((m: ChatMessage) => m.content).join("\n") || "";
        break;
    }

    // Build final messages array
    const finalMessages: { role: "user" | "assistant"; content: string }[] = [
      { role: "assistant", content: systemPrompt },
    ];

    // Add conversation history for follow-up actions
    if (action === "followup" && conversationMessages.length > 0) {
      finalMessages.push(...conversationMessages);
    }

    // Add the current user prompt
    finalMessages.push({ role: "user", content: userPrompt });

    // For code actions, also include the code context
    if (["explain", "debug", "review", "improve"].includes(action) && code) {
      // Already included in userPrompt above
    }

    const completion = await zai.chat.completions.create({
      messages: finalMessages,
      thinking: { type: "disabled" },
    });

    let response = completion.choices[0]?.message?.content || "No response from AI.";

    // Extract follow-up questions from the response
    const followUpQuestions = extractFollowUpQuestions(response);

    // Remove follow-up markers from the visible response
    response = stripFollowUpMarkers(response);

    return NextResponse.json({
      success: true,
      response,
      followUpQuestions,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// Extract follow-up questions from AI response
function extractFollowUpQuestions(text: string): string[] {
  // Try with both markers first, then fallback to just opening marker
  let match = text.match(/---FOLLOW_UP---\s*\n?([\s\S]*?)---END_FOLLOW_UP---/);
  if (!match) {
    // Fallback: match from opening marker to end of text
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

  return questions.slice(0, 3); // Max 3 follow-up questions
}

// Remove follow-up markers from the visible response
function stripFollowUpMarkers(text: string): string {
  // Try with both markers first, then fallback to just opening marker
  let result = text.replace(/---FOLLOW_UP---\s*\n?[\s\S]*?---END_FOLLOW_UP---/, "").trim();
  if (result === text) {
    // Fallback: remove from opening marker to end
    result = text.replace(/---FOLLOW_UP---\s*\n?[\s\S]*/, "").trim();
  }
  return result;
}
