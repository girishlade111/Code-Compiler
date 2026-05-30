# 🧠 Code Playground — Full Application Context & Logic Document

> **Purpose:** This document is a **complete, self-contained context file** for the Code Playground application. It contains every piece of logic, data flow, component structure, state management, API integration, and UI behavior. Use this as the single source of truth when explaining the app to any AI tool for improvements, debugging, or feature additions.

---

## 1. APPLICATION IDENTITY

| Field | Value |
|-------|-------|
| **App Name** | Code Playground |
| **Type** | Web-based HTML/CSS/JS code editor with live preview |
| **UI Paradigm** | VS Code clone (dark theme, multi-panel layout) |
| **Framework** | Next.js 16 (App Router) + TypeScript 5 |
| **Styling** | Tailwind CSS 4 + shadcn/ui (New York style) |
| **State** | Zustand (single store: `code-store.ts`) |
| **Editor** | Monaco Editor (`@monaco-editor/react` v4.7) |
| **AI** | z-ai-web-dev-sdk (LLM chat completions) |
| **Database** | Prisma ORM with SQLite (currently unused by main features) |
| **Port** | 3000 |
| **Route** | Single page — only `/` route (`src/app/page.tsx`) |

---

## 2. ARCHITECTURE OVERVIEW

### 2.1 High-Level Data Flow

```
User types code in Monaco Editor
    → Zustand store updates (html/css/javascript)
    → Two parallel effects trigger:
        1. PreviewPanel: debounced auto-run → builds HTML doc → injects into sandboxed iframe
        2. page.tsx: lintCode() runs on every code change → problems[] updated in store
    → iframe executes code → overrides console.* → posts messages to parent via postMessage
    → parent window listens for messages → addConsoleEntry() updates store
    → ConsolePanel re-renders with new entries
    → StatusBar re-renders with error/warning counts
```

### 2.2 AI Data Flow

```
User clicks quick action (Explain/Debug/Review/Improve) or sends chat message
    → AIChatSection.sendToAI() called
    → Fetch POST /api/ai with { action, code, language, messages }
    → API route: imports z-ai-web-dev-sdk dynamically
    → Selects systemPrompt based on action type
    → Calls zai.chat.completions.create() with system + user messages
    → Returns { success: true, response: "..." }
    → addAIMessage({ role: "assistant", content: response }) added to store
    → AIChatSection re-renders, formatMarkdown() converts response to HTML
```

### 2.3 Panel Maximize/Minimize Logic

```
setMaximizedPanel(panel) action:
    - If current maximizedPanel === panel → set to "none" (toggle off)
    - Else → set to the clicked panel name

In page.tsx rendering:
    - maximizedPanel === "none" → Normal layout with ResizablePanelGroup
    - maximizedPanel === "editor" → Standalone <CodeEditor /> + <MaximizeButton />
    - maximizedPanel === "preview" → Standalone <PreviewFullView />
    - maximizedPanel === "console" → Standalone <ConsolePanel />
    
    When any panel is maximized:
    - Sidebar is hidden
    - ActivityBar remains visible
    - Only the maximized panel renders
    - Each maximized panel has its own restore button
```

---

## 3. STATE MANAGEMENT — COMPLETE STORE SPECIFICATION

**File:** `src/store/code-store.ts`
**Library:** Zustand v5
**Pattern:** Single global store with typed state + actions

### 3.1 Type Definitions

```typescript
TabType = "html" | "css" | "javascript"                    // Active editor tab
ActivityType = "explorer" | "search" | "run" | "extensions" | "ai"  // Sidebar section
BottomPanelTab = "console" | "problems" | "output"         // Bottom panel tab
LayoutDirection = "horizontal" | "vertical"                 // Editor↔Preview split
CursorStyle = "line" | "block" | "underline" | "line-thin" | "block-outline" | "underline-thin"
CursorBlinking = "blink" | "smooth" | "phase" | "expand" | "solid"
LineNumbersType = "on" | "off" | "relative" | "interval"
RenderWhitespace = "none" | "boundary" | "selection" | "trailing" | "all"
EditorTheme = "vs-dark" | "vs" | "hc-black"
ConsoleFilter = "all" | "errors" | "warnings" | "info"
PreviewDevice = "responsive" | "mobile" | "tablet" | "desktop"
MaximizedPanel = "none" | "editor" | "preview" | "console"
```

### 3.2 Data Interfaces

```typescript
ConsoleEntry {
  id: string          // Auto-incremented string ID (++entryId)
  type: "log" | "warn" | "error" | "info" | "result"
  content: string     // Serialized message text
  timestamp: number   // Date.now()
  source?: string     // Optional source file
  line?: number       // Optional line number
}

ProblemEntry {
  id: string          // Auto-incremented string ID (++problemId)
  type: "error" | "warning"
  message: string     // Human-readable problem description
  source: "html" | "css" | "javascript"  // Which file has the problem
  line?: number       // Optional line number
  column?: number     // Optional column number
}

AIMessage {
  id: string          // Auto-incremented string ID (++aiMsgId)
  role: "user" | "assistant"
  content: string     // Message text (markdown for assistant)
  timestamp: number   // Date.now()
}

CodeTemplate {
  name: string        // Display name
  html: string        // HTML code
  css: string         // CSS code
  javascript: string  // JavaScript code
}
```

### 3.3 Complete State Object (with defaults)

