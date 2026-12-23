"use client";

import { cn } from "@duyet/libs/utils";
import { Check, Copy } from "lucide-react";
import { useRef } from "react";
import { useClipboard } from "@/lib/hooks/useClipboard";

interface CodeBlockProps {
  children?: React.ReactNode;
  className?: string;
}

// Language label mapping for common languages
const LANGUAGE_LABELS: Record<string, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  tsx: "TSX",
  jsx: "JSX",
  python: "Python",
  rust: "Rust",
  go: "Go",
  java: "Java",
  cpp: "C++",
  c: "C",
  csharp: "C#",
  php: "PHP",
  ruby: "Ruby",
  swift: "Swift",
  kotlin: "Kotlin",
  scala: "Scala",
  html: "HTML",
  css: "CSS",
  scss: "SCSS",
  bash: "Bash",
  shell: "Shell",
  json: "JSON",
  yaml: "YAML",
  toml: "TOML",
  sql: "SQL",
  markdown: "Markdown",
  dockerfile: "Dockerfile",
  diff: "Diff",
  git: "Git",
};

function extractLanguage(className?: string): string | null {
  if (!className) return null;

  // Extract language from highlight.js class (e.g., "hljs language-javascript")
  const langMatch = className.match(/language-(\w+)/);
  if (langMatch) {
    const lang = langMatch[1];
    return (
      LANGUAGE_LABELS[lang] || lang.charAt(0).toUpperCase() + lang.slice(1)
    );
  }

  return null;
}

export function CodeBlock({ children, className, ...props }: CodeBlockProps) {
  const { copied, copy } = useClipboard();
  const preRef = useRef<HTMLPreElement>(null);
  const language = extractLanguage(className);
  const isPrompt = language?.toLowerCase() === "prompt";

  const handleCopy = async () => {
    if (preRef.current) {
      await copy(preRef.current.textContent || "");
    }
  };

  return (
    // Spacing lives on this wrapper (not the inner <pre>) so the absolute copy
    // button positions against the code box itself. A prose margin on the <pre>
    // would push this positioning context up, floating the button above the box.
    <div className="relative group my-6">
      {language && (
        <div
          className={cn(
            "absolute top-3 left-3",
            "px-2 py-0.5",
            "text-xs font-medium",
            "rounded-md",
            "bg-muted",
            "text-muted-foreground",
            "border border-border",
            "select-none",
            isPrompt &&
              "border-[color-mix(in_srgb,var(--rd-accent,#d97757)_30%,transparent)] bg-[color-mix(in_srgb,var(--rd-accent,#d97757)_12%,transparent)] text-[var(--rd-accent,#d97757)]"
          )}
        >
          {language}
        </div>
      )}
      <pre
        ref={preRef}
        className={cn(
          "bg-card",
          "border border-border",
          "rounded-xl py-3 px-3 pr-12",
          "!my-0",
          "text-muted-foreground",
          "overflow-x-auto",
          "text-sm",
          language && "pt-10",
          isPrompt && [
            "font-serif text-[0.95rem] leading-[1.8] whitespace-pre-wrap",
            "bg-[color-mix(in_srgb,var(--rd-accent,#d97757)_4%,var(--rd-surface))]",
            "border-[color-mix(in_srgb,var(--rd-accent,#d97757)_25%,var(--rd-border))]",
          ],
          className
        )}
        {...props}
      >
        {children}
      </pre>
      <button
        onClick={handleCopy}
        className={cn(
          "absolute top-3 right-3",
          "p-1.5",
          "rounded-md",
          "text-muted-foreground",
          "hover:text-muted-foreground",
          "hover:bg-muted",
          "transition-all duration-200",
          isPrompt ? "opacity-100" : "opacity-0 group-hover:opacity-100",
          "focus:opacity-100"
        )}
        aria-label="Copy code"
        title="Copy code"
      >
        {copied ? (
          <Check className="h-4 w-4 text-green-500" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
