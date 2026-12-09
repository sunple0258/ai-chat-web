"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { DEFAULT_BASE_URL } from "@/lib/constants";
import { ApiConfig } from "@/types/chat";

interface ApiKeyModalProps {
  isOpen: boolean;
  initialConfig: ApiConfig;
  isFirstTimeSetup: boolean;
  onSave: (config: ApiConfig) => void;
  onClearKey: () => void;
  onClose: () => void;
}

export default function ApiKeyModal({
  isOpen,
  initialConfig,
  isFirstTimeSetup,
  onSave,
  onClearKey,
  onClose,
}: ApiKeyModalProps) {
  const [apiKey, setApiKey] = useState(initialConfig.apiKey);
  const [baseUrl, setBaseUrl] = useState(
    initialConfig.baseUrl || DEFAULT_BASE_URL
  );
  const [showKey, setShowKey] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setApiKey(initialConfig.apiKey);
      setBaseUrl(initialConfig.baseUrl || DEFAULT_BASE_URL);
      setError(null);
      setShowKey(false);
    }
  }, [isOpen, initialConfig]);

  if (!isOpen) return null;

  const trimmedKey = apiKey.trim();
  const isSkPrefix = trimmedKey.startsWith("sk-");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedKey) {
      setError("请输入您的专属访问卡密（sk- 开头）");
      return;
    }
    const cleanUrl = baseUrl.trim() || DEFAULT_BASE_URL;
    try {
      new URL(cleanUrl);
    } catch {
      setError("接口地址（Base URL）格式无效，请检查是否包含 https://");
      return;
    }
    onSave({
      apiKey: trimmedKey,
      baseUrl: cleanUrl,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-modal-title"
    >
      <div className="relative w-full max-w-md animate-scale-in rounded-2xl border border-black/10 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#1E1E1C]">
        {!isFirstTimeSetup && (
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-[#8C887E] transition-colors hover:bg-black/[0.06] hover:text-[#1A1917] dark:hover:bg-white/[0.08] dark:hover:text-[#F2F0EA]"
            aria-label="关闭弹窗"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/[0.12] text-accent">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="api-key-modal-title"
              className="text-lg font-semibold text-[#1A1917] dark:text-[#F2F0EA]"
            >
              {isFirstTimeSetup ? "激活您的专属访问卡密" : "卡密与接口配置"}
            </h2>
            <p className="text-xs text-[#6B6860] dark:text-[#9C998F]">
              浏览器直连极速流式响应 · 无需后端存储
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="sk-key-input"
                className="text-xs font-medium text-[#4A4842] dark:text-[#D5D2CA]"
              >
                专属访问密钥（API Key）
              </label>
              {trimmedKey.length > 0 && (
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                    isSkPrefix
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {isSkPrefix ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" />
                      sk- 格式已识别
                    </>
                  ) : (
                    "建议以 sk- 开头"
                  )}
                </span>
              )}
            </div>

            <div className="relative">
              <input
                id="sk-key-input"
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="请粘贴您的 sk-xxxxxxxxxxxxxxxx 卡密"
                autoFocus
                spellCheck={false}
                autoComplete="off"
                className="w-full rounded-xl border border-black/[0.12] bg-[#FAF9F6] py-2.5 pl-3.5 pr-10 font-mono text-sm text-[#1A1917] placeholder:font-sans placeholder:text-[#9C998F] focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 dark:border-white/[0.12] dark:bg-[#141413] dark:text-[#F2F0EA]"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#8C887E] transition-colors hover:text-[#1A1917] dark:hover:text-[#F2F0EA]"
                aria-label={showKey ? "隐藏卡密" : "显示卡密"}
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {error && (
              <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
          </div>

          {/* Built-in Base URL Summary & Toggle */}
          <div className="rounded-xl border border-black/[0.07] bg-[#FAF9F6] p-3 dark:border-white/[0.08] dark:bg-[#141413]">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[#6B6860] dark:text-[#9C998F]">
                  内置接口地址（Base URL）
                </div>
                <div className="mt-0.5 truncate font-mono text-xs text-[#1A1917] dark:text-[#E5E2DA]">
                  {baseUrl || DEFAULT_BASE_URL}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAdvanced((prev) => !prev)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-accent transition-colors hover:bg-accent/10"
              >
                <SlidersHorizontal className="h-3 w-3" />
                <span>{showAdvanced ? "收起" : "修改"}</span>
              </button>
            </div>

            {showAdvanced && (
              <div className="mt-3 border-t border-black/[0.06] pt-3 dark:border-white/[0.06]">
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="base-url-input"
                    className="text-[11px] font-medium text-[#6B6860] dark:text-[#9C998F]"
                  >
                    自定义中转地址（OpenAI 兼容格式）
                  </label>
                  <button
                    type="button"
                    onClick={() => setBaseUrl(DEFAULT_BASE_URL)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#6B6860] hover:text-accent dark:text-[#9C998F]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    恢复默认
                  </button>
                </div>
                <input
                  id="base-url-input"
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder={DEFAULT_BASE_URL}
                  className="w-full rounded-lg border border-black/[0.12] bg-white px-3 py-2 font-mono text-xs text-[#1A1917] focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 dark:border-white/[0.12] dark:bg-[#1E1E1C] dark:text-[#F2F0EA]"
                />
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-emerald-500/[0.07] px-3 py-2.5 text-[11.5px] leading-relaxed text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              您的卡密仅存储在当前浏览器的本地存储（localStorage）中，不会上传至任何第三方服务器。
            </span>
          </div>

          <div className="flex items-center justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-2">
              {!isFirstTimeSetup && initialConfig.apiKey && (
                <button
                  type="button"
                  onClick={onClearKey}
                  className="rounded-xl px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                >
                  清除卡密
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-3 py-2 text-xs font-medium text-[#6B6860] transition-colors hover:bg-black/[0.05] dark:text-[#9C998F] dark:hover:bg-white/[0.06]"
              >
                {isFirstTimeSetup ? "先逛逛" : "取消"}
              </button>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-accent/25 transition-all hover:bg-accent-hover active:scale-[0.98]"
            >
              保存并开始对话
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