```typescript
// ─── CODE ──────────────────────────────
html: string              // Default: Welcome template HTML
css: string               // Default: Welcome template CSS  
javascript: string        // Default: Welcome template JS
activeTab: TabType        // Default: "html"

// ─── VS CODE UI STATE ──────────────────
sidebarOpen: boolean      // Default: true
activeActivity: ActivityType  // Default: "explorer"
bottomPanelOpen: boolean  // Default: true
bottomPanelTab: BottomPanelTab  // Default: "console"
layoutDirection: LayoutDirection  // Default: "horizontal"
maximizedPanel: MaximizedPanel   // Default: "none"

// ─── EDITOR SETTINGS ───────────────────
fontSize: number          // Default: 14
fontFamily: string        // Default: "Geist Mono"
tabSize: number           // Default: 2
wordWrap: boolean         // Default: true
minimap: boolean          // Default: true
lineNumbers: LineNumbersType      // Default: "on"
renderWhitespace: RenderWhitespace  // Default: "none"
cursorStyle: CursorStyle          // Default: "line"
cursorBlinking: CursorBlinking    // Default: "smooth"
bracketPairColorization: boolean  // Default: true
smoothScrolling: boolean          // Default: true
autoClosingBrackets: boolean      // Default: true
autoIndent: boolean               // Default: true
formatOnPaste: boolean            // Default: true
fontLigatures: boolean            // Default: true
editorTheme: EditorTheme          // Default: "vs-dark"
showLineHighlight: boolean        // Default: true

// ─── RUN & DEBUG SETTINGS ──────────────
autoRun: boolean          // Default: true
debounceDelay: number     // Default: 600 (ms)
clearConsoleOnRun: boolean  // Default: true
consoleFilter: ConsoleFilter  // Default: "all"
previewDevice: PreviewDevice  // Default: "responsive"

// ─── CONSOLE & PROBLEMS ────────────────
consoleEntries: ConsoleEntry[]   // Default: []
problems: ProblemEntry[]         // Default: []
isRunning: boolean               // Default: false

// ─── AI CHAT ───────────────────────────
aiMessages: AIMessage[]    // Default: []
aiLoading: boolean         // Default: false
```

### 3.4 All Actions (with behavior)

| Action | Signature | Behavior |
|--------|-----------|----------|
| `setHtml` | `(code: string) => void` | Direct set |
| `setCss` | `(code: string) => void` | Direct set |
| `setJavascript` | `(code: string) => void` | Direct set |
| `setActiveTab` | `(tab: TabType) => void` | Direct set |
| `setSidebarOpen` | `(open: boolean) => void` | Direct set |
| `toggleSidebar` | `() => void` | Flips `sidebarOpen` |
| `setActiveActivity` | `(activity: ActivityType) => void` | **Toggle logic:** If same activity clicked → toggle sidebar; If different → open sidebar + switch |
| `setBottomPanelOpen` | `(open: boolean) => void` | Direct set |
| `toggleBottomPanel` | `() => void` | Flips `bottomPanelOpen` |
| `setBottomPanelTab` | `(tab: BottomPanelTab) => void` | Sets tab AND forces `bottomPanelOpen = true` |
| `setLayoutDirection` | `(direction: LayoutDirection) => void` | Direct set |
| `setMaximizedPanel` | `(panel: MaximizedPanel) => void` | **Toggle logic:** If same panel → set to "none"; else → set to panel |
| `setFontSize` through `setShowLineHighlight` | Various setters | All direct set |
| `setAutoRun` through `setPreviewDevice` | Various setters | All direct set |
| `addConsoleEntry` | `(entry: Omit<ConsoleEntry, "id"|"timestamp">) => void` | Appends with auto-ID + timestamp |
| `clearConsole` | `() => void` | Sets `consoleEntries: []` |
| `setIsRunning` | `(running: boolean) => void` | Direct set |
| `setProblems` | `(problems: ProblemEntry[]) => void` | Direct replacement |
| `clearProblems` | `() => void` | Sets `problems: []` |
| `addAIMessage` | `(message: Omit<AIMessage, "id"|"timestamp">) => void` | Appends with auto-ID + timestamp |
| `clearAIMessages` | `() => void` | Sets `aiMessages: []` |
| `setAiLoading` | `(loading: boolean) => void` | Direct set |
| `loadTemplate` | `(template: CodeTemplate) => void` | Replaces html + css + javascript simultaneously |

### 3.5 Global Counter Variables

```typescript
let entryId = 0;     // For ConsoleEntry IDs
let problemId = 0;   // For ProblemEntry IDs (actually unused — problems use local counter)
let aiMsgId = 0;     // For AIMessage IDs
```

> **Note:** These are module-level variables, NOT part of Zustand state. They persist across store updates but reset on page refresh.

---

## 4. COMPONENT-BY-COMPONENT DEEP DIVE

### 4.1 `page.tsx` — Root Layout Composer

**Responsibility:** Composes all VS Code panels into a single screen layout. Handles panel maximize/minimize rendering logic and code linting.

**Key Logic:**
- Uses `useSyncExternalStore` hack for SSR hydration (only renders after mount)
- **Linting effect:** `useEffect` watches `html, css, javascript` → calls `lintCode()` → `setProblems()`
- **Manual run:** Listens for `"run-code"` custom event → dispatches `"preview-refresh"` event
- **Maximize rendering:** Conditional rendering based on `maximizedPanel`:
  - `"none"` → Full `ResizablePanelGroup` layout
  - `"editor"` → Standalone CodeEditor
  - `"preview"` → Standalone PreviewFullView
  - `"console"` → Standalone ConsolePanel
