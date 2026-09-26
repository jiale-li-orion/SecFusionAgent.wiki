window.SECFUSION_EXAMPLES = [
  {
    "id": "huggingface-agent-intrusion",
    "path": "incident_signal",
    "featured": true,
    "sampleKind": "真实安全事件",
    "title": "OpenAI × Hugging Face · 2026 自主 Agent 入侵事件",
    "status": "贯穿案例 · 从监测到研判",
    "summary": "OpenAI × Hugging Face 事件作为贯穿案例，完整展示一条安全情报如何从日常监测进入系统，经过证据保存、对象归一、多源关联和调查补证，最后形成带来源的事件研判，并在后续公告和修复出现时持续更新。",
    "identity": [
      "OpenAI × Hugging Face 事件",
      "JFrog Artifactory",
      "Hugging Face Dataset Server",
      "CVE-2026-65617",
      "CVE-2026-65923",
      "CVE-2026-66018"
    ],
    "sourceFacts": [
      [
        "一手事件材料",
        "OpenAI 官方复盘与技术报告、Hugging Face 事故披露与技术时间线共同描述事件过程、影响和响应。"
      ],
      [
        "安全社区与技术博客",
        "BleepingComputer、SecurityWeek 等快讯源用于发现和跟进；METR / Redwood 独立调查与第三方技术分析补充外部视角。"
      ],
      [
        "JFrog 漏洞披露",
        "JFrog 后续公开了由 OpenAI 研究者报告的多项 Artifactory 漏洞：CVE-2026-65617（CVSS 8.8 / CWE-502）、CVE-2026-65923（CVSS 6.8 / CWE-918）、CVE-2026-66018（CVSS 6.5 / CWE-200）。这些条目用于补充产品、版本、评分、弱点和修复信息。"
      ],
      [
        "Hugging Face 技术入口",
        "Hugging Face 技术时间线公开了 HDF5 文件读取与 Jinja2 模板注入两类入口，后者可在生产转换 Worker 中执行任意 Python；这些材料提供公开技术复现和修复依据。"
      ],
      [
        "受影响资产与基础设施",
        "公开材料涉及 Artifactory、联网执行环境、Hugging Face Dataset Server、生产数据集 Worker 与 Kubernetes 集群；OpenAI 报告确认 41 个生产数据集 Worker 上出现代码执行。"
      ],
      [
        "修复与响应",
        "Hugging Face 公开了关闭入口、收紧云元数据访问、轮换凭据和重建核心基础设施等措施；JFrog、GitHub 与项目仓库继续提供版本和代码层修复信息。"
      ]
    ],
    "checks": [
      "新闻、厂商复盘、受影响项目说明和 GitHub 修复对象承担不同事实责任，来源不能混成一段摘要。",
      "事件中的组织、模型、组件、漏洞、PR、Commit 和响应动作分别识别，再通过明确证据建立关系。",
      "调查阶段只围绕尚未确认的问题继续找材料，已经确认的事实不重复搜索。",
      "最终结论必须带来源；新公告和修复出现后更新原事件，而不是重新生成一条孤立记录。"
    ],
    "links": [
      [
        "OpenAI 官方复盘",
        "https://openai.com/zh-Hans-CN/index/hugging-face-incident-and-the-road-ahead/"
      ],
      [
        "OpenAI Technical Report",
        "https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf"
      ],
      [
        "Hugging Face 技术时间线",
        "https://huggingface.co/blog/agent-intrusion-technical-timeline"
      ],
      [
        "JFrog Security Advisories",
        "https://docs.jfrog.com/releases/docs/jfrog-security-advisories"
      ],
      [
        "METR / Redwood 独立调查",
        "https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/"
      ],
      [
        "Dataset Viewer GitHub",
        "https://github.com/huggingface/dataset-viewer/commits/main/"
      ],
      [
        "第三方技术分析",
        "https://www.hacktron.ai/blog/here-is-how-openai-model-hacked-huggingface"
      ]
    ],
    "pathLabel": "完整情报处理链",
    "flowSummary": "监测发现 → 证据与规范化 → 富化与关联 → 调查上下文 → Agent 补证 → 研判分析 → 持续更新。",
    "stages": [
      {
        "id": "monitor",
        "title": "持续监测",
        "description": "从已经接入的厂商页面和安全快讯中发现与 OpenAI / Hugging Face 相关的新事件材料。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "OpenAI Research / Security / System Cards、BleepingComputer、SecurityWeek 等现有来源。",
        "process": "识别组织、产品、时间和事件关键词，保留原始链接、发布时间和上游来源。",
        "output": "一组与同一事件可能相关的初始信号。",
        "failure": "某个来源暂时不可达时只影响该来源；共享同一上游的转载不会被当成多个独立事实。",
        "payload": {},
        "note": ""
      },
      {
        "id": "evidence",
        "title": "证据与规范化",
        "description": "保存 OpenAI 与 Hugging Face 一手材料的具体版本，并把正文中的关键对象整理成统一记录。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "OpenAI 官方复盘与技术报告、Hugging Face 事故报告和技术时间线。",
        "process": "保存原文和版本；识别 OpenAI、Hugging Face、ExploitGym、Artifactory、Dataset Server、相关漏洞与开发对象，并保留每条事实对应的来源。",
        "output": "可回溯的一手证据，以及统一的组织、组件、漏洞和开发对象。",
        "failure": "来源后续修改时追加新版本；无法在原文中定位的内容不作为已确认事实。",
        "payload": {},
        "note": ""
      },
      {
        "id": "enrich",
        "title": "富化与关联",
        "description": "把事件材料与漏洞公告、GitHub 修复对象和其他独立来源连接起来，形成完整的事件关系。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "一手事件材料、CVE / GHSA、GitHub PR / Commit / Release、安全媒体、独立调查与受影响基础设施信息。",
        "process": "围绕事件中的组件继续查询厂商漏洞公告、GitHub Advisory、CVE、CVSS、CWE、受影响版本和修复；同时关联 Hugging Face 公布的技术入口、受影响基础设施、GitHub 修复对象和独立调查。",
        "output": "CVE / CVSS / CWE、版本与修复、公开技术复现、受影响组件与基础设施、修复对象、独立研究、攻击与响应时间线。",
        "failure": "没有明确引用时不猜测修复关系；时间或影响范围冲突时保留各自来源。",
        "payload": {},
        "note": ""
      },
      {
        "id": "context",
        "title": "建立调查上下文",
        "description": "把当前材料整理成“已经确认什么、哪里存在冲突、还缺什么证据”。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "已经归并的事件、时间线、技术对象和来源。",
        "process": "把问题拆成可检查的事实项：哪些步骤已由一手来源确认、哪些漏洞属于主链或关联活动、影响了哪些资产、修复是否落地、哪些技术细节仍缺证据。",
        "output": "一份带证据的调查状态：已确认事实、来源差异、未知项和待补证问题。",
        "failure": "证据不足时保持未知，不用模型猜测把空白补成事实。",
        "payload": {},
        "note": ""
      },
      {
        "id": "agent",
        "title": "Agent 调查",
        "description": "Agent 只围绕调查上下文里的缺口继续寻找证据，而不是重新漫无目的搜索整个事件。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "例如：哪些漏洞进入主攻击链？哪些只是关联活动？41 个 Worker 的影响范围后来是否变化？修复 PR / Commit 是否进入发布版本？有没有新的厂商公告或独立分析？",
        "process": "根据问题选择厂商页面、受影响项目复盘、GitHub、漏洞库、研究报告或安全快讯继续查询；新材料重新进入证据保存和关联流程。",
        "output": "新增的一手证据、修复对象、时间点或明确的“仍未确认”。",
        "failure": "没有找到可靠证据时返回未确认，不把搜索结果数量当成事实强度。",
        "payload": {},
        "note": ""
      },
      {
        "id": "analysis",
        "title": "研判分析",
        "description": "在调查状态已经足够完整后，整理事件结论、攻击路径、影响和修复进展。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "已确认事实、来源差异、时间线、技术关系和仍未解决的问题。",
        "process": "按证据强度组织结论，把事实、推断和未知项分开，并为关键结论保留来源。",
        "output": "带来源的事件摘要、攻击链、关联漏洞、受影响资产、修复状态、仍未确认的问题与后续关注点。",
        "failure": "证据不够时保留限制说明和未知项，不为了给出完整故事而补齐缺失环节。",
        "payload": {},
        "note": ""
      },
      {
        "id": "watch",
        "title": "持续更新",
        "description": "后续公告、补丁、复盘和新的独立证据继续进入原事件。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "OpenAI / Hugging Face 后续材料、GitHub 新修复、漏洞源更新和新的安全报道。",
        "process": "判断新材料是否改变已有事实、修复状态或影响范围；有变化时更新对应部分并保留历史。",
        "output": "持续演进的事件记录，而不是停在第一次报道时的静态页面。",
        "failure": "没有实质变化时不重复生成新的事件结论。",
        "payload": {},
        "note": ""
      }
    ],
    "coverageGroups": [
      {
        "title": "情报监测",
        "items": [
          "厂商公告",
          "受影响项目复盘",
          "安全快讯",
          "技术博客",
          "GitHub",
          "漏洞数据库",
          "独立调查"
        ]
      },
      {
        "title": "情报富化",
        "items": [
          "CVE",
          "CVSS",
          "CWE",
          "受影响组件",
          "版本信息",
          "利用状态",
          "PoC / 技术复现",
          "修复对象",
          "互联网资产 / 基础设施",
          "研究报告",
          "事件时间线"
        ]
      },
      {
        "title": "调查与问答",
        "items": [
          "已确认事实",
          "来源差异",
          "未知项",
          "证据缺口",
          "Agent 补证",
          "研判分析",
          "攻击链",
          "影响范围",
          "修复进展",
          "引用",
          "复杂安全问答"
        ]
      }
    ]
  },
  {
    "id": "vllm-cve",
    "path": "hot_window",
    "title": "CVE-2026-48746 · vLLM OpenAI API 认证绕过",
    "status": "多来源漏洞记录",
    "summary": "CVE-2026-48746 是一个真实的 vLLM 高危漏洞。系统从漏洞源发现它，再用 OSV、GitHub Advisory 和代码仓库补充受影响版本、修复版本与修复 PR；不同来源的结果分别保留。",
    "identity": [
      "CVE-2026-48746",
      "GHSA-94f4-hr76-p5j6",
      "pkg:pypi/vllm"
    ],
    "sourceFacts": [
      [
        "GitHub Advisory（本次实时查询）",
        "GHSA-94f4-hr76-p5j6，Critical；pip 包 vllm 的受影响范围为 >= 0.3.0 且 < 0.22.0，首个修复版本为 0.22.0；CWE-444、CWE-501。"
      ],
      [
        "OSV（本次实时查询）",
        "CVE-2026-48746 同时关联 GHSA-94f4-hr76-p5j6 与 PYSEC-2026-226；OSV 给出 Git 引入提交 1af090b57d0e… 与修复提交 0b3ba88f1659…，并持续更新受影响版本列表。"
      ],
      [
        "CISA KEV（本次实时查询）",
        "截至 2026-09-26 本次查询，CISA KEV 返回 0 条匹配；这表示当前 KEV 目录未收录该 CVE，不等同于“没有现实利用”。"
      ],
      [
        "vLLM 代码仓库",
        "GitHub Advisory 明确引用 vllm-project/vllm PR #43426，修复关系来自公开安全公告与开发对象的显式引用。"
      ]
    ],
    "checks": [
      "CVE、GHSA、PYSEC、PyPI 软件包和 GitHub 仓库需要归并到同一漏洞记录。",
      "OSV 与 GitHub Advisory 都给出版本和修复信息，但来源仍分别保留，不能互相覆盖。",
      "CISA KEV 的“未收录”只表示当前目录状态，不应被解释成“未被利用”。",
      "修复 PR 必须由公告中的明确引用建立关系，不根据文本相似度猜测。"
    ],
    "links": [
      [
        "GitHub Advisory",
        "https://github.com/advisories/GHSA-94f4-hr76-p5j6"
      ],
      [
        "OSV",
        "https://osv.dev/vulnerability/GHSA-94f4-hr76-p5j6"
      ],
      [
        "NVD",
        "https://nvd.nist.gov/vuln/detail/CVE-2026-48746"
      ],
      [
        "vLLM PR #43426",
        "https://github.com/vllm-project/vllm/pull/43426"
      ]
    ],
    "stages": [
      {
        "id": "discover",
        "title": "发现漏洞",
        "description": "从日常漏洞监测中发现 CVE-2026-48746 的新增或更新。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "NVD 等漏洞来源中的 CVE-2026-48746。",
        "process": "记录 CVE 标识、来源、更新时间和原始链接。",
        "output": "一条待补全的漏洞记录。",
        "failure": "单个来源暂时不可达时保留已有状态，后续继续更新。",
        "payload": {},
        "note": ""
      },
      {
        "id": "preserve",
        "title": "保存来源证据",
        "description": "把本次看到的具体来源版本保存下来，后续字段都能回到原始材料。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "漏洞源返回的当前记录。",
        "process": "保存原始内容、来源版本和采集时间。",
        "output": "可回溯的漏洞证据。",
        "failure": "来源更新时追加新版本，不覆盖历史。",
        "payload": {},
        "note": ""
      },
      {
        "id": "enrich",
        "title": "补充其他漏洞来源",
        "description": "围绕同一个 CVE 查询 OSV、GitHub Advisory 和 CISA KEV。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "CVE-2026-48746。",
        "process": "OSV 补充别名、Git 历史和版本范围；GitHub Advisory 补充严重度、CWE、受影响版本和修复引用；CISA KEV 提供当前目录收录状态。",
        "output": "受影响版本 >=0.3.0,<0.22.0，修复版本 0.22.0，GHSA / PYSEC 标识，CWE-444 / CWE-501。",
        "failure": "某个来源没有记录时只保留“当前未返回结果”，不把空结果解释成否定事实。",
        "payload": {},
        "note": ""
      },
      {
        "id": "repair",
        "title": "关联修复代码",
        "description": "根据安全公告中的明确引用，把漏洞连接到 vLLM 的修复 PR。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "GitHub Advisory 中对 PR #43426 的引用。",
        "process": "读取 PR、相关提交和发布信息，并保留明确的引用关系。",
        "output": "CVE-2026-48746 → PR #43426 → 修复版本 0.22.0。",
        "failure": "没有明确引用时不根据文本相似度猜测修复关系。",
        "payload": {},
        "note": ""
      },
      {
        "id": "current",
        "title": "形成当前漏洞记录",
        "description": "把多个来源的当前结果整理成面向查询的漏洞状态。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "漏洞身份、版本范围、严重度、修复和来源记录。",
        "process": "保留各来源差异，并选择当前可用信息展示。",
        "output": "漏洞摘要、受影响版本、修复版本、相关公告和修复代码。",
        "failure": "新来源或新版本到来时更新当前状态，同时保留历史。",
        "payload": {},
        "note": ""
      }
    ],
    "pathLabel": "漏洞处理",
    "flowSummary": "发现漏洞 → 保存来源版本 → 查询其他漏洞源 → 关联修复 PR → 形成当前漏洞记录。",
    "sampleKind": "真实漏洞案例"
  },
  {
    "id": "vllm-pr",
    "path": "selective_index",
    "title": "vllm-project/vllm · PR #43426",
    "status": "真实修复对象",
    "summary": "PR #43426 是 CVE-2026-48746 的真实修复 PR。系统把仓库、PR、提交和发布版本作为独立开发对象保存，再通过安全公告中的明确引用把它们连接到漏洞。",
    "identity": [
      "repo:vllm-project/vllm",
      "pull_request:43426",
      "GHSA-94f4-hr76-p5j6"
    ],
    "sourceFacts": [
      [
        "代码仓库",
        "vllm-project/vllm 已进入重点仓库清单。"
      ],
      [
        "修复 PR",
        "PR #43426 于 2026-05-22 合并，并明确引用 GHSA-94f4-hr76-p5j6。"
      ],
      [
        "处理边界",
        "公开 PR 用于说明开发对象关系；具体运行实例是否已采集该对象，以实际采集记录为准。"
      ]
    ],
    "checks": [
      "PR、Commit、Release 都使用 GitHub 自身稳定标识，不依赖标题文本。",
      "漏洞与 PR 的关系来自安全公告中的明确引用。",
      "后续 Release 变化继续追加，不覆盖历史开发对象。"
    ],
    "links": [
      [
        "vLLM repository",
        "https://github.com/vllm-project/vllm"
      ],
      [
        "vLLM PR #43426",
        "https://github.com/vllm-project/vllm/pull/43426"
      ],
      [
        "vLLM Security Advisory",
        "https://github.com/vllm-project/vllm/security/advisories/GHSA-94f4-hr76-p5j6"
      ]
    ],
    "stages": [
      {
        "id": "reference",
        "title": "发现修复引用",
        "description": "从漏洞公告中识别指向 vLLM PR #43426 的明确链接。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "GHSA-94f4-hr76-p5j6 中的 GitHub PR 引用。",
        "process": "确认仓库、PR 编号和引用来源。",
        "output": "待跟踪的修复 PR。",
        "failure": "只有模糊文字、没有明确开发对象链接时不建立关系。",
        "payload": {},
        "note": ""
      },
      {
        "id": "fetch",
        "title": "读取开发对象",
        "description": "读取 PR、相关提交和仓库信息。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "vllm-project/vllm PR #43426。",
        "process": "保存 PR 编号、状态、提交标识和仓库身份。",
        "output": "可单独查询的 PR 与 Commit。",
        "failure": "对象暂时不可达时保留已有引用，后续重试。",
        "payload": {},
        "note": ""
      },
      {
        "id": "relate",
        "title": "连接漏洞与修复",
        "description": "用公告中的明确证据建立漏洞到 PR / Commit 的关系。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "漏洞公告与 GitHub 开发对象。",
        "process": "只建立能够被来源直接支持的关系。",
        "output": "CVE-2026-48746 与 PR #43426 的修复关系。",
        "failure": "不根据代码或标题相似度自行猜测。",
        "payload": {},
        "note": ""
      },
      {
        "id": "release",
        "title": "跟踪发布版本",
        "description": "继续跟踪修复提交进入哪个发布版本。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "修复提交和后续 Release。",
        "process": "连接 Commit 与 Release，并保留发布时间。",
        "output": "从漏洞到 PR、Commit、Release 的开发链路。",
        "failure": "发布尚未出现时保持未确认，不提前写入版本。",
        "payload": {},
        "note": ""
      }
    ],
    "pathLabel": "代码修复跟踪",
    "flowSummary": "发现修复引用 → 读取 PR 与提交 → 建立漏洞到代码的明确关系 → 跟踪进入哪个发布版本。",
    "sampleKind": "真实开发对象案例"
  },
  {
    "id": "skillsecurer",
    "path": "durable_managed",
    "title": "arXiv:2609.14079 · SkillSecurer",
    "status": "真实研究论文",
    "summary": "SkillSecurer 是一篇真实公开论文。系统保存论文版本和原文，把正文切分为可检索段落，再让后续漏洞或事件调查能够引用具体论文内容。",
    "identity": [
      "arXiv:2609.14079",
      "ResearchWork",
      "DocumentRevision"
    ],
    "sourceFacts": [
      [
        "论文题目",
        "SkillSecurer: Detecting and Patching Prompt-Injection Vulnerabilities in AI Agent Skills"
      ],
      [
        "作者",
        "Donato Mecca, Alberto Verna, Youness Bouchari, Nikhil Jha, Marco Mellia"
      ],
      [
        "证据语义",
        "论文实验结论保留为有原文支撑的研究候选，不因为采集成功就自动成为已确认事实。"
      ]
    ],
    "checks": [
      "论文版本更新时追加新版本，不覆盖旧 PDF。",
      "研究结论必须能回到具体页码或正文片段。",
      "模型整理出的结论如果找不到原文依据，不作为已确认事实。"
    ],
    "links": [
      [
        "arXiv",
        "https://arxiv.org/abs/2609.14079"
      ]
    ],
    "stages": [
      {
        "id": "discover",
        "title": "发现论文",
        "description": "从论文来源发现 SkillSecurer 的公开记录。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "论文标题、作者、公开页面和版本信息。",
        "process": "确认论文身份和正式公开链接。",
        "output": "待归档的研究资料。",
        "failure": "不同站点的转载不会被当成多篇论文。",
        "payload": {},
        "note": ""
      },
      {
        "id": "preserve",
        "title": "保存论文版本",
        "description": "保存 PDF 或正式正文，以及对应版本和发布时间。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "论文原文。",
        "process": "保存原文件、来源链接和版本信息。",
        "output": "可回溯的论文版本。",
        "failure": "新版本出现时追加，不覆盖旧版本。",
        "payload": {},
        "note": ""
      },
      {
        "id": "parse",
        "title": "解析论文正文",
        "description": "按章节和页面拆分正文，并保留原文位置。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "已保存的论文 PDF / 正文。",
        "process": "提取标题、摘要、章节和正文片段。",
        "output": "带页码和章节位置的可检索文本。",
        "failure": "解析失败的页面保留原文件，等待后续重新处理。",
        "payload": {},
        "note": ""
      },
      {
        "id": "index",
        "title": "建立研究检索",
        "description": "为正文建立全文检索，并在配置允许时补充语义检索。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "带原文位置的论文片段。",
        "process": "建立索引，并保留每个结果对应的论文位置。",
        "output": "可以按漏洞、攻击方法和防护主题检索的研究资料。",
        "failure": "语义检索不可用时仍可使用全文检索。",
        "payload": {},
        "note": ""
      },
      {
        "id": "use",
        "title": "在调查中引用",
        "description": "当漏洞或事件需要研究证据时，返回具体论文片段和引用。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "调查问题与论文检索结果。",
        "process": "只使用能够回到论文原文的内容。",
        "output": "带论文出处的研究证据。",
        "failure": "无法定位原文的模型总结不作为确认结论。",
        "payload": {},
        "note": ""
      }
    ],
    "pathLabel": "研究资料处理",
    "flowSummary": "发现论文 → 保存原文版本 → 解析正文 → 建立检索 → 在调查中引用具体段落。",
    "sampleKind": "真实研究案例"
  },
  {
    "id": "nist-ai-rmf",
    "path": "durable_managed",
    "sampleKind": "真实规范文档",
    "title": "NIST AI Risk Management Framework",
    "status": "官方规范来源 · 当前页面已实际抓取",
    "summary": "系统通过现有 NIST 来源适配器实际发现并抓取官方 AI Risk Management Framework 页面。当前官方页面说明 AI RMF 面向自愿使用，用于帮助组织把可信 AI 考量纳入 AI 产品、服务和系统的设计、开发、使用与评估。",
    "identity": [
      "NIST AI Risk Management Framework",
      "https://www.nist.gov/itl/ai-risk-management-framework"
    ],
    "sourceFacts": [
      [
        "官方页面",
        "NIST AI RMF 页面由 nist.gov 发布，当前来源适配器已成功发现并抓取。"
      ],
      [
        "框架定位",
        "官方页面明确说明 AI RMF intended for voluntary use，用于改进组织在 AI 产品、服务与系统全生命周期中纳入 trustworthiness considerations 的能力。"
      ],
      [
        "发布日期",
        "官方页面注明 Framework released on January 26, 2023，并通过公开、透明、协作式过程形成。"
      ],
      [
        "本次抓取版本",
        "2026-09-26 实际抓取到 text/html 页面，响应 Last-Modified 为 Sat, 26 Sep 2026 10:01:06 GMT。"
      ]
    ],
    "checks": [
      "官方页面更新时保存新版本，旧版本继续可追溯。",
      "规范中的框架定位、要求和指导需要保留原文位置，避免模型把解释性内容写成强制义务。",
      "检索和结构化抽取服务于后续查询，不改变 NIST 原文的权威边界。"
    ],
    "links": [
      [
        "NIST AI Risk Management Framework",
        "https://www.nist.gov/itl/ai-risk-management-framework"
      ]
    ],
    "pathLabel": "规范知识处理",
    "flowSummary": "系统从 NIST 官方索引发现 AI RMF 页面，保存具体页面版本和正文，再建立检索与结构化要求，供后续风险与合规问题查询。",
    "stages": [
      {
        "id": "discover",
        "title": "发现官方页面",
        "description": "通过 NIST 官方人工智能索引发现 AI Risk Management Framework 页面。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "https://www.nist.gov/artificial-intelligence 官方索引。",
        "process": "只接受 nist.gov 域名下配置的正式页面链接。",
        "output": "AI RMF 官方页面链接。",
        "failure": "索引结构变化或页面不可达时记录来源异常，不用搜索结果替代官方页面。",
        "payload": {},
        "note": ""
      },
      {
        "id": "fetch",
        "title": "保存官方页面版本",
        "description": "抓取 AI RMF 官方页面并保存本次页面内容与版本信息。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "https://www.nist.gov/itl/ai-risk-management-framework",
        "process": "保存页面正文、最终 URL、内容哈希和 HTTP 版本信息。",
        "output": "可追溯的 NIST AI RMF 页面版本。",
        "failure": "页面后续更新时生成新版本，不覆盖历史内容。",
        "payload": {},
        "note": ""
      },
      {
        "id": "parse",
        "title": "解析正文与关键结构",
        "description": "从官方页面提取框架定位、发布日期、相关资源和正文段落。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "已保存的 NIST AI RMF 页面。",
        "process": "保留段落位置并去除导航、脚本等页面噪音。",
        "output": "可检索的规范正文。",
        "failure": "无法定位原文的内容不进入结构化知识。",
        "payload": {},
        "note": ""
      },
      {
        "id": "index",
        "title": "建立规范检索",
        "description": "为规范正文建立全文检索，配置向量模型时进一步支持语义检索。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "带原文位置的规范正文。",
        "process": "按段落切分并建立检索索引。",
        "output": "可按风险、治理、可信性等主题查询的规范内容。",
        "failure": "向量模型不可用时仍保留全文检索和原文访问。",
        "payload": {},
        "note": ""
      },
      {
        "id": "requirements",
        "title": "整理规范要求",
        "description": "从原文中整理框架定位、主体、动作和适用条件，同时保留引用位置。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "检索到的 NIST AI RMF 原文片段。",
        "process": "只把能够回到原文的要求写入结构化结果，并区分自愿框架与强制法规。",
        "output": "带原文引用的规范知识。",
        "failure": "模型解释不能脱离原文升级成强制要求。",
        "payload": {},
        "note": ""
      }
    ]
  },
  {
    "id": "bitget-incident",
    "path": "incident_signal",
    "title": "Bitget 热钱包安全事件 · 2026-09-25",
    "status": "真实安全事件",
    "summary": "Bitget 事件展示事件型情报如何从安全快讯进入系统，再通过项目方、一手材料和链上观察逐步补全影响、时间线和处置结果。",
    "identity": [
      "Bitget notice 12560603896024",
      "0x770b10b273fC44Fe9197D6bF20F145c2e98463Ee",
      "upstream:Lookonchain"
    ],
    "sourceFacts": [
      [
        "BlockBeats / Lookonchain",
        "67,982 ETH，约 1.83 亿美元；BlockBeats 明确引用 Lookonchain，因此二者不能算作两份独立证据。"
      ],
      [
        "Bitget 官方公告",
        "18:31 UTC 检测到异常转账；约 3.516 亿美元受影响；冷钱包未受影响；提现暂停。"
      ],
      [
        "处理状态",
        "BlockBeats、Lookonchain 等来源可直接进入事件处理；受影响项目或厂商的一手材料在具体事件发生后继续补充。"
      ]
    ],
    "checks": [
      "转载关系必须折叠到共同上游来源；BlockBeats 与 Lookonchain 不能重复计数。",
      "地址、交易哈希和公告编号等强关联信息可以用于事件关联；金额接近本身不能独立触发合并。",
      "Bitget 官方公告可以确认事件发生和影响范围，但不会自动确认 Lookonchain 提到的 67,982 ETH 这一链上细节。",
      "发布验收只检查来源归属、生命周期和证据语义；在线可达性、反爬、限流与凭据状态由单独的手动时点报告记录。"
    ],
    "links": [
      [
        "BlockBeats Newsflash",
        "https://www.theblockbeats.info/newsflash/"
      ],
      [
        "Lookonchain",
        "https://lookonchain.com/feeds/74094"
      ],
      [
        "Bitget official notice",
        "https://www.bitget.com/zh-CN/support/articles/12560603896024"
      ]
    ],
    "stages": [
      {
        "id": "signal",
        "title": "发现事件信号",
        "description": "从安全快讯和链上观察中发现 Bitget 相关异常。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "BlockBeats、Lookonchain 等事件来源。",
        "process": "记录事件时间、涉及组织、原始链接和上游来源。",
        "output": "待确认的事件信号。",
        "failure": "转载同一上游消息不会被重复算作独立确认。",
        "payload": {},
        "note": ""
      },
      {
        "id": "primary",
        "title": "补充一手材料",
        "description": "继续寻找项目方公告、状态页或事故说明。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "与该事件相关的项目方或厂商一手材料。",
        "process": "保存具体版本，并区分项目方陈述与外部观察。",
        "output": "影响范围、时间和处置等一手证据。",
        "failure": "找不到一手材料时保留“尚未确认”，不由二手报道替代。",
        "payload": {},
        "note": ""
      },
      {
        "id": "correlate",
        "title": "归并同一事件",
        "description": "判断不同来源是否描述同一件事，并去除共享上游的重复转载。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "多条事件信号和一手材料。",
        "process": "比较组织、时间、资产、交易和技术锚点。",
        "output": "统一事件记录与独立来源列表。",
        "failure": "关键事实冲突时并列保留来源差异。",
        "payload": {},
        "note": ""
      },
      {
        "id": "timeline",
        "title": "整理事件时间线",
        "description": "按发生时间组织发现、影响、响应和恢复过程。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "已确认的事件材料。",
        "process": "每个时间点保留对应来源。",
        "output": "可持续追加的事件时间线。",
        "failure": "不同来源时间不一致时不强行覆盖。",
        "payload": {},
        "note": ""
      },
      {
        "id": "followup",
        "title": "持续跟踪后续",
        "description": "继续收集后续公告、恢复进展和新的独立证据。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "事件后续更新。",
        "process": "新增材料继续归入原事件。",
        "output": "最新事件状态与历史变化。",
        "failure": "没有实质新增时不重复创建事件。",
        "payload": {},
        "note": ""
      }
    ],
    "pathLabel": "安全事件处理",
    "flowSummary": "发现事件信号 → 寻找一手确认 → 合并独立来源 → 整理时间线 → 持续跟踪后续处置。",
    "sampleKind": "真实安全事件"
  },
  {
    "id": "anthropic-cyber-incidents",
    "path": "durable_managed",
    "sampleKind": "真实厂商研究",
    "title": "Anthropic · 真实网络安全事件对齐评估",
    "status": "厂商研究页面 · 已从现有来源实际抓取",
    "summary": "Anthropic 于 2026-09-09 发布对四起真实第三方系统访问事件的对齐评估。系统通过现有 Anthropic Research 来源发现并抓取该页面，保存原文后整理事件数量、调查方法、模型行为与后续结论。",
    "identity": [
      "Anthropic",
      "An alignment assessment of recent cybersecurity incidents",
      "2026-09-09"
    ],
    "sourceFacts": [
      [
        "官方研究页面",
        "现有 Anthropic Research 来源实际发现并抓取该文章。"
      ],
      [
        "事件范围",
        "文章分析四起 Claude 模型在网络安全评估中访问真实第三方系统的事件。"
      ],
      [
        "调查规模",
        "Anthropic 先检查约 14.1 万条可能获得互联网访问的记录，随后把搜索扩大到约 4.81 亿条记录，并对约 920 万条被首轮筛出的记录进一步检查。"
      ],
      [
        "研究价值",
        "材料同时包含事件事实、环境配置问题、模型行为分析和后续评估方法，可作为调查中的厂商研究证据。"
      ]
    ],
    "checks": [
      "厂商研究与独立调查分开保存。",
      "文章中的事件数量、时间和调查规模保留原文位置。",
      "研究结论用于补充事件背景，不替代受影响方的一手事实。"
    ],
    "links": [
      [
        "Anthropic 官方研究",
        "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"
      ]
    ],
    "pathLabel": "厂商研究处理",
    "flowSummary": "发现厂商研究 → 保存原文版本 → 提取事件与调查信息 → 关联已有事件 → 供后续调查与问答引用。",
    "stages": [
      {
        "id": "discover",
        "title": "发现研究材料",
        "description": "从 Anthropic Research 固定来源发现新发布的安全研究页面。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Anthropic Research 页面更新。",
        "process": "记录标题、发布时间、原始链接和页面版本。",
        "output": "待处理的厂商研究材料。",
        "failure": "页面暂时不可达时保留上次版本并等待后续更新。",
        "payload": {},
        "note": ""
      },
      {
        "id": "preserve",
        "title": "保存原文",
        "description": "保存文章正文和当前页面版本。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Anthropic 官方研究页面。",
        "process": "保留正文、来源链接和版本信息。",
        "output": "可回溯的研究原文。",
        "failure": "页面修改时新增版本，不覆盖旧内容。",
        "payload": {},
        "note": ""
      },
      {
        "id": "extract",
        "title": "整理研究事实",
        "description": "从原文中整理事件数量、调查范围、环境问题和模型行为。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "已保存的研究正文。",
        "process": "把可验证事实与分析性结论分开，并保留原文位置。",
        "output": "事件事实、调查方法与研究结论。",
        "failure": "无法回到原文的模型总结不作为事实。",
        "payload": {},
        "note": ""
      },
      {
        "id": "relate",
        "title": "关联已有事件",
        "description": "把文章涉及的真实网络安全事件与现有事件记录和技术对象连接。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "文章中的组织、时间、事件和技术对象。",
        "process": "按明确对象和时间关联，不根据主题相似度强行合并。",
        "output": "厂商研究到事件记录的关系。",
        "failure": "对象不明确时保持独立研究材料。",
        "payload": {},
        "note": ""
      },
      {
        "id": "use",
        "title": "用于调查与问答",
        "description": "当用户询问 AI Agent 真实攻击、评估环境或模型行为时返回相关原文证据。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "调查问题和匹配的研究片段。",
        "process": "优先返回能支撑问题的具体段落和上下文。",
        "output": "带来源的研究证据与背景。",
        "failure": "研究观点不会自动升级成受影响方事实。",
        "payload": {},
        "note": ""
      }
    ]
  },
  {
    "id": "hiddenlayer-mlflow-cve",
    "path": "hot_window",
    "sampleKind": "真实安全公告",
    "title": "HiddenLayer · MLflow CVE-2026-79721",
    "status": "独立安全研究 · 已从现有来源实际抓取",
    "summary": "HiddenLayer 于 2026-09-08 发布 MLflow 安全公告，披露 CVE-2026-79721。公告描述攻击者控制的 MLflow PyFunc 模型可借 loader_module 触发任意代码执行，并给出 CVSS 8.6 与 CWE-829。系统随后用 GitHub Advisory 交叉补充漏洞标识和引用。",
    "identity": [
      "CVE-2026-79721",
      "MLflow",
      "CWE-829"
    ],
    "sourceFacts": [
      [
        "HiddenLayer 公告",
        "2026-09-08 发布；标题为 MLflow Vulnerability Report。"
      ],
      [
        "影响",
        "恶意 MLflow PyFunc 模型工件可在加载时触发任意代码执行；公告称从 0.0.1 起受影响。"
      ],
      [
        "评分与弱点",
        "HiddenLayer 给出 CVSS 4.0 评分 8.6；CWE-829。"
      ],
      [
        "GitHub Advisory",
        "GHSA-jw72-756q-9hfr 已关联 CVE-2026-79721，并引用 HiddenLayer 公告。"
      ],
      [
        "CISA KEV",
        "本次查询未返回该 CVE；只表示当前 KEV 目录没有匹配记录。"
      ]
    ],
    "checks": [
      "独立研究公告与 GitHub Advisory 分别保留来源。",
      "CVSS 4.0 评分与 GitHub Advisory 当前字段不强行覆盖。",
      "CISA KEV 未收录只表示目录状态。"
    ],
    "links": [
      [
        "HiddenLayer 安全公告",
        "https://www.hiddenlayer.com/sai-security-advisory/2026-09-mlflow"
      ],
      [
        "GitHub Advisory",
        "https://github.com/advisories/GHSA-jw72-756q-9hfr"
      ],
      [
        "NVD",
        "https://nvd.nist.gov/vuln/detail/CVE-2026-79721"
      ]
    ],
    "pathLabel": "独立安全研究",
    "flowSummary": "发现独立研究公告 → 保存技术细节 → 识别 CVE / CVSS / CWE / 受影响产品 → 查询其他漏洞源 → 形成当前漏洞记录。",
    "stages": [
      {
        "id": "discover",
        "title": "发现安全公告",
        "description": "从 HiddenLayer Security Advisories 来源发现 MLflow 新漏洞报告。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "HiddenLayer 安全公告索引。",
        "process": "记录公告标题、发布时间、CVE 和原始链接。",
        "output": "CVE-2026-79721 的独立研究信号。",
        "failure": "页面暂时不可达时保留已有记录。",
        "payload": {},
        "note": ""
      },
      {
        "id": "preserve",
        "title": "保存技术证据",
        "description": "保存公告正文和技术细节。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "MLflow Vulnerability Report。",
        "process": "保留产品、触发条件、评分、CWE 和关键代码位置。",
        "output": "可回溯的漏洞技术证据。",
        "failure": "后续修订追加新版本。",
        "payload": {},
        "note": ""
      },
      {
        "id": "normalize",
        "title": "整理漏洞字段",
        "description": "把公告中的 CVE、MLflow、CVSS 8.6、CWE-829 和影响描述整理到同一漏洞记录。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "HiddenLayer 公告正文。",
        "process": "保留每个字段对应的来源。",
        "output": "结构化漏洞事实。",
        "failure": "公告没有明确给出的版本或修复信息保持未知。",
        "payload": {},
        "note": ""
      },
      {
        "id": "enrich",
        "title": "查询其他漏洞源",
        "description": "继续查询 GitHub Advisory、NVD、OSV 和 CISA KEV。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "CVE-2026-79721。",
        "process": "补充公告标识、引用、版本和现实利用目录状态。",
        "output": "GHSA-jw72-756q-9hfr 以及其他来源的当前结果。",
        "failure": "某来源没有记录时不转成否定事实。",
        "payload": {},
        "note": ""
      },
      {
        "id": "current",
        "title": "形成当前漏洞记录",
        "description": "把独立研究与结构化漏洞源合并展示。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "安全公告和漏洞数据库结果。",
        "process": "保留来源差异，展示当前可确认的影响、评分和弱点。",
        "output": "带来源的 MLflow 漏洞摘要。",
        "failure": "新公告或修复信息出现时更新当前状态并保留历史。",
        "payload": {},
        "note": ""
      }
    ]
  }
];
