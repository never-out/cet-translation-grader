---
name: cet6-translation-grader
description: >-
  Grade CET-6 (College English Test Band 6) Chinese-to-English handwritten or typed
  translations and generate print-ready Chinese-named PDF study manuals or dictation
  workbooks. Use this skill whenever the user uploads a CET-6 translation prompt and
  their draft/handwriting for grading, asks to review a CET-6 translation, or asks to
  generate a CET-6错词/高频词默写本 (dictation workbook).
---

# 大学英语六级（CET-6）翻译精批与备考 Skill

本技能用于将用户上传的**六级翻译真题 + 手写/文字习作**自动批改并生成可直接下载、打印或平板手写的**PDF 精析手册**，或根据多篇批改记录汇总生成**错词与高频词默写本 PDF**。

## 沟通风格硬性要求
- **结论先行、直指问题**。
- **省略**过渡套话、寒暄、表情符号及拔高式结尾。

---

## 模式选择

根据用户输入判断执行哪种模式：
- **模式 A（默认）：单篇真题手写精批与 14/15 分全精析手册** —— 用户提供真题中文原文 + 习作（图片/文本）。
- **模式 B：错词清零与高频核心词块默写本** —— 用户要求汇总错词、留白词和高频词块制作默写本。

---

## 模式 A：单篇真题手写精批工作流

### 1. 读取参考规范
批改前按需查阅：
- 评分细则与标注标准：[grading-rubric.md](./references/grading-rubric.md)
- 考生高频痛点与历史避坑库：[redlines-and-pitfalls.md](./references/redlines-and-pitfalls.md)

### 2. 识图与原稿核对（若为手写图片）
- 逐词忠实转录手写英文原稿，**保留所有原始拼写错误、语法错误、插入符号 `^`、删除痕迹与留白**，不得在转录阶段暗中纠正。
- 对比 [redlines-and-pitfalls.md](./references/redlines-and-pitfalls.md)，排查考生是否避开了历史老错、是否触发了致命红线（如 `hardly ≠ 努力`、不可数名词加 `s`、形近词混淆等）。

### 3. 按固定顺序组织 5 大核心模块（严格遵守最新位置要求）

生成内容必须严格按以下顺序编排：

1. **页眉与标题区**
   - 眉标：`大学英语六级考试（CET-6）手写习作专属精批 & 14/15分满分指南`
   - 主标题：`“<主题名>”手写精批及 14/15 分全精析手册`
   - 元信息：真题出处/主题、批改准则（`尽可能补词纠偏、保留原句结构`）、目标档位（如 `12.0分保底 / 14-15分冲刺`）。

2. **一、真题原文与批改前后官方评分对比**
   - `【真题原文】` 卡片。
   - **三栏官方 15 分制评分表**（评估维度：总体得分与档位 / 信息忠实度 4分 / 语法与句法 4分 / 词汇与拼写 4分 / 行文流畅度 3分；三列：批改前手写原稿 / 批改后补词纠偏·保留原句版 / 14–15分满分档官方优秀标准）。
   - **阶段性诊断与扫雷总评框**：直接点出本篇稳住的得分点（对比历史进步）与冲刺 12 分必须扫清的核心问题。

3. **二、手写习作逐句精批（严格贯彻“尽可能补词、不改原句子结构”）**
   - 逐句拆解（`2.1 第 1 句：...` 至 `2.N`），每句包含 4 项：
     1. `【中文原句】`
     2. **手写原稿框**（红框，原样呈现手写英文）
     3. **诊断与补词**（**核心硬性要求**）：
        - 必须**覆盖该句中所有修改点**（包括每一处语法、时态、固定搭配、是否加 `the`、是否加 `-s/-es`、拼写、词义偏差、漏译补全），禁止“改了但没讲”。
        - 每一条修改点必须显式标注 **`【必改扣分点】`**（不改必扣分的硬伤）或 **`【地道优化点】`**（不改不扣大但改了更自然加分）。
     4. `【补词保留原句版】`（绿框）：最大限度保留考生原句骨架，仅补词纠偏；所有修改/补入处用 `<span class="hl-fix">...</span>`（深绿加粗下划线）高亮。
   - `2.(N+1) 补词修正后整篇通读（保留原句型·XX.X分良好档）`：汇总修正后的完整译文段落。

