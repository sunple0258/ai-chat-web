"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  BookOpen,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
} from "lucide-react";
import ApiKeyModal from "@/components/ApiKeyModal";
import ChatInput from "@/components/ChatInput";
import ChatMessage from "@/components/ChatMessage";
import ModelSelector from "@/components/ModelSelector";
import Sidebar from "@/components/Sidebar";
import TutorialModal from "@/components/TutorialModal";
import WelcomeScreen from "@/components/WelcomeScreen";
import { DEFAULT_BASE_URL, DEFAULT_MODEL_ID } from "@/lib/constants";
import { streamChatCompletion } from "@/lib/sse";
import {
  generateId,
  loadActiveConversationId,
  loadApiConfig,
  loadConversations,
  loadSelectedModel,
  loadTheme,
  saveActiveConversationId,
  saveApiConfig,
  saveConversations,
  saveSelectedModel,
  saveTheme,
} from "@/lib/storage";
import {
  ApiConfig,
  ChatMessage as ChatMessageType,
  Conversation,
  DocumentAttachment,
  ImageAttachment,
} from "@/types/chat";

function deriveTitle(
  text: string,
  hasImages: boolean,
  documents: DocumentAttachment[]
): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) {
    if (documents.length > 0) {
      const name = documents[0].name;
      return name.length > 26 ? `${name.slice(0, 26)}...` : name;
    }
    return hasImages ? "图片多模态提问" : "新对话";
  }
  return cleaned.length > 26 ? `${cleaned.slice(0, 26)}...` : cleaned;
}

