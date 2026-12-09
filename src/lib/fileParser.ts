import { generateId } from "./storage";
import { DocumentAttachment, ImageAttachment } from "@/types/chat";

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
export const MAX_DOC_SIZE_BYTES = 20 * 1024 * 1024; // 20MB
export const MAX_EXTRACTED_CHARS = 120_000;

const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);
const TEXT_EXTENSIONS = new Set(["txt", "md", "csv"]);
const WORD_LEGACY_EXTENSIONS = new Set(["doc", "wps"]);

export type ParsedUploadResult =
  | { kind: "image"; attachment: ImageAttachment }
  | { kind: "document"; attachment: DocumentAttachment };

export function getFileExtension(filename: string): string {
  const parts = filename.toLowerCase().split(".");
  return parts.length > 1 ? parts.pop() || "" : "";
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function clampExtractedText(raw: string): string {
  const normalized = raw.replace(/\r\n/g, "\n").trim();
  if (normalized.length <= MAX_EXTRACTED_CHARS) {
    return normalized;
  }
  return `${normalized.slice(
    0,
    MAX_EXTRACTED_CHARS
  )}\n\n[注：原文档内容较长，已自动截取前 ${MAX_EXTRACTED_CHARS.toLocaleString()} 个字符]`;
}

function readImageAsDataUrl(file: File): Promise<ImageAttachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        id: generateId(),
        name: file.name || "pasted-image.png",
        dataUrl: String(reader.result),
        mimeType: file.type || "image/png",
      });
    };
    reader.onerror = () => reject(new Error(`读取图片「${file.name}」失败`));
    reader.readAsDataURL(file);
  });
}

async function parsePdfFile(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;

  try {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
    });
    const pdf = await loadingTask.promise;
    const pages: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      if (pageText) {
        pages.push(`[第 ${pageNum} 页]\n${pageText}`);
      }
    }

    const combined = pages.join("\n\n").trim();
    if (!combined) {
      throw new Error(
        `未能从「${file.name}」中提取到可选中文字（可能是纯扫描图片型 PDF），建议截图后以图片形式上传识图。`
      );
    }
    return clampExtractedText(combined);
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    const name = err instanceof Error ? err.name : "";
    if (
      name === "PasswordException" ||
      /password|encrypted/i.test(message)
    ) {
      throw new Error(
        `PDF 文件「${file.name}」已加密，请取消密码保护后再上传。`
      );
    }
    if (message.startsWith("未能从")) {
      throw err;
    }
    throw new Error(
      `解析 PDF「${file.name}」失败，请确认文件未损坏或未加密。`
    );
  }
}

async function extractDocxText(arrayBuffer: ArrayBuffer): Promise<string> {
  const mammothMod = await import("mammoth");
  const extractRawText =
    mammothMod.extractRawText ?? mammothMod.default?.extractRawText;
  const result = await extractRawText({ arrayBuffer });
  return result.value?.trim() || "";
}

async function parseDocxFile(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  try {
    const text = await extractDocxText(arrayBuffer);
    if (!text) {
      throw new Error(
        `未能从「${file.name}」中提取到文本内容（若文档内仅含图片，请截图后以图片形式上传）。`
      );
    }
    return clampExtractedText(text);
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("未能从")) {
      throw err;
    }
    throw new Error(
      `无法解析「${file.name}」（可能已加密或非标准 .docx 格式），建议在 Word 或 WPS 中重新「另存为」.docx 或 .pdf 后再上传。`
    );
  }
}

async function parseLegacyWordOrWps(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const header = new Uint8Array(arrayBuffer.slice(0, 4));
  const isZipContainer = header[0] === 0x50 && header[1] === 0x4b;

  if (isZipContainer) {
    try {
      const text = await extractDocxText(arrayBuffer);
      if (text) {
        return clampExtractedText(text);
      }
    } catch {
      // Fall through to friendly guidance below
    }
  }

  throw new Error(
    `暂无法直接解析加密或旧版二进制文档「${file.name}」，请在 Word 或 WPS 中将其「另存为」.docx 或 .pdf 格式后再上传。`
  );
}

async function parsePlainTextFile(file: File): Promise<string> {
  const text = await file.text();
  if (!text.trim()) {
    throw new Error(`文件「${file.name}」内容为空。`);
  }
  return clampExtractedText(text);
}

export async function parseUploadedFile(
  file: File
): Promise<ParsedUploadResult> {
  const ext = getFileExtension(file.name);
  const isImageMime =
    file.type === "image/jpeg" ||
    file.type === "image/png" ||
    file.type === "image/webp" ||
    file.type === "image/gif";

  if (IMAGE_EXTENSIONS.has(ext) || isImageMime) {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new Error(`图片「${file.name}」超过 10MB 大小限制。`);
    }
    const attachment = await readImageAsDataUrl(file);
    return { kind: "image", attachment };
  }

  if (file.size > MAX_DOC_SIZE_BYTES) {
    throw new Error(`文档「${file.name}」超过 20MB 大小限制。`);
  }

  if (ext === "pdf" || file.type === "application/pdf") {
    const extractedText = await parsePdfFile(file);
    return {
      kind: "document",
      attachment: {
        id: generateId(),
        name: file.name,
        size: file.size,
        extension: "PDF",
        extractedText,
      },
    };
  }

  if (
    ext === "docx" ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const extractedText = await parseDocxFile(file);
    return {
      kind: "document",
      attachment: {
        id: generateId(),
        name: file.name,
        size: file.size,
        extension: "DOCX",
        extractedText,
      },
    };
  }

  if (WORD_LEGACY_EXTENSIONS.has(ext) || file.type === "application/msword") {
    const extractedText = await parseLegacyWordOrWps(file);
    return {
      kind: "document",
      attachment: {
        id: generateId(),
        name: file.name,
        size: file.size,
        extension: ext.toUpperCase() || "DOC",
        extractedText,
      },
    };
  }

  if (
    TEXT_EXTENSIONS.has(ext) ||
    file.type.startsWith("text/") ||
    file.type === "application/csv"
  ) {
    const extractedText = await parsePlainTextFile(file);
    return {
      kind: "document",
      attachment: {
        id: generateId(),
        name: file.name,
        size: file.size,
        extension: (ext || "TXT").toUpperCase(),
        extractedText,
      },
    };
  }

  throw new Error(
    `不支持的文件格式「${file.name}」，支持图片（JPG/PNG/WEBP）、PDF、Word/WPS（.doc/.docx/.wps）及文本（.txt/.md/.csv）。`
  );
}
