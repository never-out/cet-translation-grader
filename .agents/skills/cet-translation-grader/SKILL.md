---
name: cet-translation-grader
description: >-
  Grade CET-4 and CET-6 (College English Test Band 4 & Band 6) Chinese-to-English
  translations (handwritten photos or typed text) and generate print-ready Chinese-named
  PDF study manuals or dictation workbooks. Use ONLY for CET-4/CET-6 Chinese-to-English
  translation grading or 四六级翻译错词/核心词默写本 generation; do not trigger for CET essays,
  academic paper translation, or English-to-Chinese tasks.
---

# 四/六级翻译精批 Skill（CET-4 / CET-6）

- **风格**：结论先行、直指问题；省略寒暄、套话、表情符号与拔高结尾。
- **脚本目录**：本文件所在目录下的 `scripts/`（下文记作 `<SKILL_DIR>/scripts/`，勿写死 `.agents/` 以兼容全局安装）。

## 1. 路由与前置校验
- **模式 A（默认，精批手册）**：缺中文原文先补原文；缺英文习作先补习作（若只要范文直接输出范文与核心词块，不启动精批）。若用户只要“快速看分/必改点”，用 `--mode quick`。
- **模式 B（默写本）**：优先用 `--mode dictation --from <精批缓存JSON>` 零模型 Token 推导；若同时要精批+默写本则连续执行。仅当用户尚未要默写本时，精批交付后用一句话询问是否生成。
- **级别判定顺位**：用户指定 > 可核实题源（不可核实标“自拟/出处未核实”）> 辅助参考（140–160 字生活文化偏 CET-4；180–200 字政经科技偏 CET-6）> 默认 CET-6 并声明假设。多篇逐篇独立判定，级别贯穿全部产物。

## 2. 批改铁律（完整细则按需查阅 [grading-rubric.md](./references/grading-rubric.md)）
1. **转录与脱敏**：手写照片逐词原样保留错拼、`^` 插入符、删除痕迹与留白，难辨处标 `[无法辨读]`；**自动略去姓名、学号、准考证号**。仅在有真实历史材料时做进步对比。
2. **预检（可选提速）**：可将转录文本喂给 `node "<SKILL_DIR>/scripts/lint.mjs" --stdin`，先扫出高频语法/拼写/全角标点红线，无需整读 [redlines-and-pitfalls.md](./references/redlines-and-pitfalls.md)。
3. **估分口径**：15 分制（含 0 分全空白档），先整体定档再用 4/4/4/3 练习诊断权重解释；以区间呈现并标明“AI 估分（非官方阅卷）”，**严禁换算 710 报告分**。
4. **逐句精批**：骨架合理时尽可能补词保留原句结构（主谓缺失等硬伤允许调骨架），产出 11–12 分修正稿；诊断须覆盖全部插入、替换、删除，每条标 `must`【必改扣分点】或 `opt`【地道优化点】；修改处用 `{{fix:...}}` 标记。

## 3. 内置紧凑 JSON 契约（无需读渲染源码）
```text
grading / quick { // * 必填；其余可省略由脚本自动推导或取默认值
  examCode*: "CET-4" | "CET-6"
  inputKind: "handwritten" | "typed" (默认 handwritten)
  topicName*, chinesePrompt*, sourceInfo, summaryBody
  scoring*: { totalBefore*, totalBeforeNote, totalAfter*, totalAfterNote,
              dimensions*: [{ name*, beforeScore*, beforeDesc*, afterScore*, afterDesc* }] } // 14-15列脚本自动补
  sentences*: [{ cn*, draft*, fixed*, diagnostics*: [{ type*: "must"|"opt", text* }] }] // title 自动编号
  redlines (可省，默认聚合 must 诊断), redlinesExtra: [str] // fullFixedPassage 由脚本自动拼接
  errors: [{ cn*, wrong*, right*, cat }] // 供模式 B --from 零 Token 推导
  modelStandard, modelAdvanced, techniques: [str] // --mode quick 可省
  vocabGroups: [{ category*, items*: [{ cn*, en* }] }], matrix: [{ cn*, high*, safe*, tip* }]
}
```

## 4. 一步渲染与模式 B 零 Token 推导
- **精批一步出 PDF（自动命名 + 缓存 JSON 至 `.cet-cache/`）**：
  ```bash
  node "<SKILL_DIR>/scripts/render_pdf.mjs" --mode grading --stdin --out-dir . <<'JSON'
  { ...紧凑 JSON... }
  JSON
  ```
  - 轻量模式换 `--mode quick`；同时导出离线 HTML 加 `--html-out "<out.html>"`；指定文件名用 `--output "<out.pdf>"`。
  - 无 Node 备选：传入 HTML 至 Windows [render_pdf.ps1](./scripts/render_pdf.ps1) 或 macOS/Linux [render_pdf.sh](./scripts/render_pdf.sh)。
- **模式 B 零 Token 推导默写本（空白手写区 + □1 □2 □4 □7 打卡 + 分页答案）**：
  ```bash
  node "<SKILL_DIR>/scripts/render_pdf.mjs" --mode dictation --from ".cet-cache/<缓存>.json" [--log error-log.json] --out-dir .
  ```
  （可传多个 `--from` 汇总多篇；查看示例 JSON 用 `--example grading|dictation`。）