export default function HomePage() {
  const [hydrated, setHydrated] = useState(false);

  // Configuration & UI state
  const [apiConfig, setApiConfig] = useState<ApiConfig>({
    apiKey: "",
    baseUrl: DEFAULT_BASE_URL,
  });
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarCollapsed, setIsDesktopSidebarCollapsed] =
    useState(false);

  // Conversations & composer state
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [selectedModelId, setSelectedModelId] =
    useState<string>(DEFAULT_MODEL_ID);
  const [inputValue, setInputValue] = useState("");
  const [attachedImages, setAttachedImages] = useState<ImageAttachment[]>([]);
  const [attachedDocuments, setAttachedDocuments] = useState<
    DocumentAttachment[]
  >([]);
  const [webSearchEnabled, setWebSearchEnabled] = useState(true);
  const [streamingConvId, setStreamingConvId] = useState<string | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const shouldAutoScrollRef = useRef(true);

  // Hydrate persisted state from localStorage on mount
  useEffect(() => {
    const loadedConfig = loadApiConfig();
    const loadedConvs = loadConversations();
    const loadedActiveId = loadActiveConversationId();
    const loadedModel = loadSelectedModel();
    const loadedTheme = loadTheme();

    setApiConfig(loadedConfig);
    setConversations(loadedConvs);
    if (
      loadedActiveId &&
      loadedConvs.some((conv) => conv.id === loadedActiveId)
    ) {
      setActiveConversationId(loadedActiveId);
    } else {
      setActiveConversationId(null);
    }
    setSelectedModelId(loadedModel);
    setTheme(loadedTheme);
    saveTheme(loadedTheme);

    if (!loadedConfig.apiKey.trim()) {
      setIsApiModalOpen(true);
    }
    setHydrated(true);
  }, []);

  // Persist conversations whenever they change (after initial hydration)
  useEffect(() => {
    if (!hydrated) return;
    saveConversations(conversations);
  }, [conversations, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveActiveConversationId(activeConversationId);
  }, [activeConversationId, hydrated]);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ?? null;

  const isStreaming = streamingConvId !== null;

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior,
    });
  }, []);

  // Keep scrolled to bottom during streaming if user hasn't scrolled up
  useEffect(() => {
    if (shouldAutoScrollRef.current) {
      scrollToBottom(isStreaming ? "auto" : "smooth");
    }
  }, [activeConversation?.messages, isStreaming, scrollToBottom]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 120;
    shouldAutoScrollRef.current = nearBottom;
    setShowScrollBottom(!nearBottom && (activeConversation?.messages.length ?? 0) > 0);
  };

  const handleToggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    saveTheme(nextTheme);
  };

  const handleSelectModel = (modelId: string) => {
    setSelectedModelId(modelId);
    saveSelectedModel(modelId);
    if (activeConversationId) {
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConversationId ? { ...conv, modelId } : conv
        )
      );
    }
  };

  const handleNewConversation = () => {
    if (isStreaming) {
      abortControllerRef.current?.abort();
      setStreamingConvId(null);
    }
    setActiveConversationId(null);
    setInputValue("");
    setAttachedImages([]);
    setAttachedDocuments([]);
    shouldAutoScrollRef.current = true;
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  const handleSelectConversation = (id: string) => {
    if (isStreaming && streamingConvId !== id) {
      abortControllerRef.current?.abort();
      setStreamingConvId(null);
    }
    setActiveConversationId(id);
    const target = conversations.find((c) => c.id === id);
    if (target?.modelId) {
      setSelectedModelId(target.modelId);
      saveSelectedModel(target.modelId);
    }
    shouldAutoScrollRef.current = true;
  };

  const handleDeleteConversation = (id: string) => {
    if (streamingConvId === id) {
      abortControllerRef.current?.abort();
      setStreamingConvId(null);
    }
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      setActiveConversationId(null);
    }
  };

  const handleSaveApiConfig = (newConfig: ApiConfig) => {
    setApiConfig(newConfig);
    saveApiConfig(newConfig);
    setIsApiModalOpen(false);
  };

  const handleClearApiKey = () => {
    const cleared: ApiConfig = {
      apiKey: "",
      baseUrl: apiConfig.baseUrl || DEFAULT_BASE_URL,
    };
    setApiConfig(cleared);
    saveApiConfig(cleared);
    setIsApiModalOpen(false);
  };

  const handleSelectScenario = (prompt: string) => {
    setInputValue(prompt);
    setTimeout(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(prompt.length, prompt.length);
      }
    }, 20);
  };

  const runAssistantStream = async (
    convId: string,
    historyForRequest: ChatMessageType[],
    assistantMsgId: string,
    modelToUse: string
  ) => {
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setStreamingConvId(convId);
    shouldAutoScrollRef.current = true;

    try {
      await streamChatCompletion({
        apiKey: apiConfig.apiKey,
        baseUrl: apiConfig.baseUrl,
        model: modelToUse,
        messages: historyForRequest,
        webSearchEnabled,
        signal: controller.signal,
        onDelta: (chunk) => {
          setConversations((prev) =>
            prev.map((conv) => {
              if (conv.id !== convId) return conv;
              return {
                ...conv,
                updatedAt: Date.now(),
                messages: conv.messages.map((msg) =>
                  msg.id === assistantMsgId
                    ? { ...msg, content: msg.content + chunk }
                    : msg
                ),
              };
            })
          );
        },
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        // User manually stopped generation; keep partial output
        return;
      }
      const errMsg =
        err instanceof Error ? err.message : "请求发生未知错误，请稍后重试。";
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== convId) return conv;
          return {
            ...conv,
            updatedAt: Date.now(),
            messages: conv.messages.map((msg) => {
              if (msg.id !== assistantMsgId) return msg;
              const prefix =
                msg.content.trim().length > 0 ? `${msg.content}\n\n---\n` : "";
              return {
                ...msg,
                content: `${prefix}${errMsg}`,
                isError: msg.content.trim().length === 0,
              };
            }),
          };
        })
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setStreamingConvId(null);
    }
  };

  const handleSendMessage = async () => {
    if (isStreaming) return;
    const trimmedText = inputValue.trim();
    if (
      !trimmedText &&
      attachedImages.length === 0 &&
      attachedDocuments.length === 0
    ) {
      return;
    }

    if (!apiConfig.apiKey.trim()) {
      setIsApiModalOpen(true);
      return;
    }

    const now = Date.now();
    const userMessage: ChatMessageType = {
      id: generateId(),
      role: "user",
      content: trimmedText,
      images: attachedImages.length > 0 ? [...attachedImages] : undefined,
      documents:
        attachedDocuments.length > 0 ? [...attachedDocuments] : undefined,
      createdAt: now,
    };

    const assistantMsgId = generateId();
    const assistantPlaceholder: ChatMessageType = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      modelId: selectedModelId,
      createdAt: now + 1,
    };

    let targetConvId = activeConversationId;
    let historyForRequest: ChatMessageType[] = [];

    if (!targetConvId) {
      targetConvId = generateId();
      const newConversation: Conversation = {
        id: targetConvId,
        title: deriveTitle(
          trimmedText,
          attachedImages.length > 0,
          attachedDocuments
        ),
        modelId: selectedModelId,
        messages: [userMessage, assistantPlaceholder],
        createdAt: now,
        updatedAt: now,
      };
      historyForRequest = [userMessage];
      setConversations((prev) => [newConversation, ...prev]);
      setActiveConversationId(targetConvId);
    } else {
      const existing = conversations.find((c) => c.id === targetConvId);
      const previousMessages = existing ? existing.messages : [];
      historyForRequest = [...previousMessages, userMessage];

      setConversations((prev) => {
        const updated = prev.map((conv) => {
          if (conv.id !== targetConvId) return conv;
          const nextTitle =
            conv.messages.length === 0
              ? deriveTitle(
                  trimmedText,
                  attachedImages.length > 0,
                  attachedDocuments
                )
              : conv.title;
          return {
            ...conv,
            title: nextTitle,
            modelId: selectedModelId,
            messages: [...conv.messages, userMessage, assistantPlaceholder],
            updatedAt: now,
          };
        });
        return updated.sort((a, b) => b.updatedAt - a.updatedAt);
      });
    }

    setInputValue("");
    setAttachedImages([]);
    setAttachedDocuments([]);

    await runAssistantStream(
      targetConvId,
      historyForRequest,
      assistantMsgId,
      selectedModelId
    );
  };

  const handleRegenerate = async () => {
    if (isStreaming || !activeConversation) return;
    if (!apiConfig.apiKey.trim()) {
      setIsApiModalOpen(true);
      return;
    }

    const msgs = activeConversation.messages;
    if (msgs.length === 0) return;

    const lastMsg = msgs[msgs.length - 1];
    const baseHistory =
      lastMsg.role === "assistant" ? msgs.slice(0, -1) : msgs;
    if (baseHistory.length === 0) return;

    const newAssistantId = generateId();
    const newPlaceholder: ChatMessageType = {
      id: newAssistantId,
      role: "assistant",
      content: "",
      modelId: selectedModelId,
      createdAt: Date.now(),
    };

    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversation.id
          ? {
              ...conv,
              modelId: selectedModelId,
              messages: [...baseHistory, newPlaceholder],
              updatedAt: Date.now(),
            }
          : conv
      )
    );

    await runAssistantStream(
      activeConversation.id,
      baseHistory,
      newAssistantId,
      selectedModelId
    );
  };

  const handleStopGenerating = () => {
    abortControllerRef.current?.abort();
    setStreamingConvId(null);
  };

  const messages = activeConversation?.messages ?? [];

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#FAF9F6] text-[#1A1917] dark:bg-[#141413] dark:text-[#F2F0EA]">
      {/* Left History Sidebar */}
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
        onDeleteConversation={handleDeleteConversation}
        onOpenApiConfig={() => setIsApiModalOpen(true)}
        apiKey={apiConfig.apiKey}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        isDesktopCollapsed={isDesktopSidebarCollapsed}
      />

      {/* Right Main Chat Area */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-black/[0.06] bg-[#FAF9F6]/85 px-3 backdrop-blur-md sm:px-5 dark:border-white/[0.07] dark:bg-[#141413]/85">
          <div className="flex items-center gap-2">
            {/* Mobile Sidebar Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="rounded-xl p-2 text-[#57544D] transition-colors hover:bg-black/[0.05] md:hidden dark:text-[#B8B4AA] dark:hover:bg-white/[0.07]"
              aria-label="打开历史对话侧边栏"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Desktop Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setIsDesktopSidebarCollapsed((prev) => !prev)}
              className="hidden rounded-xl p-2 text-[#57544D] transition-colors hover:bg-black/[0.05] md:inline-flex dark:text-[#B8B4AA] dark:hover:bg-white/[0.07]"
              title={
                isDesktopSidebarCollapsed ? "展开侧边栏" : "收起侧边栏"
              }
              aria-label="切换侧边栏"
            >
              {isDesktopSidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            {/* Model Switcher */}
            <ModelSelector
              selectedModelId={selectedModelId}
              onSelectModel={handleSelectModel}
              disabled={isStreaming}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleTheme}
              className="rounded-xl p-2 text-[#57544D] transition-colors hover:bg-black/[0.05] dark:text-[#B8B4AA] dark:hover:bg-white/[0.07]"
              title={theme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
              aria-label="切换深浅色模式"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsTutorialOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white/85 px-3 py-1.5 text-xs font-medium text-[#1A1917] shadow-sm transition-all hover:border-black/15 hover:bg-white dark:border-white/10 dark:bg-[#1E1E1C] dark:text-[#F2F0EA] dark:hover:border-white/20 dark:hover:bg-[#262623]"
            >
              <BookOpen className="h-3.5 w-3.5 text-accent" />
              <span>使用教程</span>
            </button>
          </div>
        </header>

        {/* Scrollable Message Viewport */}
        <main
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="relative flex flex-1 flex-col overflow-y-auto"
        >
          {messages.length === 0 ? (
            <WelcomeScreen
              onSelectScenario={handleSelectScenario}
              hasApiKey={apiConfig.apiKey.trim().length > 0}
              onOpenApiConfig={() => setIsApiModalOpen(true)}
            />
          ) : (
            <div className="flex-1 py-4">
              {messages.map((msg, idx) => {
                const isLast = idx === messages.length - 1;
                const isThisStreaming =
                  isStreaming &&
                  streamingConvId === activeConversation?.id &&
                  isLast &&
                  msg.role === "assistant";
                return (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    isStreaming={isThisStreaming}
                    isLastAssistant={isLast && msg.role === "assistant"}
                    onRegenerate={handleRegenerate}
                  />
                );
              })}
              <div className="h-4" />
            </div>
          )}

          {showScrollBottom && (
            <button
              type="button"
              onClick={() => {
                shouldAutoScrollRef.current = true;
                scrollToBottom("smooth");
              }}
              className="sticky bottom-3 left-1/2 z-10 mx-auto inline-flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#1A1917] shadow-md backdrop-blur transition-transform hover:scale-105 dark:border-white/15 dark:bg-[#262623]/95 dark:text-[#F2F0EA]"
              aria-label="滚动到底部"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
          )}
        </main>

        {/* Bottom Composer */}
        <ChatInput
          value={inputValue}
          onChange={setInputValue}
          images={attachedImages}
          onImagesChange={setAttachedImages}
          documents={attachedDocuments}
          onDocumentsChange={setAttachedDocuments}
          webSearchEnabled={webSearchEnabled}
          onToggleWebSearch={() => setWebSearchEnabled((prev) => !prev)}
          onSubmit={handleSendMessage}
          onStop={handleStopGenerating}
          isStreaming={isStreaming}
          textareaRef={textareaRef}
        />
      </div>

      {/* First-time / Config API Key Modal */}
      <ApiKeyModal
        isOpen={isApiModalOpen}
        initialConfig={apiConfig}
        isFirstTimeSetup={apiConfig.apiKey.trim().length === 0}
        onSave={handleSaveApiConfig}
        onClearKey={handleClearApiKey}
        onClose={() => setIsApiModalOpen(false)}
      />

      {/* 3-Step Tutorial Modal */}
      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
        onOpenApiConfig={() => setIsApiModalOpen(true)}
      />
    </div>
  );
}