- **Sidebar hidden** when any panel is maximized (`maximizedPanel === "none" && <Sidebar />`)
- **Normal layout** uses nested `ResizablePanelGroup`:
  - Outer: horizontal split (Editor Group 50% | Preview 50%)
  - Inner (Editor Group): vertical split (Editor 70% | Console 30%)

**Sub-components defined here:**
- `PreviewFullView` — Preview panel with header, browser chrome, device frame
- `MaximizeButton` — Absolute-positioned button overlaying the editor
- `PreviewPanelWithRefresh` — Wrapper that re-mounts PreviewPanel on `"preview-refresh"` event via `key={refreshKey}`

**Device width mapping:**
```typescript
const DEVICE_WIDTHS = {
  responsive: undefined,   // 100% width
  mobile: "375px",
  tablet: "768px",
  desktop: "1200px",
};
```

---

### 4.2 `title-bar.tsx` — VS Code Menu Bar

**Responsibility:** Top bar with app logo, dropdown menus, centered title, window controls.

**State:** Local `openMenu` (which dropdown is open), closed on click-outside.

**5 Dropdown Menus:**

| Menu | Items |
|------|-------|
| **File** | New Project, Download Combined HTML, Download Separate Files, Download as Markdown, Copy All to Clipboard, Load: Welcome/Clock/Todo/Animation/Blank |
| **Edit** | Undo (disabled), Redo (disabled), Find (disabled), Replace (disabled) |
| **View** | Toggle Sidebar, Toggle Console, Switch Layout, Toggle Minimap, Toggle Word Wrap |
| **Run** | Run Code (F5), Toggle Auto Run, Clear Console |
| **Help** | Keyboard Shortcuts (disabled), About (disabled) |

**Download Logic:**
- `downloadAsZip()` — Builds combined HTML with inline `<style>` and `<script>`, creates Blob, triggers download as `project.html`
- `downloadSeparate()` — Downloads 3 separate files: `index.html`, `style.css`, `script.js`
- `downloadMarkdown()` — Creates markdown with code blocks, downloads as `project.md`
- `copyToClipboard()` — Copies combined HTML to `navigator.clipboard`

**Template Loading:**
- `loadTemplateByIndex(index)` — Loads from `templates` array (0=Welcome, 1=Clock, 2=Todo, 3=Animation, 4=Blank)

---

### 4.3 `activity-bar.tsx` — Left Icon Navigation

**Responsibility:** Vertical strip of icon buttons that determine which sidebar section is shown.

**5 Activities:**
```typescript
[
  { key: "explorer", icon: Files, label: "Explorer" },
  { key: "search", icon: Search, label: "Search" },
  { key: "run", icon: Play, label: "Run and Debug" },
  { key: "ai", icon: Bot, label: "AI Assistant" },
  { key: "extensions", icon: Settings, label: "Settings" },
]
```

**Visual:** Active icon has white color + left white border indicator (0.5px). Inactive icons are `#858585`.

**Click behavior:** Calls `setActiveActivity(key)` which toggles sidebar if same key, or opens sidebar + switches if different key.

---

### 4.4 `sidebar.tsx` — Multi-Section Sidebar Panel

**Responsibility:** 240px-wide panel that renders different content based on `activeActivity`.

**5 Sections:**

#### 4.4.1 ExplorerSection
- **File tree:** Expandable "my-project" folder with 3 files (index.html, style.css, script.js)
- Clicking a file → `setActiveTab(key)` switches the editor tab
- Active file gets `bg-[#37373d]` highlight
- **Templates subsection:** Lists all 5 templates, clicking loads the template via `loadTemplate()`

#### 4.4.2 SearchSection
- **Search input** with magnifying glass icon (currently UI-only, no search logic)
- Lists the 3 files as clickable items

#### 4.4.3 RunSection
- **Run Code button** — dispatches `"run-code"` custom event → `page.tsx` listens → dispatches `"preview-refresh"`
- **Auto Run toggle** — enables/disables debounced auto-preview
- **Debounce Delay slider** — 200–2000ms (only visible when autoRun is on)
- **Clear on Run toggle** — whether console clears before each run
- **Console Filter dropdown** — All/Errors/Warnings/Info
- **Preview Device selector** — 4-button grid (Responsive/Mobile/Tablet/Desktop) with icons
- **Quick Settings:** Font Size slider, Word Wrap toggle, Minimap toggle, Line Highlight toggle
- **Layout switcher** — Side (horizontal) / Stack (vertical)
- **Reset to Default** button — loads Welcome template (index 0)

#### 4.4.4 AIChatSection (imported from `ai-chat.tsx`)
- See section 4.7 for full details

#### 4.4.5 ExtensionsSection (Settings)
- **Appearance:** Theme dropdown (Dark+/Light+/High Contrast), Font Family dropdown (8 options), Font Size slider, Tab Size slider
- **Editor toggles (9):** Word Wrap, Minimap, Line Highlight, Font Ligatures, Bracket Pair Color, Auto Closing Brackets, Auto Indent, Format on Paste, Smooth Scrolling
- **Line Numbers:** Display dropdown (On/Off/Relative/Interval), Whitespace dropdown (None/Boundary/Selection/Trailing/All)
- **Cursor:** Style dropdown (6 options), Blinking dropdown (5 options)

**Reusable UI primitives defined in sidebar.tsx:**
- `ToggleSwitch` — Green/gray pill toggle
- `SectionHeader` — Uppercase gray section title
- `Divider` — 1px gray separator
- `SelectOption<T>` — Label + styled dropdown
- `SliderOption` — Label + range input + value display
- `ToggleRow` — Label + optional icon + ToggleSwitch

---

