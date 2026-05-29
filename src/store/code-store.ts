import { create } from "zustand";

export type TabType = "html" | "css" | "javascript";
export type ActivityType = "explorer" | "search" | "run" | "extensions" | "ai";
export type BottomPanelTab = "console" | "problems" | "output";
export type LayoutDirection = "horizontal" | "vertical";
export type CursorStyle = "line" | "block" | "underline" | "line-thin" | "block-outline" | "underline-thin";
export type CursorBlinking = "blink" | "smooth" | "phase" | "expand" | "solid";
export type LineNumbersType = "on" | "off" | "relative" | "interval";
export type RenderWhitespace = "none" | "boundary" | "selection" | "trailing" | "all";
export type EditorTheme = "vs-dark" | "vs" | "hc-black";
export type ConsoleFilter = "all" | "errors" | "warnings" | "info";
export type PreviewDevice = "responsive" | "mobile" | "tablet" | "desktop";
export type MaximizedPanel = "none" | "editor" | "preview" | "console";
export type AgentMode = "code" | "architect" | "debug" | "ask";

export interface ConsoleEntry {
  id: string;
  type: "log" | "warn" | "error" | "info" | "result";
  content: string;
  timestamp: number;
  source?: string;
  line?: number;
}

export interface ProblemEntry {
  id: string;
  type: "error" | "warning";
  message: string;
  source: "html" | "css" | "javascript";
  line?: number;
  column?: number;
}

export interface FollowUpQuestion {
  id: string;
  question: string;
}

export interface CodeBlock {
  language: string;
  code: string;
  targetTab?: TabType;
  isAutoApply?: boolean;
}

export interface ToolCall {
  id: string;
  tool: string;
  params: Record<string, unknown>;
  status: "running" | "completed" | "error";
  result?: string;
}

export interface AIMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
  action?: string;
  followUpQuestions?: FollowUpQuestion[];
  isFollowUp?: boolean;
  codeBlocks?: CodeBlock[];
  toolCalls?: ToolCall[];
  mode?: AgentMode;
  thinking?: string;
}

export interface CodeTemplate {
  name: string;
  html: string;
  css: string;
  javascript: string;
}

export interface CodeState {
  // Code
  html: string;
  css: string;
  javascript: string;
  activeTab: TabType;

  // VS Code UI state
  sidebarOpen: boolean;
  activeActivity: ActivityType;
  bottomPanelOpen: boolean;
  bottomPanelTab: BottomPanelTab;
  layoutDirection: LayoutDirection;
  maximizedPanel: MaximizedPanel;

  // Editor Settings
  fontSize: number;
  fontFamily: string;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
  lineNumbers: LineNumbersType;
  renderWhitespace: RenderWhitespace;
  cursorStyle: CursorStyle;
  cursorBlinking: CursorBlinking;
  bracketPairColorization: boolean;
  smoothScrolling: boolean;
  autoClosingBrackets: boolean;
  autoIndent: boolean;
  formatOnPaste: boolean;
  fontLigatures: boolean;
  editorTheme: EditorTheme;
  showLineHighlight: boolean;

  // Run & Debug Settings
  autoRun: boolean;
  debounceDelay: number;
  clearConsoleOnRun: boolean;
  consoleFilter: ConsoleFilter;
  previewDevice: PreviewDevice;

  // Console & Problems
  consoleEntries: ConsoleEntry[];
  problems: ProblemEntry[];
  isRunning: boolean;

  // AI Chat
  aiMessages: AIMessage[];
  aiLoading: boolean;
  aiMode: AgentMode;

  // Actions - Code
  setHtml: (code: string) => void;
  setCss: (code: string) => void;
  setJavascript: (code: string) => void;
  setActiveTab: (tab: TabType) => void;

  // Actions - UI
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setActiveActivity: (activity: ActivityType) => void;
  setBottomPanelOpen: (open: boolean) => void;
  toggleBottomPanel: () => void;
  setBottomPanelTab: (tab: BottomPanelTab) => void;
  setLayoutDirection: (direction: LayoutDirection) => void;
  setMaximizedPanel: (panel: MaximizedPanel) => void;

