---
name: cet-translation-grader
description: >-
  Grade CET-4 and CET-6 (College English Test Band 4 & Band 6) Chinese-to-English
  translations (handwritten photos or typed text) and generate print-ready
  Chinese-named PDF study manuals or dictation workbooks. Use ONLY for CET-4/CET-6
  Chinese-to-English translation grading or 四六级翻译错词/核心词默写本 generation;
  do not trigger for CET essays, academic paper translation, or English-to-Chinese tasks.
---

# 大学英语四/六级（CET-4 / CET-6）翻译精批与备考 Skill

## 沟通风格
- 结论先行、直指问题；省略寒暄、过渡套话、表情符号与拔高式结尾。

## 1. 模式路由与前置校验

根据用户输入路由至对应模式（若用户同时要求精批与默写本，则连续执行模式 A 与模式 B）：

- **模式 A（默认）：单篇翻译精批与 14/15 分精析手册**
  - **前置校验**：缺中文原文时先请用户补充（禁止凭英文反推原题评分）；缺英文习作时先请用户提供（禁止拿范文当原稿；若用户仅给中文只要范文，直接给出对应级别范文与核心词块，不启动精批）。
  - **轻量模式**：若用户明确要求“只看分数/快速看必改点”，仅输出 AI 区间估分、必改扣分点与修正全文，不生成双范文与词库矩阵。
- **模式 B：错词与核心词块默写本**
  - 根据本篇或用户提供的多篇记录（若工作区存在 `error-log.json` 跨会话错题档案可合并读取）生成空白默写区与标准答案页分页隔离的 PDF。

## 2. 考试级别识别（严格按顺位）

1. **用户明确指定**（最高优先级）
2. **可核实的真题出处**（若出处无法核实，标注“自拟/出处未核实”，禁止编造年月批次）
3. **辅助判断**：约 140–160 汉字且偏生活/文化民俗倾向 `CET-4`；约 180–200 汉字且偏政经/科技治理倾向 `CET-6`
4. **默认值**：无法确定时默认 `CET-6`，并在回复中向用户说明假设。多篇请求逐篇独立判定。

判定后的级别（`CET-4` / `CET-6`）贯穿全部产物（页眉、页脚、文件名、范文词汇梯度与词库）。

## 3. 模式 A：精批工作流

### 3.1 按需查阅参考
- 评分口径、书写规范与中国特色词规则：[grading-rubric.md](./references/grading-rubric.md)
- 按具体触发词与语法点定向检索避坑库（普通单篇无需全文加载）：[redlines-and-pitfalls.md](./references/redlines-and-pitfalls.md)

### 3.2 原稿转录与隐私脱敏（图片输入）
- 逐词忠实转录手写英文：**原样保留错拼、插入符 `^`、删除痕迹与留白**；完全无法辨读处标 `[无法辨读]`，禁止先暗中纠正再评分。
- **隐私脱敏**：自动略去照片中的姓名、学号、准考证号等个人信息，不写入 PDF 正文、页脚或文件名。
- 仅在有真实历史材料（如历史稿或 `error-log.json`）支持时才做进步对比，禁止虚构“此前常犯”。
- 按输入形式标记 `inputKind`：`handwritten`（手写原稿）或 `typed`（文字原稿）。

### 3.3 固定内容结构（共 5 大核心模块）

1. **一、真题原文与 AI 估分对比**：中文原文 + 估分对比表（含独立评估维度列，三列分别为原稿估分、修正稿参考分、14–15 分优秀档；估分以区间呈现并注明“AI 估分，非官方阅卷”）+ 阶段性诊断总评。
2. **二、习作逐句精批与红线订正清单**：
   - 严格遵循“骨架合理时尽可能补词纠偏、保留原句结构；存在主谓缺失等句法硬伤时允许调整骨架”，产出 11–12 分训练目标档修正版。
   - 每句包含：中文原句、原样原稿、逐条诊断（**覆盖全部插入、替换与删除改动**，涵盖语法、时态、搭配、冠词 `the`、单复数、拼写与标点，每条显式标 `must`【必改扣分点】或 `opt`【地道优化点】）、补词保留原句版（修改处用 `{{fix:...}}` 标记）。
   - 附修正后整篇通读。
   - **固定位置红线**：紧接整篇通读之后、第三部分正上方，输出“必背形近词、红线与拼写订正清单”。
3. **三、14–15 分满分档范文与核心得分技巧**：同一原文对应的标准版（四级贴合考纲高频词，六级兼顾政经科技书面语）+ 进阶版两版译文，以及 3–4 条紧扣原句的核心得分技巧拆解。
4. **四、本篇可复用核心词库**：2–3 个常考主题维度、中文表达、14–15 分黄金词块三列表。
5. **五、“提分升维 vs 降阶保底”双向同义替换矩阵**：原文核心词、高阶词、10–12 分保底词、防留白与避坑指南四列表。

### 3.4 渲染 PDF 与交付
1. 查看 JSON 字段表（可选）：
   ```bash
   node "./.agents/skills/cet-translation-grader/scripts/render_pdf.mjs" --fields grading
   ```
2. 将批改结果保存为 UTF-8 JSON 文件，调用跨平台脚本直接生成 PDF（自动派生四/六级文案、转义特殊字符、生成 PDF 书签并校验输出）：
   - **跨平台推荐（Node.js，Win/macOS/Linux）**：
     ```bash
     node "./.agents/skills/cet-translation-grader/scripts/render_pdf.mjs" --mode grading --input "<data.json>" --output "<输出.pdf>"
     ```
   - **同时导出离线 HTML**（便于无浏览器宿主或用户自行打印）：加 `--html-out "<输出.html>"`。
   - **无 Node.js 备选**：将 HTML 传入 Windows [render_pdf.ps1](./scripts/render_pdf.ps1) 或 macOS/Linux [render_pdf.sh](./scripts/render_pdf.sh)。
   - **文件名规范**：`<考试级别>_<年月或练习序号>_<主题>_精批与14分精析.pdf`（年月/序号不明时省略；自动剔除 `\/:*?"<>|`）。
3. **校验与主动询问**：确认 PDF 生成成功（结构完整可读）后交付。仅当用户本次尚未要求默写本时，在回复末尾用一句话询问：“是否需要基于本篇（或近期记录）生成对应的《错词与核心词默写本 PDF》（空白默写区与标准答案页分页隔离）？”

---

## 4. 模式 B：错词与核心词块默写本工作流

1. 提取目标篇目（或 `error-log.json`）中的个人错词/留白词与本篇核心词块。
2. 默写页第一部分仅显示**中文意思 + 易错类型提示**（不直接印出错误拼写以免强化错误记忆），手写区高度适配纸面/平板手写；具体曾误写形式移至第三部分答案页对照，并附 `D1/D2/D4/D7` 复习打卡格。
3. 默写页第二部分同时提供“14–15 分高阶表达”与“10–12 分保底替代”双栏空白手写区。
4. 答案页强制分页隔离（`page-break-before: always`）。
5. 执行渲染：
   ```bash
   node "./.agents/skills/cet-translation-grader/scripts/render_pdf.mjs" --mode dictation --input "<dictation.json>" --output "<四级或六级>翻译错词与核心词默写本(附答案).pdf"
   ```
   （可用 `--fields dictation` 查看字段定义。）
