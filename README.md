# CET-6 Translation Grader Skill (`cet6-translation-grader`)

面向大学英语六级（CET-6）汉译英备考的通用 Agent Skill，兼容 **Windows / macOS / Linux** 及各类支持 Agent Skills 的智能体与网页端 AI。上传六级翻译真题与手写/文字习作后，自动按官方 15 分制精批，并一键生成可打印、可平板手写的 **PDF 精析手册** 或 **错词与高频词默写本 PDF**。

---

## 一、网页端 AI 一句话调用（Gemini / ChatGPT / Kimi / Claude 等）

在网页端 AI 对话框中上传「真题中文 + 你的手写稿/草稿」，直接发送以下任意一句即可调用：

### 1. 联网版一句话调用（推荐，自动同步仓库最新规范）
```text
请先阅读 https://raw.githubusercontent.com/never-out/cet6-translation-grader/main/.agents/skills/cet6-translation-grader/SKILL.md 、 https://raw.githubusercontent.com/never-out/cet6-translation-grader/main/.agents/skills/cet6-translation-grader/references/grading-rubric.md 和 https://raw.githubusercontent.com/never-out/cet6-translation-grader/main/.agents/skills/cet6-translation-grader/references/redlines-and-pitfalls.md 的全部规范，严格按要求批改我上传的六级翻译并直接生成可下载的中文命名 PDF。
```

### 2. 离线/免联网一句话调用（适用于无法访问 GitHub 的网页 AI）
```text
请按大学英语六级 15 分制批改我上传的真题与手写译文并生成中文命名 PDF：1）给出批改前后四维评分对比表；2）逐句精批严格遵循“尽可能补词、不改原句结构”，覆盖所有修改点（语法、搭配、the、单复数、拼写）并逐条标注【必改扣分点】或【地道优化点】，附补词修正整篇通读；3）在第三部分正上方固定放置“必背形近词、红线与拼写订正清单”；4）提供 14–15 分标准版+进阶版双范文与得分技巧；5）附分类高频词库与“高阶词 vs 10–12分保底词”替换矩阵。沟通风格结论先行，省略寒暄与套话。
```

### 3. 生成错词与高频词默写本（一句话调用）
```text
请按照 https://raw.githubusercontent.com/never-out/cet6-translation-grader/main/.agents/skills/cet6-translation-grader/SKILL.md 中的模式 B，汇总我近期六级翻译中的错词、留白词与高频词块，生成中文命名默写本 PDF，要求前半部分为纯空白手写默写区，后半部分强制分页隔离为独立标准答案页。
```

---

## 二、智能体 / IDE 一键安装（Antigravity / Claude Code / Cursor / Codex / Gemini CLI）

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

## 三、核心特性与跨平台目录结构

- **全平台零外部依赖 PDF 渲染**：内置 Node.js 跨平台脚本（`render_pdf.mjs`）、Windows PowerShell 脚本（`render_pdf.ps1`）与 macOS/Linux Shell 脚本（`render_pdf.sh`），直接调用本机 Chrome / Edge / Chromium Headless 输出高保真打印级 PDF。
- **双模式固定产出**：支持单篇精批手册与分页隔离默写本。

```text
.agents/skills/cet6-translation-grader/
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
