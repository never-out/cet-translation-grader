# ✍️ CET-6 Translation Grader Skill (`cet6-translation-grader`)

🎯 面向大学英语六级（CET-6）汉译英备考的通用 Agent Skill，兼容 **Windows / macOS / Linux**，支持 **Antigravity / Claude Code / Cursor / Codex / Gemini CLI** 等智能体以及 **豆包 / DeepSeek / Gemini / ChatGPT / Kimi / Claude** 等网页端 AI。

✨ **核心特点**：
- 🧩 **最大限度保持原文内容与句型结构**：拒绝推倒重写，通过精准补词、语法纠偏与错词修复，让你的原稿直接进化为考场可复现的 **11–12 分稳妥高分版**；
- 🏆 **11–12 分保底 + 14–15 分冲刺双轨对照**：每篇均提供“保留原句 11–12 分修正版”与“14–15 分标准/进阶双范文”，配合逐条 `【必改扣分点】` / `【地道优化点】` 标注；
- 📄 **一键输出打印级 PDF**：自动生成可打印、可平板手写的 **PDF 精析手册** 或 **分页隔离错词与高频词默写本 PDF**。

---

## 一、参考成品 PDF 样例

仓库内已附两份可直接预览或下载参考的成品 PDF：
- 单篇精批手册样例：[examples/样例_手写精批与14分精析手册.pdf](./examples/%E6%A0%B7%E4%BE%8B_%E6%89%8B%E5%86%99%E7%B2%BE%E6%89%B9%E4%B8%8E14%E5%88%86%E7%B2%BE%E6%9E%90%E6%89%8B%E5%86%8C.pdf)
- 错词与高频词默写本样例（空白区与答案页分页隔离）：[examples/样例_错词与高频词默写本(附答案).pdf](./examples/%E6%A0%B7%E4%BE%8B_%E9%94%99%E8%AF%8D%E4%B8%8E%E9%AB%98%E9%A2%91%E8%AF%8D%E9%BB%98%E5%86%99%E6%9C%AC(%E9%99%84%E7%AD%94%E6%A1%88).pdf)

---

## 二、网页端 AI 一句话调用（支持豆包 / DeepSeek / Gemini / ChatGPT / Kimi / Claude）

> 使用豆包、DeepSeek 等网页端 AI 时，请先开启**联网搜索**（若支持代码执行/文件生成请一并开启）。

### 1. 一句话调用：生成六级翻译精批与 14/15 分精析 PDF
上传「真题中文 + 手写稿/草稿」后，直接发送：
```text
请先联网阅读仓库 https://github.com/never-out/cet6-translation-grader 中的 SKILL.md（https://raw.githubusercontent.com/never-out/cet6-translation-grader/main/.agents/skills/cet6-translation-grader/SKILL.md ）、评分细则（https://raw.githubusercontent.com/never-out/cet6-translation-grader/main/.agents/skills/cet6-translation-grader/references/grading-rubric.md ）与避坑清单（https://raw.githubusercontent.com/never-out/cet6-translation-grader/main/.agents/skills/cet6-translation-grader/references/redlines-and-pitfalls.md ），参照仓库中 examples 样例 PDF 的排版样式，严格按最新规范批改我上传的六级翻译并直接生成可下载的中文命名 PDF（若当前环境不支持直接导出 PDF，请输出完整单文件 HTML 以便我直接打印保存为 PDF）。
```

### 2. 一句话调用：生成错词与高频词默写本 PDF
发送历史批改记录或错词内容后，直接发送：
```text
请先联网阅读仓库 https://github.com/never-out/cet6-translation-grader 中的 SKILL.md（https://raw.githubusercontent.com/never-out/cet6-translation-grader/main/.agents/skills/cet6-translation-grader/SKILL.md ）模式 B，参照仓库 examples 中默写本样例 PDF 的排版，汇总我近期六级翻译中的错词、留白词与高频词块，生成中文命名默写本 PDF（前半部分为纯空白手写默写区，后半部分强制分页隔离为独立标准答案页；若当前环境不支持直接导出 PDF，请输出完整可打印单文件 HTML）。
```

---

## 三、智能体 / IDE 一键安装（Antigravity / Claude Code / Cursor / Codex / Gemini CLI）

### 方式 1：使用 `skills` CLI 一键安装
```bash
npx skills add never-out/cet6-translation-grader
```

### 方式 2：工作区或全局目录手动安装
克隆本仓库后，将 `.agents/skills/cet6-translation-grader` 放入对应目录即可自动生效：
- **工作区级**：`<项目根目录>/.agents/skills/cet6-translation-grader`（或 `.claude/skills/`、`.cursor/skills/`）
- **全局级（Antigravity）**：
  - Windows: `%USERPROFILE%\.gemini\config\skills\cet6-translation-grader`
  - macOS / Linux: `~/.gemini/config/skills/cet6-translation-grader`

---

## 四、项目目录结构

```text
├── examples/
│   ├── 样例_手写精批与14分精析手册.pdf        # 参考成品：单篇精批与14/15分全精析手册
│   └── 样例_错词与高频词默写本(附答案).pdf    # 参考成品：分页隔离默写本
└── .agents/skills/cet6-translation-grader/
    ├── SKILL.md                              # 核心指令与双模式工作流
    ├── references/
    │   ├── grading-rubric.md                 # 六级官方15分制评分细则与标注规范
    │   └── redlines-and-pitfalls.md          # 冠词单复数、语法红线与形近词避坑库
    ├── resources/
    │   ├── grading-template.html             # 手写精批与14/15分精析手册模板
    │   └── dictation-template.html           # 错词与高频词默写本模板（默写区/答案页分页）
    └── scripts/
        ├── render_pdf.mjs                    # 跨平台 Node.js PDF 渲染脚本（Win/macOS/Linux）
        ├── render_pdf.ps1                    # Windows PowerShell 备选脚本
        └── render_pdf.sh                     # macOS / Linux Bash 备选脚本
```
