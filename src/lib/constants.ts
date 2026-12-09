import { ModelOption, QuickScenario } from "@/types/chat";

export const DEFAULT_BASE_URL = "https://aihubmix.com/v1";

export const STORAGE_KEYS = {
  API_KEY: "ai_chat_api_key",
  BASE_URL: "ai_chat_base_url",
  CONVERSATIONS: "ai_chat_conversations",
  ACTIVE_CONVERSATION_ID: "ai_chat_active_id",
  SELECTED_MODEL: "ai_chat_selected_model",
  THEME: "ai_chat_theme",
} as const;

export const MODELS: ModelOption[] = [
  {
    id: "gemini-3.5-flash",
    name: "Gemini 3.5 Flash",
    badge: "全能长文本主力",
    description: "适合长讲义解析、多模态识图与综合学习辅导",
    provider: "google",
  },
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash Lite",
    badge: "极速省额度",
    description: "响应飞快、消耗极低，适合高频日常提问",
    provider: "google",
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    badge: "日常问答/润色",
    description: "均衡稳健，擅长结构化梳理与中英文表达优化",
    provider: "openai",
  },
  {
    id: "claude-haiku-4-5",
    name: "Claude Haiku 4.5",
    badge: "论文/英文写作",
    description: "行文自然严谨，适合学术论文润色与逻辑推敲",
    provider: "anthropic",
  },
];

export const DEFAULT_MODEL_ID = MODELS[0].id;

export const QUICK_SCENARIOS: QuickScenario[] = [
  {
    id: "extract-keypoints",
    title: "提取核心考点",
    preview: "帮我把下面这段课程讲义提炼成期末复习大纲和必背知识点...",
    prompt: "帮我把下面这段课程讲义提炼成期末复习大纲和必背知识点：\n\n",
    icon: "book",
  },
  {
    id: "mock-quiz",
    title: "模拟出题自测",
    preview: "根据我提供的课程内容，出 5 道期末考试难度的选择题和简答题并附解析...",
    prompt:
      "根据我提供的课程内容，出 5 道期末考试难度的选择题和简答题并附解析：\n\n",
    icon: "quiz",
  },
  {
    id: "academic-polish",
    title: "论文/作业润色",
    preview: "请帮我优化这段学术表达，使其逻辑更严谨、语言更地道...",
    prompt: "请帮我优化这段学术表达，使其逻辑更严谨、语言更地道：\n\n",
    icon: "pen",
  },
  {
    id: "concept-breakdown",
    title: "概念通俗拆解",
    preview: "用通俗易懂的例子向我解释下面这个专业概念...",
    prompt: "用通俗易懂的例子向我解释下面这个专业概念：\n\n",
    icon: "lightbulb",
  },
];

export const TUTORIAL_STEPS = [
  {
    step: "01",
    title: "粘贴卡密",
    description:
      "点击左下角「更换卡密/查看配置」或在首次弹窗中填入 sk- 开头的专属访问密钥，密钥仅安全保存在你的本地浏览器中。",
  },
  {
    step: "02",
    title: "选择模型",
    description:
      "在顶部模型切换器中按需挑选 4 款高性价比进阶模型：日常速答选 Flash Lite，长讲义选 Flash，润色写作用 GPT-4o Mini 或 Claude Haiku 4.5。",
  },
  {
    step: "03",
    title: "开始提问",
    description:
      "可直接点击首页学习场景卡片，或上传课件截图、粘贴文本发送，支持实时流式回答、代码复制与数学公式渲染。",
  },
];
