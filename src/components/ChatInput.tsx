/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, ImagePlus, Square, X } from "lucide-react";
import { generateId } from "@/lib/storage";
import { ImageAttachment } from "@/types/chat";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  images: ImageAttachment[];
  onImagesChange: React.Dispatch<React.SetStateAction<ImageAttachment[]>>;
  onSubmit: () => void;
  onStop: () => void;
  isStreaming: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
}

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_IMAGES_PER_MESSAGE = 4;

function readFileAsDataUrl(file: File): Promise<ImageAttachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        id: generateId(),
        name: file.name || "pasted-image.png",
        dataUrl: String(reader.result),
        mimeType: file.type || "image/png",
      });
    };
    reader.onerror = () => reject(new Error("读取图片失败"));
    reader.readAsDataURL(file);
  });
}

export default function ChatInput({
  value,
  onChange,
  images,
  onImagesChange,
  onSubmit,
  onStop,
  isStreaming,
  textareaRef,
}: ChatInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  // Auto-resize textarea cleanly up to 200px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value, textareaRef]);

  const handleFiles = async (files: FileList | File[]) => {
    const incoming = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );
    if (incoming.length === 0) return;

    const remainingSlots = MAX_IMAGES_PER_MESSAGE - images.length;
    if (remainingSlots <= 0) {
      setUploadNotice(`单条消息最多支持上传 ${MAX_IMAGES_PER_MESSAGE} 张图片`);
      setTimeout(() => setUploadNotice(null), 2500);
      return;
    }

    const validFiles = incoming.slice(0, remainingSlots).filter((file) => {
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        setUploadNotice("单张图片大小不能超过 10MB");
        setTimeout(() => setUploadNotice(null), 2500);
        return false;
      }
      return true;
    });

    try {
      const converted = await Promise.all(validFiles.map(readFileAsDataUrl));
      onImagesChange((prev) => [...prev, ...converted]);
    } catch {
      setUploadNotice("图片读取失败，请重试");
      setTimeout(() => setUploadNotice(null), 2500);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    const imageFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === "file" && item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) imageFiles.push(file);
      }
    }

    if (imageFiles.length > 0) {
      e.preventDefault();
      await handleFiles(imageFiles);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey &&
      !isComposing &&
      !e.nativeEvent.isComposing
    ) {
      e.preventDefault();
      if (!isStreaming && (value.trim().length > 0 || images.length > 0)) {
        onSubmit();
      }
    }
  };

  const canSend =
    !isStreaming && (value.trim().length > 0 || images.length > 0);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-4 pt-2 sm:px-6 sm:pb-6">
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
        {/* Image Attachment Previews */}
        {images.length > 0 && (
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
          placeholder="输入问题，粘贴课程文本，或直接粘贴/拖拽图片（Enter 发送，Shift+Enter 换行）..."
          className="max-h-[200px] min-h-[52px] w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-[0.9375rem] leading-relaxed text-[#1A1917] placeholder:text-[#9C998F] focus:outline-none dark:text-[#F2F0EA]"
        />

        {/* Bottom Action Row */}
        <div className="flex items-center justify-between px-3 pb-2.5 pt-1">
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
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
              disabled={isStreaming}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#6B6860] transition-colors hover:bg-black/[0.05] hover:text-[#1A1917] disabled:opacity-50 dark:text-[#9C998F] dark:hover:bg-white/[0.07] dark:hover:text-[#F2F0EA]"
              title="上传图片（支持 PNG/JPG/WEBP）"
            >
              <ImagePlus className="h-4 w-4" />
              <span className="hidden sm:inline">上传图片</span>
            </button>

            {uploadNotice && (
              <span className="text-xs text-amber-600 dark:text-amber-400">
                {uploadNotice}
              </span>
            )}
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
        所有对话记录均保存在本地浏览器中 · AI 生成内容仅供参考，请结合课程教材核对
      </p>
    </div>
  );
}