### 4.5 `code-editor.tsx` — Monaco Editor with VS Code Tabs

**Responsibility:** Renders Monaco Editor with multi-tab UI, breadcrumbs, and all store settings applied.

**Key Mappings:**
```typescript
const LANGUAGE_MAP = { html: "html", css: "css", javascript: "javascript" }
const FILE_INFO = {
  html: { name: "index.html", icon: FileCode2, color: "#e44d26" },
  css: { name: "style.css", icon: FileType, color: "#2965f1" },
  javascript: { name: "script.js", icon: FileJson, color: "#f7df1e" },
}
const BREADCRUMB_MAP = {
  html: "my-project > index.html",
  css: "my-project > style.css",
  javascript: "my-project > script.js",
}
```

**Font Family Resolution:**
```typescript
const FONT_FAMILY_MAP = {
  "Geist Mono": "'Geist Mono', 'Fira Code', Consolas, monospace",
  "Fira Code": "'Fira Code', Consolas, monospace",
  "Cascadia Code": "'Cascadia Code', Consolas, monospace",
  "JetBrains Mono": "'JetBrains Mono', Consolas, monospace",
  "Source Code Pro": "'Source Code Pro', Consolas, monospace",
  Consolas: "Consolas, 'Courier New', monospace",
  "Courier New": "'Courier New', monospace",
  monospace: "monospace",
}
```

**Tab UI:** VS Code-style tabs with:
- Active tab: `bg-[#1e1e1e]` + blue top border (`border-t-[#007acc]`)
- Inactive tab: `bg-[#2d2d2d]` + transparent top border
- Colored file icon per type
- Close (X) button on hover
- Clicking close → switches to another tab

**Monaco Editor Options Applied:**
All 20+ settings from the store are mapped to Monaco `options` prop:
- `fontSize` → `fontSize`
- `fontFamily` → resolved via `FONT_FAMILY_MAP`
- `fontLigatures` → `fontLigatures`
- `minimap` → `{ enabled: minimap, scale: 1, showSlider: "mouseover" }`
- `wordWrap` → `"on"` or `"off"`
- `tabSize` → `tabSize`
- `lineNumbers` → `lineNumbers`
- `renderLineHighlight` → `"all"` or `"none"`
- `bracketPairColorization` → `{ enabled: bracketPairColorization }`
- `smoothScrolling` → `smoothScrolling`
- `cursorBlinking` → `cursorBlinking`
- `cursorStyle` → `cursorStyle`
- `cursorSmoothCaretAnimation` → `"on"` when `cursorBlinking === "smooth"`, else `"off"`
- `formatOnPaste` → `formatOnPaste`
- `autoClosingBrackets` → `"always"` or `"never"`
- `autoIndent` → `"full"` or `"none"`
- `renderWhitespace` → `renderWhitespace`
- `guides` → `{ bracketPairs: bracketPairColorization, indentation: true }`
- Fixed settings: `scrollBeyondLastLine: false`, `automaticLayout: true`, `padding: { top: 8 }`, `suggestOnTriggerCharacters: true`, `quickSuggestions: true`, `folding: true`, `links: true`, `colorDecorators: true`

**Editor Mount:** `handleEditorMount` stores editor ref, sets ready state, focuses editor. On tab change, dynamically imports `monaco-editor` to call `setModelLanguage()`.

**Key prop:** `<Editor key={activeTab} />` — Forces full re-mount on tab switch for clean state.

---

### 4.6 `preview-panel.tsx` — Sandboxed Live Preview

**Responsibility:** Builds a complete HTML document from the 3 code sources and injects it into a sandboxed iframe. Captures console output from the iframe.

