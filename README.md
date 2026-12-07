# ✍️ CET-4 / CET-6 Translation Grader (`cet-translation-grader`)

🎯 面向**大学英语四级（CET-4）与六级（CET-6）**汉译英备考的通用 Agent Skill，兼容 **Windows / macOS / Linux**，支持 **Antigravity / Claude Code / Cursor / Codex / Gemini CLI** 等智能体以及 **豆包 / DeepSeek / Gemini / ChatGPT / Kimi / Claude** 等网页端 AI。

✨ **核心特点**：
- 🎓 **四六级双考通用、自动识别**：按“用户指定 > 可靠题源 > 字数题材 > 默认六级”顺位识别 CET-4 / CET-6，并自动适配手写稿与文字稿措辞；
- 🧩 **最大限度保持原文内容与句型结构**：拒绝推倒重写，通过精准补词、语法纠偏与错词修复，输出考场可复现的 **11–12 分目标档修正版**；
- 🏆 **11–12 分目标档 + 14–15 分双范文对照**：采用 AI 区间估分（明确非官方阅卷、不换算 710 报告分），逐条标注 `【必改扣分点】` / `【地道优化点】`，并将必背红线清单固定置于范文正上方；
- ⚡ **JSON 驱动极速低 Token 渲染**：支持 `--mode grading|dictation` 由结构化 JSON 直接渲染高保真 A4 PDF（含章节书签、自动 HTML/CSS 转义、超时与完整性校验）或离线 HTML；交付精批后主动询问是否生成分页隔离、带 `D1/D2/D4/D7` 打卡格的默写本 PDF。

---

## 一、参考成品 PDF 样例

仓库内已附两份可直接预览或下载参考的成品 PDF：
- 单篇精批手册样例：[examples/样例_手写精批与14分精析手册.pdf](./examples/%E6%A0%B7%E4%BE%8B_%E6%89%8B%E5%86%99%E7%B2%BE%E6%89%B9%E4%B8%8E14%E5%88%86%E7%B2%BE%E6%9E%90%E6%89%8B%E5%86%8C.pdf)
- 错词与高频词默写本样例（空白区与答案页分页隔离）：[examples/样例_错词与高频词默写本(附答案).pdf](./examples/%E6%A0%B7%E4%BE%8B_%E9%94%99%E8%AF%8D%E4%B8%8E%E9%AB%98%E9%A2%91%E8%AF%8D%E9%BB%98%E5%86%99%E6%9C%AC(%E9%99%84%E7%AD%94%E6%A1%88).pdf)

---

## 二、网页端 AI 一句话调用（支持豆包 / DeepSeek / Gemini / ChatGPT / Kimi / Claude）

> 使用豆包、DeepSeek 等网页端 AI 时，请先开启**联网搜索**（若支持代码执行/文件生成请一并开启）。下方链接默认跟踪最新 `main` 分支；如需锁定固定版本，可将 URL 中的 `main` 替换为具体 commit hash 或 release tag。

上传「四级或六级真题中文 + 手写稿/草稿」后，直接发送以下一句话：
```text
请先联网阅读仓库 https://github.com/never-out/cet-translation-grader 中的 SKILL.md（https://raw.githubusercontent.com/never-out/cet-translation-grader/main/.agents/skills/cet-translation-grader/SKILL.md ）、评分细则（https://raw.githubusercontent.com/never-out/cet-translation-grader/main/.agents/skills/cet-translation-grader/references/grading-rubric.md ）、避坑清单（https://raw.githubusercontent.com/never-out/cet-translation-grader/main/.agents/skills/cet-translation-grader/references/redlines-and-pitfalls.md ）以及 HTML 排版模板（https://raw.githubusercontent.com/never-out/cet-translation-grader/main/.agents/skills/cet-translation-grader/resources/grading-template.html ），自动识别我上传的是四级（CET-4）还是六级（CET-6）翻译，严格按最新规范批改并直接生成可下载的中文命名 PDF（若当前环境不支持直接导出 PDF，请输出完整单文件 HTML 以便我直接打印保存为 PDF）；交付该精批与 14/15 分精析 PDF 后，主动询问我是否需要按模式 B 生成对应的《错词与核心词默写本 PDF》（空白默写区与标准答案页分页隔离）。
```

---

## 三、智能体 / IDE 一键安装（Antigravity / Claude Code / Cursor / Codex / Gemini CLI）

### 方式 1：使用 `skills` CLI 一键安装
```bash
npx skills add never-out/cet-translation-grader
```

### 方式 2：工作区或全局目录手动安装
克隆本仓库后，将 `.agents/skills/cet-translation-grader` 放入对应目录即可自动生效：
- **工作区级**：`<项目根目录>/.agents/skills/cet-translation-grader`（或 `.claude/skills/`、`.cursor/skills/`）
- **全局级（Antigravity）**：
  - Windows: `%USERPROFILE%\.gemini\config\skills\cet-translation-grader`
  - macOS / Linux: `~/.gemini/config/skills/cet-translation-grader`

---

## 四、项目目录结构

```text
├── LICENSE                                   # MIT 开源许可证
├── examples/
│   ├── 样例_手写精批与14分精析手册.pdf        # 参考成品：单篇精批与14/15分全精析手册
│   └── 样例_错词与高频词默写本(附答案).pdf    # 参考成品：分页隔离默写本
└── .agents/skills/cet-translation-grader/
    ├── SKILL.md                              # 核心指令与双模式工作流（支持 CET-4 / CET-6）
    ├── references/
    │   ├── grading-rubric.md                 # 四/六级 15 分制估分口径、书写与文化词规范
    │   └── redlines-and-pitfalls.md          # 通用冠词单复数、语法红线与四六级避坑库
    ├── resources/
    │   ├── grading-template.html             # 精批与14/15分精析手册模板（含 Linux CJK 字体栈）
    │   └── dictation-template.html           # 分页隔离默写本模板（加高 8.5mm 手写线 + 打卡格）
    └── scripts/
        ├── render_pdf.mjs                    # 跨平台 Node.js JSON/HTML -> PDF 渲染引擎
        ├── render_pdf.ps1                    # Windows PowerShell 无 Node 备选脚本
        └── render_pdf.sh                     # macOS / Linux Bash 无 Node 备选脚本
```

## 五、开源许可与版权说明

- 本仓库中的 Skill 规范、HTML 模板与渲染脚本采用 [MIT License](./LICENSE) 开源。
- `examples/` 目录中的真题中文原文版权归全国大学英语四、六级考试委员会所有，仅作个人备考学习与排版效果演示参考。
