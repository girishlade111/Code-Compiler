import type { ProblemEntry } from "@/store/code-store";

export function lintCode(html: string, css: string, js: string): ProblemEntry[] {
  const problems: ProblemEntry[] = [];
  let id = 0;

  // ─── HTML Linting ────────────────────────────────────────────────
  const htmlLines = html.split("\n");
  const htmlTagRegex = /<\/?([a-zA-Z][a-zA-Z0-9]*)/g;
  const openTags: { tag: string; line: number }[] = [];
  const selfClosing = new Set([
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
  ]);

  htmlLines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const tags = [...line.matchAll(htmlTagRegex)];

    for (const match of tags) {
      const tag = match[1].toLowerCase();
      if (selfClosing.has(tag)) continue;

      if (match[0].startsWith("</")) {
        // Closing tag
        if (openTags.length === 0 || openTags[openTags.length - 1].tag !== tag) {
          problems.push({
            id: String(++id),
            type: "warning",
            message: `Unexpected closing tag </${tag}>`,
            source: "html",
            line: lineNum,
          });
        } else {
          openTags.pop();
        }
      } else {
        // Opening tag
        openTags.push({ tag, line: lineNum });
      }
    }
  });

  // Unclosed tags
  for (const { tag, line } of openTags) {
    problems.push({
      id: String(++id),
      type: "warning",
      message: `Unclosed tag <${tag}>`,
      source: "html",
      line,
    });
  }

  // Check for duplicate IDs
  const idRegex = /id\s*=\s*["']([^"']+)["']/gi;
  const foundIds: string[] = [];
  const idMatches = [...html.matchAll(idRegex)];
  for (const match of idMatches) {
    const idVal = match[1];
    if (foundIds.includes(idVal)) {
      const lineNum = html.substring(0, match.index!).split("\n").length;
      problems.push({
        id: String(++id),
        type: "error",
        message: `Duplicate id="${idVal}" found`,
        source: "html",
        line: lineNum,
      });
    }
    foundIds.push(idVal);
  }

  // ─── CSS Linting ─────────────────────────────────────────────────
  const cssLines = css.split("\n");
  let braceDepth = 0;

  cssLines.forEach((line, idx) => {
    const lineNum = idx + 1;

    // Brace matching
    for (const ch of line) {
      if (ch === "{") braceDepth++;
      if (ch === "}") braceDepth--;
    }

    // Missing semicolons (simple check)
    const trimmed = line.trim();
    if (
      trimmed &&
      !trimmed.startsWith("/*") &&
      !trimmed.startsWith("*") &&
      !trimmed.endsWith("*/") &&
      !trimmed.startsWith("@") &&
      !trimmed.startsWith("}") &&
      !trimmed.startsWith("{") &&
      !trimmed.includes("{") &&
      !trimmed.includes("}") &&
      trimmed.includes(":") &&
      !trimmed.endsWith(";") &&
      !trimmed.endsWith(",")
    ) {
      problems.push({
        id: String(++id),
        type: "warning",
        message: `Missing semicolon: "${trimmed}"`,
        source: "css",
        line: lineNum,
      });
    }
  });

  if (braceDepth > 0) {
    problems.push({
      id: String(++id),
      type: "error",
      message: `Unclosed CSS rule (missing closing brace)`,
      source: "css",
    });
  } else if (braceDepth < 0) {
    problems.push({
      id: String(++id),
      type: "error",
      message: `Extra closing brace in CSS`,
      source: "css",
    });
  }

  // ─── JavaScript Linting ──────────────────────────────────────────
  const jsLines = js.split("\n");
  let parenDepth = 0;
  let bracketDepth = 0;

  jsLines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const trimmed = line.trim();

    // Skip comments and strings (simple)
    if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) return;

    for (const ch of trimmed) {
      if (ch === "(") parenDepth++;
      if (ch === ")") parenDepth--;
      if (ch === "[") bracketDepth++;
      if (ch === "]") bracketDepth--;
    }

    // Common errors: using = instead of == in conditions
    const ifWhileMatch = trimmed.match(/(?:if|while)\s*\(([^)]*=)[^=]/);
    if (ifWhileMatch && !ifWhileMatch[0].includes("==") && !ifWhileMatch[0].includes("===")) {
      problems.push({
        id: String(++id),
        type: "warning",
        message: `Possible assignment in condition (use == or === instead of =)`,
        source: "javascript",
        line: lineNum,
      });
    }

    // Missing console methods
    const consoleMatch = trimmed.match(/console\.(\w+)/);
    if (consoleMatch && !["log", "warn", "error", "info", "debug", "table", "clear", "time", "timeEnd", "group", "groupEnd"].includes(consoleMatch[1])) {
      problems.push({
        id: String(++id),
        type: "warning",
        message: `Unknown console method: console.${consoleMatch[1]}`,
        source: "javascript",
        line: lineNum,
      });
    }

    // document.getElementById may return null
    const getElementMatch = trimmed.match(/document\.getElementById\(['"]([^'"]+)['"]\)/);
    if (getElementMatch && !trimmed.includes("const") && !trimmed.includes("let") && !trimmed.includes("var")) {
      // skip, it's probably fine
    }

    // Check for undefined variable reference to common DOM methods
    if (trimmed.includes("document.getElementById") && !trimmed.includes("null") && !trimmed.includes("?.")) {
      // Count how many times getElementById is used without null check in the next few lines
      // This is a soft warning
    }
  });

  if (parenDepth > 0) {
    problems.push({
      id: String(++id),
      type: "error",
      message: `Unclosed parenthesis in JavaScript`,
      source: "javascript",
    });
  } else if (parenDepth < 0) {
    problems.push({
      id: String(++id),
      type: "error",
      message: `Extra closing parenthesis in JavaScript`,
      source: "javascript",
    });
  }

  if (bracketDepth > 0) {
    problems.push({
      id: String(++id),
      type: "error",
      message: `Unclosed bracket in JavaScript`,
      source: "javascript",
    });
  } else if (bracketDepth < 0) {
    problems.push({
      id: String(++id),
      type: "error",
      message: `Extra closing bracket in JavaScript`,
      source: "javascript",
    });
  }

  // Try to detect syntax errors with Function constructor
  if (js.trim()) {
    try {
      new Function(js);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown syntax error";
      const lineMatch = msg.match(/line (\d+)/i);
      problems.push({
        id: String(++id),
        type: "error",
        message: `Syntax Error: ${msg}`,
        source: "javascript",
        line: lineMatch ? parseInt(lineMatch[1]) : undefined,
      });
    }
  }

  return problems;
}
