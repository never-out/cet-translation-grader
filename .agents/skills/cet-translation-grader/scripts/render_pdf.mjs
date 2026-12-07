#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RESOURCES_DIR = path.resolve(__dirname, "..", "resources");
const RENDER_TIMEOUT_MS = 90_000;

const FIELD_SCHEMAS = {
  grading: {
    required: ["examCode", "topicName", "chinesePrompt", "scoring", "sentences", "fullFixedPassage", "redlines", "modelStandard", "modelAdvanced"],
    optional: ["inputKind (handwritten|typed)", "sourceInfo", "targetBand", "summaryTitle", "summaryBody", "fullFixedTitle", "redlineTitle", "techniques[]", "vocabIntro", "vocabGroups[]", "matrixIntro", "matrix[]"],
    notes: "examCode='CET-4'|'CET-6'; sentences[].diagnostics[].type='must'|'opt'; sentences[].fixed wraps edits in {{fix:...}}; all text is auto-escaped.",
  },
  dictation: {
    required: ["examCode", "coverageDetail", "wrongWords", "wordGroups"],
    optional: ["coverageShort"],
    notes: "wrongWords[]: {cn, hintCategory, answer, wrongRef}; wordGroups[]: {title, items: [{cn, high, safe}]}",
  },
};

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

function deriveExamMeta(examCodeRaw) {
  const isCet4 = String(examCodeRaw || "").toUpperCase().includes("4");
  return isCet4
    ? { examCode: "CET-4", examLevelCn: "大学英语四级", examShort: "四级" }
    : { examCode: "CET-6", examLevelCn: "大学英语六级", examShort: "六级" };
}

function readJsonStripBom(filePath) {
  const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  return JSON.parse(raw);
}

function fillTemplate(template, vars) {
  let out = template;
  for (const [key, value] of Object.entries(vars)) {
    out = out.split(`{{${key}}}`).join(String(value ?? ""));
  }
  return out;
}

