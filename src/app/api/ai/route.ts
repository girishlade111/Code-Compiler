import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { messages, action, code, language } = await req.json();

    const ZAI = (await import("z-ai-web-dev-sdk")).default;
    const zai = await ZAI.create();

    let systemPrompt: string;
    let userPrompt: string;

    switch (action) {
      case "explain":
        systemPrompt = "You are an expert coding teacher. Explain code clearly and concisely. Use markdown formatting. Focus on what the code does, how it works, and key concepts.";
        userPrompt = `Explain this ${language} code:\n\n${code}`;
        break;
      case "debug":
        systemPrompt = "You are an expert debugger. Find bugs, errors, and potential issues in code. Provide clear explanations of problems and suggest fixes. Use markdown formatting.";
        userPrompt = `Find bugs and issues in this ${language} code:\n\n${code}`;
        break;
      case "review":
        systemPrompt = "You are an expert code reviewer. Review code for best practices, performance, accessibility, and maintainability. Provide specific suggestions. Use markdown formatting.";
        userPrompt = `Review this ${language} code and suggest improvements:\n\n${code}`;
        break;
      case "improve":
        systemPrompt = "You are an expert developer. Improve the given code by optimizing, refactoring, and applying best practices. Return the improved code with explanations of changes. Use markdown formatting.";
        userPrompt = `Improve this ${language} code:\n\n${code}`;
        break;
      case "chat":
      default:
        systemPrompt = "You are an AI coding assistant embedded in a code playground. You help users with HTML, CSS, and JavaScript questions. Be concise and practical. Use markdown formatting for code blocks. When showing code, always specify the language.";
        userPrompt = messages?.map((m: { role: string; content: string }) => m.content).join("\n") || "";
        break;
    }

    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      thinking: { type: "disabled" },
    });

    const response = completion.choices[0]?.message?.content || "No response from AI.";

    return NextResponse.json({ success: true, response });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