4. **【固定位置红线】必背形近词、红线与拼写订正清单**
   - **必须固定置于第三部分（14–15 分范文）正上方**（紧跟在“补词修正后整篇通读”之后、第三部分标题之前）。
   - 集中列出本篇涉及的：形近/近义词辨析、高频语法红线、错词拼写订正（注明建议各抄写 3 遍）。

5. **三、六级 14–15 分满分档范文与逐句精析**
   - `3.1 满分典范译文（14–15分标准版）`
   - `3.2 备选地道高分版本（14–15分进阶版）`
   - `3.3 满分译文四大核心得分技巧拆解`（提炼 3–4 条可跨题迁移的句法/词汇技巧）

6. **四、本篇可复用六级核心高频词库（分类沉淀）**
   - 按 2–3 个常考主题维度分类的三列表：`常考主题维度 | 中文高频表达 | 14–15分 可直接复用英文黄金词块`。

7. **五、“提分升维 vs 降阶保底”双向同义替换矩阵（防留白秘籍）**
   - 四列表：`原文核心词 | 14–15分 高阶高频词（提分升维） | 10–12分 低级词汇/短语替代（安全保底） | 考场防留白与避坑指南`。

### 4. 渲染为 PDF 交付物
1. 读取模板：[grading-template.html](./resources/grading-template.html)。
2. 将生成的完整内容填入 HTML 模板，保存为临时 HTML 文件（例如放在工作区或系统 scratch 目录）。
3. 按运行环境选择渲染方式生成中文命名 PDF：
   - **跨平台通用（推荐，Windows / macOS / Linux，需 Node.js）**：
     ```bash
     node "./.agents/skills/cet6-translation-grader/scripts/render_pdf.mjs" "<临时html路径>" "<输出pdf路径>"
     ```
   - **Windows 备选（无需 Node.js）**：
     ```powershell
     powershell -ExecutionPolicy Bypass -File ".\.agents\skills\cet6-translation-grader\scripts\render_pdf.ps1" -InputHtml "<临时html路径>" -OutputPdf "<输出pdf路径>"
     ```
   - **macOS / Linux 备选（无需 Node.js）**：
     ```bash
     bash "./.agents/skills/cet6-translation-grader/scripts/render_pdf.sh" "<临时html路径>" "<输出pdf路径>"
     ```
   - **网页端 AI（如 Gemini / ChatGPT 代码解释器）**：若无本地浏览器环境，使用内置 Python（WeasyPrint / ReportLab / Playwright）按上述结构与视觉规范直接生成可下载的中文命名 PDF。
   - 推荐命名：`NN_YYYY年M月_<主题>_手写精批与14分精析.pdf`（若未知年份月份则用 `<主题>_手写精批与14分精析.pdf`）。
4. **校验输出**：确认 PDF 文件已生成且大小正常（> 50KB），并抽查生成后的 PDF 视觉排版，确保无文字截断、无错位，且“必背形近词、红线与拼写订正清单”确实位于第三部分正上方。
5. **主动询问默写本**：交付精批与 14/15 分精析 PDF 后，在回复末尾用一句话直接询问：“是否需要基于本篇（或近期多篇）生成对应的《错词与高频词默写本 PDF》（空白默写区与标准答案页分页隔离）？”若用户确认，则自动执行下方模式 B。

---

## 模式 B：错词与高频词默写本工作流

1. 提取目标篇目中的所有**个人高频错词/留白词**与**可复用六级高频词块**。
2. 读取模板：[dictation-template.html](./resources/dictation-template.html)。
3. 严格执行**分页隔离**：
   - **第一部分**：个人高频错词与考场留白词清零默写（中文意思 + 曾写错词/留白警示 + 空白下划线手写区）。
   - **第二部分**：六级高频可复用词块默写（按主题分类，每题同时设“14–15分高阶表达默写”与“10–12分保底替代默写”两栏空白手写区）。
   - **强制分页（`page-break-before: always`）**。
   - **第三部分**：标准答案与自查核对页（Answer Key），分别对应第一、第二部分答案，高阶词深绿、保底词橙棕高亮。
4. 调用上述跨平台渲染脚本（[render_pdf.mjs](./scripts/render_pdf.mjs) / [render_pdf.ps1](./scripts/render_pdf.ps1) / [render_pdf.sh](./scripts/render_pdf.sh)）生成中文命名 PDF（如 `六级翻译错词与高频词默写本(附答案).pdf`），并抽查确认空白区与答案页完全分页隔离。
