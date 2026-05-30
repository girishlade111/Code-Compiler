"use client";

import { useCallback, useEffect, useRef } from "react";
import { useCodeStore } from "@/store/code-store";

export function PreviewPanel() {
  const {
    html,
    css,
    javascript,
    autoRun,
    debounceDelay,
    clearConsoleOnRun,
    previewDevice,
    addConsoleEntry,
    clearConsole,
    setIsRunning,
  } = useCodeStore();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const buildDocument = useCallback(() => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    ${css}
  </style>
</head>
<body>
  ${html}
  <script>
    // Console capture
    (function() {
      const originalConsole = {
        log: console.log,
        warn: console.warn,
        error: console.error,
        info: console.info,
      };

      function sendToParent(type, args) {
        try {
          const serialized = Array.from(args).map(arg => {
            if (arg === null) return 'null';
            if (arg === undefined) return 'undefined';
            if (typeof arg === 'object') {
              try {
                return JSON.stringify(arg, null, 2);
              } catch (e) {
                return String(arg);
              }
            }
            return String(arg);
          }).join(' ');

          window.parent.postMessage({
            type: 'console',
            method: type,
            content: serialized,
          }, '*');
        } catch(e) {}
      }

      console.log = function() { sendToParent('log', arguments); originalConsole.log.apply(console, arguments); };
      console.warn = function() { sendToParent('warn', arguments); originalConsole.warn.apply(console, arguments); };
      console.error = function() { sendToParent('error', arguments); originalConsole.error.apply(console, arguments); };
      console.info = function() { sendToParent('info', arguments); originalConsole.info.apply(console, arguments); };

      window.onerror = function(message, source, lineno, colno, error) {
        sendToParent('error', [message + ' (line ' + lineno + ', col ' + colno + ')']);
      };

      window.addEventListener('unhandledrejection', function(event) {
        sendToParent('error', ['Unhandled Promise Rejection: ' + event.reason]);
      });
    })();
  </script>
  <script>
    try {
      ${javascript}
    } catch(e) {
      console.error(e.message);
    }
  </script>
</body>
</html>`;
  }, [html, css, javascript]);

  const runCode = useCallback(() => {
    if (clearConsoleOnRun) clearConsole();
    setIsRunning(true);

    if (iframeRef.current) {
      const doc = buildDocument();
      iframeRef.current.srcdoc = doc;
    }

    setTimeout(() => setIsRunning(false), 500);
  }, [buildDocument, clearConsole, clearConsoleOnRun, setIsRunning]);

  // Auto-run with configurable debounce
  useEffect(() => {
    if (!autoRun) return;

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      runCode();
    }, debounceDelay);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [autoRun, runCode, debounceDelay]);

  // Listen for console messages from iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "console") {
        addConsoleEntry({
          type: event.data.method as "log" | "warn" | "error" | "info",
          content: event.data.content,
        });
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [addConsoleEntry]);

  // Initial run on mount
  useEffect(() => {
    const doc = buildDocument();
    if (iframeRef.current) {
      iframeRef.current.srcdoc = doc;
    }
  }, [buildDocument]);

  // Device frame sizing
  const getDeviceStyle = () => {
    switch (previewDevice) {
      case "mobile":
        return { maxWidth: "375px", margin: "0 auto" };
      case "tablet":
        return { maxWidth: "768px", margin: "0 auto" };
      case "desktop":
        return { maxWidth: "1200px", margin: "0 auto" };
      default:
        return {};
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 min-h-0 flex" style={getDeviceStyle()}>
        <iframe
          ref={iframeRef}
          sandbox="allow-scripts allow-modals allow-same-origin"
          className="flex-1 w-full bg-white border-0"
          title="Preview"
          srcDoc={buildDocument()}
        />
      </div>
    </div>
  );
}
