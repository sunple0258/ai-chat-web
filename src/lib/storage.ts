import { ApiConfig, Conversation } from "@/types/chat";
import { DEFAULT_BASE_URL, DEFAULT_MODEL_ID, STORAGE_KEYS } from "./constants";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadApiConfig(): ApiConfig {
  if (!isBrowser()) {
    return { apiKey: "", baseUrl: DEFAULT_BASE_URL };
  }
  const apiKey = window.localStorage.getItem(STORAGE_KEYS.API_KEY) ?? "";
  const storedBaseUrl = window.localStorage.getItem(STORAGE_KEYS.BASE_URL);
  const baseUrl =
    storedBaseUrl && storedBaseUrl.trim().length > 0
      ? storedBaseUrl.trim()
      : DEFAULT_BASE_URL;
  return { apiKey, baseUrl };
}

export function saveApiConfig(config: ApiConfig): void {
  if (!isBrowser()) return;
  const trimmedKey = config.apiKey.trim();
  const trimmedUrl = config.baseUrl.trim() || DEFAULT_BASE_URL;
  if (trimmedKey) {
    window.localStorage.setItem(STORAGE_KEYS.API_KEY, trimmedKey);
  } else {
    window.localStorage.removeItem(STORAGE_KEYS.API_KEY);
  }
  window.localStorage.setItem(STORAGE_KEYS.BASE_URL, trimmedUrl);
}

export function loadConversations(): Conversation[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.CONVERSATIONS,
      JSON.stringify(conversations)
    );
  } catch {
    // Handle quota exceeded gracefully by trimming oldest image payloads if needed
    try {
      const lightweight = conversations.map((conv) => ({
        ...conv,
        messages: conv.messages.map((msg) => ({
          ...msg,
          images: undefined,
          documents: msg.documents?.map((doc) => ({
            ...doc,
            extractedText: doc.extractedText.slice(0, 2000),
          })),
        })),
      }));
      window.localStorage.setItem(
        STORAGE_KEYS.CONVERSATIONS,
        JSON.stringify(lightweight)
      );
    } catch {
      // Ignore if storage is completely full
    }
  }
}

export function loadActiveConversationId(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(STORAGE_KEYS.ACTIVE_CONVERSATION_ID);
}

export function saveActiveConversationId(id: string | null): void {
  if (!isBrowser()) return;
  if (id) {
    window.localStorage.setItem(STORAGE_KEYS.ACTIVE_CONVERSATION_ID, id);
  } else {
    window.localStorage.removeItem(STORAGE_KEYS.ACTIVE_CONVERSATION_ID);
  }
}

export function loadSelectedModel(): string {
  if (!isBrowser()) return DEFAULT_MODEL_ID;
  return window.localStorage.getItem(STORAGE_KEYS.SELECTED_MODEL) ?? DEFAULT_MODEL_ID;
}

export function saveSelectedModel(modelId: string): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEYS.SELECTED_MODEL, modelId);
}

export function loadTheme(): "light" | "dark" {
  if (!isBrowser()) return "light";
  const saved = window.localStorage.getItem(STORAGE_KEYS.THEME);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function saveTheme(theme: "light" | "dark"): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

export function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}
