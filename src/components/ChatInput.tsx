/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowUp,
  FileText,
  Loader2,
  Paperclip,
  Square,
  X,
} from "lucide-react";
import { formatFileSize, parseUploadedFile } from "@/lib/fileParser";
import { DocumentAttachment, ImageAttachment } from "@/types/chat";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  images: ImageAttachment[];
  onImagesChange: React.Dispatch<React.SetStateAction<ImageAttachment[]>>;
  documents: DocumentAttachment[];
  onDocumentsChange: React.Dispatch<React.SetStateAction<DocumentAttachment[]>>;
  webSearchEnabled: boolean;
  onToggleWebSearch: () => void;
  onSubmit: () => void;
  onStop: () => void;
  isStreaming: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
}

const MAX_ATTACHMENTS_PER_MESSAGE = 5;
const ACCEPTED_FILE_TYPES =
  ".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.wps,.txt,.md,.csv,image/jpeg,image/png,image/webp,application/pdf,text/plain,text/markdown,text/csv,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export default function ChatInput({
  value,
  onChange,
  images,
  onImagesChange,
  documents,
  onDocumentsChange,
  webSearchEnabled,
  onToggleWebSearch,
  onSubmit,
  onStop,
  isStreaming,
  textareaRef,
}: ChatInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const [isParsingFiles, setIsParsingFiles] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  // Auto-resize textarea cleanly up to 200px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value, textareaRef]);

  const handleFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const currentTotal = images.length + documents.length;
    const remainingSlots = MAX_ATTACHMENTS_PER_MESSAGE - currentTotal;
    if (remainingSlots <= 0) {
      setUploadNotice(`单条消息最多支持附加 ${MAX_ATTACHMENTS_PER_MESSAGE} 个文件`);
      return;
    }

    const filesToProcess = incoming.slice(0, remainingSlots);
    setUploadNotice(null);
    setIsParsingFiles(true);

    const newImages: ImageAttachment[] = [];
    const newDocs: DocumentAttachment[] = [];
    const errors: string[] = [];

    try {
      for (const file of filesToProcess) {
        try {
          const parsed = await parseUploadedFile(file);
          if (parsed.kind === "image") {
            newImages.push(parsed.attachment);
          } else {
            newDocs.push(parsed.attachment);
          }
        } catch (err) {
          errors.push(
            err instanceof Error ? err.message : `解析「${file.name}」失败`
          );
        }
      }

      if (newImages.length > 0) {
        onImagesChange((prev) => [...prev, ...newImages]);
      }
      if (newDocs.length > 0) {
        onDocumentsChange((prev) => [...prev, ...newDocs]);
      }
      if (errors.length > 0) {
        setUploadNotice(errors.join(" "));
      }
    } finally {
      setIsParsingFiles(false);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    const pastedFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) pastedFiles.push(file);
      }
    }

    if (pastedFiles.length > 0) {
      e.preventDefault();
      await handleFiles(pastedFiles);
    }
  };

  const hasAttachments = images.length > 0 || documents.length > 0;
  const canSend =
    !isStreaming &&
    !isParsingFiles &&
    (value.trim().length > 0 || hasAttachments);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey &&
      !isComposing &&
      !e.nativeEvent.isComposing
    ) {
      e.preventDefault();
      if (canSend) {
        onSubmit();
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-4 pt-2 sm:px-6 sm:pb-6">
      {/* Friendly Parse / Upload Notice Banner */}
      {uploadNotice && (
        <div className="mb-2.5 flex items-start justify-between gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{uploadNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setUploadNotice(null)}
            className="shrink-0 rounded-md p-0.5 text-amber-700 hover:bg-amber-500/15 dark:text-amber-300"
            aria-label="关闭提示"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={async (e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.length) {
            await handleFiles(e.dataTransfer.files);
          }
        }}
        className={`relative rounded-2xl border bg-white shadow-lg shadow-black/[0.04] transition-all dark:bg-[#1E1E1C] dark:shadow-black/30 ${
          isDragging
            ? "border-accent ring-2 ring-accent/25"
            : "border-black/10 focus-within:border-black/20 focus-within:shadow-xl dark:border-white/10 dark:focus-within:border-white/20"
        }`}
      >
        {/* Attached Images & Documents Preview Strip */}
        {hasAttachments && (
          <div className="flex flex-wrap gap-2.5 border-b border-black/[0.06] px-3.5 pt-3 pb-2.5 dark:border-white/[0.08]">
            {images.map((img) => (
              <div
                key={img.id}
                className="group relative h-16 w-16 overflow-hidden rounded-xl border border-black/10 bg-[#FAF9F6] dark:border-white/10 dark:bg-[#141413]"
              >
                <img
                  src={img.dataUrl}
                  alt={img.name}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    onImagesChange((prev) =>
                      prev.filter((item) => item.id !== img.id)
                    )
                  }
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white opacity-90 transition-opacity hover:bg-black"
                  aria-label="移除图片"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}

            {documents.map((doc) => (
              <div
                key={doc.id}
                className="group relative flex items-center gap-2.5 rounded-xl border border-black/10 bg-[#FAF9F6] py-2 pl-2.5 pr-8 dark:border-white/10 dark:bg-[#141413]"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/[0.12] text-accent">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0 max-w-[180px]">
                  <div className="truncate text-xs font-medium text-[#1A1917] dark:text-[#F2F0EA]">
                    {doc.name}
                  </div>
                  <div className="text-[11px] text-[#8C887E]">
                    {doc.extension} · {formatFileSize(doc.size)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onDocumentsChange((prev) =>
                      prev.filter((item) => item.id !== doc.id)
                    )
                  }
                  className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[#8C887E] transition-colors hover:bg-black/10 hover:text-[#1A1917] dark:hover:bg-white/10 dark:hover:text-[#F2F0EA]"
                  aria-label={`移除文件 ${doc.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={() => setIsComposing(false)}
          placeholder="输入问题，粘贴文本或图片，或拖拽上传 PDF/Word/TXT 文档（Enter 发送，Shift+Enter 换行）..."
          className="max-h-[200px] min-h-[52px] w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-[0.9375rem] leading-relaxed text-[#1A1917] placeholder:text-[#9C998F] focus:outline-none dark:text-[#F2F0EA]"
        />

        {/* Bottom Action Row */}
        <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_FILE_TYPES}
              multiple
              className="hidden"
              onChange={async (e) => {
                if (e.target.files?.length) {
                  await handleFiles(e.target.files);
                }
                e.target.value = "";
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isStreaming || isParsingFiles}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#6B6860] transition-colors hover:bg-black/[0.05] hover:text-[#1A1917] disabled:opacity-50 dark:text-[#9C998F] dark:hover:bg-white/[0.07] dark:hover:text-[#F2F0EA]"
              title="支持上传图片（JPG/PNG/WEBP）、PDF、Word/WPS 及文本（TXT/MD/CSV）"
            >
              {isParsingFiles ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-accent" />
                  <span>正在解析文件...</span>
                </>
              ) : (
                <>
                  <Paperclip className="h-4 w-4" />
                  <span>上传文件</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleWebSearch}
              disabled={isStreaming}
              aria-pressed={webSearchEnabled}
              title={
                webSearchEnabled
                  ? "已开启实时联网搜索，点击关闭"
                  : "已关闭实时联网搜索，点击开启"
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                webSearchEnabled
                  ? "border-accent/50 bg-accent/10 text-accent shadow-sm dark:border-accent/50 dark:bg-accent/15"
                  : "border-black/[0.08] bg-transparent text-[#6B6860] hover:border-black/15 hover:bg-black/[0.04] hover:text-[#1A1917] dark:border-white/10 dark:text-[#9C998F] dark:hover:border-white/20 dark:hover:bg-white/[0.06] dark:hover:text-[#F2F0EA]"
              }`}
            >
              <span aria-hidden="true">🌐</span>
              <span>联网搜索</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#1A1917] text-white transition-all hover:opacity-85 dark:bg-[#F2F0EA] dark:text-[#141413]"
                title="停止生成"
                aria-label="停止生成"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSubmit}
                disabled={!canSend}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                  canSend
                    ? "bg-accent text-white shadow-sm shadow-accent/25 hover:bg-accent-hover active:scale-95"
                    : "cursor-not-allowed bg-black/[0.06] text-[#9C998F] dark:bg-white/[0.08] dark:text-[#6B6860]"
                }`}
                title="发送消息"
                aria-label="发送消息"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="mt-2 text-center text-[11px] text-[#8C887E]">
        所有对话记录均保存在本地浏览器中 · AI 生成内容仅供参考，请核实重要信息
      </p>
    </div>
  );
}
