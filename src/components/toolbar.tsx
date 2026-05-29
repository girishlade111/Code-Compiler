"use client";

import { useCodeStore, type LayoutDirection } from "@/store/code-store";
import { templates } from "@/lib/templates";
import {
  Play,
  RotateCcw,
  Columns2,
  Rows2,
  Settings2,
  Type,
  WrapText,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function Toolbar() {
  const {
    autoRun,
    setAutoRun,
    layoutDirection,
    setLayoutDirection,
    fontSize,
    setFontSize,
    wordWrap,
    setWordWrap,
    loadTemplate,
    html,
    css,
    javascript,
  } = useCodeStore();

  const handleRun = () => {
    // Dispatch a custom event to trigger preview refresh
    window.dispatchEvent(new CustomEvent("run-code"));
  };

  const handleReset = () => {
    loadTemplate(templates[0]);
  };

  return (
    <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-muted/20 shrink-0 flex-wrap">
      {/* Logo / Title */}
      <div className="flex items-center gap-2 mr-2">
        <div className="size-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
          <span className="text-white text-xs font-bold">&lt;/&gt;</span>
        </div>
        <h1 className="text-sm font-semibold text-foreground hidden sm:block">
          Code Playground
        </h1>
      </div>

      <Separator orientation="vertical" className="h-6" />

      {/* Run Button */}
      {!autoRun && (
        <Button
          variant="default"
          size="sm"
          onClick={handleRun}
          className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          <Play className="size-3.5" />
          <span className="hidden sm:inline">Run</span>
        </Button>
      )}

      {/* Auto-run Toggle */}
      <div className="flex items-center gap-1.5">
        <Switch
          id="auto-run"
          checked={autoRun}
          onCheckedChange={setAutoRun}
          className="data-[state=checked]:bg-emerald-600"
        />
        <Label htmlFor="auto-run" className="text-xs text-muted-foreground cursor-pointer hidden sm:block">
          Auto-run
        </Label>
      </div>

      <Separator orientation="vertical" className="h-6" />

      {/* Template Selector */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5">
            Templates
            <ChevronDown className="size-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuLabel>Code Templates</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {templates.map((template) => (
            <DropdownMenuItem
              key={template.name}
              onClick={() => loadTemplate(template)}
            >
              {template.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Layout Direction */}
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          setLayoutDirection(
            layoutDirection === "horizontal" ? "vertical" : "horizontal"
          )
        }
        className="gap-1.5"
        title={
          layoutDirection === "horizontal"
            ? "Switch to vertical layout"
            : "Switch to horizontal layout"
        }
      >
        {layoutDirection === "horizontal" ? (
          <Columns2 className="size-3.5" />
        ) : (
          <Rows2 className="size-3.5" />
        )}
        <span className="hidden sm:inline">
          {layoutDirection === "horizontal" ? "Side by Side" : "Stacked"}
        </span>
      </Button>

      {/* Settings Popover */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Settings2 className="size-3.5" />
            <span className="hidden sm:inline">Settings</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64" align="end">
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm flex items-center gap-1.5">
                  <Type className="size-3.5" />
                  Font Size
                </Label>
                <span className="text-xs text-muted-foreground">{fontSize}px</span>
              </div>
              <input
                type="range"
                min={10}
                max={24}
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-1.5">
                <WrapText className="size-3.5" />
                Word Wrap
              </Label>
              <Switch
                checked={wordWrap}
                onCheckedChange={setWordWrap}
                className="data-[state=checked]:bg-emerald-600"
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Reset Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={handleReset}
        className="gap-1.5 text-muted-foreground hover:text-foreground"
        title="Reset to default template"
      >
        <RotateCcw className="size-3.5" />
        <span className="hidden sm:inline">Reset</span>
      </Button>
    </div>
  );
}
