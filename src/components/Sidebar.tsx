"use client";

import React from "react";
import {
  KeyRound,
  MessageSquare,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { Conversation } from "@/types/chat";

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  onOpenApiConfig: () => void;
  apiKey: string;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  isDesktopCollapsed: boolean;
}

function maskApiKey(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return "未配置卡密";
  if (trimmed.length <= 10) return `${trimmed.slice(0, 3)}••••`;
  return `${trimmed.slice(0, 5)}••••${trimmed.slice(-4)}`;
}

export default function Sidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onOpenApiConfig,
  apiKey,
  theme,
  onToggleTheme,
  isOpenMobile,
  onCloseMobile,
  isDesktopCollapsed,
}: SidebarProps) {
  const hasKey = apiKey.trim().length > 0;

  const sidebarContent = (
    <div className="flex h-full w-[272px] flex-col border-r border-black/[0.07] bg-[#F3F1EC] text-[#1A1917] dark:border-white/[0.08] dark:bg-[#191917] dark:text-[#F2F0EA]">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent text-white shadow-sm shadow-accent/25">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold tracking-tight">
                AIProxy
              </span>
              <span className="rounded-md bg-black/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-[#6B6860] dark:bg-white/[0.08] dark:text-[#9C998F]">
                Pro
              </span>
            </div>
            <div className="truncate text-[10.5px] text-[#8C887E]">
              全能多模型智能工作台
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-[#6B6860] transition-colors hover:bg-black/[0.06] md:hidden dark:text-[#9C998F] dark:hover:bg-white/[0.08]"
          aria-label="关闭侧边栏"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* New Chat Button */}
      <div className="px-3 py-2">
        <button
          type="button"
          onClick={() => {
            onNewConversation();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-between rounded-xl border border-black/[0.08] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1A1917] shadow-sm transition-all hover:border-black/15 hover:bg-white/95 active:scale-[0.99] dark:border-white/10 dark:bg-[#232320] dark:text-[#F2F0EA] dark:hover:border-white/20 dark:hover:bg-[#2A2A27]"
        >
          <span className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-accent" />
            <span>新建对话</span>
          </span>
          <span className="rounded bg-black/[0.05] px-1.5 py-0.5 text-[10px] text-[#8C887E] dark:bg-white/[0.07]">
            New
          </span>
        </button>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2">
        <div className="px-2 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-[#8C887E]">
          历史对话
        </div>

        {conversations.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-black/[0.08] px-3 py-6 text-center text-xs text-[#8C887E] dark:border-white/[0.08]">
            暂无历史对话
            <p className="mt-1 text-[11px] opacity-80">
              发送第一条消息后将自动本地保存
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {conversations.map((conv) => {
              const isActive = conv.id === activeConversationId;
              return (
                <li key={conv.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectConversation(conv.id);
                      onCloseMobile();
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 pr-9 text-left text-[13px] transition-colors ${
                      isActive
                        ? "bg-white font-medium text-[#1A1917] shadow-sm dark:bg-[#262623] dark:text-[#F2F0EA]"
                        : "text-[#4A4842] hover:bg-black/[0.045] dark:text-[#B8B4AA] dark:hover:bg-white/[0.05]"
                    }`}
                  >
                    <MessageSquare
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive
                          ? "text-accent"
                          : "text-[#8C887E] dark:text-[#7C7970]"
                      }`}
                    />
                    <span className="truncate">{conv.title || "新对话"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteConversation(conv.id);
                    }}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#8C887E] opacity-70 transition-all hover:bg-red-500/10 hover:text-red-600 md:opacity-0 md:group-hover:opacity-100 dark:hover:text-red-400"
                    title="删除对话"
                    aria-label={`删除对话 ${conv.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="border-t border-black/[0.07] p-3 space-y-1.5 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#4A4842] transition-colors hover:bg-black/[0.05] dark:text-[#C5C1B7] dark:hover:bg-white/[0.06]"
        >
          <span className="flex items-center gap-2.5">
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-[#6B6860]" />
            )}
            <span>{theme === "dark" ? "切换浅色模式" : "切换深色模式"}</span>
          </span>
          <span className="rounded-md bg-black/[0.05] px-1.5 py-0.5 text-[10px] text-[#6B6860] dark:bg-white/[0.08] dark:text-[#9C998F]">
            {theme === "dark" ? "Dark" : "Light"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenApiConfig();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-between rounded-xl border border-black/[0.07] bg-white/80 px-3 py-2.5 text-left transition-all hover:border-black/15 hover:bg-white dark:border-white/[0.08] dark:bg-[#22221F] dark:hover:border-white/15 dark:hover:bg-[#282825]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <KeyRound className="h-3.5 w-3.5" />
              <span
                className={`absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ring-2 ring-white dark:ring-[#22221F] ${
                  hasKey ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-[#1A1917] dark:text-[#F2F0EA]">
                更换卡密/查看配置
              </div>
              <div className="truncate font-mono text-[11px] text-[#8C887E]">
                {maskApiKey(apiKey)}
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-all duration-200 overflow-hidden ${
          isDesktopCollapsed ? "w-0" : "w-[272px]"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] animate-fade-in"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
