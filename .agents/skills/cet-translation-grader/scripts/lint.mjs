#!/usr/bin/env node
import fs from "node:fs";

const RULES = [
  { id: "R-V1", re: /\bhardly\b/gi, tip: "反译红线：hardly = 几乎不；表达“努力做”须用 work hard to / try hard to / strive to" },
  { id: "R-P1", re: /\b(is|are|was|were)\s+been\b/gi, tip: "完成时被动错误：不可写 is/are been，须用 has/have been done" },
  { id: "R-A1", re: /\bvery\s+(like|love|enjoy|hate|want)\b/gi, tip: "very 不可直接修饰动词，须用 like ... very much / greatly" },
  { id: "R-F1", re: /\brecent\s+future\b/gi, tip: "搭配错误：recent 只指过去，“不久的将来”用 in the near future" },
  { id: "R-N1", re: /\bfewer\s+(pollution|information|equipment|advice|progress|furniture)\b/gi, tip: "不可数名词配 less，禁用 fewer" },
  { id: "R-N2", re: /\b(equipments|informations|advices|furnitures|countrysides)\b/gi, tip: "不可数名词不可加 s（农村固定用 in the countryside）" },
  { id: "R-N3", re: /\b(citys|industrys|photoes|functiones|visitores|writeres)\b/gi, tip: "常见复数拼写错误：cities / industries / photos / functions / visitors / writers" },
  { id: "R-T1", re: /\bin\s+recent\s+years\b[^.!?]*\b(developed|improved|increased|became|grew|was|were)\b/gi, tip: "In recent years 参照点为现在时应配现在完成时（has/have done）" },
  { id: "R-S1", re: /\bthere\s+(is|are|was|were)\b[^.,;!?]*\b(like|love|enjoy|want|have)s?\s+\w+/gi, tip: "疑似 There be 双谓语（当 like 等作谓语动词时须改定语从句或去 There be；作介词如 like him 则无误）" },
  { id: "R-C1", re: /\bhave\s+a\s+long\s+time\b/gi, tip: "中式直译：“历史悠久”用 have/boast a long history，勿写 have a long time" },
  { id: "R-P2", re: /[，。、；：！？“”‘’]/g, tip: "书写规范：英文译文中混入中文全角标点，请改为英文半角标点" },
  { id: "R-F2", re: /\b(strenghtly|improvment|goverment|sinence|intellengence|indepence|stablity|effectly|medicle)\b/gi, tip: "高频拼写错误，请核对正确拼写" },
];

function readInput() {
  const arg = process.argv[2];
  if (arg && arg !== "--stdin") {
    return fs.existsSync(arg) ? fs.readFileSync(arg, "utf8") : arg;
  }
  return fs.readFileSync(0, "utf8");
}

const text = readInput().replace(/^\uFEFF/, "").trim();
if (!text) {
  console.error("Usage: node lint.mjs <draft.txt | \"draft text\">  OR  echo \"...\" | node lint.mjs --stdin");
  process.exit(1);
}

const hits = [];
for (const rule of RULES) {
  const matches = Array.from(text.matchAll(rule.re)).map((m) => m[0]);
  if (matches.length > 0) {
    hits.push({ rule: rule.id, matches: Array.from(new Set(matches)), tip: rule.tip });
  }
}

console.log(JSON.stringify({ hitCount: hits.length, hits }, null, 2));
