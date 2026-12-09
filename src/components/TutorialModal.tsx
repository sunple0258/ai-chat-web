"use client";

import React from "react";
import { BookOpen, FileUp, Keyboard, Sparkles, X } from "lucide-react";
import { TUTORIAL_STEPS } from "@/lib/constants";

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenApiConfig: () => void;
}

export default function TutorialModal({
  isOpen,
  onClose,
  onOpenApiConfig,
}: TutorialModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg animate-scale-in rounded-2xl border border-black/10 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#1E1E1C]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#8C887E] transition-colors hover:bg-black/[0.06] hover:text-[#1A1917] dark:hover:bg-white/[0.08] dark:hover:text-[#F2F0EA]"
          aria-label="关闭使用教程"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent/[0.12] text-accent">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="tutorial-modal-title"
              className="text-lg font-semibold text-[#1A1917] dark:text-[#F2F0EA]"
            >
              3 步极简使用教程
            </h2>
            <p className="text-xs text-[#6B6860] dark:text-[#9C998F]">
              AIProxy 全能多模型智能工作台 · 开箱即用
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {TUTORIAL_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex gap-3.5 rounded-xl border border-black/[0.07] bg-[#FAF9F6] p-3.5 dark:border-white/[0.08] dark:bg-[#141413]"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-xs font-bold text-white">
                {item.step}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#1A1917] dark:text-[#F2F0EA]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B6860] dark:text-[#9C998F]">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="flex items-center gap-2 rounded-xl bg-black/[0.035] px-3 py-2 text-xs text-[#57544D] dark:bg-white/[0.04] dark:text-[#B8B4AA]">
            <FileUp className="h-4 w-4 shrink-0 text-accent" />
            <span>支持上传图片与 PDF / Word / TXT 文档</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-black/[0.035] px-3 py-2 text-xs text-[#57544D] dark:bg-white/[0.04] dark:text-[#B8B4AA]">
            <Keyboard className="h-4 w-4 shrink-0 text-accent" />
            <span>Enter 发送，Shift+Enter 换行</span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenApiConfig();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-black/10 px-4 py-2 text-xs font-medium text-[#1A1917] transition-colors hover:bg-black/[0.04] dark:border-white/10 dark:text-[#F2F0EA] dark:hover:bg-white/[0.06]"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            前往配置卡密
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-accent px-5 py-2 text-xs font-medium text-white shadow-sm shadow-accent/25 transition-all hover:bg-accent-hover"
          >
            我知道了
          </button>
        </div>
      </div>
    </div>
  );
}
