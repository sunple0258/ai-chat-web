/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  FileText,
  RotateCw,
  Sparkles,
  X,
} from "lucide-react";
import { MODELS } from "@/lib/constants";
import { formatFileSize } from "@/lib/fileParser";
import { ChatMessage as ChatMessageType } from "@/types/chat";
import MarkdownRenderer from "./MarkdownRenderer";

interface ChatMessageProps {
  message: ChatMessageType;
  isStreaming?: boolean;
  isLastAssistant?: boolean;
  onRegenerate?: () => void;
}

export default function ChatMessage({
  message,
  isStreaming = false,
  isLastAssistant = false,
  onRegenerate,
}: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const isUser = message.role === "user";
  const modelInfo = MODELS.find((m) => m.id === message.modelId);

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (isUser) {
    return (
      <div className="mx-auto flex w-full max-w-3xl justify-end px-4 py-3 sm:px-6">
        <div className="max-w-[85%] sm:max-w-[75%] space-y-2">
          {message.documents && message.documents.length > 0 && (
            <div className="flex flex-wrap justify-end gap-2">
              {message.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-2.5 rounded-xl border border-black/10 bg-white px-3 py-2 text-left shadow-sm dark:border-white/10 dark:bg-[#1E1E1C]"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/[0.12] text-accent">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 max-w-[200px]">
                    <div className="truncate text-xs font-medium text-[#1A1917] dark:text-[#F2F0EA]">
                      {doc.name}
                    </div>
                    <div className="text-[11px] text-[#8C887E]">
                      {doc.extension} · {formatFileSize(doc.size)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {message.images && message.images.length > 0 && (
            <div className="flex flex-wrap justify-end gap-2">
              {message.images.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxUrl(img.dataUrl)}
                  className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm transition-transform hover:scale-[1.02] dark:border-white/10"
                >
                  <img
                    src={img.dataUrl}
                    alt={img.name}
                    className="max-h-48 max-w-[220px] object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {message.content.trim().length > 0 && (
            <div className="rounded-2xl rounded-tr-md bg-[#EAE7DF] px-4 py-3 text-[0.9375rem] leading-relaxed text-[#1A1917] shadow-sm dark:bg-[#2A2926] dark:text-[#F2F0EA]">
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            </div>
          )}
        </div>

        {lightboxUrl && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setLightboxUrl(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
              aria-label="关闭大图预览"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxUrl}
              alt="图片预览"
              className="max-h-[90vh] max-w-[90vw] rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="group mx-auto flex w-full max-w-3xl gap-3.5 px-4 py-4 sm:px-6">
      {/* Assistant Avatar */}
      <div
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border shadow-sm ${
          message.isError
            ? "border-red-500/30 bg-red-500/10 text-red-500"
            : "border-black/[0.08] bg-white text-accent dark:border-white/10 dark:bg-[#1E1E1C]"
        }`}
      >
        {message.isError ? (
          <AlertCircle className="h-4 w-4" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
      </div>

      {/* Assistant Body */}
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex items-center gap-2">
          <span className="text-xs font-semibold text-[#1A1917] dark:text-[#F2F0EA]">
            {modelInfo ? modelInfo.name : "AIProxy"}
          </span>
          {modelInfo && (
            <span className="rounded-md bg-black/[0.05] px-1.5 py-0.5 text-[10px] text-[#6B6860] dark:bg-white/[0.07] dark:text-[#9C998F]">
              {modelInfo.badge}
            </span>
          )}
        </div>

        {message.isError ? (
          <div className="rounded-xl border border-red-500/25 bg-red-500/[0.06] px-4 py-3 text-sm leading-relaxed text-red-700 dark:bg-red-500/10 dark:text-red-300">
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>
        ) : message.content.length === 0 && isStreaming ? (
          <div className="flex items-center gap-2 py-2 text-sm text-[#8C887E]">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-accent" />
            <span>正在思考并生成回复...</span>
          </div>
        ) : (
          <MarkdownRenderer
            content={message.content}
            isStreaming={isStreaming}
          />
        )}

        {/* Action Toolbar */}
        {!isStreaming && message.content.length > 0 && (
          <div className="mt-2.5 flex items-center gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-[#6B6860] transition-colors hover:bg-black/[0.05] hover:text-[#1A1917] dark:text-[#9C998F] dark:hover:bg-white/[0.07] dark:hover:text-[#F2F0EA]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">
                    已复制
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>复制</span>
                </>
              )}
            </button>

            {isLastAssistant && onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-[#6B6860] transition-colors hover:bg-black/[0.05] hover:text-[#1A1917] dark:text-[#9C998F] dark:hover:bg-white/[0.07] dark:hover:text-[#F2F0EA]"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>重新生成</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
