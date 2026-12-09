"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Sparkles } from "lucide-react";
import { MODELS } from "@/lib/constants";

interface ModelSelectorProps {
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  disabled?: boolean;
}

const PROVIDER_DOT_STYLES: Record<string, string> = {
  google: "bg-blue-500",
  openai: "bg-emerald-500",
  anthropic: "bg-[#D97757]",
};

export default function ModelSelector({
  selectedModelId,
  onSelectModel,
  disabled = false,
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeModel =
    MODELS.find((m) => m.id === selectedModelId) ?? MODELS[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className="group inline-flex items-center gap-2 rounded-xl border border-black/[0.08] bg-white/80 px-3 py-1.5 text-sm font-medium text-[#1A1917] shadow-sm transition-all hover:border-black/15 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-[#1E1E1C]/90 dark:text-[#F2F0EA] dark:hover:border-white/20 dark:hover:bg-[#262623]"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span
          className={`h-2 w-2 rounded-full ${
            PROVIDER_DOT_STYLES[activeModel.provider] || "bg-accent"
          }`}
        />
        <span className="truncate max-w-[140px] sm:max-w-none">
          {activeModel.name}
        </span>
        <span className="hidden rounded-md bg-black/[0.05] px-1.5 py-0.5 text-[11px] font-normal text-[#6B6860] sm:inline-block dark:bg-white/[0.08] dark:text-[#A5A29A]">
          {activeModel.badge}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#6B6860] transition-transform duration-150 dark:text-[#9C998F] ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          className="absolute left-0 top-full z-40 mt-2 w-[300px] sm:w-[336px] origin-top-left animate-scale-in rounded-2xl border border-black/10 bg-white p-1.5 shadow-xl shadow-black/10 dark:border-white/10 dark:bg-[#1E1E1C] dark:shadow-black/50"
          role="listbox"
        >
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-[#8C887E]">
            <Sparkles className="h-3 w-3 text-accent" />
            <span>选择对话模型（4 款轻量高性价比主力）</span>
          </div>
          <div className="mt-0.5 space-y-1">
            {MODELS.map((model) => {
              const isSelected = model.id === activeModel.id;
              return (
                <button
                  key={model.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSelectModel(model.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? "bg-[#F3F1EC] dark:bg-[#2A2A27]"
                      : "hover:bg-[#F7F6F2] dark:hover:bg-[#252522]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          PROVIDER_DOT_STYLES[model.provider] || "bg-accent"
                        }`}
                      />
                      <span className="text-sm font-semibold text-[#1A1917] dark:text-[#F2F0EA]">
                        {model.name}
                      </span>
                      <span className="rounded-md bg-accent/10 px-1.5 py-0.5 text-[11px] font-medium text-accent">
                        {model.badge}
                      </span>
                    </div>
                    <p className="mt-1 pl-4 text-xs leading-relaxed text-[#6B6860] dark:text-[#9C998F]">
                      {model.description}
                    </p>
                  </div>
                  {isSelected && (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
