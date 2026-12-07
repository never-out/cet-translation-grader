#!/usr/bin/env node
import { execFileSync, spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RESOURCES_DIR = path.resolve(__dirname, "..", "resources");
const RENDER_TIMEOUT_MS = Number(process.env.PDF_TIMEOUT_MS || 30_000);

const COMPACT_SCHEMA = {
  grading: `grading { // * = 必填；其余可省略由脚本自动推导或使用默认值
  examCode*: "CET-4" | "CET-6"
  inputKind: "handwritten" | "typed" (默认 handwritten)
  topicName*, chinesePrompt*, sourceInfo, targetBand, summaryTitle, summaryBody
  scoring*: {
    totalBefore*, totalBeforeNote, totalAfter*, totalAfterNote,
    totalFull (可省), totalFullNote (可省),
    dimensions*: [{ name*, beforeScore*, beforeDesc*, afterScore*, afterDesc*, fullScore (可省), fullDesc (可省) }]
  }
  sentences*: [{ title (可省), cn*, draft*, fixed*, diagnostics*: [{ type*: "must" | "opt", text* }] }]
  fullFixedTitle (可省), fullFixedPassage (可省，自动从 sentences[].fixed 拼接)
  redlineTitle (可省), redlines (可省，自动从 must 诊断聚合), redlinesExtra: [str]
  errors: [{ cn*, wrong*, right*, cat }] // 供模式 B --from 零模型 Token 推导默写本
  modelStandard, modelAdvanced, techniques: [str] // 轻量模式(--mode quick)可省略
  vocabIntro, vocabGroups: [{ category*, items*: [{ cn*, en* }] }]
  matrixIntro, matrix: [{ cn*, high*, safe*, tip* }]
}`,
  dictation: `dictation { // 支持 --from <grading.json> 自动推导，无需手写
  examCode*: "CET-4" | "CET-6"
  coverageDetail*, coverageShort
  wrongWords*: [{ cn*, hintCategory, answer*, wrongRef }]
  wordGroups*: [{ title*, items*: [{ cn*, high*, safe* }] }]
}`,
};

const EXAMPLE_JSON = {
  grading: {
    examCode: "CET-6",
    inputKind: "handwritten",
    topicName: "示例主题",
    sourceInfo: "自拟示例",
    chinesePrompt: "近年来，中国科技快速发展。",
    scoring: {
      totalBefore: "8.5–9.0 分 / 15 分",
      totalBeforeNote: "AI 估分（非官方阅卷）：第3档高分",
      totalAfter: "11.5–12.0 分 / 15 分",
      totalAfterNote: "修正稿参考分：第2档中上",
      dimensions: [
        { name: "信息忠实度 (4分)", beforeScore: "3.0 分", beforeDesc: "要点完整。", afterScore: "3.8 分", afterDesc: "准确完整。" },
        { name: "语法与句法 (4分)", beforeScore: "2.4 分", beforeDesc: "时态偏差。", afterScore: "3.5 分", afterDesc: "时态准确。" },
        { name: "词汇与拼写 (4分)", beforeScore: "1.9 分", beforeDesc: "拼写小错。", afterScore: "2.8 分", afterDesc: "规范准确。" },
        { name: "行文流畅度 (3分)", beforeScore: "1.4 分", beforeDesc: "基本流畅。", afterScore: "1.7 分", afterDesc: "自然顺畅。" },
      ],
    },
    summaryBody: "句架稳健；修正现在完成时即可进入良好档。",
    sentences: [
      {
        cn: "近年来，中国科技快速发展。",
        draft: "In recent years, Chinese sinence developed fast.",
        diagnostics: [
          { type: "must", text: "拼写纠错：sinence → science。" },
          { type: "must", text: "In recent years 配现在完成时：developed → has developed。" },
        ],
        fixed: "In recent years, Chinese {{fix:science}} {{fix:has developed}} fast.",
      },
    ],
    errors: [{ cn: "科学", wrong: "sinence", right: "science", cat: "拼写易错" }],
    modelStandard: "In recent years, China's science and technology have developed rapidly.",
    modelAdvanced: "Over recent years, China has witnessed rapid advances in science and technology.",
    techniques: ["技巧 1：In recent years 搭配现在完成时体现持续至今的变化。"],
    vocabGroups: [{ category: "1. 科技发展", items: [{ cn: "快速发展", en: "develop rapidly / advance at a rapid pace" }] }],
    matrix: [{ cn: "快速发展", high: "advance rapidly", safe: "develop fast", tip: "搭配现在完成时。" }],
  },
  dictation: {
    examCode: "CET-6",
    coverageDetail: "示例主题",
    wrongWords: [{ cn: "科学", hintCategory: "拼写易错", answer: "science", wrongRef: "曾误写：sinence" }],
    wordGroups: [{ title: "2.1 科技发展", items: [{ cn: "快速发展", high: "advance rapidly", safe: "develop fast" }] }],
  },
};

const DEFAULT_FULL_DIMS = [
  { score: "4.0 分", desc: "信息传神精准，无偏差。" },
  { score: "3.8 分", desc: "句法严密，书面结构娴熟。" },
  { score: "3.7 分", desc: "核心词与高阶表达地道准确。" },
  { score: "3.0 分", desc: "行云流水，书面语风格自然。" },
];

const ALLOWED_GRADING_KEYS = new Set([
  "examCode", "inputKind", "topicName", "sourceInfo", "targetBand", "chinesePrompt",
  "scoring", "summaryTitle", "summaryBody", "sentences", "fullFixedTitle", "fullFixedPassage",
  "redlineTitle", "redlines", "redlinesExtra", "errors", "modelStandard", "modelAdvanced",
  "techniques", "vocabIntro", "vocabGroups", "matrixIntro", "matrix",
]);
const ALLOWED_SENTENCE_KEYS = new Set(["title", "cn", "draft", "fixed", "diagnostics"]);
const ALLOWED_DIAG_KEYS = new Set(["type", "text", "rule"]);
const ALLOWED_SCORING_KEYS = new Set(["totalBefore", "totalBeforeNote", "totalAfter", "totalAfterNote", "totalFull", "totalFullNote", "dimensions"]);
const ALLOWED_DIM_KEYS = new Set(["name", "beforeScore", "beforeDesc", "afterScore", "afterDesc", "fullScore", "fullDesc"]);
const ALLOWED_VOCAB_GROUP_KEYS = new Set(["category", "items"]);
const ALLOWED_VOCAB_ITEM_KEYS = new Set(["cn", "en"]);
const ALLOWED_MATRIX_KEYS = new Set(["cn", "high", "safe", "tip"]);
const ALLOWED_DICTATION_KEYS = new Set(["examCode", "coverageDetail", "coverageShort", "wrongWords", "wordGroups"]);
const ALLOWED_WRONG_KEYS = new Set(["cn", "hintCategory", "answer", "wrongRef"]);
const ALLOWED_WORD_GROUP_KEYS = new Set(["title", "items"]);
const ALLOWED_WORD_ITEM_KEYS = new Set(["cn", "high", "safe"]);

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[m][n];
}