  // Actions - Editor Settings
  setFontSize: (size: number) => void;
  setFontFamily: (family: string) => void;
  setTabSize: (size: number) => void;
  setWordWrap: (wrap: boolean) => void;
  setMinimap: (enabled: boolean) => void;
  setLineNumbers: (type: LineNumbersType) => void;
  setRenderWhitespace: (mode: RenderWhitespace) => void;
  setCursorStyle: (style: CursorStyle) => void;
  setCursorBlinking: (mode: CursorBlinking) => void;
  setBracketPairColorization: (enabled: boolean) => void;
  setSmoothScrolling: (enabled: boolean) => void;
  setAutoClosingBrackets: (enabled: boolean) => void;
  setAutoIndent: (enabled: boolean) => void;
  setFormatOnPaste: (enabled: boolean) => void;
  setFontLigatures: (enabled: boolean) => void;
  setEditorTheme: (theme: EditorTheme) => void;
  setShowLineHighlight: (enabled: boolean) => void;

  // Actions - Run & Debug Settings
  setAutoRun: (autoRun: boolean) => void;
  setDebounceDelay: (delay: number) => void;
  setClearConsoleOnRun: (enabled: boolean) => void;
  setConsoleFilter: (filter: ConsoleFilter) => void;
  setPreviewDevice: (device: PreviewDevice) => void;

  // Actions - Console & Problems
  addConsoleEntry: (entry: Omit<ConsoleEntry, "id" | "timestamp">) => void;
  clearConsole: () => void;
  setIsRunning: (running: boolean) => void;
  setProblems: (problems: ProblemEntry[]) => void;
  clearProblems: () => void;

  // Actions - AI
  addAIMessage: (message: Omit<AIMessage, "id" | "timestamp">) => void;
  clearAIMessages: () => void;
  setAiLoading: (loading: boolean) => void;
  setAiMode: (mode: AgentMode) => void;

  // Actions - Template
  loadTemplate: (template: CodeTemplate) => void;
}

let entryId = 0;
let problemId = 0;
let aiMsgId = 0;

