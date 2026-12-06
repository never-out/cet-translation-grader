#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [, , inputHtml, outputPdf] = process.argv;

if (!inputHtml || !outputPdf) {
  console.error("Usage: node render_pdf.mjs <input.html> <output.pdf>");
  process.exit(1);
}

const resolvedHtml = path.resolve(inputHtml);
if (!fs.existsSync(resolvedHtml)) {
  console.error(`Input HTML file not found: ${resolvedHtml}`);
  process.exit(1);
}

const resolvedPdf = path.resolve(outputPdf);
fs.mkdirSync(path.dirname(resolvedPdf), { recursive: true });

function findBrowser() {
  const platform = process.platform;
  const candidates = [];

  if (platform === "win32") {
    candidates.push(
      "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
      "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe"
    );
  } else if (platform === "darwin") {
    candidates.push(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
      "/Applications/Chromium.app/Contents/MacOS/Chromium"
    );
  } else {
    for (const bin of [
      "google-chrome",
      "google-chrome-stable",
      "chromium",
      "chromium-browser",
      "microsoft-edge",
      "microsoft-edge-stable",
    ]) {
      try {
        const found = execFileSync("which", [bin], { encoding: "utf8" }).trim();
        if (found) candidates.push(found);
      } catch {
        // ignore
      }
    }
  }

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

const browser = findBrowser();
if (!browser) {
  console.error(
    "No Chromium-based browser (Chrome/Edge/Chromium) found for headless PDF rendering."
  );
  process.exit(1);
}

const fileUri = pathToFileURL(resolvedHtml).href;
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "cet6-pdf-profile-"));

try {
  execFileSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--no-pdf-header-footer",
      `--user-data-dir=${userDataDir}`,
      `--print-to-pdf=${resolvedPdf}`,
      fileUri,
    ],
    { stdio: "pipe" }
  );

  if (!fs.existsSync(resolvedPdf)) {
    throw new Error(`PDF output was not created: ${resolvedPdf}`);
  }
  const size = fs.statSync(resolvedPdf).size;
  console.log(`PDF generated successfully: ${resolvedPdf} (${size} bytes)`);
} finally {
  fs.rmSync(userDataDir, { recursive: true, force: true });
}