function suggestKey(unknown, allowedSet) {
  const aliases = { original: "draft", corrected: "fixed", theme: "category", en: "en", chinese: "cn", english: "en", standard: "modelStandard", advanced: "modelAdvanced" };
  if (aliases[unknown] && allowedSet.has(aliases[unknown])) return aliases[unknown];
  let best = null;
  let bestDist = Infinity;
  for (const k of allowedSet) {
    const d = levenshtein(unknown.toLowerCase(), k.toLowerCase());
    if (d < bestDist) { bestDist = d; best = k; }
  }
  return bestDist <= 4 ? best : null;
}

function assertAllowedKeys(obj, allowedSet, pathPrefix) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    throw new Error(`${pathPrefix} must be a JSON object.`);
  }
  for (const key of Object.keys(obj)) {
    if (!allowedSet.has(key)) {
      const hint = suggestKey(key, allowedSet);
      throw new Error(`Unknown key "${pathPrefix}.${key}"${hint ? ` (did you mean "${hint}"?)` : ""}.`);
    }
  }
}

function assertNonEmptyString(val, fieldPath) {
  if (typeof val !== "string" || val.trim() === "") {
    throw new Error(`Missing or empty required string field: ${fieldPath}`);
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeCssString(str) {
  return String(str ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/[\r\n]/g, " ");
}

function renderFixedText(str) {
  return escapeHtml(str).replace(/\{\{fix:(.*?)\}\}/g, '<span class="hl-fix">$1</span>');
}

function stripFixMarkers(str) {
  return String(str ?? "").replace(/\{\{fix:(.*?)\}\}/g, "$1");
}

function sanitizeFilename(name) {
  return String(name || "未命名").replace(/[\\/:*?"<>|\r\n]+/g, "_").trim();
}

function deriveExamMeta(examCodeRaw) {
  const s = String(examCodeRaw ?? "").trim();
  const cetMatch = s.match(/\bCET-?\s*([46])\b/i);
  if (cetMatch) {
    return cetMatch[1] === "4"
      ? { examCode: "CET-4", examLevelCn: "大学英语四级", examShort: "四级" }
      : { examCode: "CET-6", examLevelCn: "大学英语六级", examShort: "六级" };
  }
  if (/四级/.test(s) && !/六级/.test(s)) return { examCode: "CET-4", examLevelCn: "大学英语四级", examShort: "四级" };
  if (/六级/.test(s) && !/四级/.test(s)) return { examCode: "CET-6", examLevelCn: "大学英语六级", examShort: "六级" };
  throw new Error(`Invalid examCode "${s}". Expected "CET-4" or "CET-6".`);
}

function readJsonText(raw) {
  return JSON.parse(String(raw).replace(/^\uFEFF/, ""));
}

function readJsonFile(filePath) {
  return readJsonText(fs.readFileSync(filePath, "utf8"));
}

function readStdinSync() {
  return fs.readFileSync(0, "utf8");
}

function fillTemplate(template, vars) {
  return template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key] ?? "") : match
  );
}

function validateGradingData(data, isQuick) {
  assertAllowedKeys(data, ALLOWED_GRADING_KEYS, "root");
  deriveExamMeta(data.examCode);
  assertNonEmptyString(data.topicName, "topicName");
  assertNonEmptyString(data.chinesePrompt, "chinesePrompt");

  if (!data.scoring || typeof data.scoring !== "object") throw new Error("Missing required object: scoring");
  assertAllowedKeys(data.scoring, ALLOWED_SCORING_KEYS, "scoring");
  assertNonEmptyString(data.scoring.totalBefore, "scoring.totalBefore");
  assertNonEmptyString(data.scoring.totalAfter, "scoring.totalAfter");
  if (!Array.isArray(data.scoring.dimensions) || data.scoring.dimensions.length === 0) {
    throw new Error("Missing or empty required array: scoring.dimensions");
  }
  data.scoring.dimensions.forEach((d, i) => {
    assertAllowedKeys(d, ALLOWED_DIM_KEYS, `scoring.dimensions[${i}]`);
    assertNonEmptyString(d.name, `scoring.dimensions[${i}].name`);
    assertNonEmptyString(d.beforeScore, `scoring.dimensions[${i}].beforeScore`);
    assertNonEmptyString(d.afterScore, `scoring.dimensions[${i}].afterScore`);
  });

  if (!Array.isArray(data.sentences) || data.sentences.length === 0) {
    throw new Error("Missing or empty required array: sentences");
  }
  data.sentences.forEach((s, i) => {
    assertAllowedKeys(s, ALLOWED_SENTENCE_KEYS, `sentences[${i}]`);
    assertNonEmptyString(s.cn, `sentences[${i}].cn`);
    assertNonEmptyString(s.draft, `sentences[${i}].draft`);
    assertNonEmptyString(s.fixed, `sentences[${i}].fixed`);
    if (!Array.isArray(s.diagnostics)) throw new Error(`Missing array: sentences[${i}].diagnostics`);
    s.diagnostics.forEach((dg, j) => {
      assertAllowedKeys(dg, ALLOWED_DIAG_KEYS, `sentences[${i}].diagnostics[${j}]`);
      if (dg.type !== "must" && dg.type !== "opt") {
        throw new Error(`Invalid sentences[${i}].diagnostics[${j}].type: expected "must" or "opt"`);
      }
      assertNonEmptyString(dg.text, `sentences[${i}].diagnostics[${j}].text`);
    });
  });

  if (!isQuick) {
    assertNonEmptyString(data.modelStandard, "modelStandard");
    assertNonEmptyString(data.modelAdvanced, "modelAdvanced");
  }

  if (data.vocabGroups) {
    data.vocabGroups.forEach((g, i) => {
      assertAllowedKeys(g, ALLOWED_VOCAB_GROUP_KEYS, `vocabGroups[${i}]`);
      assertNonEmptyString(g.category, `vocabGroups[${i}].category`);
      if (!Array.isArray(g.items) || g.items.length === 0) throw new Error(`Empty vocabGroups[${i}].items`);
      g.items.forEach((it, j) => {
        assertAllowedKeys(it, ALLOWED_VOCAB_ITEM_KEYS, `vocabGroups[${i}].items[${j}]`);
        assertNonEmptyString(it.cn, `vocabGroups[${i}].items[${j}].cn`);
        assertNonEmptyString(it.en, `vocabGroups[${i}].items[${j}].en`);
      });
    });
  }

  if (data.matrix) {
    data.matrix.forEach((m, i) => {
      assertAllowedKeys(m, ALLOWED_MATRIX_KEYS, `matrix[${i}]`);
      assertNonEmptyString(m.cn, `matrix[${i}].cn`);
      assertNonEmptyString(m.high, `matrix[${i}].high`);
      assertNonEmptyString(m.safe, `matrix[${i}].safe`);
      assertNonEmptyString(m.tip, `matrix[${i}].tip`);
    });
  }
}

function buildGradingHtml(data, isQuick = false) {
  validateGradingData(data, isQuick);
  const meta = deriveExamMeta(data.examCode);
  const inputKindLabel = data.inputKind === "typed" ? "文字" : "手写";
  const template = fs.readFileSync(path.join(RESOURCES_DIR, "grading-template.html"), "utf8");

  const sc = data.scoring;
  const dimRows = sc.dimensions
    .map((r, idx) => {
      const defFull = DEFAULT_FULL_DIMS[idx] || { score: "优秀档", desc: "地道准确。" };
      return (
        `<tr><td class="dim-name">${escapeHtml(r.name)}</td>` +
        `<td><strong>${escapeHtml(r.beforeScore)}</strong><br>${escapeHtml(r.beforeDesc || "")}</td>` +
        `<td><strong>${escapeHtml(r.afterScore)}</strong><br>${escapeHtml(r.afterDesc || "")}</td>` +
        `<td><strong>${escapeHtml(r.fullScore || defFull.score)}</strong><br>${escapeHtml(r.fullDesc || defFull.desc)}</td></tr>`
      );
    })
    .join("\n");

  const totalRow =
    `<tr><td class="dim-name">总体估分与档位</td>` +
    `<td><div class="score-before">${escapeHtml(sc.totalBefore)}</div><div class="score-note">${escapeHtml(sc.totalBeforeNote || "AI 估分（非官方阅卷）")}</div></td>` +
    `<td><div class="score-after">${escapeHtml(sc.totalAfter)}</div><div class="score-note">${escapeHtml(sc.totalAfterNote || "修正稿参考分")}</div></td>` +
    `<td><div class="score-full">${escapeHtml(sc.totalFull || "14.0–14.5 分 / 15 分")}</div><div class="score-note">${escapeHtml(sc.totalFullNote || "第1档：优秀档参考")}</div></td></tr>`;

  const sentencesHtml = data.sentences
    .map((s, idx) => {
      const title = s.title || `2.${idx + 1} 第 ${idx + 1} 句`;
      const diags = s.diagnostics
        .map((it) => {
          const tag = it.type === "opt" ? '<span class="tag-opt">【地道优化点】</span>' : '<span class="tag-must">【必改扣分点】</span>';
          return `<li>${tag}${escapeHtml(it.text)}</li>`;
        })
        .join("");
      return (
        `<div class="sentence-block">` +
        `<h3 class="sub-title">${escapeHtml(title)}</h3>` +
        `<div class="cn-orig"><strong>【中文原句】</strong>${escapeHtml(s.cn)}</div>` +
        `<div class="box-draft">${escapeHtml(s.draft)}</div>` +
        `<ul class="diag-list">${diags}</ul>` +
        `<div class="box-fixed"><span class="tag-fixed">【补词保留原句版】</span>${renderFixedText(s.fixed)}</div>` +
        `</div>`
      );
    })
    .join("\n");

  // O3: Derive fullFixedPassage and redlines when omitted
  const derivedFullFixed = data.fullFixedPassage || data.sentences.map((s) => stripFixMarkers(s.fixed).trim()).join(" ");
  let redlinesList = Array.isArray(data.redlines) && data.redlines.length > 0
    ? [...data.redlines]
    : Array.from(new Set(data.sentences.flatMap((s) => s.diagnostics.filter((d) => d.type === "must").map((d) => d.text))));
  if (Array.isArray(data.redlinesExtra)) redlinesList = redlinesList.concat(data.redlinesExtra);

  const redlinesHtml = redlinesList.length
    ? `<ol>${redlinesList.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ol>`
    : "<p>本篇无致命硬伤。</p>";

  const hasModels = Boolean(data.modelStandard || data.modelAdvanced);
  const techniquesHtml = (data.techniques || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("");
  const sec3Html = hasModels
    ? `<h2 class="sec-title">三、 ${escapeHtml(meta.examShort)} 14–15 分满分档范文与核心得分技巧</h2>` +
      (data.modelStandard ? `<h3 class="sub-title">3.1 满分典范译文（14–15分标准版）</h3><div class="box-model">${escapeHtml(data.modelStandard)}</div>` : "") +
      (data.modelAdvanced ? `<h3 class="sub-title">3.2 备选地道高分版本（14–15分进阶版）</h3><div class="box-model">${escapeHtml(data.modelAdvanced)}</div>` : "") +
      (techniquesHtml ? `<h3 class="sub-title">3.3 满分译文核心得分技巧拆解</h3><ul class="diag-list">${techniquesHtml}</ul>` : "")
    : "";

  const vocabRows = (data.vocabGroups || [])
    .map((g) =>
      g.items
        .map(
          (it, idx) =>
            `<tr>${idx === 0 ? `<td class="dim-name" rowspan="${g.items.length}">${escapeHtml(g.category)}</td>` : ""}` +
            `<td>${escapeHtml(it.cn)}</td><td class="col-high">${escapeHtml(it.en)}</td></tr>`
        )
        .join("")
    )
    .join("\n");
  const sec4Html = vocabRows
    ? `<h2 class="sec-title">四、 本篇可复用${escapeHtml(meta.examShort)}核心词库（分类沉淀）</h2>` +
      `<p style="font-size:9.3pt;margin:0 0 6px 0;">${escapeHtml(data.vocabIntro || "以下为本篇可跨题复用的核心词块：")}</p>` +
      `<table><thead><tr><th style="width:20%;">常考主题维度</th><th style="width:28%;">中文核心表达</th><th style="width:52%;">14–15分 可直接复用英文黄金词块</th></tr></thead><tbody>${vocabRows}</tbody></table>`
    : "";

  const matrixRows = (data.matrix || [])
    .map(
      (m) =>
        `<tr><td class="dim-name">${escapeHtml(m.cn)}</td><td class="col-high">${escapeHtml(m.high)}</td>` +
        `<td class="col-safe">${escapeHtml(m.safe)}</td><td>${escapeHtml(m.tip)}</td></tr>`
    )
    .join("\n");
  const sec5Html = matrixRows
    ? `<h2 class="sec-title">五、 “提分升维 vs 降阶保底”双向同义替换矩阵（防留白秘籍）</h2>` +
      `<p style="font-size:9.3pt;margin:0 0 6px 0;">${escapeHtml(data.matrixIntro || "考场遇到专业词卡壳时，可使用右侧 10–12 分基础安全替代：")}</p>` +
      `<table><thead><tr><th style="width:15%;">原文核心词</th><th style="width:27%;">14–15分 高阶表达（提分升维）</th><th style="width:28%;">10–12分 基础替代（安全保底）</th><th style="width:30%;">考场防留白与避坑指南</th></tr></thead><tbody>${matrixRows}</tbody></table>`
    : "";

  const modeTag = isQuick ? "轻量精批" : `${inputKindLabel}精批与14/15分全精析`;
  const footerText = `${meta.examLevelCn}（${meta.examCode}）“${data.topicName}”${modeTag}`;

  return fillTemplate(template, {
    DOC_TITLE: escapeHtml(`${meta.examCode} ${data.topicName} ${modeTag}`),
    FOOTER_LEFT: escapeCssString(footerText),
    EXAM_LEVEL_CN: escapeHtml(meta.examLevelCn),
    EXAM_CODE: escapeHtml(meta.examCode),
    EXAM_SHORT: escapeHtml(meta.examShort),
    INPUT_KIND_LABEL: escapeHtml(inputKindLabel),
    TOPIC_NAME: escapeHtml(data.topicName),
    SOURCE_INFO: escapeHtml(data.sourceInfo || "自拟 / 出处未核实"),
    TARGET_BAND: escapeHtml(data.targetBand || (isQuick ? "11–12分轻量速查" : "11–12分目标 / 14–15分参考")),
    CHINESE_PROMPT: escapeHtml(data.chinesePrompt),
    SCORING_ROWS_HTML: totalRow + "\n" + dimRows,
    SUMMARY_TITLE: escapeHtml(data.summaryTitle || "【阶段性诊断与扫雷总评】"),
    SUMMARY_BODY_HTML: escapeHtml(data.summaryBody || ""),
    SENTENCE_GRADING_HTML: sentencesHtml,
    FULL_PASSAGE_TITLE: escapeHtml(data.fullFixedTitle || `2.${data.sentences.length + 1} 补词修正后整篇通读（保留原句型）`),
    FULL_PASSAGE_HTML: escapeHtml(derivedFullFixed),
    REDLINE_CHECKLIST_TITLE: escapeHtml(data.redlineTitle || "【本篇必背形近词、红线与拼写订正清单（建议各抄写 3 遍）】"),
    REDLINE_CHECKLIST_HTML: redlinesHtml,
    SECTION_3_HTML: sec3Html,
    SECTION_4_HTML: sec4Html,
    SECTION_5_HTML: sec5Html,
  });
}

// O6: Derive dictation JSON directly from one or more grading JSONs (+ optional error-log.json)
function deriveDictationFromGrading(gradingList, errorLogPath) {
  const first = gradingList[0];
  const meta = deriveExamMeta(first.examCode);
  const wrongWords = [];
  const seenWrong = new Set();

  for (const g of gradingList) {
    for (const e of g.errors || []) {
      const key = `${e.cn}|${e.right}`;
      if (!seenWrong.has(key)) {
        seenWrong.add(key);
        wrongWords.push({
          cn: e.cn,
          hintCategory: e.cat || "拼写 / 词义辨析",
          answer: e.right,
          wrongRef: e.wrong ? `曾误写：${e.wrong}` : "曾留白 / 误用",
        });
      }
    }
  }

  if (errorLogPath && fs.existsSync(errorLogPath)) {
    const logItems = readJsonFile(errorLogPath);
    if (Array.isArray(logItems)) {
      for (const e of logItems) {
        const key = `${e.cn || e.word}|${e.right || e.answer}`;
        if (!seenWrong.has(key) && (e.cn || e.word) && (e.right || e.answer)) {
          seenWrong.add(key);
          wrongWords.push({
            cn: e.cn || e.word,
            hintCategory: e.cat || "历史错词复测",
            answer: e.right || e.answer,
            wrongRef: e.wrong ? `曾误写：${e.wrong}` : "-",
          });
        }
      }
    }
  }

  const wordGroups = [];
  const safeMap = new Map();
  for (const g of gradingList) {
    for (const m of g.matrix || []) safeMap.set(m.cn, m.safe);
  }
  for (const g of gradingList) {
    for (const vg of g.vocabGroups || []) {
      wordGroups.push({
        title: vg.category,
        items: (vg.items || []).map((it) => ({
          cn: it.cn,
          high: it.en,
          safe: safeMap.get(it.cn) || "基础直译达意即可",
        })),
      });
    }
    const coveredCn = new Set(wordGroups.flatMap((wg) => wg.items.map((i) => i.cn)));
    const extraMatrix = (g.matrix || []).filter((m) => !coveredCn.has(m.cn));
    if (extraMatrix.length) {
      wordGroups.push({
        title: `${g.topicName} · 防留白保底替换`,
        items: extraMatrix.map((m) => ({ cn: m.cn, high: m.high, safe: m.safe })),
      });
    }
  }

  const topics = gradingList.map((g) => g.topicName).join(" / ");
  return {
    examCode: meta.examCode,
    coverageDetail: `${topics}（共 ${gradingList.length} 篇）`,
    coverageShort: gradingList.length === 1 ? first.topicName : `${gradingList.length}篇汇总`,
    wrongWords,
    wordGroups,
  };
}

function validateDictationData(data) {
  assertAllowedKeys(data, ALLOWED_DICTATION_KEYS, "root");
  deriveExamMeta(data.examCode);
  assertNonEmptyString(data.coverageDetail, "coverageDetail");
  if (!Array.isArray(data.wrongWords)) throw new Error("Missing required array: wrongWords");
  data.wrongWords.forEach((w, i) => {
    assertAllowedKeys(w, ALLOWED_WRONG_KEYS, `wrongWords[${i}]`);
    assertNonEmptyString(w.cn, `wrongWords[${i}].cn`);
    assertNonEmptyString(w.answer, `wrongWords[${i}].answer`);
  });
  if (!Array.isArray(data.wordGroups)) throw new Error("Missing required array: wordGroups");
  data.wordGroups.forEach((g, i) => {
    assertAllowedKeys(g, ALLOWED_WORD_GROUP_KEYS, `wordGroups[${i}]`);
    assertNonEmptyString(g.title, `wordGroups[${i}].title`);
    if (!Array.isArray(g.items)) throw new Error(`Missing array: wordGroups[${i}].items`);
    g.items.forEach((it, j) => {
      assertAllowedKeys(it, ALLOWED_WORD_ITEM_KEYS, `wordGroups[${i}].items[${j}]`);
      assertNonEmptyString(it.cn, `wordGroups[${i}].items[${j}].cn`);
      assertNonEmptyString(it.high, `wordGroups[${i}].items[${j}].high`);
      assertNonEmptyString(it.safe, `wordGroups[${i}].items[${j}].safe`);
    });
  });
}

function buildDictationHtml(data) {
  validateDictationData(data);
  const meta = deriveExamMeta(data.examCode);
  const template = fs.readFileSync(path.join(RESOURCES_DIR, "dictation-template.html"), "utf8");

  const part1Blank = data.wrongWords
    .map(
      (w, idx) =>
        `<tr><td>${String(idx + 1).padStart(2, "0")}</td>` +
        `<td>${escapeHtml(w.cn)}</td>` +
        `<td class="hint-cat">${escapeHtml(w.hintCategory || "拼写 / 词义辨析")}</td>` +
        `<td><div class="write-line"></div></td>` +
        `<td class="review-check">□1 □2 □4 □7</td></tr>`
    )
    .join("\n");

  const part1Ans = data.wrongWords
    .map(
      (w, idx) =>
        `<tr><td>${String(idx + 1).padStart(2, "0")}</td>` +
        `<td>${escapeHtml(w.cn)}</td>` +
        `<td class="ans-high">${escapeHtml(w.answer)}</td>` +
        `<td class="wrong-ref">${escapeHtml(w.wrongRef || "-")}</td></tr>`
    )
    .join("\n");

  let globalIdx = 0;
  const part2AnsRows = [];
  const part2Sections = data.wordGroups
    .map((group) => {
      const rows = group.items
        .map((item) => {
          globalIdx += 1;
          const num = String(globalIdx).padStart(2, "0");
          part2AnsRows.push(
            `<tr><td>${num}</td><td>${escapeHtml(item.cn)}</td>` +
              `<td class="ans-high">${escapeHtml(item.high)}</td>` +
              `<td class="ans-safe">${escapeHtml(item.safe)}</td></tr>`
          );
          return (
            `<tr><td>${num}</td><td>${escapeHtml(item.cn)}</td>` +
            `<td><div class="write-line"></div></td><td><div class="write-line"></div></td></tr>`
          );
        })
        .join("\n");
      return (
        `<h3 class="sub-title">${escapeHtml(group.title)}</h3>` +
        `<table><thead><tr><th style="width:7%;">序号</th><th style="width:25%;">中文核心表达</th>` +
        `<th style="width:34%;">14–15分 高阶表达默写</th><th style="width:34%;">10–12分 保底替代默写</th>` +
        `</tr></thead><tbody>${rows}</tbody></table>`
      );
    })
    .join("\n");

  const coverageShort = data.coverageShort || data.coverageDetail;
  const footerText = `${meta.examLevelCn}（${meta.examCode}）翻译专属默写本（${coverageShort}）`;

  return fillTemplate(template, {
    DOC_TITLE: escapeHtml(`${meta.examShort}翻译错词与核心词块默写本(附答案)`),
    FOOTER_LEFT: escapeCssString(footerText),
    EXAM_LEVEL_CN: escapeHtml(meta.examLevelCn),
    EXAM_CODE: escapeHtml(meta.examCode),
    EXAM_SHORT: escapeHtml(meta.examShort),
    COVERAGE_DETAIL: escapeHtml(data.coverageDetail),
    PART1_BLANK_ROWS_HTML: part1Blank || '<tr><td colspan="5">暂无错词记录</td></tr>',
    PART2_BLANK_SECTIONS_HTML: part2Sections,
    PART1_ANSWER_ROWS_HTML: part1Ans || '<tr><td colspan="4">暂无错词记录</td></tr>',
    PART2_ANSWER_ROWS_HTML: part2AnsRows.join("\n"),
  });
}

// D3 + O10: Prefer chrome-headless-shell on Linux/containers, then system browsers
function findHeadlessShellInPlaywright() {
  const roots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    path.join(os.homedir(), ".cache", "ms-playwright"),
    path.join(os.homedir(), "AppData", "Local", "ms-playwright"),
  ].filter(Boolean);
  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    try {
      const dirs = fs.readdirSync(root).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse();
      for (const dir of dirs) {
        const candidates = [
          path.join(root, dir, "chrome-linux", "headless_shell"),
          path.join(root, dir, "chrome-mac", "headless_shell"),
          path.join(root, dir, "chrome-win", "headless_shell.exe"),
        ];
        for (const c of candidates) if (fs.existsSync(c)) return c;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

function findBrowser() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return { exe: process.env.CHROME_PATH, isHeadlessShell: /headless[_-]shell/i.test(process.env.CHROME_PATH) };
  if (process.env.CHROME_HEADLESS_SHELL && fs.existsSync(process.env.CHROME_HEADLESS_SHELL)) return { exe: process.env.CHROME_HEADLESS_SHELL, isHeadlessShell: true };

  const pwShell = findHeadlessShellInPlaywright();
  if (pwShell) return { exe: pwShell, isHeadlessShell: true };

  const platform = process.platform;
  const candidates = [];
  if (platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA || "";
    candidates.push(
      "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
      "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
      localAppData ? path.join(localAppData, "Google\\Chrome\\Application\\chrome.exe") : "",
      localAppData ? path.join(localAppData, "Microsoft\\Edge\\Application\\msedge.exe") : ""
    );
  } else if (platform === "darwin") {
    candidates.push(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
      "/Applications/Chromium.app/Contents/MacOS/Chromium"
    );
  } else {
    candidates.push("/snap/bin/chromium", "/var/lib/flatpak/exports/bin/org.chromium.Chromium");
    for (const bin of ["chrome-headless-shell", "google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"]) {
      try {
        const found = execFileSync("which", [bin], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
        if (found) candidates.push(found);
      } catch {
        // ignore
      }
    }
  }
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return { exe: c, isHeadlessShell: /headless[_-]shell/i.test(c) };
  }
  return null;
}

function needsNoSandbox() {
  if (process.env.PDF_NO_SANDBOX === "1") return true;
  if (process.platform === "win32") return false;
  if (typeof process.getuid === "function" && process.getuid() === 0) return true;
  return fs.existsSync("/.dockerenv");
}

function isPdfValid(pdfPath) {
  if (!fs.existsSync(pdfPath)) return false;
  const stat = fs.statSync(pdfPath);
  if (stat.size < 1024) return false;
  const fd = fs.openSync(pdfPath, "r");
  try {
    const head = Buffer.alloc(5);
    fs.readSync(fd, head, 0, 5, 0);
    if (head.toString("ascii") !== "%PDF-") return false;
    const tailLen = Math.min(1024, stat.size);
    const tail = Buffer.alloc(tailLen);
    fs.readSync(fd, tail, 0, tailLen, stat.size - tailLen);
    return tail.toString("latin1").includes("%%EOF");
  } finally {
    fs.closeSync(fd);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// D3 + O10: Windows uses reliable synchronous spawnSync; Linux/macOS uses PDF-ready watchdog for container Chrome
async function runBrowserWithWatchdog(browserInfo, args, tempPdf, timeoutMs) {
  if (process.platform === "win32") {
    spawnSync(browserInfo.exe, args, { stdio: "pipe", timeout: timeoutMs });
    return isPdfValid(tempPdf);
  }

  const child = spawn(browserInfo.exe, args, { stdio: ["ignore", "pipe", "pipe"] });
  child.stdout?.resume();
  child.stderr?.resume();
  let exited = false;
  child.once("exit", () => { exited = true; });
  child.once("error", () => { exited = true; });

  const deadline = Date.now() + timeoutMs;
  let lastSize = -1;
  let stableCount = 0;

  while (Date.now() < deadline) {
    if (fs.existsSync(tempPdf)) {
      const size = fs.statSync(tempPdf).size;
      if (size > 1024 && size === lastSize) {
        stableCount += 1;
        if (stableCount >= 2 && isPdfValid(tempPdf)) {
          if (!exited) {
            try { child.kill(); } catch {}
          }
          return true;
        }
      } else {
        lastSize = size;
        stableCount = 0;
      }
    }
    if (exited) {
      return isPdfValid(tempPdf);
    }
    await sleep(150);
  }

  if (!exited) {
    try { child.kill(); } catch {}
  }
  return isPdfValid(tempPdf);
}

async function renderHtmlFileToPdf(htmlPath, outputPdf) {
  const resolvedHtml = path.resolve(htmlPath);
  if (!fs.existsSync(resolvedHtml)) throw new Error(`Input HTML file not found: ${resolvedHtml}`);
  const resolvedPdf = path.resolve(outputPdf);
  fs.mkdirSync(path.dirname(resolvedPdf), { recursive: true });

  const browserInfo = findBrowser();
  if (!browserInfo) throw new Error("No Chromium-based browser found. Set CHROME_PATH or CHROME_HEADLESS_SHELL.");

  const fileUri = pathToFileURL(resolvedHtml).href;
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "cet-pdf-"));
  const userDataDir = path.join(workDir, "profile");
  const tempPdf = path.join(workDir, "output.pdf");

  const makeArgs = (useNoSandbox) => {
    const args = [
      browserInfo.isHeadlessShell ? "--headless" : "--headless=new",
      "--disable-gpu",
      "--no-pdf-header-footer",
      "--generate-pdf-document-outline",
    ];
    if (useNoSandbox) args.push("--no-sandbox");
    args.push(`--user-data-dir=${userDataDir}`, `--print-to-pdf=${tempPdf}`, fileUri);
    return args;
  };

  try {
    const initialNoSandbox = needsNoSandbox();
    let ok = await runBrowserWithWatchdog(browserInfo, makeArgs(initialNoSandbox), tempPdf, RENDER_TIMEOUT_MS);
    if (!ok && !initialNoSandbox) {
      ok = await runBrowserWithWatchdog(browserInfo, makeArgs(true), tempPdf, RENDER_TIMEOUT_MS);
    }
    if (!ok) {
      throw new Error(`PDF rendering failed or timed out after ${RENDER_TIMEOUT_MS}ms (integrity check failed).`);
    }
    const size = fs.statSync(tempPdf).size;
    fs.copyFileSync(tempPdf, resolvedPdf);
    console.log(`PDF generated successfully: ${resolvedPdf} (${size} bytes)`);
  } finally {
    try {
      fs.rmSync(workDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
    } catch {
      // Ignore transient Windows file lock on browser profile cleanup after PDF is saved
    }
  }
}

function parseArgs(argv) {
  const opts = { positional: [], from: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--fields") opts.fields = argv[++i] || "all";
    else if (a === "--example") opts.example = argv[++i] || "grading";
    else if (a === "--mode") opts.mode = argv[++i];
    else if (a === "--input") opts.input = argv[++i];
    else if (a === "--stdin") opts.stdin = true;
    else if (a === "--from") opts.from.push(argv[++i]);
    else if (a === "--log") opts.log = argv[++i];
    else if (a === "--output") opts.output = argv[++i];
    else if (a === "--out-dir") opts.outDir = argv[++i];
    else if (a === "--html-out") opts.htmlOut = argv[++i];
    else if (a === "--cache-dir") opts.cacheDir = argv[++i];
    else opts.positional.push(a);
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.fields) {
    if (opts.fields === "all") {
      console.log(COMPACT_SCHEMA.grading + "\n\n" + COMPACT_SCHEMA.dictation);
    } else if (COMPACT_SCHEMA[opts.fields]) {
      console.log(COMPACT_SCHEMA[opts.fields]);
    } else {
      throw new Error(`Unknown --fields target: ${opts.fields}. Use grading, dictation, or all.`);
    }
    return;
  }

  if (opts.example) {
    const ex = EXAMPLE_JSON[opts.example];
    if (!ex) throw new Error(`Unknown --example target: ${opts.example}. Use grading or dictation.`);
    console.log(JSON.stringify(ex, null, 2));
    return;
  }

  if (opts.mode) {
    const validModes = ["grading", "quick", "dictation"];
    if (!validModes.includes(opts.mode)) {
      throw new Error(`Unsupported mode "${opts.mode}". Expected: ${validModes.join(" | ")}`);
    }

    let data;
    if (opts.mode === "dictation" && opts.from.length > 0) {
      const gradingList = opts.from.map((p) => readJsonFile(path.resolve(p)));
      data = deriveDictationFromGrading(gradingList, opts.log ? path.resolve(opts.log) : null);
    } else if (opts.stdin) {
      data = readJsonText(readStdinSync());
    } else if (opts.input) {
      data = readJsonFile(path.resolve(opts.input));
    } else {
      throw new Error("Provide --input <file.json>, --stdin, or (for dictation) --from <grading.json>.");
    }

    const meta = deriveExamMeta(data.examCode);
    const html = opts.mode === "dictation" ? buildDictationHtml(data) : buildGradingHtml(data, opts.mode === "quick");

    // Auto-cache grading JSON for O6/O7 reuse when --out-dir or --cache-dir is provided
    if (opts.mode !== "dictation" && (opts.cacheDir || opts.outDir)) {
      const cacheRoot = path.resolve(opts.cacheDir || path.join(opts.outDir, ".cet-cache"));
      fs.mkdirSync(cacheRoot, { recursive: true });
      const hash = crypto.createHash("sha256").update(`${data.chinesePrompt}|${data.sentences.map((s) => s.draft).join(" ")}`).digest("hex").slice(0, 12);
      const cacheFile = path.join(cacheRoot, `${meta.examCode}_${sanitizeFilename(data.topicName)}_${hash}.json`);
      fs.writeFileSync(cacheFile, JSON.stringify(data, null, 2), "utf8");
      console.log(`Cached JSON: ${cacheFile}`);
    }

    let outputPdf = opts.output;
    if (!outputPdf && opts.outDir) {
      const suffix = opts.mode === "dictation" ? "错词与核心词默写本(附答案).pdf" : opts.mode === "quick" ? "轻量精批.pdf" : "精批与14分精析.pdf";
      const topicPart = sanitizeFilename(opts.mode === "dictation" ? (data.coverageShort || data.coverageDetail) : data.topicName);
      outputPdf = path.join(opts.outDir, `${meta.examCode}_${topicPart}_${suffix}`);
    }

    if (!outputPdf && !opts.htmlOut) {
      throw new Error("Specify --output <out.pdf>, --out-dir <dir>, or --html-out <out.html>.");
    }

    let htmlPath = opts.htmlOut ? path.resolve(opts.htmlOut) : null;
    let tempHtmlDir = null;
    try {
      if (htmlPath) {
        fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
        fs.writeFileSync(htmlPath, html, "utf8");
        console.log(`HTML generated successfully: ${htmlPath}`);
      } else {
        tempHtmlDir = fs.mkdtempSync(path.join(os.tmpdir(), "cet-html-"));
        htmlPath = path.join(tempHtmlDir, `${opts.mode}.html`);
        fs.writeFileSync(htmlPath, html, "utf8");
      }
      if (outputPdf) {
        await renderHtmlFileToPdf(htmlPath, outputPdf);
      }
    } finally {
      if (tempHtmlDir) fs.rmSync(tempHtmlDir, { recursive: true, force: true });
    }
    return;
  }

  if (opts.positional.length >= 2) {
    await renderHtmlFileToPdf(opts.positional[0], opts.positional[1]);
    return;
  }

  console.error(
    "Usage:\n" +
      "  node render_pdf.mjs --fields grading|dictation|all\n" +
      "  node render_pdf.mjs --example grading|dictation\n" +
      "  node render_pdf.mjs --mode grading|quick|dictation (--input data.json | --stdin | --from grading.json) (--output out.pdf | --out-dir .) [--html-out out.html]\n" +
      "  node render_pdf.mjs <input.html> <output.pdf>"
  );
  process.exit(1);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
