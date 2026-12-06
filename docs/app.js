(() => {
  const STORAGE_KEY = "cet_grader_config_v1";

  const CUSTOM_MODEL_VALUE = "__custom__";

  const PROVIDER_PRESETS = {
    gemini: {
      baseUrl: "",
      models: [
        { value: "gemini-2.5-flash", label: "gemini-2.5-flash（推荐 · 快速高性价比）" },
        { value: "gemini-2.5-pro", label: "gemini-2.5-pro（最强视觉与长文精批）" },
        { value: "gemini-2.0-flash", label: "gemini-2.0-flash" },
      ],
      hint: "Google Gemini 原生视觉接口，支持直接识图并输出严格 JSON。",
      showBaseUrl: false,
    },
    doubao: {
      baseUrl: "https://ark.cn-beijing.volces.com/api/v3",
      models: [
        { value: "doubao-1-5-vision-pro-32k-250115", label: "doubao-1-5-vision-pro-32k-250115（豆包 1.5 视觉旗舰）" },
        { value: "doubao-1-5-thinking-vision-pro-250428", label: "doubao-1-5-thinking-vision-pro-250428（豆包 1.5 视觉思考版）" },
        { value: "doubao-seed-1-6-250615", label: "doubao-seed-1-6-250615（豆包 Seed 1.6 多模态）" },
        { value: "doubao-seed-1-6-thinking-250615", label: "doubao-seed-1-6-thinking-250615（豆包 Seed 1.6 Thinking）" },
      ],
      hint: "火山方舟支持直接用模型 ID，也可在下拉末尾选「自定义」填写你的推理接入点（ep-xxx）。",
      showBaseUrl: true,
    },
    qwen: {
      baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
      models: [
        { value: "qwen-vl-max", label: "qwen-vl-max（推荐 · 阿里云百炼视觉旗舰）" },
        { value: "qwen-vl-max-latest", label: "qwen-vl-max-latest（最新旗舰）" },
        { value: "qwen-vl-plus", label: "qwen-vl-plus（高性价比）" },
        { value: "qwen2.5-vl-72b-instruct", label: "qwen2.5-vl-72b-instruct（开源 72B 视觉）" },
        { value: "qvq-max", label: "qvq-max（视觉深度推理）" },
      ],
      hint: "阿里云百炼（DashScope）OpenAI 兼容视觉接口，手写英文识别准确率高。",
      showBaseUrl: true,
    },
    zhipu: {
      baseUrl: "https://open.bigmodel.cn/api/paas/v4",
      models: [
        { value: "glm-4.5v", label: "glm-4.5v（推荐 · 智谱最新旗舰视觉模型）" },
        { value: "glm-4v-plus-0111", label: "glm-4v-plus-0111（高性价比识图）" },
        { value: "glm-4v-plus", label: "glm-4v-plus" },
        { value: "glm-4v-flash", label: "glm-4v-flash（免费/极速视觉模型）" },
      ],
      hint: "智谱 AI 开放平台（BigModel），glm-4v-flash 提供免费调用额度。",
      showBaseUrl: true,
    },
    kimi: {
      baseUrl: "https://api.moonshot.cn/v1",
      models: [
        { value: "moonshot-v1-8k-vision-preview", label: "moonshot-v1-8k-vision-preview（推荐 · 8K 视觉）" },
        { value: "moonshot-v1-32k-vision-preview", label: "moonshot-v1-32k-vision-preview（32K 视觉）" },
        { value: "moonshot-v1-128k-vision-preview", label: "moonshot-v1-128k-vision-preview（128K 视觉）" },
      ],
      hint: "月之暗面 Moonshot Kimi 官方视觉识图接口。",
      showBaseUrl: true,
    },
    hunyuan: {
      baseUrl: "https://api.hunyuan.cloud.tencent.com/v1",
      models: [
        { value: "hunyuan-vision", label: "hunyuan-vision（推荐 · 腾讯混元视觉旗舰）" },
        { value: "hunyuan-turbos-vision", label: "hunyuan-turbos-vision（高速视觉版）" },
        { value: "hunyuan-t1-vision", label: "hunyuan-t1-vision（视觉深度推理版）" },
      ],
      hint: "腾讯云混元大模型 OpenAI 兼容接口（需在混元控制台生成 API Key）。",
      showBaseUrl: true,
    },
    ernie: {
      baseUrl: "https://qianfan.baidubce.com/v2",
      models: [
        { value: "ernie-4.5-turbo-vl-32k", label: "ernie-4.5-turbo-vl-32k（推荐 · 文心 4.5 视觉版）" },
        { value: "ernie-4.5-vl-28b-a3b", label: "ernie-4.5-vl-28b-a3b（多模态 MoE）" },
        { value: "ernie-4.0-vision", label: "ernie-4.0-vision" },
      ],
      hint: "百度智能云千帆 V2 OpenAI 兼容接口（使用千帆 API Key）。",
      showBaseUrl: true,
    },
    stepfun: {
      baseUrl: "https://api.stepfun.com/v1",
      models: [
        { value: "step-1o-turbo-vision", label: "step-1o-turbo-vision（推荐 · 阶跃极速视觉）" },
        { value: "step-1o-vision-32k", label: "step-1o-vision-32k（32K 视觉旗舰）" },
        { value: "step-1v-32k", label: "step-1v-32k" },
        { value: "step-1v-8k", label: "step-1v-8k" },
      ],
      hint: "阶跃星辰开放平台多模态视觉接口。",
      showBaseUrl: true,
    },
    siliconflow: {
      baseUrl: "https://api.siliconflow.cn/v1",
      models: [
        { value: "Qwen/Qwen2.5-VL-72B-Instruct", label: "Qwen/Qwen2.5-VL-72B-Instruct（推荐 · 开源最强视觉）" },
        { value: "Qwen/Qwen2.5-VL-32B-Instruct", label: "Qwen/Qwen2.5-VL-32B-Instruct（32B 视觉）" },
        { value: "Pro/Qwen/Qwen2.5-VL-7B-Instruct", label: "Pro/Qwen/Qwen2.5-VL-7B-Instruct（高速低成本）" },
        { value: "deepseek-ai/deepseek-vl2", label: "deepseek-ai/deepseek-vl2（DeepSeek VL2 视觉）" },
        { value: "THUDM/GLM-4.1V-9B-Thinking", label: "THUDM/GLM-4.1V-9B-Thinking（智谱视觉推理）" },
      ],
      hint: "硅基流动聚合了 Qwen2.5-VL、DeepSeek-VL2、GLM-4.1V 等主流国产开源视觉模型。",
      showBaseUrl: true,
    },
    sensenova: {
      baseUrl: "https://api.sensenova.cn/compatible-mode/v1",
      models: [
        { value: "SenseNova-V6-Pro", label: "SenseNova-V6-Pro（推荐 · 商汤日日新 V6 旗舰）" },
        { value: "SenseNova-V6-Turbo", label: "SenseNova-V6-Turbo（极速多模态）" },
        { value: "SenseChat-Vision", label: "SenseChat-Vision" },
      ],
      hint: "商汤日日新开放平台 OpenAI 兼容多模态接口。",
      showBaseUrl: true,
    },
    minimax: {
      baseUrl: "https://api.minimax.chat/v1",
      models: [
        { value: "MiniMax-Text-01", label: "MiniMax-Text-01（推荐 · 支持多模态视觉）" },
        { value: "abab6.5s-chat", label: "abab6.5s-chat" },
      ],
      hint: "MiniMax 开放平台 OpenAI 兼容接口。",
      showBaseUrl: true,
    },
    internlm: {
      baseUrl: "https://internlm-chat.intern-ai.org.cn/puyu/api/v1",
      models: [
        { value: "internvl3-latest", label: "internvl3-latest（推荐 · 书生万象 InternVL3）" },
        { value: "internvl2.5-latest", label: "internvl2.5-latest（InternVL2.5）" },
      ],
      hint: "上海人工智能实验室书生·浦语 / 书生·万象视觉开放接口。",
      showBaseUrl: true,
    },
    spark: {
      baseUrl: "https://spark-api-open.xf-yun.com/v1",
      models: [
        { value: "4.0Ultra", label: "4.0Ultra（讯飞星火 4.0 Ultra）" },
        { value: "generalv3.5", label: "generalv3.5（星火 Max）" },
      ],
      hint: "讯飞星火 OpenAI 兼容接口（填入星火 APIPassword）。",
      showBaseUrl: true,
    },
    openai: {
      baseUrl: "https://api.openai.com/v1",
      models: [
        { value: "gpt-4o", label: "gpt-4o（推荐 · OpenAI 旗舰视觉）" },
        { value: "gpt-4.1", label: "gpt-4.1" },
        { value: "gpt-4o-mini", label: "gpt-4o-mini（高性价比）" },
      ],
      hint: "支持 OpenAI 官方或任意 OpenAI 兼容中转站，可在下拉末尾选「自定义」填写任意模型名。",
      showBaseUrl: true,
    },
  };

  const SYSTEM_PROMPT = `你是大学英语四级（CET-4）与六级（CET-6）汉译英阅卷与精批专家。
请严格根据用户上传的图片（真题/手写稿）与文字内容，输出严格合法的 JSON（不要输出任何 markdown 解释文字，只输出一个 JSON 对象）。

核心批改铁律：
1. 自动识别考试级别（CET-4 或 CET-6；若用户已指定则按指定级别）。四级范文贴合四级考纲高频词不堆砌生僻词，六级范文兼顾政经科技书面语。
2. 逐词忠实转录手写英文原稿，保留所有原始拼写错误、语病与插入符 ^，不得在转录时暗中纠正。
3. 逐句精批严格遵循“尽可能补词、不改原句子结构”：保留考生原句骨架，通过补词纠偏升级为 11–12 分稳妥高分版。
4. 每句诊断必须覆盖该句所有修改点（语法、时态、搭配、冠词 the、单复数 -s/-es、拼写、词义偏差、漏译补全），每条标注 type 为 "must"（【必改扣分点】）或 "opt"（【地道优化点】）。
5. 补词保留原句版中，所有修改或补入的英文片段必须用 {{fix:修改后的词}} 包裹以便前端加粗下划线高亮。
6. 沟通风格结论先行、直指问题，省略寒暄、套话与表情符号。

必须严格返回以下 JSON 结构：
{
  "examCode": "CET-6",
  "examLevelCn": "大学英语六级",
  "examShort": "六级",
  "topicName": "主题简称（如：中国无人机产业）",
  "sourceInfo": "真题出处或主题描述",
  "targetBand": "12.0分保底 / 14-15分冲刺",
  "chinesePrompt": "完整中文真题原文",
  "scoring": {
    "totalBefore": "8.5 分 / 15 分",
    "totalBeforeNote": "第3档中高分：稳定在及格线以上",
    "totalAfter": "12.0 分 / 15 分",
    "totalAfterNote": "第2档上限：良好档拔尖水平",
    "totalFull": "14.5 分 / 15 分",
    "totalFullNote": "第1档：优秀档 13–15分",
    "dimensions": [
      { "name": "信息忠实度 (4分)", "beforeScore": "2.7 分", "beforeDesc": "...", "afterScore": "3.8 分", "afterDesc": "...", "fullScore": "4.0 分", "fullDesc": "..." },
      { "name": "语法与句法 (4分)", "beforeScore": "2.7 分", "beforeDesc": "...", "afterScore": "3.6 分", "afterDesc": "...", "fullScore": "3.8 分", "fullDesc": "..." },
      { "name": "词汇与拼写 (4分)", "beforeScore": "1.7 分", "beforeDesc": "...", "afterScore": "2.9 分", "afterDesc": "...", "fullScore": "3.7 分", "fullDesc": "..." },
      { "name": "行文流畅度 (3分)", "beforeScore": "1.4 分", "beforeDesc": "...", "afterScore": "1.7 分", "afterDesc": "...", "fullScore": "3.0 分", "fullDesc": "..." }
    ]
  },
  "summaryTitle": "【阶段性诊断与冲刺12分扫雷总评】",
  "summaryBody": "一段直指亮点与核心失分点的总评",
  "sentences": [
    {
      "title": "2.1 第 1 句：核心内容概括",
      "cn": "中文原句",
      "draft": "原样转录的考生英文原稿",
      "diagnostics": [
        { "type": "must", "text": "具体修改点说明（含语法/搭配/the/单复数/拼写原因）" },
        { "type": "opt", "text": "地道优化说明" }
      ],
      "fixed": "补词保留原句版，修改处用 {{fix:修正内容}} 包裹"
    }
  ],
  "fullFixedTitle": "补词修正后整篇通读（保留原句型·12.0分良好档）",
  "fullFixedPassage": "修正后的完整英文段落（纯文本，不含 {{fix:}} 标记）",
  "redlineTitle": "【本篇必背形近词、红线与拼写订正清单（建议各抄写 3 遍）】",
  "redlines": [
    "1. 形近词/红线/拼写订正条目..."
  ],
  "modelStandard": "14–15分标准版完整译文",
  "modelAdvanced": "14–15分进阶版完整译文",
  "techniques": [
    "技巧 1：...",
    "技巧 2：...",
    "技巧 3：..."
  ],
  "vocabIntro": "本篇主题归类与词库说明",
  "vocabGroups": [
    {
      "category": "1. 主题维度一",
      "items": [
        { "cn": "中文高频表达", "en": "14-15分黄金词块" }
      ]
    }
  ],
  "matrixIntro": "双向同义替换矩阵说明",
  "matrix": [
    { "cn": "原文核心词", "high": "14-15分高阶词", "safe": "10-12分保底词", "tip": "防留白与避坑指南" }
  ],
  "dictationWrongWords": [
    { "cn": "中文意思", "wrongHint": "曾误写/留白警示", "answer": "标准英文拼写" }
  ]
}`;

  const DEMO_DATA = {
    examCode: "CET-6",
    examLevelCn: "大学英语六级",
    examShort: "六级",
    topicName: "中国无人机产业（演示样例）",
    sourceInfo: "2026年6月大学英语六级考试真题",
    targetBand: "12.0分保底 / 14-15分冲刺",
    chinesePrompt:
      "近年来，中国无人机(drone)产业蓬勃发展，出口量跃升为全球第一。中国的无人机以出色的稳定性、高清(high-definition)拍摄能力和便捷的操作，受到全球消费者的喜爱，在民用领域得到广泛应用。无人机已被国家纳入战略性新兴产业，逐步成为能满足多种场景需求的智能助手。在不久的将来，无人机能够在更多领域实现其独特价值，为经济社会发展注入新动能。",
    scoring: {
      totalBefore: "8.5 分 / 15 分",
      totalBeforeNote: "第3档中高分：全篇零留白，框架稳健",
      totalAfter: "12.0 分 / 15 分",
      totalAfterNote: "第2档上限：保留原句骨架即可稳拿良好档",
      totalFull: "14.5 分 / 15 分",
      totalFullNote: "第1档：优秀档 13–15分",
      dimensions: [
        {
          name: "信息忠实度 (4分)",
          beforeScore: "2.7 分",
          beforeDesc: "要点完整零留白，仅 3 处形近词偏差（form 误替领域、price 误替价值、recent future 误替不久的将来）。",
          afterScore: "3.8 分",
          afterDesc: "修正词义偏差并补全“多种场景”，信息点 100% 准确。",
          fullScore: "4.0 分",
          fullDesc: "科技与产业术语传神精准，无信息偏差。",
        },
        {
          name: "语法与句法 (4分)",
          beforeScore: "2.7 分",
          beforeDesc: "In recent years 准确搭配现在完成时，Through..., 主句结构完整；仅最高级缺 the、并列缺 and。",
          afterScore: "3.6 分",
          afterDesc: "完整保留原句框架，补齐 the 与 and，语法严密。",
          fullScore: "3.8 分",
          fullDesc: "With 独立主格、分词伴随与平行结构娴熟。",
        },
        {
          name: "词汇与拼写 (4分)",
          beforeScore: "1.7 分",
          beforeDesc: "出现 stablity、photoes 拼写失误及 3 组形近词混淆。",
          afterScore: "2.9 分",
          afterDesc: "拼写与形近词全部归位，规范准确。",
          fullScore: "3.7 分",
          fullDesc: "高阶词（booming, civilian, momentum）运用地道。",
        },
        {
          name: "行文流畅度 (3分)",
          beforeScore: "1.4 分",
          beforeDesc: "节奏明快、句式工整，具备实考中上流畅度。",
          afterScore: "1.7 分",
          afterDesc: "行文顺畅洗练，稳居 12 分档。",
          fullScore: "3.0 分",
          fullDesc: "科技政经书面语风格地道优雅。",
        },
      ],
    },
    summaryTitle: "【阶段性诊断与冲刺 12 分扫雷总评】",
    summaryBody:
      "原稿句架稳定、全篇零留白，In recent years 配现在完成时及 an AI helper 保底策略非常有效。本篇冲刺 12.0 分只需扫清 3 组高频形近词（value ≠ price、field ≠ form、near future ≠ recent future）与 2 处拼写（stability、photos）。",
    sentences: [
      {
        title: "2.1 第 1 句：无人机产业蓬勃发展，出口量跃升全球第一",
        cn: "近年来，中国无人机(drone)产业蓬勃发展，出口量跃升为全球第一。",
        draft: "In recent years, the production of Chinese drone has developed greatly, and the out number has been the first of the world.",
        diagnostics: [
          { type: "must", text: "“产业”是 industry（production 意为“生产/产量”）；drone 为可数名词，此处泛指中国无人机须用复数 drones。" },
          { type: "must", text: "“出口量”不能直译为 out number，须修正为 export volume（或保底 export number）。" },
          { type: "opt", text: "“跃升为全球第一”将 has been 改为 has become，且“在世界上”习惯用介词 in（in the world）。" },
        ],
        fixed: "In recent years, the {{fix:industry}} of Chinese {{fix:drones}} has developed greatly, and the {{fix:export number}} has {{fix:become}} the first {{fix:in}} the world.",
      },
      {
        title: "2.2 第 2 句：出色稳定性、高清拍摄与便捷操作，广受喜爱并广泛应用",
        cn: "中国的无人机以出色的稳定性、高清(high-definition)拍摄能力和便捷的操作，受到全球消费者的喜爱，在民用领域得到广泛应用。",
        draft: "Through the great stablity, ^the high-definition power to take photoes and ^the convenient ability to control, the consumers of the world like Chinese drones, and Chinese drones are widely used in the form of daily life.",
        diagnostics: [
          { type: "must", text: "拼写纠错：stablity 漏了 i → stability；photo 缩写词变复数直接加 s → photos（不可写 photoes）。" },
          { type: "must", text: "形近词纠错：“在民用领域”不能用 form（形式），须改为 field（in the field of daily life 或 in civilian fields）。" },
          { type: "opt", text: "“便捷的操作”可将 ability to control 精简为 operation，更简洁地道。" },
        ],
        fixed: "Through the great {{fix:stability}}, the high-definition power to take {{fix:photos}} and the convenient {{fix:operation}}, the consumers of the world like Chinese drones, and Chinese drones are widely used in the {{fix:field}} of daily life.",
      },
      {
        title: "2.3 第 3–4 句：战略性新兴产业、智能助手与未来价值",
        cn: "无人机已被国家纳入战略性新兴产业，逐步成为能满足多种场景需求的智能助手。在不久的将来，无人机能够在更多领域实现其独特价值，为经济社会发展注入新动能。",
        draft: "Drones have been a part of most important and newest productions, have gradually been an AI helper which can satisfy many needs. In the recent future, drones can achieve the unique price in more forms and provide new motivation for social economy development.",
        diagnostics: [
          { type: "must", text: "最高级 most important 前必加定冠词 the；productions 改为 industries；逗号连接两个谓语缺少并列连词 and；补全漏译的“多种场景” in different situations。" },
          { type: "must", text: "固定搭配与形近词：“不久的将来”是 in the near future（recent 只能指过去）；“价值”是 value（price 是价格）；“领域”是 fields（forms 是形式）。" },
          { type: "opt", text: "“被纳入”可补 included as；“经济社会发展”改为形容词并列 economic and social development。" },
        ],
        fixed: "Drones have been {{fix:included as}} a part of {{fix:the}} most important and newest {{fix:industries, and}} have gradually {{fix:become}} an AI helper which can satisfy many needs {{fix:in different situations}}. In the {{fix:near}} future, drones can achieve {{fix:their}} unique {{fix:value}} in more {{fix:fields}} and provide new motivation for {{fix:economic and social}} development.",
      },
    ],
    fullFixedTitle: "2.4 补词修正后整篇通读（保留原句型·12.0分良好档）",
    fullFixedPassage:
      "In recent years, the industry of Chinese drones has developed greatly, and the export number has become the first in the world. Through the great stability, the high-definition power to take photos and the convenient operation, the consumers of the world like Chinese drones, and Chinese drones are widely used in the field of daily life. Drones have been included as a part of the most important and newest industries, and have gradually become an AI helper which can satisfy many needs in different situations. In the near future, drones can achieve their unique value in more fields and provide new motivation for economic and social development.",
    redlineTitle: "【本篇必背形近词、红线与拼写订正清单（建议各抄写 3 遍）】",
    redlines: [
      "价值 vs 价格：价值是 value，价格是 price。",
      "领域 vs 形式：领域是 field，形式是 form。",
      "将来 vs 过去：不久的将来是 in the near future；recent 只能用于过去（in recent years）。",
      "语法红线：形容词最高级前必加 the（the most important）；两套谓语之间勿只用逗号连接，须补连词 and。",
      "拼写订正：稳定性 stability（有 i）、照片 photos（无 e）、产业 industries（辅音+y 变 ies）。",
    ],
    modelStandard:
      "In recent years, China's drone industry has boomed, with its export volume rising to rank first in the world. With outstanding stability, high-definition photography capabilities, and convenient operation, Chinese drones are favored by consumers worldwide and widely applied in civilian fields. Drones have been included by the state in strategic emerging industries, gradually becoming intelligent assistants capable of meeting the needs of diverse scenarios. In the near future, drones will be able to realize their unique value in more fields, injecting new momentum into economic and social development.",
    modelAdvanced:
      "Over recent years, China's drone sector has flourished, seeing its exports climb to the top spot globally. Renowned for exceptional stability, high-definition imaging performance, and user-friendly operation, Chinese drones have won the favor of global consumers and found extensive use across civilian sectors. Incorporated into the nation's strategic emerging industries, drones are steadily evolving into smart assistants tailored to multi-scenario demands. Before long, drones are poised to unlock their distinctive value across even broader domains, infusing fresh impetus into socioeconomic progress.",
    techniques: [
      "技巧 1（With 独立主格）：首句“出口量跃升为全球第一”用 with its export volume rising to rank first in the world，比 and 并列更紧凑。",
      "技巧 2（科技高频术语）：civilian fields（民用领域）与 strategic emerging industries（战略性新兴产业）可直接跨题复用。",
      "技巧 3（现在分词收尾）：尾句 ..., injecting new momentum into economic and social development 适用于绝大多数经济科技类真题。",
    ],
    vocabIntro: "本篇属于“高新科技产业 + 经济新动能”高频母题，以下词块复用率极高：",
    vocabGroups: [
      {
        category: "1. 科技产业与地位",
        items: [
          { cn: "产业蓬勃发展", en: "the ... industry has boomed / flourished" },
          { cn: "出口量跃升为全球第一", en: "export volume rises to rank first in the world" },
          { cn: "被纳入战略性新兴产业", en: "be included in strategic emerging industries" },
        ],
      },
      {
        category: "2. 优势与未来展望",
        items: [
          { cn: "在民用领域得到广泛应用", en: "be widely applied in civilian fields / sectors" },
          { cn: "在不久的将来", en: "in the near future ; before long" },
          { cn: "为经济社会发展注入新动能", en: "inject new momentum into economic and social development" },
        ],
      },
    ],
    matrixIntro: "考场遇到专业词卡壳时，直接使用右侧 10–12 分安全保底表达，绝不留白也绝不生造词：",
    matrix: [
      { cn: "出口量", high: "export volume", safe: "export number / number of exports", tip: "记住“出口”是 export，不要写 out number。" },
      { cn: "民用领域", high: "civilian fields / sectors", safe: "the field of daily life", tip: "“领域”是 field，勿写成 form（形式）。" },
      { cn: "战略性新兴产业", high: "strategic emerging industries", safe: "the most important and newest industries", tip: "最高级前必加 the，“产业”用复数 industries。" },
      { cn: "在不久的将来", high: "in the near future / before long", safe: "in the near future / soon", tip: "recent 只指过去，不可写 recent future。" },
      { cn: "注入新动能", high: "inject new momentum into", safe: "provide new power / motivation for", tip: "provide new motivation for 是极佳保底写法。" },
    ],
    dictationWrongWords: [
      { cn: "稳定性", wrongHint: "曾误写：stablity（漏 i）", answer: "stability" },
      { cn: "照片（复数）", wrongHint: "曾误写：photoes（多 e）", answer: "photos" },
      { cn: "出口量", wrongHint: "曾误写：out number", answer: "export volume / export number" },
      { cn: "领域", wrongHint: "曾混为：form（形式）", answer: "field / sector" },
      { cn: "价值", wrongHint: "曾混为：price（价格）", answer: "value" },
      { cn: "不久的将来", wrongHint: "曾误写：recent future", answer: "in the near future" },
    ],
  };

  // State
  let selectedLevel = "auto";
  let uploadedImages = []; // { id, name, mimeType, base64, dataUrl }
  let currentResult = null;
  let activeView = "grading"; // "grading" | "dictation"

  // DOM
  const $ = (id) => document.getElementById(id);
  const elLevelSelector = $("levelSelector");
  const elDropzone = $("dropzone");
  const elFileInput = $("fileInput");
  const elThumbs = $("thumbs");
  const elCnPrompt = $("cnPrompt");
  const elEnDraft = $("enDraft");
  const elProvider = $("provider");
  const elBaseUrlGroup = $("baseUrlGroup");
  const elBaseUrl = $("baseUrl");
  const elModelSelect = $("modelSelect");
  const elCustomModelInput = $("customModelInput");
  const elModelHint = $("modelHint");
  const elApiKey = $("apiKey");
  const elBtnGrade = $("btnGrade");
  const elStatusBar = $("statusBar");
  const elTabGrading = $("tabGrading");
  const elTabDictation = $("tabDictation");
  const elBtnPrintPdf = $("btnPrintPdf");
  const elBtnDownloadHtml = $("btnDownloadHtml");
  const elDictationPrompt = $("dictationPrompt");
  const elBtnGenDictation = $("btnGenDictation");
  const elPaper = $("paper");
  const elBtnDemo = $("btnDemo");
  const elBtnDemoInline = $("btnDemoInline");

  // Helpers
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderFixedWithHighlights(text) {
    const escaped = escapeHtml(text);
    return escaped.replace(/\{\{fix:(.*?)\}\}/g, '<span class="hl-fix">$1</span>');
  }

  function setStatus(type, msg) {
    elStatusBar.className = "status-bar" + (type ? " " + type : "");
    elStatusBar.textContent = msg || "";
  }

  function getActiveModelName() {
    if (elModelSelect.value === CUSTOM_MODEL_VALUE) {
      return elCustomModelInput.value.trim();
    }
    return elModelSelect.value.trim();
  }

  function syncCustomModelVisibility() {
    const isCustom = elModelSelect.value === CUSTOM_MODEL_VALUE;
    elCustomModelInput.style.display = isCustom ? "block" : "none";
  }

  function populateModelOptions(provider, preferredModel) {
    const preset = PROVIDER_PRESETS[provider] || PROVIDER_PRESETS.gemini;
    const optionsHtml = preset.models
      .map((m) => `<option value="${escapeHtml(m.value)}">${escapeHtml(m.label)}</option>`)
      .join("");
    elModelSelect.innerHTML =
      optionsHtml + `<option value="${CUSTOM_MODEL_VALUE}">✏️ 自定义模型名称 / 接入点 ID...</option>`;

    if (preferredModel) {
      const matched = preset.models.some((m) => m.value === preferredModel);
      if (matched) {
        elModelSelect.value = preferredModel;
        elCustomModelInput.value = "";
      } else {
        elModelSelect.value = CUSTOM_MODEL_VALUE;
        elCustomModelInput.value = preferredModel;
      }
    } else if (preset.models.length > 0) {
      elModelSelect.value = preset.models[0].value;
      elCustomModelInput.value = "";
    }
    syncCustomModelVisibility();
  }

  function saveConfig() {
    const cfg = {
      provider: elProvider.value,
      baseUrl: elBaseUrl.value.trim(),
      modelName: getActiveModelName(),
      apiKey: elApiKey.value.trim(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // ignore storage quota
    }
  }

  function applyProviderPreset(provider, preserveCustom) {
    const preset = PROVIDER_PRESETS[provider] || PROVIDER_PRESETS.gemini;
    elBaseUrlGroup.style.display = preset.showBaseUrl ? "block" : "none";
    elModelHint.textContent = preset.hint;
    if (!preserveCustom) {
      elBaseUrl.value = preset.baseUrl;
      populateModelOptions(provider, null);
    }
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        applyProviderPreset("gemini", false);
        return;
      }
      const cfg = JSON.parse(raw);
      const provider = PROVIDER_PRESETS[cfg.provider] ? cfg.provider : "gemini";
      elProvider.value = provider;
      applyProviderPreset(provider, true);
      elBaseUrl.value = cfg.baseUrl || (PROVIDER_PRESETS[provider]?.baseUrl ?? "");
      populateModelOptions(provider, cfg.modelName || null);
      elApiKey.value = cfg.apiKey || "";
    } catch {
      applyProviderPreset("gemini", false);
    }
  }

  // Image compression (max 1600px, JPEG 0.85)
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("读取图片失败"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("图片格式无法解析"));
        img.onload = () => {
          const maxDim = 1600;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
          const base64 = dataUrl.split(",")[1];
          resolve({
            id: Math.random().toString(36).slice(2),
            name: file.name || "pasted-image.jpg",
            mimeType: "image/jpeg",
            base64,
            dataUrl,
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderThumbs() {
    elThumbs.innerHTML = uploadedImages
      .map(
        (img) => `
        <div class="thumb-item">
          <img src="${img.dataUrl}" alt="${escapeHtml(img.name)}" />
          <button type="button" class="thumb-remove" data-id="${img.id}" title="移除">×</button>
        </div>`
      )
      .join("");
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    for (const file of files) {
      if (uploadedImages.length >= 3) {
        setStatus("error", "最多上传 3 张图片，如需更换请先删除已有图片。");
        break;
      }
      try {
        const item = await compressImage(file);
        uploadedImages.push(item);
      } catch (err) {
        setStatus("error", err.message);
      }
    }
    renderThumbs();
  }

  // Extract JSON safely from LLM text
  function extractJson(rawText) {
    const cleaned = String(rawText || "").trim();
    const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenceMatch ? fenceMatch[1].trim() : cleaned;
    const firstBrace = candidate.indexOf("{");
    const lastBrace = candidate.lastIndexOf("}");
    if (firstBrace === -1 || lastBrace === -1) {
      throw new Error("模型未返回有效 JSON，请更换支持视觉与结构化输出的模型重试。");
    }
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
  }

  function buildUserTextPrompt() {
    const levelInstruction =
      selectedLevel === "auto"
        ? "请自动判断是大学英语四级（CET-4）还是六级（CET-6）真题。"
        : `请严格按【${selectedLevel}】标准进行批改与排版。`;
    const parts = [levelInstruction];
    if (elCnPrompt.value.trim()) {
      parts.push("【用户补充的中文真题原文】\n" + elCnPrompt.value.trim());
    }
    if (elEnDraft.value.trim()) {
      parts.push("【用户补充的英文草稿】\n" + elEnDraft.value.trim());
    }
    if (uploadedImages.length > 0) {
      parts.push(`用户共上传了 ${uploadedImages.length} 张图片，请仔细识别图片中的真题原文与手写英文译文。`);
    }
    parts.push("请严格按照系统提示的 JSON 结构输出完整精批结果。");
    return parts.join("\n\n");
  }

  async function callGemini(apiKey, model, userText) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const parts = [{ text: userText }];
    for (const img of uploadedImages) {
      parts.push({
        inline_data: {
          mime_type: img.mimeType,
          data: img.base64,
        },
      });
    }

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts }],
        generationConfig: {
          temperature: 0.25,
          responseMimeType: "application/json",
        },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error?.message || `Gemini API 请求失败 (HTTP ${res.status})`);
    }
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    return extractJson(text);
  }

  async function callOpenAICompatible(baseUrl, apiKey, model, userText) {
    const endpoint = baseUrl.replace(/\/+$/, "") + "/chat/completions";
    const content = [{ type: "text", text: userText }];
    for (const img of uploadedImages) {
      content.push({
        type: "image_url",
        image_url: { url: img.dataUrl },
      });
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.25,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content },
        ],
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error?.message || `API 请求失败 (HTTP ${res.status})`);
    }
    const text = data?.choices?.[0]?.message?.content || "";
    return extractJson(text);
  }

  // Render Grading Manual HTML
  function renderGradingHtml(d) {
    const dimsHtml = (d.scoring?.dimensions || [])
      .map(
        (row) => `
        <tr>
          <td class="dim-name">${escapeHtml(row.name)}</td>
          <td><strong>${escapeHtml(row.beforeScore)}</strong><br>${escapeHtml(row.beforeDesc)}</td>
          <td><strong>${escapeHtml(row.afterScore)}</strong><br>${escapeHtml(row.afterDesc)}</td>
          <td><strong>${escapeHtml(row.fullScore)}</strong><br>${escapeHtml(row.fullDesc)}</td>
        </tr>`
      )
      .join("");

    const sentencesHtml = (d.sentences || [])
      .map((s) => {
        const diags = (s.diagnostics || [])
          .map((item) => {
            const tag =
              item.type === "opt"
                ? '<span class="tag-opt">【地道优化点】</span>'
                : '<span class="tag-must">【必改扣分点】</span>';
            return `<li>${tag}${escapeHtml(item.text)}</li>`;
          })
          .join("");
        return `
        <div class="sentence-block">
          <h3 class="doc-sub">${escapeHtml(s.title)}</h3>
          <div class="cn-orig"><strong>【中文原句】</strong>${escapeHtml(s.cn)}</div>
          <div class="box-draft">${escapeHtml(s.draft)}</div>
          <ul class="diag-list">${diags}</ul>
          <div class="box-fixed"><span class="tag-fixed">【补词保留原句版】</span>${renderFixedWithHighlights(s.fixed)}</div>
        </div>`;
      })
      .join("");

    const redlinesHtml = (d.redlines || [])
      .map((r) => `<li>${escapeHtml(r)}</li>`)
      .join("");

    const techniquesHtml = (d.techniques || [])
      .map((t) => `<li>${escapeHtml(t)}</li>`)
      .join("");

    const vocabRowsHtml = (d.vocabGroups || [])
      .map((g) => {
        const items = g.items || [];
        return items
          .map(
            (it, idx) => `
            <tr>
              ${idx === 0 ? `<td class="dim-name" rowspan="${items.length}">${escapeHtml(g.category)}</td>` : ""}
              <td>${escapeHtml(it.cn)}</td>
              <td class="col-high">${escapeHtml(it.en)}</td>
            </tr>`
          )
          .join("");
      })
      .join("");

    const matrixRowsHtml = (d.matrix || [])
      .map(
        (m) => `
        <tr>
          <td class="dim-name">${escapeHtml(m.cn)}</td>
          <td class="col-high">${escapeHtml(m.high)}</td>
          <td class="col-safe">${escapeHtml(m.safe)}</td>
          <td>${escapeHtml(m.tip)}</td>
        </tr>`
      )
      .join("");

    return `
      <div class="doc-eyebrow">${escapeHtml(d.examLevelCn)}考试（${escapeHtml(d.examCode)}）手写习作专属精批 &amp; 14/15分满分指南</div>
      <h1 class="doc-title">“${escapeHtml(d.topicName)}”手写精批及 14/15 分全精析手册</h1>
      <div class="doc-meta">
        <span><strong>真题出处：</strong>${escapeHtml(d.sourceInfo)}</span>
        <span><strong>批改准则：</strong>尽可能补词纠偏、保留原句结构</span>
        <span><strong>目标档位：</strong>${escapeHtml(d.targetBand)}</span>
      </div>
      <hr class="doc-rule" />

      <h2 class="doc-sec">一、 真题原文与批改前后官方评分对比</h2>
      <div class="box-prompt">
        <div class="box-label">【真题原文】</div>
        <div>${escapeHtml(d.chinesePrompt)}</div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width:16%;">评估维度</th>
            <th style="width:28%;">批改前（手写原稿）</th>
            <th style="width:28%;">批改后（补词纠偏·保留原句版）</th>
            <th style="width:28%;">14-15分满分档（官方优秀标准）</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="dim-name">总体得分与档位</td>
            <td><div class="score-before">${escapeHtml(d.scoring?.totalBefore)}</div><div class="score-note">${escapeHtml(d.scoring?.totalBeforeNote)}</div></td>
            <td><div class="score-after">${escapeHtml(d.scoring?.totalAfter)}</div><div class="score-note">${escapeHtml(d.scoring?.totalAfterNote)}</div></td>
            <td><div class="score-full">${escapeHtml(d.scoring?.totalFull)}</div><div class="score-note">${escapeHtml(d.scoring?.totalFullNote)}</div></td>
          </tr>
          ${dimsHtml}
        </tbody>
      </table>

      <div class="box-summary">
        <div class="box-label">${escapeHtml(d.summaryTitle)}</div>
        <div>${escapeHtml(d.summaryBody)}</div>
      </div>

      <h2 class="doc-sec">二、 手写习作逐句精批（严格贯彻“尽可能补词、不改原句子结构”）</h2>
      ${sentencesHtml}

      <h3 class="doc-sub">${escapeHtml(d.fullFixedTitle)}</h3>
      <div class="box-fixed">${escapeHtml(d.fullFixedPassage)}</div>

      <div class="box-redline">
        <div class="box-label">${escapeHtml(d.redlineTitle)}</div>
        <ol>${redlinesHtml}</ol>
      </div>

      <h2 class="doc-sec">三、 ${escapeHtml(d.examShort)} 14–15 分满分档范文与逐句精析</h2>
      <h3 class="doc-sub">3.1 满分典范译文（14–15分标准版）</h3>
      <div class="box-model">${escapeHtml(d.modelStandard)}</div>

      <h3 class="doc-sub">3.2 备选地道高分版本（14–15分进阶版）</h3>
      <div class="box-model">${escapeHtml(d.modelAdvanced)}</div>

      <h3 class="doc-sub">3.3 满分译文核心得分技巧拆解</h3>
      <ul class="diag-list">${techniquesHtml}</ul>

      <h2 class="doc-sec">四、 本篇可复用${escapeHtml(d.examShort)}核心高频词库（分类沉淀）</h2>
      <p style="font-size:9.3pt;margin:0 0 6px 0;">${escapeHtml(d.vocabIntro)}</p>
      <table>
        <thead>
          <tr>
            <th style="width:20%;">常考主题维度</th>
            <th style="width:28%;">中文高频表达</th>
            <th style="width:52%;">14–15分 可直接复用英文黄金词块</th>
          </tr>
        </thead>
        <tbody>${vocabRowsHtml}</tbody>
      </table>

      <h2 class="doc-sec">五、 “提分升维 vs 降阶保底”双向同义替换矩阵（防留白秘籍）</h2>
      <p style="font-size:9.3pt;margin:0 0 6px 0;">${escapeHtml(d.matrixIntro)}</p>
      <table>
        <thead>
          <tr>
            <th style="width:15%;">原文核心词</th>
            <th style="width:27%;">14–15分 高阶高频词（提分升维）</th>
            <th style="width:28%;">10–12分 低级词汇/短语替代（安全保底）</th>
            <th style="width:30%;">考场防留白与避坑指南</th>
          </tr>
        </thead>
        <tbody>${matrixRowsHtml}</tbody>
      </table>
    `;
  }

  // Render Dictation Workbook HTML (Blank area + Page-broken Answer Key)
  function renderDictationHtml(d) {
    const wrongWords = d.dictationWrongWords || [];
    const matrix = d.matrix || [];

    const part1Blank = wrongWords
      .map(
        (w, i) => `
        <tr>
          <td>${String(i + 1).padStart(2, "0")}</td>
          <td>${escapeHtml(w.cn)}</td>
          <td class="wrong-hint">${escapeHtml(w.wrongHint)}</td>
          <td><div class="write-line"></div></td>
        </tr>`
      )
      .join("");

    const part2Blank = matrix
      .map(
        (m, i) => `
        <tr>
          <td>${String(i + 1).padStart(2, "0")}</td>
          <td>${escapeHtml(m.cn)}</td>
          <td><div class="write-line"></div></td>
          <td><div class="write-line"></div></td>
        </tr>`
      )
      .join("");

    const part1Ans = wrongWords
      .map(
        (w, i) => `
        <tr>
          <td>${String(i + 1).padStart(2, "0")}</td>
          <td>${escapeHtml(w.cn)}</td>
          <td class="col-high">${escapeHtml(w.answer)}</td>
        </tr>`
      )
      .join("");

    const part2Ans = matrix
      .map(
        (m, i) => `
        <tr>
          <td>${String(i + 1).padStart(2, "0")}</td>
          <td>${escapeHtml(m.cn)}</td>
          <td class="col-high">${escapeHtml(m.high)}</td>
          <td class="col-safe">${escapeHtml(m.safe)}</td>
        </tr>`
      )
      .join("");

    return `
      <div class="doc-eyebrow">${escapeHtml(d.examLevelCn)}（${escapeHtml(d.examCode)}）翻译备考专用 · 可直接打印或平板手写默写</div>
      <h1 class="doc-title">“${escapeHtml(d.topicName)}”错词与高频词默写本（附标准答案）</h1>
      <div class="doc-meta">
        <span><strong>覆盖真题：</strong>${escapeHtml(d.sourceInfo)}</span>
        <span><strong>使用说明：</strong>前半部分为纯默写区，后半部分为独立分页核对答案页</span>
      </div>
      <hr class="doc-rule" />

      <div class="box-prompt">
        <strong>默写建议：</strong>先完成第一部分“错词与形近词清零”，再完成第二部分“高阶词 + 保底词双轨默写”。全部手写完成后再翻到下一页核对答案。
      </div>

      <h2 class="doc-sec">第一部分：本篇错词与易混形近词清零默写（共 ${wrongWords.length} 题）</h2>
      <table>
        <thead>
          <tr>
            <th style="width:8%;">序号</th>
            <th style="width:22%;">中文意思</th>
            <th style="width:30%;">曾写错词 / 留白警示</th>
            <th style="width:40%;">英文默写区（请手写拼写）</th>
          </tr>
        </thead>
        <tbody>${part1Blank || '<tr><td colspan="4">暂无错词记录</td></tr>'}</tbody>
      </table>

      <h2 class="doc-sec">第二部分：${escapeHtml(d.examShort)}高频词块与保底替换默写（共 ${matrix.length} 组）</h2>
      <table>
        <thead>
          <tr>
            <th style="width:8%;">序号</th>
            <th style="width:24%;">中文高频表达</th>
            <th style="width:34%;">14–15分 高阶表达默写</th>
            <th style="width:34%;">10–12分 保底替代默写</th>
          </tr>
        </thead>
        <tbody>${part2Blank}</tbody>
      </table>

      <div class="answer-page-break">
        <h2 class="doc-sec" style="margin-top:0;">第三部分：标准答案与自查核对页（Answer Key）</h2>
        <p style="font-size:9.2pt;margin:0 0 8px 0;">默写完成后再翻至此页核对。红笔圈出未写对的词汇，次日复写一遍巩固。</p>

        <h3 class="doc-sub">3.1 第一部分参考答案（错词与形近词）</h3>
        <table>
          <thead>
            <tr>
              <th style="width:10%;">序号</th>
              <th style="width:30%;">中文</th>
              <th style="width:60%;">标准答案</th>
            </tr>
          </thead>
          <tbody>${part1Ans}</tbody>
        </table>

        <h3 class="doc-sub">3.2 第二部分参考答案（高阶词与保底词对照）</h3>
        <table>
          <thead>
            <tr>
              <th style="width:8%;">序号</th>
              <th style="width:24%;">中文高频表达</th>
              <th style="width:36%;">14–15分 高阶表达答案</th>
              <th style="width:32%;">10–12分 保底替代答案</th>
            </tr>
          </thead>
          <tbody>${part2Ans}</tbody>
        </table>
      </div>
    `;
  }

  function updateDocumentView() {
    if (!currentResult) return;
    elTabGrading.disabled = false;
    elTabDictation.disabled = false;
    elBtnPrintPdf.disabled = false;
    elBtnDownloadHtml.disabled = false;

    elTabGrading.classList.toggle("active", activeView === "grading");
    elTabDictation.classList.toggle("active", activeView === "dictation");

    if (activeView === "grading") {
      elPaper.innerHTML = renderGradingHtml(currentResult);
      elDictationPrompt.classList.add("show");
    } else {
      elPaper.innerHTML = renderDictationHtml(currentResult);
      elDictationPrompt.classList.remove("show");
    }
  }

  function getExportFilename(ext) {
    if (!currentResult) return `四六级翻译精批.${ext}`;
    const safeTopic = String(currentResult.topicName || "翻译精批").replace(/[\\/:*?"<>|]/g, "_");
    const suffix = activeView === "grading" ? "手写精批与14分精析" : "错词与高频词默写本(附答案)";
    return `${currentResult.examCode || "CET"}_${safeTopic}_${suffix}.${ext}`;
  }

  function exportStandaloneHtml() {
    if (!currentResult) return;
    const cssText = Array.from(document.styleSheets)
      .map((sheet) => {
        try {
          return Array.from(sheet.cssRules).map((r) => r.cssText).join("\n");
        } catch {
          return "";
        }
      })
      .join("\n");

    const title = getExportFilename("html").replace(/\.html$/, "");
    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(title)}</title>
<style>${cssText}
body { background: #fff; padding: 16px; }
.paper { box-shadow: none; margin: 0 auto; }
</style>
</head>
<body>
<article class="paper">${elPaper.innerHTML}</article>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = getExportFilename("html");
    a.click();
    URL.revokeObjectURL(url);
  }

  // Events
  elLevelSelector.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-level]");
    if (!btn) return;
    selectedLevel = btn.dataset.level;
    elLevelSelector.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
  });

  elProvider.addEventListener("change", () => {
    applyProviderPreset(elProvider.value, false);
    saveConfig();
  });
  elModelSelect.addEventListener("change", () => {
    syncCustomModelVisibility();
    saveConfig();
  });
  [elBaseUrl, elCustomModelInput, elApiKey].forEach((el) => el.addEventListener("change", saveConfig));

  elDropzone.addEventListener("click", () => elFileInput.click());
  elDropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    elDropzone.classList.add("dragover");
  });
  elDropzone.addEventListener("dragleave", () => elDropzone.classList.remove("dragover"));
  elDropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    elDropzone.classList.remove("dragover");
    addFiles(e.dataTransfer.files);
  });
  elFileInput.addEventListener("change", () => {
    addFiles(elFileInput.files);
    elFileInput.value = "";
  });

  window.addEventListener("paste", (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const files = [];
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    }
    if (files.length) addFiles(files);
  });

  elThumbs.addEventListener("click", (e) => {
    const btn = e.target.closest(".thumb-remove");
    if (!btn) return;
    uploadedImages = uploadedImages.filter((img) => img.id !== btn.dataset.id);
    renderThumbs();
  });

  elBtnGrade.addEventListener("click", async () => {
    const apiKey = elApiKey.value.trim();
    const model = getActiveModelName();
    const provider = elProvider.value;
    const baseUrl = elBaseUrl.value.trim();

    if (!uploadedImages.length && !elCnPrompt.value.trim() && !elEnDraft.value.trim()) {
      setStatus("error", "请先上传手写/真题图片，或输入真题与英文草稿。");
      return;
    }
    if (!apiKey) {
      setStatus("error", "请先填入所选服务商的 API Key（也可点击顶部“载入演示样例”先体验）。");
      return;
    }
    if (!model) {
      setStatus("error", "请填写模型名称。");
      return;
    }
    saveConfig();

    elBtnGrade.disabled = true;
    setStatus("loading", "正在调用视觉大模型识别手写内容并按四/六级官方标准精批，通常需 15–35 秒...");

    try {
      const userText = buildUserTextPrompt();
      const result =
        provider === "gemini"
          ? await callGemini(apiKey, model, userText)
          : await callOpenAICompatible(baseUrl, apiKey, model, userText);

      currentResult = result;
      activeView = "grading";
      updateDocumentView();
      setStatus("ok", "精批完成！点击右侧“导出 / 另存为 PDF”即可保存高清 A4 PDF（目标打印机选“另存为 PDF”）。");
    } catch (err) {
      setStatus("error", `批改失败：${err.message}`);
    } finally {
      elBtnGrade.disabled = false;
    }
  });

  function loadDemo() {
    currentResult = DEMO_DATA;
    activeView = "grading";
    updateDocumentView();
    setStatus("ok", "已载入完整演示样例，可体验精批排版、一键生成默写本与导出 PDF。");
  }

  elBtnDemo.addEventListener("click", loadDemo);
  if (elBtnDemoInline) elBtnDemoInline.addEventListener("click", loadDemo);

  elTabGrading.addEventListener("click", () => {
    activeView = "grading";
    updateDocumentView();
  });

  elTabDictation.addEventListener("click", () => {
    activeView = "dictation";
    updateDocumentView();
  });

  elBtnGenDictation.addEventListener("click", () => {
    activeView = "dictation";
    updateDocumentView();
  });

  elBtnPrintPdf.addEventListener("click", () => {
    if (!currentResult) return;
    const prevTitle = document.title;
    document.title = getExportFilename("pdf").replace(/\.pdf$/, "");
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  });

  elBtnDownloadHtml.addEventListener("click", exportStandaloneHtml);

  loadConfig();
})();