**Document Builder (`buildDocument`):**
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style> /* CSS code injected here */ </style>
</head>
<body>
  /* HTML code injected here */
  
  <script>
    // Console capture IIFE — overrides console.log/warn/error/info
    (function() {
      const originalConsole = { log, warn, error, info };
      
      function sendToParent(type, args) {
        // Serializes arguments (handles null, undefined, objects via JSON.stringify, primitives)
        // Posts { type: 'console', method: type, content: serialized } to parent via postMessage
      }
      
      console.log = function() { sendToParent('log', arguments); originalConsole.log.apply(...); };
      console.warn = function() { sendToParent('warn', arguments); originalConsole.warn.apply(...); };
      console.error = function() { sendToParent('error', arguments); originalConsole.error.apply(...); };
      console.info = function() { sendToParent('info', arguments); originalConsole.info.apply(...); };
      
      window.onerror = function(message, source, lineno, colno, error) {
        sendToParent('error', [message + ' (line ' + lineno + ', col ' + colno + ')']);
      };
      
      window.addEventListener('unhandledrejection', function(event) {
        sendToParent('error', ['Unhandled Promise Rejection: ' + event.reason]);
      };
    })();
  </script>
  
  <script>
    try { /* JavaScript code injected here */ }
    catch(e) { console.error(e.message); }
  </script>
</body>
</html>
```

**Auto-Run Logic:**
```
useEffect watches: [autoRun, runCode, debounceDelay]

When autoRun is true:
  1. Clear previous debounce timer
  2. Set new timer: setTimeout(() => runCode(), debounceDelay)
  3. Cleanup: clear timer on unmount

When autoRun is false:
  Effect returns early, no timer set
```

**runCode() function:**
1. If `clearConsoleOnRun` → `clearConsole()`
2. Set `isRunning = true`
3. Set `iframeRef.current.srcdoc = buildDocument()`
4. After 500ms → `setIsRunning(false)`

**Message Listener:**
```
window "message" event → 
  if event.data.type === "console" →
    addConsoleEntry({ type: event.data.method, content: event.data.content })
```

**Initial Render:** On mount, immediately sets iframe srcdoc without clearing console.

**Manual Refresh:** `page.tsx` dispatches `"preview-refresh"` → `PreviewPanelWithRefresh` increments `refreshKey` → entire `<PreviewPanel key={refreshKey} />` re-mounts.

**Iframe Sandbox:** `sandbox="allow-scripts allow-modals allow-same-origin"`

**Device Frame:** `getDeviceStyle()` returns `{ maxWidth, margin }` based on `previewDevice` setting. Applied to the container div wrapping the iframe.

---

### 4.7 `console-panel.tsx` — Console & Problems Bottom Panel

**Responsibility:** Displays captured console output and linting problems. Provides filtering, clearing, and maximize/close actions.

**Two Tabs:**
- **Console** — Shows `consoleEntries` filtered by `consoleFilter`
- **Problems** — Shows `problems` from the linter

**Console Filtering Logic:**
```typescript
filteredEntries = consoleEntries.filter(entry => {
  switch (consoleFilter) {
    case "errors": return entry.type === "error";
    case "warnings": return entry.type === "warn";
    case "info": return entry.type === "info" || entry.type === "log";
    default: return true;  // "all"
  }
});
```

**Visual Styling per Type:**

| Type | Text Color | Prefix | Background |
|------|-----------|--------|------------|
| error | `#f44747` (red) | ✕ | `bg-[#f4474710]` |
| warn | `#cca700` (yellow) | ⚠ | `bg-[#cca70010]` |
| info | `#3794ff` (blue) | ℹ | none |
| log | `#cccccc` (white) | › | none |

**Count Badges (on Console tab):**
- Error count → red badge
- Warning count → yellow badge
- If no errors/warnings but entries exist → info count in gray badge

**Problems Tab:**
- Each problem shows: type icon (✕/⚠), message, source file icon with color, file:line:column
- Clicking a problem → `setActiveTab(problem.source)` → switches editor to that file
- Source file icons: `FileCode2` (HTML/#e44d26), `FileType` (CSS/#2965f1), `FileJson` (JS/#f7df1e)

**Action Buttons:**
- Clear (Trash2 icon) — clears console or problems depending on active tab
- Maximize/Restore (Maximize2/Minimize2 icon) — toggles `maximizedPanel === "console"`
- Close (X icon) — `setBottomPanelOpen(false)`

**Auto-scroll:** `useEffect` watches `consoleEntries` → scrolls container to bottom.

---

### 4.8 `ai-chat.tsx` — AI Assistant Panel

**Responsibility:** Chat interface with quick actions and free-form chat, powered by `/api/ai` endpoint.

**Quick Actions:**
```typescript
[
  { label: "Explain Code", action: "explain", icon: Code2 },
  { label: "Find Bugs", action: "debug", icon: Bug },
  { label: "Review Code", action: "review", icon: MessageSquare },
  { label: "Improve Code", action: "improve", icon: Wand2 },
]
```

**sendToAI(action, message?) flow:**
1. If `action === "chat"`:
   - Requires non-empty input
   - Adds user message to store
   - Clears input field
2. If quick action:
   - Adds predefined user message (e.g., "Explain this code")
3. Sets `aiLoading = true`
4. Gets current code via `getCode()` based on `activeTab`
5. Gets language name via `getLanguage()`
6. POSTs to `/api/ai` with `{ action, code, language, messages }`
7. On success → `addAIMessage({ role: "assistant", content: data.response })`
8. On error → `addAIMessage({ role: "assistant", content: "Error: ..." })`
9. Sets `aiLoading = false`

**Message Rendering:**
- User messages: right-aligned, `bg-[#094771]`, with User icon
- Assistant messages: left-aligned, `bg-[#2d2d2d]`, with Bot icon
- Loading: 3 bouncing dots animation
- Empty state: Sparkles icon + placeholder text

**formatMarkdown() — Simple markdown-to-HTML converter:**
```typescript
Processing order (important — order matters for regex):
1. Fenced code blocks: ```lang\n...\n``` → <pre><code class="language-$1">...</code></pre>
2. Inline code: `text` → <code class="bg-[#1e1e1e] px-1 rounded text-[#ce9178]">text</code>
3. Bold: **text** → <strong>text</strong>
4. Italic: *text* → <em>text</em>
5. H3: ### text → <h3>text</h3>
6. H2: ## text → <h2>text</h2>
7. H1: # text → <h1>text</h1>
8. Unordered list: - text → <li>text</li>
9. Ordered list: 1. text → <li>text</li>
10. Line breaks: \n → <br/>
```

> **Warning:** `dangerouslySetInnerHTML` is used for rendering AI responses. The markdown converter is simplistic and doesn't sanitize HTML.

---

### 4.9 `status-bar.tsx` — Bottom Status Bar

**Responsibility:** Displays real-time status information in a blue bar at the bottom.

**Left Section:**
- App icon + "Code Playground"
- Auto-run indicator (green dot when on, gray when off)
- Error count (✕ symbol, only shown when > 0)
- Warning count (⚠ symbol, only shown when > 0)

**Right Section (in order):**
- Preview device label
- Tab size ("Spaces: 2")
- Encoding ("UTF-8")
- Active language ("HTML"/"CSS"/"JavaScript")
- Font size ("14px")
- Font family name
- Editor theme (emoji + label: 🌙 Dark+, ☀️ Light+, 🔲 HC)
- Layout direction (◫ Split / ⬓ Stack)
- "Prettier" label (cosmetic, not functional)

---

## 5. API ROUTES

### 5.1 `/api/ai/route.ts` — AI Chat Completions

**Method:** POST
**Request Body:**
```json
{
  "action": "explain" | "debug" | "review" | "improve" | "chat",
  "code": "string (active file code, empty for chat)",
  "language": "HTML" | "CSS" | "JavaScript" (empty for chat)",
  "messages": [{ "role": "user", "content": "..." }]  // only for chat
}
```

**Action → System Prompt Mapping:**

| Action | System Prompt | User Prompt Template |
|--------|--------------|---------------------|
| explain | "You are an expert coding teacher. Explain code clearly and concisely..." | "Explain this {language} code:\n\n{code}" |
| debug | "You are an expert debugger. Find bugs, errors, and potential issues..." | "Find bugs and issues in this {language} code:\n\n{code}" |
| review | "You are an expert code reviewer. Review code for best practices..." | "Review this {language} code and suggest improvements:\n\n{code}" |
| improve | "You are an expert developer. Improve the given code by optimizing..." | "Improve this {language} code:\n\n{code}" |
| chat | "You are an AI coding assistant embedded in a code playground..." | Concatenated message contents from messages array |

**SDK Usage:**
```typescript
const ZAI = (await import("z-ai-web-dev-sdk")).default;  // Dynamic import
const zai = await ZAI.create();

const completion = await zai.chat.completions.create({
  messages: [
    { role: "assistant", content: systemPrompt },  // Note: sent as "assistant" role
    { role: "user", content: userPrompt },
  ],
  thinking: { type: "disabled" },
});
```

**Response:**
```json
{ "success": true, "response": "AI generated text" }
// or
{ "success": false, "error": "error message" }
```

### 5.2 `/api/route.ts` — Base API Route
Exists but contains no custom logic (default Next.js route).

---

## 6. LINTER — COMPLETE RULE SET

**File:** `src/lib/linter.ts`
**Function:** `lintCode(html: string, css: string, js: string): ProblemEntry[]`
**Called from:** `page.tsx` useEffect on every code change

### 6.1 HTML Linting Rules

| Rule | Type | Detection Method |
|------|------|-----------------|
| **Unclosed tags** | Warning | Stack-based tracking of open tags; any remaining in stack at end = unclosed |
| **Unexpected closing tags** | Warning | Closing tag doesn't match top of open tag stack |
| **Duplicate IDs** | Error | Regex `id="..."` extraction; second occurrence = duplicate |
| **Self-closing awareness** | — | Void elements (area, base, br, col, embed, hr, img, input, link, meta, param, source, track, wbr) are skipped |

**Limitations:**
- No attribute validation
- No nested tag context awareness (e.g., `<p>` inside `<p>`)
- Regex-based, not AST-based — can be fooled by comments, strings, or malformed HTML

### 6.2 CSS Linting Rules

| Rule | Type | Detection Method |
|------|------|-----------------|
| **Unclosed rule** | Error | Brace depth counter > 0 at end |
| **Extra closing brace** | Error | Brace depth counter < 0 at end |
| **Missing semicolons** | Warning | Line contains `:` but doesn't end with `;` or `,`, and isn't a selector/comment/at-rule/brace |

**Limitations:**
- Doesn't handle CSS-in-JS or template literals
- Brace counting includes braces inside strings/comments
- Missing semicolon detection can have false positives for multi-value properties

### 6.3 JavaScript Linting Rules

| Rule | Type | Detection Method |
|------|------|-----------------|
| **Syntax errors** | Error | `new Function(js)` — catches parse errors with line numbers |
| **Unclosed parenthesis** | Error | Parenthesis depth counter > 0 at end |
| **Extra closing parenthesis** | Error | Parenthesis depth counter < 0 at end |
| **Unclosed bracket** | Error | Bracket depth counter > 0 at end |
| **Extra closing bracket** | Error | Bracket depth counter < 0 at end |
| **Assignment in condition** | Warning | Regex: `if/while (...)` containing `=` but not `==` or `===` |
| **Unknown console method** | Warning | `console.X()` where X is not in whitelist (log, warn, error, info, debug, table, clear, time, timeEnd, group, groupEnd) |

**Limitations:**
- Paren/bracket counting includes those inside strings and comments
- `new Function()` only validates syntax, not runtime errors
- No scope analysis, unused variable detection, or type checking
- Assignment-in-condition regex can have false positives/negatives

---

## 7. TEMPLATES

**File:** `src/lib/templates.ts`
**Export:** `templates: CodeTemplate[]` (5 items)

| Index | Name | HTML | CSS | JavaScript | Description |
|-------|------|------|-----|------------|-------------|
| 0 | Welcome | Container with h1, p, button, output div | Dark gradient background, gradient text, styled button | Click counter with console.log | Default starter |
| 1 | Clock | Time + date divs | Dark glass-morphism card, gradient text | `setInterval` updates time every second | Real-time clock |
| 2 | Todo App | Input + button + list + stats | Dark card layout, red accent, checkbox styling | Add/complete/delete todos, render function | Task manager |
| 3 | Animation | 3D cube with 6 faces + controls | 3D transforms, perspective, keyframe animation | Speed slider + pause/resume toggle | CSS 3D demo |
| 4 | Blank | Empty | Empty | Empty | Clean slate |

---

## 8. GLOBAL CSS — THEME SYSTEM

**File:** `src/app/globals.css`

**Key Features:**
- **Tailwind CSS v4** syntax (`@import "tailwindcss"`, `@theme inline`)
- **oklch color space** for all theme variables
- **Dark mode only** — Both `:root` and `.dark` share identical dark colors
- **Custom variant:** `@custom-variant dark (&:is(.dark *))`
- **VS Code scrollbar:** 10px width, gray thumb, no border-radius
- **Selection color:** `rgba(38, 79, 120, 0.8)` — VS Code blue selection
- **Font variables:** `--font-geist-sans` and `--font-geist-mono` from Next.js Google Fonts

---

## 9. CUSTOM EVENT SYSTEM

The app uses browser `CustomEvent` for cross-component communication:

| Event Name | Dispatched By | Listened By | Purpose |
|------------|--------------|-------------|---------|
| `"run-code"` | Title Bar (Run menu), Sidebar (Run button) | `page.tsx` | Triggers preview refresh |
| `"preview-refresh"` | `page.tsx` (on "run-code") | `PreviewPanelWithRefresh` | Re-mounts PreviewPanel via key increment |

---

## 10. RESIZABLE PANEL LAYOUT

**Library:** `react-resizable-panels` v3

**Normal Layout Structure:**
```
┌─────────────────────────────────────────────────────┐
│ TitleBar (30px)                                      │
├────┬──────────┬─────────────────┬───────────────────┤
│    │          │  Editor Tabs    │  Preview Header   │
│ A  │  Sidebar │  Breadcrumbs    │  Browser Chrome   │
│ c  │  (240px) │  ┌────────────┐ │  ┌──────────────┐ │
│ t  │          │  │ Monaco     │ │  │              │ │
│ i  │          │  │ Editor     │ │  │  Sandboxed   │ │
│ v  │          │  │ (70%)      │ │  │  iframe      │ │
│ i  │          │  ├────────────┤ │  │              │ │
│ t  │          │  │ Console/   │ │  │              │ │
│ y  │          │  │ Problems   │ │  │              │ │
│    │          │  │ (30%)      │ │  │              │ │
│ B  │          │  └────────────┘ │  └──────────────┘ │
│ a  │          │                 │                   │
│ r  │          │                 │                   │
├────┴──────────┴─────────────────┴───────────────────┤
│ StatusBar (22px)                                     │
└─────────────────────────────────────────────────────┘
```

**Panel Size Constraints:**
- Editor Group: default 50%, min 25%
- Preview: default 50%, min 25%
- Editor (within group): default 70%, min 30%
- Console (within group): default 30%, min 15%, max 60%

---

## 11. KNOWN ISSUES & IMPROVEMENT AREAS

### 11.1 Current Bugs/Limitations

1. **Edit menu items are all disabled** — Undo, Redo, Find, Replace have no implementation
2. **Help menu items are all disabled** — Keyboard Shortcuts, About have no implementation
3. **Search section is UI-only** — The search input doesn't actually search code
4. **No keyboard shortcut handling** — Shortcuts shown in menus (Ctrl+S, Ctrl+B, etc.) are not wired up
5. **`dangerouslySetInnerHTML` in AI chat** — formatMarkdown() doesn't sanitize HTML, XSS risk
6. **Linter is regex-based** — Can produce false positives/negatives for all three languages
7. **No persistence** — All state is lost on page refresh (no localStorage, no database saves)
8. **Console `result` type** — Defined in ConsoleEntry type but never produced by any code path
9. **`output` BottomPanelTab** — Defined in type but has no corresponding UI tab
10. **System prompt sent as `assistant` role** — In `/api/ai/route.ts`, the systemPrompt is sent with `role: "assistant"` instead of `role: "system"`, which may affect LLM behavior
11. **Monaco editor re-mounts on tab switch** — Using `key={activeTab}` causes full re-mount; this loses undo history and cursor position per tab
12. **No CSS-in-JS support** — The linter and preview assume vanilla CSS only

### 11.2 Missing Features (Potential Additions)

1. **Code persistence** — Save to localStorage or database
2. **Multiple projects** — Project management with tabs
3. **Real search** — Find/Replace across files using Monaco's built-in search
4. **Collaborative editing** — WebSocket-based real-time collaboration
5. **Package manager** — CDN import for external libraries (Tailwind, React, etc.)
6. **Console object inspection** — Click to expand objects/arrays
7. **Source maps** — Map iframe errors back to original source lines
8. **Auto-save** — Periodic saving to prevent data loss
9. **Keyboard shortcuts** — Global shortcut handler
10. **Emmet support** — Abbreviation expansion in HTML/CSS
11. **Multiple themes** — Custom color themes beyond the 3 Monaco themes
12. **Code formatting** — Prettier/ESLint integration
13. **Git integration** — Version control for code snippets
14. **Sharing** — URL-based code sharing (like CodePen/JSFiddle)
15. **Console clear indicator** — Visual marker when console is cleared

---

## 12. COLOR PALETTE (VS Code Dark Theme)

The entire UI uses hardcoded hex colors matching VS Code's dark theme:

| Color | Hex | Usage |
|-------|-----|-------|
| Background | `#1e1e1e` | Main background, editor area, console |
| Panel BG | `#252526` | Sidebar, inactive tabs, handles |
| Lighter BG | `#2d2d2d` | Inactive tab, assistant message bubble |
| Border | `#3c3c3c` | Input borders, toggle off state, hover |
| Title Bar | `#323233` | Title bar background |
| Activity Bar | `#333333` | Activity bar background |
| Hover | `#505050` | Menu hover, button hover |
| Accent Blue | `#007acc` | Active indicators, buttons, focus borders |
| Light Blue | `#094771` | Selected filter, AI user message, quick action |
| Link Blue | `#3794ff` | Info text color |
| Green | `#388a34` | Toggle on state, Run button |
| Success Green | `#73c991` | Device label, AI bot icon |
| Error Red | `#f44747` | Error text, HTML icon |
| Warning Yellow | `#cca700` | Warning text |
| JS Yellow | `#f7df1e` | JavaScript icon |
| CSS Blue | `#2965f1` | CSS icon |
| Text Primary | `#cccccc` | Main text color |
| Text Secondary | `#858585` | Muted text, inactive icons |
| Text Dim | `#5a5a5a` | Placeholder, disabled text |
| Text Bright | `#bbbbbb` | Section headers |
| Orange | `#e44d26` | HTML icon |
| Status Bar | `#007acc` | Status bar background |
| Status Hover | `#1f8ad2` | Status bar item hover |

---

## 13. PACKAGE DEPENDENCIES (Key Ones)

| Package | Version | Purpose in This App |
|---------|---------|---------------------|
| `next` | 16.1.1 | Framework |
| `react` | 19.0.0 | UI library |
| `@monaco-editor/react` | 4.7.0 | Code editor component |
| `zustand` | 5.0.6 | State management |
| `react-resizable-panels` | 3.0.3 | Split panel layout |
| `lucide-react` | 0.525.0 | Icon library |
| `z-ai-web-dev-sdk` | 0.0.18 | AI/LLM integration |
| `framer-motion` | 12.23.2 | Animations (available, minimal usage currently) |
| `react-markdown` | 10.1.0 | Available but NOT used (custom formatMarkdown instead) |
| `react-syntax-highlighter` | 15.6.1 | Available but NOT used |
| `sharp` | 0.34.5 | Image processing (used for favicon generation) |
| `@prisma/client` | 6.11.1 | Database ORM (available, unused by main features) |
| `sonner` | 2.0.6 | Toast notifications (Toaster in layout) |

---

## 14. FILE STRUCTURE MAP

```
src/
├── app/
│   ├── api/
│   │   ├── route.ts              ← Empty base API route
│   │   └── ai/route.ts           ← POST handler for AI chat completions
│   ├── favicon.ico               ← 16x16 + 32x32 ICO
│   ├── apple-icon.png            ← 180x180 Apple touch icon
│   ├── globals.css               ← Tailwind v4 + VS Code theme + scrollbar styles
│   ├── layout.tsx                ← Root layout (fonts, metadata, Toaster)
│   └── page.tsx                  ← Main page (layout composition + linting + maximize logic)
├── components/
│   ├── ui/                       ← 43+ shadcn/ui components (not directly used by playground)
│   ├── activity-bar.tsx          ← 5 icon buttons (Explorer/Search/Run/AI/Settings)
│   ├── ai-chat.tsx               ← AI chat with 4 quick actions + free chat
│   ├── code-editor.tsx           ← Monaco Editor with tabs, breadcrumbs, all settings
│   ├── console-panel.tsx         ← Console + Problems tabs with filtering
│   ├── preview-panel.tsx         ← Sandboxed iframe + console capture + auto-run
│   ├── sidebar.tsx               ← 5 sections (Explorer/Search/Run/AI/Settings)
│   ├── status-bar.tsx            ← Blue bar with stats
│   └── title-bar.tsx             ← Menu bar with 5 dropdowns + download actions
├── hooks/
│   ├── use-mobile.ts             ← Mobile device detection
│   └── use-toast.ts              ← Toast notification hook
├── lib/
│   ├── db.ts                     ← Prisma client singleton
│   ├── linter.ts                 ← Multi-language code diagnostics (10+ rules)
│   ├── templates.ts              ← 5 built-in templates
│   └── utils.ts                  ← cn() helper for className merging
├── store/
│   └── code-store.ts             ← Single Zustand store (all state + 50+ actions)
public/
├── logo.svg                      ← App logo SVG (</> bracket design)
├── logo.png                      ← App logo PNG (1024x1024 AI-generated)
└── robots.txt                    ← SEO
prisma/
└── schema.prisma                 ← User + Post models (unused by playground)
```

---

## 15. CRITICAL IMPLEMENTATION NOTES

### For AI tools making improvements:

1. **All state flows through `useCodeStore`** — Any new feature that needs shared state must add to this store
2. **The app is a single-page app** — Only `/` route exists. No navigation. All views are within the same page
3. **Panel maximize uses conditional rendering** — When a panel is maximized, it's rendered as a standalone div, NOT hidden via CSS. This was fixed from a previous bug where `display:none` on a parent was hiding the console's restore button
4. **Console capture uses `postMessage`** — The iframe overrides `console.*` and sends messages to the parent. The parent listens via `window.addEventListener("message", ...)`
5. **`key={activeTab}` on Monaco** — Forces full re-mount on tab switch. This is intentional for simplicity but loses undo history per tab
6. **AI system prompt is sent as `role: "assistant"`** — This is unconventional; typically it should be `role: "system"`. Changing this may improve or change AI behavior
7. **No persistence layer** — All code is lost on refresh. Adding localStorage save/restore would be a high-impact improvement
8. **`dangerouslySetInnerHTML`** is used in AI chat — The `formatMarkdown()` function is a basic regex replacer with no sanitization
9. **The linter runs synchronously** on every code change — For large files this could cause performance issues; consider debouncing or web workers
10. **`react-markdown` and `react-syntax-highlighter`** are installed but unused — The AI chat uses a custom `formatMarkdown()` instead. These could replace the custom implementation for better markdown rendering
