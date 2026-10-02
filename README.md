<div align="center">

# ⚡ Code Playground

**A professional web-based HTML/CSS/JS code editor with live preview, AI assistance, and a VS Code-style interface.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Monaco Editor](https://img.shields.io/badge/Monaco_Editor-4.7-007ACC?logo=visualstudiocode)](https://microsoft.github.io/monaco-editor/)
[![License](https://img.shields.io/badge/License-Private-red)]()

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [System Architecture](#-system-architecture)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Stats](#-project-stats)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Configurations](#-configurations)
- [AI Assistant](#-ai-assistant)
- [Code Linter](#-code-linter)
- [Keyboard Shortcuts](#-keyboard-shortcuts)
- [Templates](#-templates)

---

## 🎯 Overview

Code Playground is a **full-featured, browser-based code editor** that replicates the VS Code experience for writing and previewing HTML, CSS, and JavaScript in real time. It features a **multi-panel layout** with Monaco Editor, a sandboxed live preview iframe, an integrated console with error capture, an AI-powered coding assistant, and a comprehensive diagnostics/linting system.

### ✨ Highlights

- 🖥️ **VS Code-style UI** — Authentic dark theme with title bar, activity bar, sidebar, editor tabs, preview, console, and status bar
- ⚡ **Live Preview** — Sandboxed iframe with instant code execution and console capture
- 🤖 **AI Assistant** — Code explanation, bug finding, code review, and improvement powered by LLM
- 🔍 **Real-time Linting** — HTML/CSS/JavaScript error and warning detection
- 📐 **Resizable Panels** — Drag-to-resize editor, preview, and console panels with maximize/restore
- 🎨 **Highly Configurable** — 20+ editor settings including themes, fonts, cursor styles, and more
- 📱 **Device Preview** — Simulate mobile, tablet, and desktop viewports
- 💾 **Export Options** — Download as combined HTML, separate files, or Markdown
- 🧩 **5 Built-in Templates** — Welcome, Clock, Todo App, Animation, and Blank

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Client["🖥️ Client Layer (React + Next.js)"]
        direction TB
        TB["Title Bar<br/>Menu System"]
        AB["Activity Bar<br/>Navigation Icons"]
        SB["Sidebar<br/>Explorer / Search / Run / AI / Settings"]
        CE["Code Editor<br/>Monaco Editor"]
        PP["Preview Panel<br/>Sandboxed iframe"]
        CP["Console Panel<br/>Console + Problems"]
        STB["Status Bar<br/>Stats & Info"]
    end

    subgraph Store["📦 State Management (Zustand)"]
        direction LR
        CS["code-store.ts"]
        CS --> |"Code State"| CE
        CS --> |"UI State"| AB
        CS --> |"Settings"| SB
        CS --> |"Console/Problems"| CP
        CS --> |"AI Messages"| SB
    end

    subgraph API["⚡ API Routes (Next.js)"]
        direction LR
        AI["/api/ai<br/>LLM Chat Completions"]
    end

    subgraph Services["🔧 Core Services"]
        direction LR
        Linter["linter.ts<br/>HTML/CSS/JS Diagnostics"]
        Templates["templates.ts<br/>5 Code Templates"]
        IFrame["Sandboxed iframe<br/>Live Execution"]
    end

    subgraph External["🌍 External Services"]
        ZAI["z-ai-web-dev-sdk<br/>AI/LLM Provider"]
    end

    %% Data flows
    CE --> |"Code Changes"| CS
    CS --> |"Auto-run (debounced)"| IFrame
    IFrame --> |"Console Capture"| CP
    IFrame --> |"Runtime Errors"| CP
    CE --> |"Code Input"| Linter
    Linter --> |"Problems"| CP
    SB --> |"AI Chat / Actions"| AI
    AI --> |"Request"| ZAI
    ZAI --> |"Response"| AI
    AI --> |"AI Messages"| CS
    CS --> |"State Updates"| PP
    CS --> |"State Updates"| STB

    %% Styling
    classDef client fill:#1e1e2e,stroke:#007acc,stroke-width:2px,color:#ccc
    classDef store fill:#0f3460,stroke:#e94560,stroke-width:2px,color:#fff
    classDef api fill:#16213e,stroke:#667eea,stroke-width:2px,color:#fff
    classDef service fill:#1a1a2e,stroke:#73c991,stroke-width:2px,color:#ccc
    classDef external fill:#2d1b4e,stroke:#a855f7,stroke-width:2px,color:#fff

    class Client client
    class Store store
    class API api
    class Services service
    class External external
```

```mermaid
flowchart LR
    subgraph Layout["🖥️ UI Layout Hierarchy"]
        direction TB
        Root["Root Layout<br/>min-h-screen flex flex-col"]
        Root --> TitleBar["Title Bar (30px)"]
        Root --> Main["Main Area (flex-1)"]
        Root --> StatusBar["Status Bar (22px)"]

        Main --> ActBar["Activity Bar (48px)"]
        Main --> Side["Sidebar (240px)<br/>Explorer / Search / Run / AI / Settings"]
        Main --> Panels["Resizable Panel Group"]

        Panels --> EditorGroup["Editor Group (50%)"]
        Panels --> PreviewPanel["Preview Panel (50%)"]

        EditorGroup --> EditorPanel["Code Editor (70%)"]
        EditorGroup --> ConsolePanel["Console / Problems (30%)"]
    end

    classDef layout fill:#1e1e2e,stroke:#007acc,stroke-width:2px,color:#ccc
    class Layout layout
```

---

## 🚀 Features

### 📝 Code Editor
- **Monaco Editor** — The same engine that powers VS Code
- **Multi-tab editing** — Switch between `index.html`, `style.css`, and `script.js`
- **Colored file icons** — Visual indicators for each file type
- **Modified indicators** — Dot markers on unsaved tabs
- **Breadcrumbs** — File path navigation bar
- **20+ configurable settings:**
  - 🎨 **Theme** — VS Dark, VS Light, High Contrast Black
  - 🔤 **Font** — Family, size (10–24px), ligatures
  - 📏 **Tabs** — Size 2/4/8
  - 📜 **Line Numbers** — On / Off / Relative / Interval
  - 👁️ **Whitespace** — None / Boundary / Selection / Trailing / All
  - 🔲 **Cursor** — Line / Block / Underline variants; Blink / Smooth / Phase / Expand / Solid
  - ✏️ **Editor toggles** — Word wrap, minimap, line highlight, bracket colorization, auto-close brackets, auto-indent, format on paste, smooth scrolling

### ⚡ Live Preview
- **Sandboxed iframe** — Secure code execution isolated from the host page
- **Auto-run** — Debounced code execution on every change (configurable 200–2000ms)
- **Manual run** — F5 or Run Code menu option
- **Device simulation** — Responsive / iPhone SE (375px) / iPad (768px) / Desktop (1200px)
- **Browser chrome** — Traffic light dots and URL bar for authentic feel
- **Console capture** — `console.log`, `console.warn`, `console.error`, `console.info` all captured and displayed

### 🖥️ Console & Diagnostics
- **Console tab** — Color-coded output with filter buttons (All / Errors / Warnings / Info)
- **Problems tab** — Aggregated lint errors and warnings from all three files
- **Runtime error capture** — JavaScript errors from iframe execution with line numbers
- **Auto-scroll** — Console automatically scrolls to latest output
- **Clear actions** — Separate clear buttons for console and problems
- **Counts** — Real-time error/warning/info count badges

### 🤖 AI Assistant
- **Explain Code** — AI explains what the current code does
- **Find Bugs** — AI identifies potential bugs and issues
- **Review Code** — AI reviews code quality and best practices
- **Improve Code** — AI suggests optimizations and refactoring
- **Chat Mode** — Free-form conversation with the AI about coding questions
- **Markdown rendering** — AI responses formatted with code blocks, headers, lists, and links

### 📐 Panel Management
- **Resizable panels** — Drag-to-resize between editor, preview, and console
- **Maximize/Restore** — Full-screen focus for any panel (editor, preview, or console)
- **Toggle console** — Show/hide the bottom panel
- **Toggle sidebar** — Show/hide the sidebar
- **Switch layout** — Horizontal or vertical split between editor and preview

### 💾 File Operations
- **Download Combined HTML** — Single `.html` file with inline CSS and JS
- **Download Separate Files** — Individual `index.html`, `style.css`, `script.js`
- **Download as Markdown** — Code documented in `.md` format
- **Copy to Clipboard** — Full combined HTML copied in one click
- **New Project** — Reset to blank template
- **Load Templates** — Switch between 5 built-in templates from File menu

### 🎯 Status Bar
- **Line & Column** — Current cursor position
- **Encoding** — UTF-8 indicator
- **Language** — Active file language
- **Device** — Current preview device mode
- **Font & Theme** — Active editor settings
- **Error/Warning counts** — Real-time diagnostics summary
- **Layout** — Current layout direction

---

## 🛠️ Tech Stack

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Framework** | [Next.js](https://nextjs.org/) | 16 | React framework with App Router |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | 5 | Type-safe JavaScript |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | 4 | Utility-first CSS framework |
| **UI Components** | [shadcn/ui](https://ui.shadcn.com/) | Latest | 43+ pre-built Radix UI components |
| **Code Editor** | [Monaco Editor](https://microsoft.github.io/monaco-editor/) | 4.7 | VS Code editor engine |
| **State Management** | [Zustand](https://zustand-demo.pmnd.rs/) | 5 | Lightweight reactive store |
| **Server State** | [TanStack Query](https://tanstack.com/query/) | 5 | Data fetching and caching |
| **AI SDK** | [z-ai-web-dev-sdk](https://www.npmjs.com/package/z-ai-web-dev-sdk) | 0.0.18 | LLM chat completions |
| **ORM** | [Prisma](https://www.prisma.io/) | 6 | Database ORM (SQLite) |
| **Icons** | [Lucide React](https://lucide.dev/) | 0.525 | 1,000+ open-source icons |
| **Animations** | [Framer Motion](https://www.framer.com/motion/) | 12 | Production-ready animations |
| **Resizable Panels** | [react-resizable-panels](https://github.com/bvaughn/react-resizable-panels) | 3 | Drag-to-resize panel layout |
| **Markdown** | [react-markdown](https://github.com/remarkjs/react-markdown) | 10 | Markdown rendering for AI |
| **Image Processing** | [Sharp](https://sharp.pixelplumbing.com/) | 0.34 | High-performance image processing |
| **Package Manager** | [Bun](https://bun.sh/) | Latest | Fast JavaScript runtime & package manager |
| **Auth** | [NextAuth.js](https://next-auth.js.org/) | 4 | Authentication (available) |
| **Forms** | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) | 7 / 4 | Form validation |

---

## 📊 Project Stats

| Metric | Value |
|--------|-------|
| **Custom Components** | 8 (`title-bar`, `activity-bar`, `sidebar`, `code-editor`, `preview-panel`, `console-panel`, `status-bar`, `ai-chat`) |
| **UI Components (shadcn)** | 43+ components |
| **API Routes** | 2 (`/api/route.ts`, `/api/ai/route.ts`) |
| **Store Modules** | 1 (`code-store.ts` with 50+ actions) |
| **Library Modules** | 4 (`linter`, `templates`, `db`, `utils`) |
| **Custom Hooks** | 2 (`use-mobile`, `use-toast`) |
| **Built-in Templates** | 5 (Welcome, Clock, Todo App, Animation, Blank) |
| **Lint Rules** | 10+ (HTML tag matching, duplicate IDs, CSS brace matching, JS syntax, etc.) |
| **Editor Settings** | 20+ configurable options |
| **Total Dependencies** | 47 runtime + 9 dev |
| **Lines of Store Code** | ~370 lines (state + actions) |
| **Lines of Linter Code** | ~235 lines (multi-language diagnostics) |

---

## 🏁 Getting Started

### Prerequisites

- **Bun** >= 1.0 (recommended) or Node.js >= 18
- **Operating System** — macOS, Linux, or Windows

### Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd my-project

# 2. Install dependencies
bun install

# 3. Set up the database (if using Prisma features)
bun run db:push

# 4. Start the development server
bun run dev
```

The app will be available at `http://localhost:3000`.

### Available Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start development server on port 3000 |
| `bun run build` | Build for production |
| `bun run start` | Start production server |
| `bun run lint` | Run ESLint for code quality checks |
| `bun run db:push` | Push Prisma schema to database |
| `bun run db:generate` | Generate Prisma client |
| `bun run db:migrate` | Run database migrations |
| `bun run db:reset` | Reset database |

---

## 📁 Project Structure

```
my-project/
├── public/
│   ├── logo.svg              # App logo (SVG)
│   ├── logo.png              # App logo (PNG 1024x1024)
│   └── robots.txt            # SEO robots file
├── prisma/
│   └── schema.prisma         # Database schema (SQLite)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── route.ts      # Base API route
│   │   │   └── ai/
│   │   │       └── route.ts  # AI chat completions endpoint
│   │   ├── favicon.ico       # App favicon (16x16 + 32x32)
│   │   ├── apple-icon.png    # Apple touch icon (180x180)
│   │   ├── globals.css       # Global styles (VS Code dark theme)
│   │   ├── layout.tsx        # Root layout with metadata
│   │   └── page.tsx          # Main page (all layout composition)
│   ├── components/
│   │   ├── ui/               # 43+ shadcn/ui components
│   │   ├── activity-bar.tsx  # Left icon strip (Explorer/Search/Run/AI/Settings)
│   │   ├── ai-chat.tsx       # AI assistant panel with quick actions
│   │   ├── code-editor.tsx   # Monaco editor with tabs & settings
│   │   ├── console-panel.tsx # Console + Problems bottom panel
│   │   ├── preview-panel.tsx # Sandboxed iframe live preview
│   │   ├── sidebar.tsx       # Multi-section sidebar (5 panels)
│   │   ├── status-bar.tsx    # Bottom status information bar
│   │   └── title-bar.tsx     # Top menu bar with dropdowns
│   ├── hooks/
│   │   ├── use-mobile.ts     # Mobile device detection
│   │   └── use-toast.ts      # Toast notification hook
│   ├── lib/
│   │   ├── db.ts             # Prisma client singleton
│   │   ├── linter.ts         # Multi-language code diagnostics
│   │   ├── templates.ts      # 5 built-in code templates
│   │   └── utils.ts          # Utility functions (cn helper)
│   └── store/
│       └── code-store.ts     # Zustand store (all app state + actions)
└── package.json
```

---

## ⚙️ Configurations

### Editor Configuration

| Setting | Options | Default |
|---------|---------|---------|
| **Theme** | `vs-dark` · `vs` · `hc-black` | `vs-dark` |
| **Font Family** | Any monospace font | `Geist Mono` |
| **Font Size** | 10 – 24 px | `14` |
| **Tab Size** | 2 · 4 · 8 | `2` |
| **Word Wrap** | On / Off | `On` |
| **Minimap** | On / Off | `On` |
| **Line Numbers** | `on` · `off` · `relative` · `interval` | `on` |
| **Render Whitespace** | `none` · `boundary` · `selection` · `trailing` · `all` | `none` |
| **Cursor Style** | `line` · `block` · `underline` · `line-thin` · `block-outline` · `underline-thin` | `line` |
| **Cursor Blinking** | `blink` · `smooth` · `phase` · `expand` · `solid` | `smooth` |
| **Bracket Pair Colorization** | On / Off | `On` |
| **Smooth Scrolling** | On / Off | `On` |
| **Auto Closing Brackets** | On / Off | `On` |
| **Auto Indent** | On / Off | `On` |
| **Format On Paste** | On / Off | `On` |
| **Font Ligatures** | On / Off | `On` |
| **Line Highlight** | On / Off | `On` |

### Run & Debug Configuration

| Setting | Options | Default |
|---------|---------|---------|
| **Auto Run** | On / Off | `On` |
| **Debounce Delay** | 200 – 2000 ms | `600` |
| **Clear Console on Run** | On / Off | `On` |
| **Console Filter** | `all` · `errors` · `warnings` · `info` | `all` |
| **Preview Device** | `responsive` · `mobile` (375px) · `tablet` (768px) · `desktop` (1200px) | `responsive` |

### Layout Configuration

| Setting | Options | Default |
|---------|---------|---------|
| **Layout Direction** | `horizontal` · `vertical` | `horizontal` |
| **Sidebar Open** | On / Off | `On` |
| **Console Open** | On / Off | `On` |
| **Maximized Panel** | `none` · `editor` · `preview` · `console` | `none` |

### TypeScript Configuration

| Option | Value |
|--------|-------|
| **Target** | ES2017 |
| **Module** | esnext |
| **JSX** | react-jsx |
| **Strict Mode** | Enabled |
| **Module Resolution** | bundler |
| **Path Alias** | `@/*` → `./src/*` |
| **Incremental** | Enabled |

### Database Configuration

| Option | Value |
|--------|-------|
| **Provider** | SQLite |
| **URL** | Via `DATABASE_URL` env variable |
| **ORM** | Prisma Client |
| **Models** | `User`, `Post` |

---

## 🤖 AI Assistant

The AI assistant is accessible via the **Bot icon** in the Activity Bar. It provides four quick actions and a free-form chat:

### Quick Actions

| Action | Description | Icon |
|--------|-------------|------|
| **Explain Code** | Analyzes the active file and explains what the code does | `Code2` |
| **Find Bugs** | Scans the active file for bugs, errors, and potential issues | `Bug` |
| **Review Code** | Reviews code for best practices, performance, and maintainability | `MessageSquare` |
| **Improve Code** | Suggests optimizations, refactoring, and best practice improvements | `Wand2` |

### How It Works

1. The user selects a quick action or types a message
2. The current active file's code and language are sent to `/api/ai`
3. The API route calls `z-ai-web-dev-sdk` chat completions with a specialized system prompt
4. The AI response is rendered with markdown formatting in the chat panel

### API Endpoint

```
POST /api/ai
Content-Type: application/json

{
  "action": "explain" | "debug" | "review" | "improve" | "chat",
  "code": "...",        // Active file code (not for "chat")
  "language": "HTML" | "CSS" | "JavaScript",  // Not for "chat"
  "messages": [...]     // Chat history (only for "chat")
}
```

---

## 🔍 Code Linter

The built-in linter (`src/lib/linter.ts`) performs **real-time static analysis** on all three file types:

### HTML Linting
- ✅ **Tag matching** — Detects unclosed and unexpected closing tags
- ✅ **Duplicate ID detection** — Flags duplicate `id` attributes
- ✅ **Self-closing tag awareness** — Correctly handles void elements (`<br>`, `<img>`, etc.)

### CSS Linting
- ✅ **Brace matching** — Detects unclosed rules and extra closing braces
- ✅ **Missing semicolons** — Flags CSS properties without terminating semicolons
- ✅ **Comment-aware** — Skips lines inside comments

### JavaScript Linting
- ✅ **Syntax validation** — Uses `Function` constructor to catch syntax errors with line numbers
- ✅ **Parenthesis/bracket matching** — Detects unclosed or extra `()` and `[]`
- ✅ **Assignment in condition** — Warns about `=` instead of `==`/`===` in `if`/`while`
- ✅ **Unknown console methods** — Flags non-standard `console.*` calls

### Problem Types

| Type | Color | Indicator |
|------|-------|-----------|
| **Error** | 🔴 Red (`#f44747`) | ✕ |
| **Warning** | 🟡 Yellow (`#cca700`) | ⚠ |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+N` | New Project |
| `Ctrl+S` | Download Combined HTML |
| `Ctrl+Shift+C` | Copy All to Clipboard |
| `Ctrl+B` | Toggle Sidebar |
| `` Ctrl+` `` | Toggle Console |
| `Ctrl+Shift+L` | Switch Layout Direction |
| `F5` | Run Code |

---

## 📋 Templates

| Template | Description | Features |
|----------|-------------|----------|
| **Welcome** | Default starter template | Gradient background, click counter, console output |
| **Clock** | Real-time digital clock | Live time display, date formatting, `setInterval` |
| **Todo App** | Task management app | Add/complete/delete tasks, stats counter, event handling |
| **Animation** | 3D CSS cube rotation | CSS transforms, animation control, speed slider |
| **Blank** | Empty project | Clean slate for custom projects |

---

<div align="center">

**Built with ❤️ using Next.js, TypeScript, Tailwind CSS, and Monaco Editor**

**Built by Girish Lade** — [ladestack.in](https://ladestack.in)

</div>
