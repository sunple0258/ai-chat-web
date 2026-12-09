export type Role = "user" | "assistant" | "system";

export interface ImageAttachment {
  id: string;
  name: string;
  dataUrl: string;
  mimeType: string;
}

export interface DocumentAttachment {
  id: string;
  name: string;
  size: number;
  extension: string;
  extractedText: string;
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  images?: ImageAttachment[];
  documents?: DocumentAttachment[];
  modelId?: string;
  createdAt: number;
  isError?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  modelId: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface ModelOption {
  id: string;
  name: string;
  badge: string;
  description: string;
  provider: "google" | "openai" | "anthropic";
}

export interface QuickScenario {
  id: string;
  emoji: string;
  label: string;
  prompt: string;
}

export interface ApiConfig {
  apiKey: string;
  baseUrl: string;
}
