# CET-6 Translation Grader Skill (`cet6-translation-grader`)

面向大学英语六级（CET-6）汉译英备考的 Agent Skill。上传六级翻译真题原文与手写/文字习作后，自动按官方 15 分制完成精批，并一键生成可直接打印或平板手写的 **PDF 精析手册** 或 **错词与高频词默写本 PDF**。

## 核心特性

- **双模式工作流**
  - **单篇真题手写精批手册**：保留原句骨架的逐句补词纠偏 + 14–15 分双版本范文 + 分类高频词库 + 提分升维/降阶保底替换矩阵。
  - **错词与高频词默写本**：空白默写区与标准答案核对页强制分页隔离，适合打印或平板手写自测。
- **逐句全覆盖诊断与分级标注**
  - 严格遵循“尽可能补词、不改原句子结构”准则。
  - 每处修改均解释语法、搭配、冠词（`the`）与单复数（`-s/-es`），并逐条标注 **【必改扣分点】** 或 **【地道优化点】**。
- **必背红线清单前置**
  - “必背形近词、红线与拼写订正清单”固定置于第三部分（14–15 分范文）正上方，方便复盘记忆。
- **零外部依赖 PDF 渲染**
  - 内置打印级 HTML+CSS 模板与 PowerShell 渲染脚本，直接调用 Windows 本机 Microsoft Edge / Chrome Headless 生成中文命名 PDF。

## 目录结构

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
    └── render_pdf.ps1                    # Edge/Chrome Headless PDF 渲染脚本
```

## 安装与使用

### 方式 1：项目工作区使用
直接克隆本仓库并在工作区打开，Antigravity 会自动发现 `.agents/skills/cet6-translation-grader/SKILL.md`。

### 方式 2：全局安装（跨所有工作区生效）
将 `.agents/skills/cet6-translation-grader` 目录复制到你的全局配置目录：
- Windows: `%USERPROFILE%\.gemini\config\skills\cet6-translation-grader`
- macOS / Linux: `~/.gemini/config/skills/cet6-translation-grader`

### 触发方式
在对话中直接发送：
- 六级翻译真题中文 + 你的手写照片/英文草稿 → 自动生成精批与 14/15 分全精析 PDF
- “帮我根据最近的批改生成一份六级翻译错词与高频词默写本” → 自动生成带独立答案页的默写本 PDF
