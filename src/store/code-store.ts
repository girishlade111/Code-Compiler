import { create } from "zustand";

export type TabType = "html" | "css" | "javascript";
export type ActivityType = "explorer" | "search" | "run" | "extensions";
export type BottomPanelTab = "console" | "problems";
export type LayoutDirection = "horizontal" | "vertical";

export interface ConsoleEntry {
  id: string;
  type: "log" | "warn" | "error" | "info" | "result";
  content: string;
  timestamp: number;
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
  
  // Settings
  autoRun: boolean;
  fontSize: number;
  wordWrap: boolean;
  minimap: boolean;
  consoleEntries: ConsoleEntry[];
  isRunning: boolean;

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
  
  // Actions - Settings
  setAutoRun: (autoRun: boolean) => void;
  setFontSize: (size: number) => void;
  setWordWrap: (wrap: boolean) => void;
  setMinimap: (enabled: boolean) => void;
  addConsoleEntry: (entry: Omit<ConsoleEntry, "id" | "timestamp">) => void;
  clearConsole: () => void;
  setIsRunning: (running: boolean) => void;
  loadTemplate: (template: CodeTemplate) => void;
}

let entryId = 0;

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

  // Settings
  autoRun: true,
  fontSize: 14,
  wordWrap: true,
  minimap: true,
  consoleEntries: [],
  isRunning: false,

  // Actions
  setHtml: (code) => set({ html: code }),
  setCss: (code) => set({ css: code }),
  setJavascript: (code) => set({ javascript: code }),
  setActiveTab: (tab) => set({ activeTab: tab }),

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

  setAutoRun: (autoRun) => set({ autoRun }),
  setFontSize: (size) => set({ fontSize: size }),
  setWordWrap: (wrap) => set({ wordWrap: wrap }),
  setMinimap: (enabled) => set({ minimap: enabled }),
  addConsoleEntry: (entry) =>
    set((state) => ({
      consoleEntries: [
        ...state.consoleEntries,
        { ...entry, id: String(++entryId), timestamp: Date.now() },
      ],
    })),
  clearConsole: () => set({ consoleEntries: [] }),
  setIsRunning: (running) => set({ isRunning: running }),
  loadTemplate: (template) =>
    set({
      html: template.html,
      css: template.css,
      javascript: template.javascript,
    }),
}));