export const useCodeStore = create<CodeState>((set) => ({
  html: `<div class="container">
  <h1>Hello, Code Playground!</h1>
  <p>Start editing to see live changes</p>
  <button id="clickMe">Click Me</button>
  <div id="output"></div>
</div>`,

  css: `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.container {
  text-align: center;
  padding: 2rem;
}

h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  background: linear-gradient(to right, #f7797d, #FBD786, #C6FFDD);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

p {
  color: #a0a0b0;
  margin-bottom: 1.5rem;
  font-size: 1.1rem;
}

button {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  padding: 12px 32px;
  font-size: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 600;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}

button:active {
  transform: translateY(0);
}

#output {
  margin-top: 1.5rem;
  font-size: 1.2rem;
  min-height: 2rem;
  color: #C6FFDD;
}`,

  javascript: `let count = 0;
const btn = document.getElementById('clickMe');
const output = document.getElementById('output');

btn.addEventListener('click', () => {
  count++;
  output.textContent = \`Clicked \${count} time\${count !== 1 ? 's' : ''}! 🎉\`;
  console.log('Button clicked! Count:', count);
});

console.log('JavaScript loaded successfully!');
console.info('Edit the code and see live changes');`,

  activeTab: "html",

  // VS Code UI state
  sidebarOpen: true,
  activeActivity: "explorer",
  bottomPanelOpen: true,
  bottomPanelTab: "console",
  layoutDirection: "horizontal",
  maximizedPanel: "none",

  // Editor Settings
  fontSize: 14,
  fontFamily: "Geist Mono",
  tabSize: 2,
  wordWrap: true,
  minimap: true,
  lineNumbers: "on",
  renderWhitespace: "none",
  cursorStyle: "line",
  cursorBlinking: "smooth",
  bracketPairColorization: true,
  smoothScrolling: true,
  autoClosingBrackets: true,
  autoIndent: true,
  formatOnPaste: true,
  fontLigatures: true,
  editorTheme: "vs-dark",
  showLineHighlight: true,

  // Run & Debug Settings
  autoRun: true,
  debounceDelay: 600,
  clearConsoleOnRun: true,
  consoleFilter: "all",
  previewDevice: "responsive",

  // Console & Problems
  consoleEntries: [],
  problems: [],
  isRunning: false,

  // AI
  aiMessages: [],
  aiLoading: false,
  aiMode: "code",

  // Actions - Code
  setHtml: (code) => set({ html: code }),
  setCss: (code) => set({ css: code }),
  setJavascript: (code) => set({ javascript: code }),
  setActiveTab: (tab) => set({ activeTab: tab }),

  // Actions - UI
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setActiveActivity: (activity) =>
    set((s) => ({
      activeActivity: activity,
      sidebarOpen: s.activeActivity === activity ? !s.sidebarOpen : true,
    })),
  setBottomPanelOpen: (open) => set({ bottomPanelOpen: open }),
  toggleBottomPanel: () => set((s) => ({ bottomPanelOpen: !s.bottomPanelOpen })),
  setBottomPanelTab: (tab) => set({ bottomPanelTab: tab, bottomPanelOpen: true }),
  setLayoutDirection: (direction) => set({ layoutDirection: direction }),
  setMaximizedPanel: (panel) => set((s) => ({ maximizedPanel: s.maximizedPanel === panel ? "none" : panel })),

  // Actions - Editor Settings
  setFontSize: (size) => set({ fontSize: size }),
  setFontFamily: (family) => set({ fontFamily: family }),
  setTabSize: (size) => set({ tabSize: size }),
  setWordWrap: (wrap) => set({ wordWrap: wrap }),
  setMinimap: (enabled) => set({ minimap: enabled }),
  setLineNumbers: (type) => set({ lineNumbers: type }),
  setRenderWhitespace: (mode) => set({ renderWhitespace: mode }),
  setCursorStyle: (style) => set({ cursorStyle: style }),
  setCursorBlinking: (mode) => set({ cursorBlinking: mode }),
  setBracketPairColorization: (enabled) => set({ bracketPairColorization: enabled }),
  setSmoothScrolling: (enabled) => set({ smoothScrolling: enabled }),
  setAutoClosingBrackets: (enabled) => set({ autoClosingBrackets: enabled }),
  setAutoIndent: (enabled) => set({ autoIndent: enabled }),
  setFormatOnPaste: (enabled) => set({ formatOnPaste: enabled }),
  setFontLigatures: (enabled) => set({ fontLigatures: enabled }),
  setEditorTheme: (theme) => set({ editorTheme: theme }),
  setShowLineHighlight: (enabled) => set({ showLineHighlight: enabled }),

  // Actions - Run & Debug Settings
  setAutoRun: (autoRun) => set({ autoRun }),
  setDebounceDelay: (delay) => set({ debounceDelay: delay }),
  setClearConsoleOnRun: (enabled) => set({ clearConsoleOnRun: enabled }),
  setConsoleFilter: (filter) => set({ consoleFilter: filter }),
  setPreviewDevice: (device) => set({ previewDevice: device }),

  // Actions - Console & Problems
  addConsoleEntry: (entry) =>
    set((state) => ({
      consoleEntries: [
        ...state.consoleEntries,
        { ...entry, id: String(++entryId), timestamp: Date.now() },
      ],
    })),
  clearConsole: () => set({ consoleEntries: [] }),
  setIsRunning: (running) => set({ isRunning: running }),
  setProblems: (problems) => set({ problems }),
  clearProblems: () => set({ problems: [] }),

  // Actions - AI
  addAIMessage: (message) =>
    set((state) => ({
      aiMessages: [
        ...state.aiMessages,
        { ...message, id: String(++aiMsgId), timestamp: Date.now() },
      ],
    })),
  clearAIMessages: () => set({ aiMessages: [] }),
  setAiLoading: (loading) => set({ aiLoading: loading }),
  setAiMode: (mode) => set({ aiMode: mode }),

  // Actions - Template
  loadTemplate: (template) =>
    set({
      html: template.html,
      css: template.css,
      javascript: template.javascript,
    }),
}));