function buildGradingHtml(data) {
  for (const req of FIELD_SCHEMAS.grading.required) {
    if (data[req] === undefined || data[req] === null || data[req] === "") {
      throw new Error(`Missing required grading JSON field: ${req}`);
    }
  }
  const meta = deriveExamMeta(data.examCode);
  const inputKindLabel = data.inputKind === "typed" ? "文字" : "手写";
  const template = fs.readFileSync(path.join(RESOURCES_DIR, "grading-template.html"), "utf8");

  const sc = data.scoring || {};
  const dimRows = (sc.dimensions || [])
    .map(
      (r) =>
        `<tr><td class="dim-name">${escapeHtml(r.name)}</td>` +
        `<td><strong>${escapeHtml(r.beforeScore)}</strong><br>${escapeHtml(r.beforeDesc)}</td>` +
        `<td><strong>${escapeHtml(r.afterScore)}</strong><br>${escapeHtml(r.afterDesc)}</td>` +
        `<td><strong>${escapeHtml(r.fullScore)}</strong><br>${escapeHtml(r.fullDesc)}</td></tr>`
    )
    .join("\n");

  const totalRow =
    `<tr><td class="dim-name">总体估分与档位</td>` +
    `<td><div class="score-before">${escapeHtml(sc.totalBefore)}</div><div class="score-note">${escapeHtml(sc.totalBeforeNote)}</div></td>` +
    `<td><div class="score-after">${escapeHtml(sc.totalAfter)}</div><div class="score-note">${escapeHtml(sc.totalAfterNote)}</div></td>` +
    `<td><div class="score-full">${escapeHtml(sc.totalFull)}</div><div class="score-note">${escapeHtml(sc.totalFullNote)}</div></td></tr>`;

  const sentencesHtml = (data.sentences || [])
    .map((s) => {
      const diags = (s.diagnostics || [])
        .map((it) => {
          const tag =
            it.type === "opt"
              ? '<span class="tag-opt">【地道优化点】</span>'
              : '<span class="tag-must">【必改扣分点】</span>';
          return `<li>${tag}${escapeHtml(it.text)}</li>`;
        })
        .join("");
      return (
        `<div class="sentence-block">` +
        `<h3 class="sub-title">${escapeHtml(s.title)}</h3>` +
        `<div class="cn-orig"><strong>【中文原句】</strong>${escapeHtml(s.cn)}</div>` +
        `<div class="box-draft">${escapeHtml(s.draft)}</div>` +
        `<ul class="diag-list">${diags}</ul>` +
        `<div class="box-fixed"><span class="tag-fixed">【补词保留原句版】</span>${renderFixedText(s.fixed)}</div>` +
        `</div>`
      );
    })
    .join("\n");

  const redlinesHtml = `<ol>${(data.redlines || []).map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ol>`;
  const techniquesHtml = (data.techniques || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("");

  const vocabRows = (data.vocabGroups || [])
    .map((g) => {
      const items = g.items || [];
      return items
        .map(
          (it, idx) =>
            `<tr>${idx === 0 ? `<td class="dim-name" rowspan="${items.length}">${escapeHtml(g.category)}</td>` : ""}` +
            `<td>${escapeHtml(it.cn)}</td><td class="col-high">${escapeHtml(it.en)}</td></tr>`
        )
        .join("");
    })
    .join("\n");

  const matrixRows = (data.matrix || [])
    .map(
      (m) =>
        `<tr><td class="dim-name">${escapeHtml(m.cn)}</td>` +
        `<td class="col-high">${escapeHtml(m.high)}</td>` +
        `<td class="col-safe">${escapeHtml(m.safe)}</td>` +
        `<td>${escapeHtml(m.tip)}</td></tr>`
    )
    .join("\n");

  const footerText = `${meta.examLevelCn}（${meta.examCode}）“${data.topicName}”${inputKindLabel}精批与14/15分全精析`;

  return fillTemplate(template, {
    DOC_TITLE: escapeHtml(`${meta.examCode} ${data.topicName} 精批与14/15分精析手册`),
    FOOTER_LEFT: escapeCssString(footerText),
    EXAM_LEVEL_CN: escapeHtml(meta.examLevelCn),
    EXAM_CODE: escapeHtml(meta.examCode),
    EXAM_SHORT: escapeHtml(meta.examShort),
    INPUT_KIND_LABEL: escapeHtml(inputKindLabel),
    TOPIC_NAME: escapeHtml(data.topicName),
    SOURCE_INFO: escapeHtml(data.sourceInfo || "自拟 / 出处未核实"),
    TARGET_BAND: escapeHtml(data.targetBand || "11–12分目标 / 14–15分参考"),
    CHINESE_PROMPT: escapeHtml(data.chinesePrompt),
    SCORING_ROWS_HTML: totalRow + "\n" + dimRows,
    SUMMARY_TITLE: escapeHtml(data.summaryTitle || "【阶段性诊断与扫雷总评】"),
    SUMMARY_BODY_HTML: escapeHtml(data.summaryBody || ""),
    SENTENCE_GRADING_HTML: sentencesHtml,
    FULL_PASSAGE_TITLE: escapeHtml(data.fullFixedTitle || "补词修正后整篇通读（保留原句型）"),
    FULL_PASSAGE_HTML: escapeHtml(data.fullFixedPassage),
    REDLINE_CHECKLIST_TITLE: escapeHtml(data.redlineTitle || "【本篇必背形近词、红线与拼写订正清单（建议各抄写 3 遍）】"),
    REDLINE_CHECKLIST_HTML: redlinesHtml,
    MODEL_STANDARD_HTML: escapeHtml(data.modelStandard),
    MODEL_ADVANCED_HTML: escapeHtml(data.modelAdvanced),
    MODEL_TECHNIQUES_HTML: techniquesHtml,
    VOCAB_INTRO: escapeHtml(data.vocabIntro || "以下为本篇可跨题复用的核心词块："),
    VOCAB_ROWS_HTML: vocabRows,
    MATRIX_INTRO: escapeHtml(data.matrixIntro || "考场遇到专业词卡壳时，可使用右侧 10–12 分基础安全替代："),
    MATRIX_ROWS_HTML: matrixRows,
  });
}

function buildDictationHtml(data) {
  for (const req of FIELD_SCHEMAS.dictation.required) {
    if (data[req] === undefined || data[req] === null) {
      throw new Error(`Missing required dictation JSON field: ${req}`);
    }
  }
  const meta = deriveExamMeta(data.examCode);
  const template = fs.readFileSync(path.join(RESOURCES_DIR, "dictation-template.html"), "utf8");

  const wrongWords = data.wrongWords || [];
  const part1Blank = wrongWords
    .map(
      (w, idx) =>
        `<tr><td>${String(idx + 1).padStart(2, "0")}</td>` +
        `<td>${escapeHtml(w.cn)}</td>` +
        `<td class="hint-cat">${escapeHtml(w.hintCategory || "拼写 / 词义辨析")}</td>` +
        `<td><div class="write-line"></div></td>` +
        `<td class="review-check">□1 □2 □4 □7</td></tr>`
    )
    .join("\n");

  const part1Ans = wrongWords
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
  const part2Sections = (data.wordGroups || [])
    .map((group) => {
      const rows = (group.items || [])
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
            `<td><div class="write-line"></div></td>` +
            `<td><div class="write-line"></div></td></tr>`
          );
        })
        .join("\n");
      return (
        `<h3 class="sub-title">${escapeHtml(group.title)}</h3>` +
        `<table><thead><tr>` +
        `<th style="width:7%;">序号</th><th style="width:25%;">中文核心表达</th>` +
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

function findBrowser() {
  const envPath = process.env.CHROME_PATH;
  if (envPath && fs.existsSync(envPath)) return envPath;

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
    for (const bin of [
      "google-chrome",
      "google-chrome-stable",
      "chromium",
      "chromium-browser",
      "microsoft-edge",
      "microsoft-edge-stable",
    ]) {
      try {
        const found = execFileSync("which", [bin], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
        if (found) candidates.push(found);
      } catch {
        // ignore
      }
    }
  }

  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function needsNoSandbox() {
  if (process.platform === "win32") return false;
  if (typeof process.getuid === "function" && process.getuid() === 0) return true;
  return fs.existsSync("/.dockerenv");
}

function verifyPdfFile(pdfPath) {
  const stat = fs.statSync(pdfPath);
  if (stat.size < 1024) {
    throw new Error(`Generated PDF is unexpectedly small (${stat.size} bytes)`);
  }
  const fd = fs.openSync(pdfPath, "r");
  try {
    const head = Buffer.alloc(5);
    fs.readSync(fd, head, 0, 5, 0);
    if (head.toString("ascii") !== "%PDF-") {
      throw new Error("Generated file does not start with valid %PDF- signature");
    }
    const tailLen = Math.min(1024, stat.size);
    const tail = Buffer.alloc(tailLen);
    fs.readSync(fd, tail, 0, tailLen, stat.size - tailLen);
    if (!tail.toString("latin1").includes("%%EOF")) {
      throw new Error("Generated PDF is missing %%EOF marker");
    }
  } finally {
    fs.closeSync(fd);
  }
  return stat.size;
}

function renderHtmlFileToPdf(htmlPath, outputPdf) {
  const resolvedHtml = path.resolve(htmlPath);
  if (!fs.existsSync(resolvedHtml)) {
    throw new Error(`Input HTML file not found: ${resolvedHtml}`);
  }
  const resolvedPdf = path.resolve(outputPdf);
  fs.mkdirSync(path.dirname(resolvedPdf), { recursive: true });

  const browser = findBrowser();
  if (!browser) {
    throw new Error("No Chromium-based browser (Chrome/Edge/Chromium) found. Set CHROME_PATH to override.");
  }

  const fileUri = pathToFileURL(resolvedHtml).href;
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "cet-pdf-"));
  const userDataDir = path.join(workDir, "profile");
  const tempPdf = path.join(workDir, "output.pdf");

  const baseArgs = [
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    "--generate-pdf-document-outline",
    `--user-data-dir=${userDataDir}`,
    `--print-to-pdf=${tempPdf}`,
  ];

  const runBrowser = (useNoSandbox) => {
    const args = useNoSandbox ? [...baseArgs, "--no-sandbox", fileUri] : [...baseArgs, fileUri];
    execFileSync(browser, args, { stdio: "pipe", timeout: RENDER_TIMEOUT_MS });
  };

  try {
    const initialNoSandbox = needsNoSandbox();
    try {
      runBrowser(initialNoSandbox);
    } catch (err) {
      if (!initialNoSandbox && !fs.existsSync(tempPdf)) {
        runBrowser(true);
      } else {
        throw err;
      }
    }
    if (!fs.existsSync(tempPdf)) {
      throw new Error("Browser finished without creating PDF output");
    }
    const size = verifyPdfFile(tempPdf);
    fs.copyFileSync(tempPdf, resolvedPdf);
    console.log(`PDF generated successfully: ${resolvedPdf} (${size} bytes)`);
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

function parseArgs(argv) {
  const opts = { positional: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--fields") opts.fields = argv[++i] || "all";
    else if (a === "--mode") opts.mode = argv[++i];
    else if (a === "--input") opts.input = argv[++i];
    else if (a === "--output") opts.output = argv[++i];
    else if (a === "--html-out") opts.htmlOut = argv[++i];
    else opts.positional.push(a);
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.fields) {
    const out = opts.fields === "all" ? FIELD_SCHEMAS : FIELD_SCHEMAS[opts.fields];
    if (!out) {
      console.error(`Unknown --fields target: ${opts.fields}. Use grading, dictation, or all.`);
      process.exit(1);
    }
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  if (opts.mode) {
    if (!opts.input || (!opts.output && !opts.htmlOut)) {
      console.error("Usage: node render_pdf.mjs --mode grading|dictation --input data.json [--output out.pdf] [--html-out out.html]");
      process.exit(1);
    }
    if (opts.mode !== "grading" && opts.mode !== "dictation") {
      throw new Error(`Unsupported mode: ${opts.mode}. Expected grading or dictation.`);
    }
    const data = readJsonStripBom(path.resolve(opts.input));
    const html = opts.mode === "grading" ? buildGradingHtml(data) : buildDictationHtml(data);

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
      if (opts.output) {
        renderHtmlFileToPdf(htmlPath, opts.output);
      }
    } finally {
      if (tempHtmlDir) fs.rmSync(tempHtmlDir, { recursive: true, force: true });
    }
    return;
  }

  if (opts.positional.length >= 2) {
    renderHtmlFileToPdf(opts.positional[0], opts.positional[1]);
    return;
  }

  console.error(
    "Usage:\n" +
      "  node render_pdf.mjs --fields grading|dictation\n" +
      "  node render_pdf.mjs --mode grading|dictation --input data.json --output out.pdf [--html-out out.html]\n" +
      "  node render_pdf.mjs <input.html> <output.pdf>"
  );
  process.exit(1);
}

main();
