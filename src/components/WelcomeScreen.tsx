"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { QUICK_SCENARIOS } from "@/lib/constants";

interface WelcomeScreenProps {
  onSelectScenario: (prompt: string) => void;
  hasApiKey: boolean;
  onOpenApiConfig: () => void;
}

export default function WelcomeScreen({
  onSelectScenario,
  hasApiKey,
  onOpenApiConfig,
}: WelcomeScreenProps) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
      {/* ChatGPT-style Clean Centered Greeting */}
      <div className="mb-7 text-center">
        <h1 className="text-[26px] font-semibold tracking-tight text-[#1A1917] sm:text-[32px] dark:text-[#F2F0EA]">
          有什么可以帮忙的？
        </h1>

        {!hasApiKey && (
          <button
            type="button"
            onClick={onOpenApiConfig}
            className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-500/15 dark:text-amber-300"
          >
            <span>尚未填写专属卡密，点击立即激活</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* ChatGPT-style Compact Prompt Capsules */}
      <div className="flex w-full flex-wrap items-center justify-center gap-2.5">
        {QUICK_SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            onClick={() => onSelectScenario(scenario.prompt)}
            className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/90 px-4 py-2 text-[13px] font-medium text-[#36342F] shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-black/15 hover:bg-white hover:shadow dark:border-white/[0.1] dark:bg-[#1E1E1C]/90 dark:text-[#E5E2DA] dark:hover:border-white/20 dark:hover:bg-[#262623]"
          >
            <span className="text-sm leading-none" aria-hidden="true">
              {scenario.emoji}
            </span>
            <span>{scenario.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
