import { ChatMessage } from "@/types/chat";
import { DEFAULT_BASE_URL } from "./constants";

type OpenAIContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

interface OpenAIMessage {
  role: "user" | "assistant" | "system";
  content: string | OpenAIContentPart[];
}

export interface StreamChatParams {
  apiKey: string;
  baseUrl?: string;
  model: string;
  messages: ChatMessage[];
  signal?: AbortSignal;
  onDelta: (chunk: string) => void;
}

function buildEndpointUrl(baseUrl?: string): string {
  const cleanBase = (baseUrl?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
  if (cleanBase.endsWith("/chat/completions")) {
    return cleanBase;
  }
  return `${cleanBase}/chat/completions`;
}

function formatMessagesForApi(messages: ChatMessage[]): OpenAIMessage[] {
  return messages
    .filter((m) => !m.isError)
    .map((msg) => {
      const docContext =
        msg.documents && msg.documents.length > 0
          ? msg.documents
              .map(
                (doc) =>
                  `【附件文档：${doc.name}】\n\`\`\`text\n${doc.extractedText}\n\`\`\``
              )
              .join("\n\n")
          : "";

      const combinedText = [docContext, msg.content.trim()]
        .filter(Boolean)
        .join("\n\n");

      if (msg.role === "user" && msg.images && msg.images.length > 0) {
        const parts: OpenAIContentPart[] = [];
        if (combinedText.length > 0) {
          parts.push({ type: "text", text: combinedText });
        }
        for (const img of msg.images) {
          parts.push({
            type: "image_url",
            image_url: { url: img.dataUrl },
          });
        }
        return {
          role: "user",
          content: parts,
        };
      }

      return {
        role: msg.role,
        content: combinedText || msg.content,
      };
    });
}

function formatApiErrorMessage(status: number, detail: string): string {
  if (status === 401) {
    return `卡密无效或已过期（401 Unauthorized）。请点击左下角「更换卡密/查看配置」检查密钥是否正确。\n\n详细信息：${detail}`;
  }
  if (status === 402 || status === 403) {
    return `卡密额度不足或无权限访问该模型（${status}）。请检查账户余额或切换其他模型。\n\n详细信息：${detail}`;
  }
  if (status === 429) {
    return `请求过于频繁或触发限流（429），请稍等几秒后重试。\n\n详细信息：${detail}`;
  }
  if (status === 404) {
    return `接口地址或模型 ID 不存在（404），请检查配置。\n\n详细信息：${detail}`;
  }
  return `请求失败（HTTP ${status}）：${detail || "未知错误"}`;
}

export async function streamChatCompletion({
  apiKey,
  baseUrl,
  model,
  messages,
  signal,
  onDelta,
}: StreamChatParams): Promise<void> {
  const endpoint = buildEndpointUrl(baseUrl);
  const payloadMessages = formatMessagesForApi(messages);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        messages: payloadMessages,
        stream: true,
      }),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new Error(
      "无法连接到 AI 接口服务器，请检查网络连接、Base URL 配置或浏览器插件拦截状态。"
    );
  }

  if (!response.ok) {
    let errorDetail = response.statusText;
    try {
      const text = await response.text();
      if (text) {
        try {
          const parsed = JSON.parse(text);
          errorDetail =
            parsed?.error?.message ||
            parsed?.message ||
            text;
        } catch {
          errorDetail = text;
        }
      }
    } catch {
      // ignore body read error
    }
    throw new Error(formatApiErrorMessage(response.status, errorDetail));
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const json = await response.json();
    const content = json?.choices?.[0]?.message?.content;
    if (typeof content === "string" && content.length > 0) {
      onDelta(content);
      return;
    }
    const errMessage = json?.error?.message;
    if (errMessage) {
      throw new Error(errMessage);
    }
    return;
  }

  if (!response.body) {
    throw new Error("服务器未返回可读的数据流。");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith(":")) continue;

        if (!line.startsWith("data:")) continue;
        const dataStr = line.slice(5).trim();

        if (dataStr === "[DONE]") {
          return;
        }

        try {
          const parsed = JSON.parse(dataStr);
          if (parsed?.error?.message) {
            throw new Error(parsed.error.message);
          }
          const delta = parsed?.choices?.[0]?.delta;
          if (typeof delta?.content === "string" && delta.content.length > 0) {
            onDelta(delta.content);
          } else if (
            typeof delta?.reasoning_content === "string" &&
            delta.reasoning_content.length > 0 &&
            !delta?.content
          ) {
            // Optional fallback if an endpoint streams reasoning without separate field
          }
        } catch (parseErr) {
          if (
            parseErr instanceof Error &&
            !(parseErr instanceof SyntaxError)
          ) {
            throw parseErr;
          }
        }
      }
    }

    // Flush any remaining buffered line
    const remaining = buffer.trim();
    if (remaining.startsWith("data:")) {
      const dataStr = remaining.slice(5).trim();
      if (dataStr && dataStr !== "[DONE]") {
        try {
          const parsed = JSON.parse(dataStr);
          const deltaContent = parsed?.choices?.[0]?.delta?.content;
          if (typeof deltaContent === "string" && deltaContent.length > 0) {
            onDelta(deltaContent);
          }
        } catch {
          // ignore trailing partial JSON
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
