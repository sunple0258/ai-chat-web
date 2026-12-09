# ScholarAI · 极简商业级 AI 对话网页应用

基于 **Next.js (App Router)** + **Tailwind CSS** + **TypeScript** 构建的现代极简 AI 对话工作台，专为高校学生与科研学习场景优化，纯前端直连 OpenAI 兼容接口（默认内置 `https://aihubmix.com/v1`），无需数据库，可直接一键部署到 Vercel。

## 核心特性

- **极简双主题设计**：参考 Claude 与 ChatGPT 的现代极简布局，支持深色 / 浅色模式一键切换。
- **卡密本地安全机制**：首次访问自动引导填写 `sk-` 开头的访问卡密，密钥与对话历史均保存在浏览器 `localStorage` 中，随时可通过左下角「更换卡密/查看配置」修改或查看 Base URL。
- **精选 4 款高性价比模型**：
  - `Gemini 3.5 Flash`（`gemini-3.5-flash`）— 全能长文本主力
  - `Gemini 3.5 Flash Lite`（`gemini-3.5-flash-lite`）— 极速省额度
  - `GPT-4o Mini`（`gpt-4o-mini`）— 日常问答/润色
  - `Claude Haiku 4.5`（`claude-haiku-4-5`）— 论文/英文写作
- **大学生学习快捷场景**：空白欢迎页内置「提取核心考点」「模拟出题自测」「论文/作业润色」「概念通俗拆解」4 张快捷提问卡片。
- **完整流式与多模态体验**：SSE 实时打字机输出、GFM 表格、代码块一键复制、LaTeX 数学公式渲染（KaTeX），支持图片上传 / 拖拽 / `Ctrl+V` 粘贴识图。

## 本地开发与部署

```bash
npm install
npm run dev
```

### 一键部署到 Vercel

1. 将本项目推送至 GitHub 仓库。
2. 登录 [Vercel](https://vercel.com/) 并选择 **Add New Project** 导入该仓库。
3. 框架预设会自动识别为 **Next.js**，无需配置环境变量，直接点击 **Deploy** 即可上线。
