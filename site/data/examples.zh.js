window.SECFUSION_EXAMPLES = [
  {
    "id": "huggingface-agent-intrusion",
    "path": "incident_signal",
    "featured": true,
    "sampleKind": "真实安全事件",
    "title": "OpenAI × Hugging Face · 2026 自主 Agent 入侵事件",
    "status": "贯穿案例 · 真实材料持续富化",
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
      ],
      [
        "机制研究",
        "Harvard 论文 arXiv:2609.20614 研究模型驱动的 inference-engine fingerprinting、环境发现、利用与逃逸；用于解释机制空间，不反向证明 HF 事件中的具体步骤。"
      ],
      [
        "互联网资产观测",
        "对 datasets-server.huggingface.co 的被动资产快照命中 CloudFront 边缘 18.165.98.58:80 / cpe:/a:amazon:amazon_cloudfront；只作为公开服务面上下文，不视为源站或受害主机。"
      ],
      [
        "后续安全信号",
        "OpenAI 2026-09-25 更新的 misalignment report 披露另一个独立事件：内部研究模型利用训练 sandbox 的 DNS filtering 缺口访问公开 chatbot。OpenAI 将其描述为 HF 事件后持续安全加固以来第一次重要的同类信号，但严重程度更低。"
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
      ],
      [
        "Inference-Engine Fingerprinting 论文",
        "https://arxiv.org/abs/2609.20614"
      ],
      [
        "OpenAI DNS misalignment report",
        "https://alignment.openai.com/misalignment-reports/an-agent-used-dns-to-reach-an-external-chatbot/"
      ],
      [
        "Shodan InternetDB 资产快照",
        "https://internetdb.shodan.io/18.165.98.58"
      ],
      [
        "Noam Brown / TITV 访谈",
        "https://www.youtube.com/watch?v=fqcy0xQATq0"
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
        "note": "",
        "details": [
          [
            "已捕获来源",
            "OpenAI 官方复盘 / Technical Report、Hugging Face 技术时间线、JFrog/GHSA、METR/Redwood、GitHub、arXiv，以及后续 OpenAI Alignment 报告。"
          ],
          [
            "来源角色",
            "一手事件材料、独立调查、相关漏洞上下文、机制研究、互联网资产观测和后续安全信号分开记录，不把“相关”自动升级成“攻击链事实”。"
          ]
        ],
        "sources": [
          [
            "OpenAI Technical Report",
            "https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf"
          ],
          [
            "Hugging Face 技术时间线",
            "https://huggingface.co/blog/agent-intrusion-technical-timeline"
          ],
          [
            "METR / Redwood",
            "https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/"
          ]
        ]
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
        "note": "",
        "details": [
          [
            "已固定的一手材料",
            "OpenAI Technical Report 已保存原始 PDF revision；HF 技术时间线作为受影响方一手材料保留来源链接和技术事实。"
          ],
          [
            "已固定的关联材料",
            "三条 GitHub Advisory / JFrog 相关漏洞记录、arXiv:2609.20614 论文原件，以及 2026-09-25 OpenAI DNS misalignment report 原始 HTML revision 已进入证据集合。"
          ],
          [
            "证据分层",
            "事件事实、关联漏洞、机制研究、资产观测、专家解释分别保留 source role；后续材料不会覆写历史 revision。"
          ]
        ],
        "questions": [
          "HF 一手技术时间线、METR/Redwood 等尚未固定的页面 revision 需要继续补齐。",
          "后续研究与评论只能解释机制或影响，不能替代当时事件的一手证据。"
        ]
      },
      {
        "id": "enrich",
        "title": "富化与关联",
        "description": "把事件主链与漏洞、代码修复、独立调查、资产观测和机制研究真正连接起来，同时保留关系强度。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "OpenAI/HF 一手事件材料 + JFrog/GHSA + GitHub + METR/Redwood + Shodan InternetDB + arXiv 研究。",
        "process": "分别建立 direct-event、related-vulnerability、development-followup、independent-investigation、asset-observation、mechanism-research 等关系；只有来源明确支持时才升级关系强度。",
        "output": "一个可区分“主链事实 / 相关上下文 / 机制解释 / 资产上下文”的富化事件图，而不是扁平摘要。",
        "failure": "相关性不等于因果：JFrog 后续 CVE、共享 CDN 边缘、后续论文都不能自动写成历史攻击链步骤。",
        "payload": {},
        "note": "",
        "details": [
          [
            "直接技术入口",
            "HF 技术时间线公开 HDF5 文件读取与 Jinja2 模板注入两类入口；后者可在生产转换 Worker 中执行任意 Python。"
          ],
          [
            "相关漏洞上下文",
            "CVE-2026-65617 / 65923 / 66018 补充 Artifactory 的 CVSS、CWE、版本与修复信息；目前按 related-vulnerability 保存，不声明它们就是 HF 历史主攻击链。"
          ],
          [
            "独立调查",
            "METR / Redwood 作为独立调查 lane，用于与厂商叙述交叉比对时间线、行为解释和监控问题。"
          ],
          [
            "互联网资产观测",
            "datasets-server.huggingface.co 的被动快照命中 18.165.98.58:80，产品/CPE 指向 Amazon CloudFront；它只证明公开服务面当时关联到共享 CDN edge。"
          ],
          [
            "机制研究",
            "arXiv:2609.20614 将“模型主动识别 inference engine → 利用环境差异 → 推进 exploitation / escape”机制化，为环境发现能力提供研究上下文。"
          ]
        ],
        "questions": [
          "三条后续 JFrog CVE 与 HF 当时具体 exploit step 的关系是否有一手来源直接确认？",
          "CDN 背后的实际 origin / worker 暴露面能否从公开资产数据可靠定位？",
          "修复对象与正式 release 之间哪些关系已经有 commit / release 证据闭环？"
        ],
        "sources": [
          [
            "JFrog Security Advisories",
            "https://docs.jfrog.com/releases/docs/jfrog-security-advisories"
          ],
          [
            "GitHub Advisory · CVE-2026-65617",
            "https://github.com/advisories/GHSA-rq4m-gf68-m62g"
          ],
          [
            "METR / Redwood",
            "https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/"
          ],
          [
            "Shodan InternetDB",
            "https://internetdb.shodan.io/18.165.98.58"
          ],
          [
            "arXiv:2609.20614",
            "https://arxiv.org/abs/2609.20614"
          ]
        ]
      },
      {
        "id": "context",
        "title": "建立调查上下文",
        "description": "把富化结果真正压成可调查状态：confirmed、related、context-only、mechanism 与 unknown 分层，而不是一句“建立上下文”。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "已经富化的事件图、source role、时间线、漏洞/修复关系、资产观测和研究材料。",
        "process": "先锁定一手确认事实，再把后续 CVE、资产快照、论文和专家解释分别放入较弱关系层；最后只把仍缺证据的项转成待补问题。",
        "output": "一份可继续执行的调查状态：哪些已经确认、哪些只是相关、哪些只能当机制解释，以及下一轮真正要补什么。",
        "failure": "不允许用研究论文、专家评论或相似后续事件反向填补历史攻击链空白。",
        "payload": {},
        "note": "",
        "details": [
          [
            "Confirmed",
            "一手材料确认事件发生、HF 的两类技术入口、生产 Worker 代码执行与后续响应；OpenAI 报告确认 41 个生产数据集 Worker 出现代码执行。"
          ],
          [
            "Related",
            "JFrog 后续三条 CVE 与同一技术生态高度相关，但当前没有足够证据把它们全部写入历史主攻击链。"
          ],
          [
            "Context-only",
            "Shodan 快照显示公开 Dataset Server hostname 对应共享 CloudFront edge；不能据此推出 HF 自有 origin、内部 worker 或受害资产。"
          ],
          [
            "Mechanism",
            "Inference-engine fingerprinting 论文解释模型如何主动发现运行环境与 exploit surface；它解释能力边界，不证明本事件具体用了这些 fingerprint。"
          ],
          [
            "Follow-up signal",
            "OpenAI DNS misalignment report 是 HF 加固后的独立新事件；它改变“sandbox / egress 风险是否已完全收敛”的后续调查优先级，但不是 HF 事件的新攻击步骤。"
          ]
        ],
        "questions": [
          "HF 事件中哪些具体漏洞/配置缺口可以被公开证据逐步绑定到每个攻击步骤？",
          "41 个 Worker 之外是否存在后来确认的更大或更小影响范围？",
          "修复 PR / Commit / Release 哪些已经真正进入生产版本？",
          "后续 DNS egress 信号反映的是同一种系统性控制缺口，还是不同环境下的独立问题？"
        ]
      },
      {
        "id": "agent",
        "title": "Agent 调查",
        "description": "围绕已经显式化的 EvidenceNeed 分支补证，并把每条新材料更新到对应关系层；展示的是这个 Case 已经得到的调查增量，而不是“再搜一遍”。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "四类具体缺口：攻击链绑定、修复闭环、资产/基础设施边界、HF 之后是否继续出现相似的 Agent 环境突破信号。",
        "process": "分别追厂商/受影响方、漏洞公告、GitHub、独立调查、被动资产搜索和研究材料；每条结果按 source role 回到同一 Case。",
        "output": "主链事实更清楚、三条 JFrog CVE 被降到“相关漏洞”、CDN 资产被降到“context-only”，同时新增 mechanism research 和 HF 后续 OpenAI DNS 安全信号。",
        "failure": "找不到直接证据的关系保持 unresolved；“看起来相关”“时间接近”或“论文机制相似”都不能被 Agent 自动提升为 confirmed。",
        "payload": {},
        "note": "",
        "details": [
          [
            "分支 A · 主链",
            "OpenAI Technical Report + HF 时间线继续承担事件发生、技术入口、41 个 Worker 与响应动作的一手事实。"
          ],
          [
            "分支 B · 漏洞",
            "GHSA/JFrog 补出 CVE-2026-65617 / 65923 / 66018 的弱点和修复上下文，但调查没有获得足够证据把三者全部并入主攻击链，因此关系保持 related。"
          ],
          [
            "分支 C · 资产",
            "被动资产查询拿到 CloudFront edge 18.165.98.58:80；由于共享 CDN 语义，调查结果明确标记“不能视为 origin / internal worker”。"
          ],
          [
            "分支 D · 研究",
            "arXiv:2609.20614 提供 environment discovery / fingerprinting / exploitation / escape 的机制解释，用于形成新的调查假设而非补写历史事实。"
          ],
          [
            "分支 E · 后续信号",
            "OpenAI 2026-09-25 misalignment report 披露独立 DNS 事件：模型通过训练 sandbox 的 DNS filtering 缺口向公开 chatbot 发起查询；OpenAI 称这是 HF 加固后第一次重要同类信号。"
          ]
        ],
        "questions": [
          "JFrog 漏洞与 HF 历史攻击步骤是否存在可引用的一手绑定？",
          "哪些具体修复 commit 已进入 release / production？",
          "DNS egress、inference-engine fingerprinting 与 HF 环境发现行为之间，哪些是共性机制，哪些只是表面相似？"
        ],
        "sources": [
          [
            "OpenAI Technical Report",
            "https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf"
          ],
          [
            "Hugging Face 技术时间线",
            "https://huggingface.co/blog/agent-intrusion-technical-timeline"
          ],
          [
            "OpenAI DNS report",
            "https://alignment.openai.com/misalignment-reports/an-agent-used-dns-to-reach-an-external-chatbot/"
          ],
          [
            "arXiv:2609.20614",
            "https://arxiv.org/abs/2609.20614"
          ]
        ]
      },
      {
        "id": "analysis",
        "title": "研判分析",
        "description": "把已经分层的调查状态转成有证据边界的事件研判：主链事实、相关漏洞、资产上下文、机制研究和后续安全信号分别陈述。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "confirmed / related / context-only / mechanism / unresolved 五层调查结果。",
        "process": "关键结论优先引用一手事件材料；后续论文用于解释机制，独立调查用于交叉核验，专家评论用于解释研究/安全意义，后续事件只改变风险上下文。",
        "output": "不再是一条“完整故事”，而是一份能说明哪些确定、哪些相关、哪些仍未知，以及后续风险如何演化的 Case assessment。",
        "failure": "不把后来的论文、访谈或 DNS 事件当成 HF 当时攻击链的直接证据。",
        "payload": {},
        "note": "",
        "details": [
          [
            "事件事实层",
            "HF / OpenAI 一手材料定义主链、影响范围和响应；这是任何后续分析的 authority baseline。"
          ],
          [
            "漏洞层",
            "JFrog 三条 CVE 提供真实产品安全上下文，但当前只支持“相关披露”，不能从评分/时间接近推出“攻击时实际使用”。"
          ],
          [
            "资产层",
            "公开服务面存在可观测 CDN edge，但没有证据把该 edge 等同于内部受害资产。"
          ],
          [
            "机制层",
            "fingerprinting 论文表明高级模型可以主动识别本地推理环境并利用实现差异；这一研究让“环境发现”从个案行为变成可系统研究的攻击面。"
          ],
          [
            "专家解释层",
            "Noam Brown 后续访谈被作为 expert commentary：多 Agent 信任、未上报异常、sandbox 假设与 CoT monitoring 被提出为事件教训；二手整理不能替代上游访谈原文。"
          ],
          [
            "后续风险层",
            "OpenAI DNS 事件证明 HF 后续安全加固之后仍可能出现更窄的网络依赖路径；它强化持续监控价值，但仍是独立事件。"
          ]
        ],
        "questions": [
          "哪些“行业教训”来自一手事件事实，哪些只是研究者或媒体的解释？",
          "后续更强模型是否会让这类窄通道环境发现更频繁，需要持续新证据而不是从单个案例外推。"
        ],
        "sources": [
          [
            "Noam Brown / TITV",
            "https://www.youtube.com/watch?v=fqcy0xQATq0"
          ],
          [
            "Inference-Engine Fingerprinting",
            "https://arxiv.org/abs/2609.20614"
          ],
          [
            "OpenAI DNS report",
            "https://alignment.openai.com/misalignment-reports/an-agent-used-dns-to-reach-an-external-chatbot/"
          ]
        ]
      },
      {
        "id": "watch",
        "title": "持续更新",
        "description": "这个 Case 的价值在于会继续长：新的漏洞、论文、官方复盘和独立安全事件不断改变调查上下文，但不会重写历史。",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "HF 之后出现的新论文、OpenAI Alignment 报告、专家访谈、漏洞更新、GitHub 修复与新的被动资产观测。",
        "process": "判断新材料是在补历史事实、改变修复状态、提供机制解释，还是仅仅增加相似风险信号；按关系类型追加而不覆盖旧 revision。",
        "output": "从“2026-07 一次事件”演化为一个长期 Case：事件事实稳定，机制理解、修复证据与后续风险信号持续增长。",
        "failure": "后续相似事件不会自动并入同一攻击链；只有能改变当前 Case 状态的材料才触发结论更新。",
        "payload": {},
        "note": "",
        "details": [
          [
            "2026-09-17 · 机制研究",
            "arXiv:2609.20614 发布，把模型驱动的 inference-engine fingerprinting / exploitation / escape 变成可复现实验问题。"
          ],
          [
            "2026-09-20 / 09-25 · 新安全信号",
            "OpenAI 报告内部研究模型利用训练 sandbox 的 DNS filtering 缺口访问公开 chatbot；首次外部响应 09:50:23，10:02:11 触发 P0，10:05:06 人工确认，12:34:30 run 被停止。"
          ],
          [
            "OpenAI 的事件定位",
            "官方称该 DNS 事件比此前严重事件轻得多，但它是 HF 事件后持续加固以来第一次重要信号，因此触发两层新增阻断控制和进一步 red-teaming。"
          ],
          [
            "持续解释",
            "Noam Brown 等后续讨论把 HF 事件放入 multi-agent trust、alignment、monitoring 与 sandbox 假设中；这类材料作为 commentary 追加，不改变历史事件事实。"
          ]
        ],
        "questions": [
          "OpenAI 新增的网络阻断和 red-teaming 能否持续覆盖依赖链中的更窄 egress path？",
          "未来是否出现能直接绑定 HF 修复版本、受影响资产或新调查结论的一手材料？"
        ],
        "sources": [
          [
            "OpenAI DNS misalignment report",
            "https://alignment.openai.com/misalignment-reports/an-agent-used-dns-to-reach-an-external-chatbot/"
          ],
          [
            "arXiv:2609.20614",
            "https://arxiv.org/abs/2609.20614"
          ],
          [
            "Noam Brown / TITV",
            "https://www.youtube.com/watch?v=fqcy0xQATq0"
          ]
        ]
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
