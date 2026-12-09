"use client";

import React from "react";
import {
  ArrowUpRight,
  BookOpenCheck,
  FilePenLine,
  GraduationCap,
  HelpCircle,
  Lightbulb,
} from "lucide-react";
import { MODELS, QUICK_SCENARIOS } from "@/lib/constants";
import { QuickScenario } from "@/types/chat";

interface WelcomeScreenProps {
  selectedModelId: string;
  onSelectScenario: (prompt: string) => void;
  hasApiKey: boolean;
  onOpenApiConfig: () => void;
}

const SCENARIO_ICONS: Record<QuickScenario["icon"], React.ReactNode> = {
  book: <BookOpenCheck className="h-4 w-4 text-accent" />,
  quiz: <HelpCircle className="h-4 w-4 text-blue-500" />,
  pen: <FilePenLine className="h-4 w-4 text-emerald-500" />,
  lightbulb: <Lightbulb className="h-4 w-4 text-amber-500" />,
};

export default function WelcomeScreen({
  selectedModelId,
  onSelectScenario,
  hasApiKey,
  onOpenApiConfig,
}: WelcomeScreenProps) {
  const activeModel =
    MODELS.find((m) => m.id === selectedModelId) ?? MODELS[0];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
      {/* Subtle Hero */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-black/[0.08] bg-white shadow-sm dark:border-white/10 dark:bg-[#1E1E1C]">
          <GraduationCap className="h-6 w-6 text-accent" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#1A1917] sm:text-[28px] dark:text-[#F2F0EA]">
          今天想攻克什么学习任务？
        </h1>
        <p className="mt-2 text-sm text-[#6B6860] dark:text-[#9C998F]">
          当前使用{" "}
          <span className="font-medium text-[#1A1917] dark:text-[#E5E2DA]">
            {activeModel.name}
          </span>
          <span className="mx-1.5 opacity-40">·</span>
          <span>{activeModel.badge}</span>
        </p>

        {!hasApiKey && (
          <button
            type="button"
            onClick={onOpenApiConfig}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-500/15 dark:text-amber-300"
          >
            <span>尚未填写专属卡密，点击立即激活</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* 4 College Student Quick Scenario Cards */}
      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {QUICK_SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            onClick={() => onSelectScenario(scenario.prompt)}
            className="group flex flex-col justify-between rounded-2xl border border-black/[0.08] bg-white/90 p-4 text-left shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white hover:shadow-md dark:border-white/[0.09] dark:bg-[#1E1E1C]/90 dark:hover:border-accent/40 dark:hover:bg-[#242421]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FAF9F6] ring-1 ring-black/[0.06] dark:bg-[#141413] dark:ring-white/[0.08]">
                  {SCENARIO_ICONS[scenario.icon]}
                </span>
                <span className="text-sm font-semibold text-[#1A1917] dark:text-[#F2F0EA]">
                  「{scenario.title}」
                </span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#9C998F] opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent group-hover:opacity-100" />
            </div>

            <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#6B6860] dark:text-[#9C998F]">
              {scenario.preview}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
