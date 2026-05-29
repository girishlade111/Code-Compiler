---
Task ID: 1
Agent: Main Agent
Task: Build HTML/CSS/JS Code Compiler & Viewer with Monaco Editor

Work Log:
- Explored existing project structure (Next.js 16, Tailwind CSS 4, shadcn/ui, react-resizable-panels)
- Installed @monaco-editor/react v4.7.0
- Created Zustand store (`src/store/code-store.ts`) for code state management with auto-run, layout direction, console entries, font size, word wrap settings
- Created templates library (`src/lib/templates.ts`) with 5 templates: Welcome, Clock, Todo App, Animation, Blank
- Created CodeEditor component (`src/components/code-editor.tsx`) with Monaco Editor, tab switching (HTML/CSS/JS), syntax highlighting, and editor configuration
- Created PreviewPanel component (`src/components/preview-panel.tsx`) with iframe sandbox, console capture via postMessage, auto-run with debounce
- Created ConsolePanel component (`src/components/console-panel.tsx`) with console entry display, clear/hide controls, auto-scroll, color-coded output
- Created Toolbar component (`src/components/toolbar.tsx`) with Run button, Auto-run toggle, Template selector, Layout switch, Settings (font size, word wrap), Reset button
- Built main page (`src/app/page.tsx`) with resizable panel layout, preview+console split, footer status bar
- Fixed lint errors (useSyncExternalStore for hydration, removed unused eslint-disable)
- Fixed Todo template JavaScript bug (CSS selector)
- Verified app renders correctly: Monaco Editor, Preview, Console all functional

Stage Summary:
- Complete code playground with Monaco Editor, live preview, and console output
- 5 built-in templates (Welcome, Clock, Todo App, 3D Cube Animation, Blank)
- Resizable split-pane layout with horizontal/vertical toggle
- Console captures log/warn/error/info from iframe via postMessage
- Auto-run with 600ms debounce or manual Run button
- Settings: font size (10-24px), word wrap toggle
- Lint passes cleanly, app compiles and renders successfully
