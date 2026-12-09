"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Check, Copy } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
}

/**
 * Normalizes LaTeX delimiters (\[...\] and \(...\)) outside code blocks
 * so remark-math renders formulas from GPT, Claude, and Gemini reliably.
 */
function preprocessMath(raw: string): string {
  const segments = raw.split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return segments
    .map((segment, index) => {
      if (index % 2 === 1) {
        return segment;
      }
      return segment
        .replace(/\\\[([\s\S]*?)\\\]/g, (_match, expr: string) => `\n$$\n${expr.trim()}\n$$\n`)
        .replace(/\\\(([\s\S]*?)\\\)/g, (_match, expr: string) => `$${expr}$`);
    })
    .join("");
}

function CodeBlock({
  language,
  code,
}: {
  language: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement("textarea");
      textarea.value = code;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="my-3.5 overflow-hidden rounded-xl border border-black/10 bg-[#1B1B19] text-[#EAE8E1] dark:border-white/10">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-[#A5A29A]">
        <span className="font-mono lowercase tracking-wide">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#D5D2CA] transition-colors hover:bg-white/10 hover:text-white"
          aria-label="复制代码"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">已复制</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>复制</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-3.5">
        <pre className="m-0 font-mono text-[0.84rem] leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = React.memo(
  ({ content, isStreaming = false }) => {
    const processedContent = preprocessMath(content);

    return (
      <div className="markdown-body text-[#1A1917] dark:text-[#F2F0EA]">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
          components={{
            pre({ children }) {
              return <>{children}</>;
            },
            code({ className, children }) {
              const match = /language-([\w-]+)/.exec(className || "");
              const rawText = String(children).replace(/\n$/, "");
              const isBlock = Boolean(match) || rawText.includes("\n");

              if (isBlock) {
                return (
                  <CodeBlock
                    language={match ? match[1] : "text"}
                    code={rawText}
                  />
                );
              }

              return (
                <code className="rounded-md bg-black/[0.06] px-1.5 py-0.5 font-mono text-[0.84em] text-[#C85A38] dark:bg-white/[0.1] dark:text-[#F09A7E]">
                  {children}
                </code>
              );
            },
            table({ children }) {
              return (
                <div className="my-3.5 overflow-x-auto rounded-xl border border-black/10 dark:border-white/10">
                  <table>{children}</table>
                </div>
              );
            },
            a({ href, children }) {
              return (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {children}
                </a>
              );
            },
          }}
        >
          {processedContent}
        </ReactMarkdown>
        {isStreaming && <span className="streaming-cursor" aria-hidden="true" />}
      </div>
    );
  }
);

MarkdownRenderer.displayName = "MarkdownRenderer";

export default MarkdownRenderer;
