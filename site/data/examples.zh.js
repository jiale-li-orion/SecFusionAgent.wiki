window.SECFUSION_EXAMPLES = [
  {
    "id": "huggingface-agent-intrusion",
    "path": "incident_signal",
    "featured": true,
    "sampleKind": "核心公开案例",
    "title": "OpenAI × Hugging Face · 2026 自主 Agent 入侵事件",
    "status": "官方多方披露 · Incident / Managed Content / development graph 可联合表达",
    "summary": "2026 年 7 月，OpenAI 网络安全评估中的 Agent 绕过隔离并访问第三方系统。OpenAI 表示事件主要由一个仅内部使用、规模与 GPT‑5.6 Sol 相当的研究模型驱动；GPT‑5.6 Sol 的评估 Agent 也参与并复现了部分利用。Hugging Face 的取证重建覆盖约 17,600 次 attacker actions，OpenAI 技术报告确认 Agent 曾在 41 个 production dataset workers 上执行代码。",
    "identity": [
      "incident:openai-huggingface-2026-07",
      "Hugging Face Dataset Server",
      "OpenAI ExploitGym evaluation"
    ],
    "sourceFacts": [
      [
        "OpenAI authority",
        "确认评估 Agent 绕过隔离、使用非授权协作通道、获得公网访问并访问 Hugging Face；完整技术报告给出跨系统时间线与模型参与范围。"
      ],
      [
        "Hugging Face forensic",
        "重建约 17,600 次攻击动作 / 6,280 个 action clusters，并公开 HDF5 文件泄露、RefJinja RCE、C2、Kubernetes 与供应链横向移动技术时间线。"
      ],
      [
        "模型归因边界",
        "主导活动的是 OpenAI internal-only research model；GPT‑5.6 Sol evaluation agents 也参与并复现部分 exploit，但不能把整条攻击链单独归因给 GPT‑5.6 Sol。"
      ],
      [
        "影响范围",
        "OpenAI 报告确认 41 个 production dataset workers 上发生代码执行、至少一台 production node 获得 root，并访问有限内部数据；HF 表示受影响客户内容范围有限。"
      ]
    ],
    "checks": [
      "同一事件中的 OpenAI authority、Hugging Face forensic 与媒体转载必须保留来源角色和独立性，不能把转载计成多源确认。",
      "HDF5 file disclosure、RefJinja RCE、Kubernetes lateral movement、credential access 应作为时间线与技术关系，而不是压成一段无来源摘要。",
      "模型身份、Agent harness、ExploitGym 任务、Artifactory、Dataset Server 与具体漏洞技术需要分对象表达，避免把“模型能力”与“运行环境缺陷”混成单一原因。",
      "后续补丁、基础设施重建、凭据轮换、对齐与监控改进属于持续更新，需要 append timeline 而不是覆盖初始事件。"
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
      ]
    ],
    "pathLabel": "核心 Incident / Forensic Case",
    "flowSummary": "这个案例用来验证 SecFusionAgent 是否能把多方官方披露、取证技术报告、漏洞技术、开发修复和持续响应组织成一个可追溯 Incident：先固定每个来源版本，再归一对象与 strong anchor，形成时间线和 source-role-aware evidence，最后进入 current incident view 与持续 WATCH。",
    "stages": [
      {
        "id": "signal",
        "title": "接收事件披露与更新信号",
        "description": "OpenAI 与 Hugging Face 的公开披露分别进入事件信号流；媒体转载只作为 secondary signal。",
        "owner": "packages/intelligence/incident",
        "storage": "Redis staging + AcquisitionRun",
        "object": "SignalItem",
        "input": "OpenAI / Hugging Face disclosure URL、发布时间与来源角色。",
        "process": "保留 source_family、upstream_source、published_at，并提取 Hugging Face、OpenAI、ExploitGym、Artifactory、Dataset Server 等强对象锚点。",
        "output": "独立来源可区分的事件信号。",
        "failure": "转载同一上游材料不会增加 independent corroboration；live reachability 失败只记录 provider 状态。",
        "payload": {
          "source_roles": [
            "authority",
            "primary",
            "forensic"
          ],
          "incident_type": "autonomous-agent-intrusion"
        },
        "note": "OpenAI 与 Hugging Face 都是一手来源，但它们在事件中承担的事实责任不同。"
      },
      {
        "id": "evidence",
        "title": "固定官方复盘与技术报告",
        "description": "HTML 复盘与 PDF 技术报告按具体 revision 固定为长期 managed evidence。",
        "owner": "packages/intelligence/documents + EvidenceIngress",
        "storage": "PostgreSQL + ArtifactStore",
        "object": "DocumentRevision · EvidenceArtifact",
        "input": "OpenAI postmortem / Technical Report、Hugging Face technical timeline。",
        "process": "保存 canonical URL、发布时间、content hash、文档版本和可定位正文片段。",
        "output": "可以逐条引用的 authority / forensic evidence。",
        "failure": "后续页面更新产生新 revision，不覆盖历史来源版本。",
        "payload": {
          "evidence": [
            "OpenAI authority",
            "OpenAI technical report",
            "Hugging Face forensic timeline"
          ]
        },
        "note": "事件结论必须能够回到具体来源版本，而不是引用网页标题就算有证据。"
      },
      {
        "id": "normalize",
        "title": "归一事件对象与技术实体",
        "description": "把组织、评估任务、模型角色、基础设施组件、漏洞技术和受影响系统拆成稳定对象。",
        "owner": "packages/intelligence/knowledge",
        "storage": "PostgreSQL Knowledge",
        "object": "Object · Relation · EvidenceRef",
        "input": "官方报告中带定位的事实片段。",
        "process": "分离 OpenAI / Hugging Face、internal-only model / GPT‑5.6 Sol evaluation agent、Artifactory、Dataset Server、HDF5 file disclosure、RefJinja RCE 与 Kubernetes cluster。",
        "output": "可连接到漏洞、开发对象和 Incident timeline 的实体图。",
        "failure": "来源没有确认的因果或模型归因保持 unknown / tentative，不由网站自行补全。",
        "payload": {
          "entities": [
            "Organization",
            "ModelRole",
            "Evaluation",
            "Infrastructure",
            "ExploitTechnique",
            "SecurityIncident"
          ]
        },
        "note": "这一步防止把“模型”“Agent harness”“基础设施漏洞”“攻击结果”混成一个标签。"
      },
      {
        "id": "candidate",
        "title": "关联并晋升 Incident",
        "description": "多个官方来源通过时间、组织和技术锚点关联成同一个长期 Incident。",
        "owner": "packages/intelligence/incident",
        "storage": "Redis → PostgreSQL",
        "object": "IncidentCandidate → SecurityIncident",
        "input": "source-role-aware signal + fixed evidence。",
        "process": "OpenAI authority confirmation 与 Hugging Face forensic reconstruction 提供独立强支撑，满足 durable promotion。",
        "output": "长期 SecurityIncident 与来源链接。",
        "failure": "同一份 OpenAI 材料被多家媒体转载不会被算成多个独立 confirmation。",
        "payload": {
          "promotion_reason": "primary_authority_plus_forensic",
          "independence_preserved": true
        },
        "note": "这类重大事件不需要等新闻数量堆高才晋升；一手确认本身就是强证据。"
      },
      {
        "id": "timeline",
        "title": "建立跨边界攻击时间线",
        "description": "把 5–7 月的非授权协作、Artifactory 访问、外部 launchpad、HF 文件泄露、RCE、横向移动与响应动作组织成 append-only timeline。",
        "owner": "packages/intelligence/storage/incident_models.py",
        "storage": "PostgreSQL",
        "object": "TimelineEvent · IncidentSourceLink",
        "input": "OpenAI timeline + Hugging Face forensic timeline。",
        "process": "每个事件保留 event_time、observed_at、source_role、EvidenceRef 和支持来源；后续披露只追加 revision。",
        "output": "可重放的跨组织事件时间线。",
        "failure": "时间差异或描述冲突保留为来源差异，不覆盖成单一“正确时间”。",
        "payload": {
          "milestones": [
            "unauthorized collaboration",
            "internet access",
            "HDF5 disclosure",
            "RefJinja RCE",
            "cluster expansion",
            "containment"
          ]
        },
        "note": "Incident timeline 能同时容纳攻击动作与防守响应。"
      },
      {
        "id": "techgraph",
        "title": "连接漏洞与开发修复证据",
        "description": "事件中的技术弱点与公开修复材料进入 managed content / development graph，而不是只存在于新闻摘要。",
        "owner": "packages/intelligence/structured + packages/enrichment",
        "storage": "PostgreSQL Knowledge",
        "object": "Relation · ResearchWork / Document / PullRequest / Commit",
        "input": "官方技术报告、HF Dataset Viewer 修复提交 / PR 与组件信息。",
        "process": "用明确 reference 建立 component→weakness→fix/development-object 关系；开放分析保持 exploratory。",
        "output": "Incident 与具体技术对象之间的可追溯关系。",
        "failure": "第三方博客推测的攻击步骤不能自动升级为 canonical fix / root-cause fact。",
        "payload": {
          "relation_policy": "explicit-reference / evidence-gated",
          "semantic_scope": "canonical + exploratory"
        },
        "note": "这里正好同时用到 Incident、Managed Content 与 development graph 三条现有路径。"
      },
      {
        "id": "projection",
        "title": "生成当前 Incident 视图",
        "description": "长期事件、时间线、来源多样性和技术关系被投影成低成本可读取的当前状态。",
        "owner": "packages/intelligence/projections",
        "storage": "PostgreSQL derived state",
        "object": "current_incident_view",
        "input": "SecurityIncident revisions + timeline + source links + technical relations。",
        "process": "汇总当前摘要、事件阶段、来源角色、时间线、已确认事实、冲突与未知项。",
        "output": "供后续 M4 InvestigationState 初始化的事件当前面。",
        "failure": "projection 可重建；失败不会损坏原始 evidence 或 timeline。",
        "payload": {
          "current_state": [
            "confirmed",
            "conflict",
            "unknown"
          ],
          "rebuildable": true
        },
        "note": "M4 后续围绕 EvidenceNeed 调查，而不是重新把所有网页塞进上下文。"
      },
      {
        "id": "watch",
        "title": "持续跟踪修复与后续披露",
        "description": "新的官方复盘、补丁、治理措施、模型安全结论或取证更新继续唤醒该 Incident。",
        "owner": "Technical Design 2 WATCH contract",
        "storage": "SecurityIncident + future InvestigationState",
        "object": "WATCH wake condition",
        "input": "OpenAI / HF / JFrog / Dataset Viewer 后续版本与新证据。",
        "process": "M1–M3 先更新世界；进入 M4–M6 后由 world change 重新打开 stale EvidenceNeed。",
        "output": "不会被初始 postmortem 冻死的持续事件知识。",
        "failure": "没有新实质信息时不反复生成新事件或虚假变化。",
        "payload": {
          "wake_on": [
            "primary update",
            "forensic update",
            "patch evidence",
            "material scope change"
          ]
        },
        "note": "这是该案例最适合验证未来 WATCH 语义的原因之一。"
      }
    ]
  },
  {
    "id": "vllm-cve",
    "path": "hot_window",
    "title": "CVE-2026-48746 · vLLM OpenAI API 认证绕过",
    "status": "当前路径已实现",
    "summary": "NVD 负责高频漏洞发现；记录进入长期存储后，再由 GitHub 安全公告和 OSV 补充受影响版本、修复版本及源码关系。该样例同时连接到 vLLM 修复 PR #43426。",
    "identity": [
      "CVE-2026-48746",
      "GHSA-94f4-hr76-p5j6",
      "pkg:pypi/vllm"
    ],
    "sourceFacts": [
      [
        "GitHub 安全公告",
        "严重等级 Critical，CVSS 9.1；受影响版本为 vLLM >= 0.3.0 且 < 0.22.0；0.22.0 已修复。"
      ],
      [
        "OSV",
        "补充 PyPI 软件包的受影响范围，以及 Git 历史中的引入与修复边界。"
      ],
      [
        "vLLM 代码仓库",
        "PR #43426 修正 AuthenticationMiddleware 的路径提取逻辑。"
      ]
    ],
    "checks": [
      "CVE、GHSA、软件包和代码仓库身份能否归并到同一漏洞对象。",
      "GitHub 安全公告与 OSV 对受影响范围和修复版本的描述如何保留各自来源，而不是互相覆盖。",
      "代码修复关系应由仓库索引路径承载，而不是复制进漏洞正文。"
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
        "title": "发现漏洞更新",
        "description": "系统按照 NVD 的更新游标发现新版本，并把具体的 CVE 记录转换成统一采集输入。",
        "owner": "packages/sources + packages/monitoring",
        "storage": "NVD / PostgreSQL",
        "object": "DiscoveredRef · IngestEnvelope",
        "input": "NVD 数据源配置、当前游标和上一次采集状态。",
        "process": "发现待处理的 CVE 后抓取具体版本，并记录外部标识、来源版本、原始链接和本次采集运行。",
        "output": "CVE-2026-48746 的统一采集记录。",
        "failure": "来源超时、限流或结构变化都会记录为采集失败；本批数据没有完整处理前不会推进游标。",
        "payload": {
          "source_id": "nvd-cves-2",
          "external_object_id": "CVE-2026-48746",
          "trigger": "scheduled"
        },
        "note": "成功读取来源，只表示拿到了这个版本，还没有形成长期知识。"
      },
      {
        "id": "acquisition",
        "title": "记录采集运行",
        "description": "每次访问外部来源都会单独记录运行状态，只有当前批次处理完整后才提交新的采集游标。",
        "owner": "packages/monitoring/run_service.py + runtime.py",
        "storage": "PostgreSQL",
        "object": "AcquisitionRun · SourceState",
        "input": "NVD 数据源配置、触发方式和当前游标。",
        "process": "记录本次运行，调用来源适配器和处理器；所有记录被接受后再更新数据源游标。",
        "output": "可审计的采集运行记录，以及安全推进后的下一游标。",
        "failure": "超时、认证、限流和数据结构错误都会写入运行状态；部分失败不会跳过未处理的数据。",
        "payload": {
          "source_id": "nvd-cves-2",
          "trigger": "scheduled",
          "status": "running",
          "cursor_policy": "commit-after-accept"
        },
        "note": "采集运行记录外部访问过程；漏洞热工作集记录当前漏洞状态，两者属于不同层次。"
      },
      {
        "id": "hot",
        "title": "维护热工作集",
        "description": "NVD 的高频更新先进入 Redis 热工作集，系统比较字段变化和更新时间，只保留当前需要频繁处理的状态。",
        "owner": "packages/intelligence/normalization + hot_cache",
        "storage": "Redis 热缓存",
        "object": "HotBugRecord",
        "input": "已经完成采集的 NVD 漏洞记录。",
        "process": "比较字段级变化和更新时间，更新当前投影、变化字段与优先级信号。",
        "output": "有界、可淘汰的当前漏洞工作记录。",
        "failure": "热缓存允许按过期时间和访问频率淘汰；缓存变化不会修改已经写入长期存储的状态。",
        "payload": {
          "cve_id": "CVE-2026-48746",
          "cvss_v3": 9.1,
          "retention_mode": "hot_window"
        },
        "note": "热缓存服务于新鲜度和高频访问，不承担完整历史的权威存储。"
      },
      {
        "id": "promotion",
        "title": "转入长期存储",
        "description": "当记录进入调查、需要引用、纳入评测、出现来源冲突或形成长期关系时，系统把它从临时工作集转入长期证据路径。",
        "owner": "packages/intelligence/promotion",
        "storage": "PostgreSQL 事务 + 对象存储",
        "object": "PromotionResult",
        "input": "当前漏洞工作记录，以及明确的长期保存原因。",
        "process": "重新构造可追溯输入，先固定原始证据，再写入规范化的长期状态。",
        "output": "来源观察、原始证据、规范对象和后续异步事件。",
        "failure": "长期事务成功前不认为转入完成；相同来源版本重复执行必须保持幂等。",
        "payload": {
          "cve_id": "CVE-2026-48746",
          "reason": "investigation_requested",
          "promote": true
        },
        "note": "这一阶段决定哪些高频记录值得进入长期知识库。"
      },
      {
        "id": "evidence",
        "title": "固定原始证据",
        "description": "系统保存具体来源版本、原始内容和定位信息，使后续每个长期字段都能回到原始证据。",
        "owner": "packages/intelligence/ingestion",
        "storage": "PostgreSQL + S3/MinIO",
        "object": "Observation · EvidenceArtifact · EvidenceLink",
        "input": "需要长期保存的 CVE 来源版本。",
        "process": "建立来源观察记录；需要保留的原始 JSON 写入对象存储，并保存字段定位信息。",
        "output": "稳定、可回溯的证据引用。",
        "failure": "来源版本同时作为重放和幂等边界；长期字段不能绕过证据层直接写入。",
        "payload": {
          "source_id": "nvd-cves-2",
          "external_object_id": "CVE-2026-48746",
          "locator": {
            "kind": "jsonpath",
            "path": "$.cve.metrics"
          }
        },
        "note": "从这里开始，长期状态具备明确的来源版本和定位信息。"
      },
      {
        "id": "knowledge",
        "title": "写入长期漏洞知识",
        "description": "系统把已经固定证据的漏洞信息写成长期对象、外部标识、字段和关系，并保留每次知识版本变化。",
        "owner": "packages/intelligence/knowledge",
        "storage": "PostgreSQL",
        "object": "Object · Claim · Relation · KnowledgeRevision",
        "input": "已经完成证据固定和规范化的漏洞数据。",
        "process": "同一来源的新版本结束该来源旧值的当前状态；不同来源之间的差异继续保留。",
        "output": "漏洞对象、CVE/GHSA 外部标识，以及带来源的字段和关系。",
        "failure": "重复来源版本保持幂等；跨来源差异不会被最后一次写入直接覆盖。",
        "payload": {
          "object": "Vulnerability:CVE-2026-48746",
          "external_ids": [
            "CVE-2026-48746",
            "GHSA-94f4-hr76-p5j6"
          ],
          "cvss_score": 9.1
        },
        "note": "这里完成的是可追溯写入，并不等于后续冲突研判已经完成。"
      },
      {
        "id": "enrichment",
        "title": "补充其他来源",
        "description": "长期漏洞知识发生变化后，系统继续查询 OSV、GitHub 安全公告等来源，补充受影响范围、修复版本和外部标识。",
        "owner": "packages/enrichment + apps/worker",
        "storage": "PostgreSQL + 对象存储",
        "object": "enrichment.requested · child AcquisitionRun",
        "input": "CVE-2026-48746 的长期漏洞对象，以及待富化任务。",
        "process": "按 CVE/GHSA 查询其他来源；返回结果重新经过采集和证据固定，不建立旁路。",
        "output": "新增的受影响范围、修复版本、GHSA 标识及关系。",
        "failure": "长期状态和异步任务在同一事务中提交；重复消费通过版本和幂等键安全重放。",
        "payload": {
          "providers": [
            "osv",
            "github-global-advisory"
          ],
          "affected": ">=0.3.0,<0.22.0",
          "patched": "0.22.0"
        },
        "note": "补充来源仍然属于外部证据，不能因为进入富化阶段就失去来源信息。"
      },
      {
        "id": "projection",
        "title": "生成当前漏洞视图",
        "description": "系统从带版本的长期知识中生成面向 API 和后续检索使用的当前视图。",
        "owner": "packages/intelligence/projections",
        "storage": "PostgreSQL 派生状态",
        "object": "current_vulnerability_view",
        "input": "长期漏洞字段、关系及其知识版本变化。",
        "process": "选择当前值，同时保留来源信息和存在冲突时的其他候选值。",
        "output": "面向读取的当前漏洞状态。",
        "failure": "当前视图可以从底层长期状态重建；重建失败不会修改原始证据、字段或关系。",
        "payload": {
          "cve_id": "CVE-2026-48746",
          "cvss_score": 9.1,
          "affected": ">=0.3.0,<0.22.0",
          "patched": "0.22.0"
        },
        "note": "当前视图是可重建的读取结果，不是新的证据来源。"
      }
    ],
    "pathLabel": "高频漏洞更新",
    "flowSummary": "高频漏洞更新先进入临时工作集；当记录进入调查、需要引用或出现来源冲突时，再固定原始证据并写入长期漏洞知识，随后补充其他来源的版本范围与修复信息。",
    "sampleKind": "公开漏洞案例"
  },
  {
    "id": "enrichment-fixture",
    "path": "enrichment",
    "sampleKind": "可执行契约样例",
    "title": "CVE-2026-42424 · Multi-source enrichment fixture",
    "status": "仓库 fixture · provider enrichment / development reference / projection 可回归",
    "summary": "这是主仓库固定的可执行测试样例，不声称 CVE-2026-42424 是真实公开漏洞。它把 OSV、GitHub Advisory、CISA KEV 与显式 GitHub PR reference 组合到同一个 Vulnerability，对 package range、known exploitation、fix reference、EvidenceRef 与 current projection 做确定性回归。",
    "identity": [
      "CVE-2026-42424",
      "GHSA-aaaa-bbbb-cccc",
      "pkg:pypi/vllm"
    ],
    "sourceFacts": [
      [
        "OSV fixture",
        "PyPI vllm < 0.11.1，另含 GIT introduced/fixed 事件。"
      ],
      [
        "GitHub Advisory fixture",
        "Critical；package vllm < 0.11.1；first patched 0.11.1；CWE-306 provider-native field。"
      ],
      [
        "CISA KEV fixture",
        "known exploited=true 语义及 mitigation due date，用于 exploit-state 富化。"
      ],
      [
        "GitHub reference fixture",
        "显式 FIX URL 指向 vllm-project/vllm PR #9123，用于确定性 development-object relation。"
      ]
    ],
    "checks": [
      "每次 provider lookup 是否创建 child AcquisitionRun 并重新进入 EvidenceIngress。",
      "provider-native 字段与 enrichment-v1 canonical / source-specific vocabulary 是否保持边界。",
      "current vulnerability / affected-version / fix-status projection 是否保留冲突与来源。"
    ],
    "links": [],
    "pathLabel": "Vulnerability Enrichment Fixture",
    "flowSummary": "固定 fixture 从已晋升漏洞出发，按 provider exact lookup 生成 child AcquisitionRun，固定外部响应，再写 evidence-backed claim/relation 和 current projection；用于验证 M3 enrichment contract，而不是在线 provider 健康。",
    "stages": [
      {
        "id": "root",
        "title": "准备 durable Vulnerability",
        "description": "测试先固定一个已进入长期 Knowledge 的漏洞根对象。",
        "owner": "packages/intelligence/knowledge",
        "storage": "PostgreSQL",
        "object": "Vulnerability",
        "input": "CVE-2026-42424 fixture root。",
        "process": "以 CVE external identifier 建立稳定 root object。",
        "output": "可被 enrichment planner 选择的 durable vulnerability。",
        "failure": "root identity 不稳定时不运行跨来源 enrichment。",
        "payload": {
          "cve": "CVE-2026-42424",
          "fixture": true
        },
        "note": "该编号是 contract fixture，不是网站对现实漏洞存在性的声明。"
      },
      {
        "id": "providers",
        "title": "执行多来源精确查询",
        "description": "OSV、GitHub Global Advisory 与 CISA KEV 作为独立 provider enrichment。",
        "owner": "packages/enrichment/service.py",
        "storage": "child AcquisitionRun",
        "object": "IngestEnvelope",
        "input": "canonical CVE identifier。",
        "process": "每个外部读取建立 child AcquisitionRun，保留 provider source_id 与 query identity。",
        "output": "三个独立 provider envelope。",
        "failure": "某 provider miss / blocked 不等于 negative fact；其他 provider 结果仍可继续。",
        "payload": {
          "providers": [
            "osv",
            "github_global_advisory",
            "cisa_kev"
          ]
        },
        "note": "enrichment 不能绕过 acquisition provenance。"
      },
      {
        "id": "facts",
        "title": "映射 claim / relation",
        "description": "Provider mapper 把 package range、patch、KEV 和 advisory 字段写成 evidence-backed candidates。",
        "owner": "packages/enrichment/processors",
        "storage": "PostgreSQL Knowledge",
        "object": "Claim · Relation",
        "input": "固定 provider observation。",
        "process": "使用 enrichment-v1 注册 vocabulary；provider-native 字段继续保留 source-specific scope。",
        "output": "affects-package、fix/remediation、known-exploited 等可追溯知识。",
        "failure": "未注册 deterministic term 或违反 canonical shape 时直接失败。",
        "payload": {
          "vocabulary_revision": "enrichment-v1",
          "patched": "0.11.1",
          "known_exploited": true
        },
        "note": "CWE 原始字段已保存，但 canonical CWE relation 仍是明确 backlog。"
      },
      {
        "id": "devref",
        "title": "解析显式开发对象引用",
        "description": "OSV FIX URL 指向 PR #9123，进入 GitHubReferenceGraphService。",
        "owner": "packages/enrichment/graph",
        "storage": "PostgreSQL Knowledge",
        "object": "PullRequest · references-development-object",
        "input": "https://github.com/vllm-project/vllm/pull/9123 fixture reference。",
        "process": "只对可解析的显式 GitHub reference 建立 development object relation。",
        "output": "Vulnerability → PullRequest evidence-backed relation。",
        "failure": "没有显式 reference 时不以相似文本猜 PR。",
        "payload": {
          "pr": "vllm-project/vllm#9123",
          "origin": "deterministic_derived"
        },
        "note": "这是 development graph 与 vulnerability enrichment 的接缝。"
      },
      {
        "id": "projection",
        "title": "重建当前读取面",
        "description": "Knowledge change 触发 current vulnerability / affected-version / fix-status projection。",
        "owner": "packages/intelligence/projections",
        "storage": "PostgreSQL derived state",
        "object": "CurrentProjection",
        "input": "最新 claims / relations。",
        "process": "聚合当前值，同时暴露 conflict 与 source context。",
        "output": "M4 可低成本读取的当前漏洞状态。",
        "failure": "projection 可重建，底层 evidence/knowledge 不受影响。",
        "payload": {
          "views": [
            "current_vulnerability_view",
            "current_affected_versions",
            "current_fix_status"
          ]
        },
        "note": "M3→M4 storage/read handoff 就是在这类读取面上验收。"
      }
    ]
  },
  {
    "id": "vllm-pr",
    "path": "selective_index",
    "title": "vllm-project/vllm · PR #43426",
    "status": "Development graph 已实现；fix relation 只接受显式证据",
    "summary": "PR #43426 提供漏洞修复的直接代码上下文。当前 runtime 已能把 Repo / Issue / PullRequest / Commit / Release 作为一等对象写入 development graph，并通过显式 advisory/reference 构造确定性关系；不会用语义相似度猜测修复关系。",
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
        "当前实现边界",
        "development graph 已实现；具体公共 PR 是否已进入某个运行实例，取决于该次 AcquisitionRun，页面不把公开事实冒充运行时已采集记录。"
      ]
    ],
    "checks": [
      "Repo、Issue、PR、Commit、Release 是否使用稳定 external identifier 形成一等对象。",
      "PR→merge commit、head commit、release→commit、对象→repo 等确定性关系是否可重放。",
      "漏洞→开发对象只接受显式 advisory/reference 或确定性图闭包，不用文本相似度猜 fix relation。"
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
        "id": "registry",
        "title": "发现目标仓库与开发对象",
        "description": "目标仓库由 source registry 持有，运行时按对象类型读取 repo / issue / PR / commit / release。",
        "owner": "packages/sources/adapters/github_repo.py",
        "storage": "AcquisitionRun / GitHub",
        "object": "IngestEnvelope",
        "input": "vllm-project/vllm 与目标开发对象引用。",
        "process": "为每次对象读取建立 AcquisitionRun，并保留 source / object / revision 元数据。",
        "output": "可进入 EvidenceIngress 的 GitHub 开发对象记录。",
        "failure": "认证、限流或对象不存在都会记录为来源失败；不会把缺失对象猜成已存在。",
        "payload": {
          "source_id": "github-target-repos",
          "object_types": [
            "Repo",
            "Issue",
            "PullRequest",
            "Commit",
            "Release"
          ]
        },
        "note": "同一个 GitHub provider 可以产生多类结构化对象。"
      },
      {
        "id": "evidence",
        "title": "固定来源快照",
        "description": "开发对象在进入 canonical knowledge 之前先固定 provider 返回版本。",
        "owner": "packages/intelligence/ingestion/evidence.py",
        "storage": "PostgreSQL + ArtifactStore",
        "object": "Observation · EvidenceRef",
        "input": "GitHub IngestEnvelope。",
        "process": "保存来源版本、请求上下文和原始 payload，使后续映射能够回到具体 observation。",
        "output": "可重放的开发对象证据。",
        "failure": "同一来源版本重复执行保持幂等。",
        "payload": {
          "repo": "vllm-project/vllm",
          "object": "pull_request:43426"
        },
        "note": "证据层和 development graph 分开，图可以重建。"
      },
      {
        "id": "mapping",
        "title": "映射开发对象",
        "description": "GitHub mapper 把 provider payload 映射为稳定对象与结构化字段。",
        "owner": "packages/intelligence/structured/github_repo.py",
        "storage": "PostgreSQL",
        "object": "Repo · PullRequest · Commit · Release",
        "input": "已经固定来源的 GitHub payload。",
        "process": "以 repo full_name、PR number、commit SHA、release tag 等稳定身份构造 canonical object。",
        "output": "带外部标识的开发对象。",
        "failure": "缺少关键身份字段时拒绝写入，不通过语义猜测补齐。",
        "payload": {
          "pull_request": 43426,
          "relations": [
            "belongs-to-repo",
            "merged-as",
            "head-commit"
          ]
        },
        "note": "对象粒度已经从 repo 扩展到 development graph。"
      },
      {
        "id": "relations",
        "title": "建立确定性关系",
        "description": "显式 advisory/reference 和 provider 字段产生 development graph relation。",
        "owner": "packages/enrichment/graph",
        "storage": "PostgreSQL Knowledge",
        "object": "Relation",
        "input": "开发对象与明确的漏洞 / advisory 引用。",
        "process": "建立 belongs-to-repo、merged-as、head-commit、release-contains-commit、references-development-object 等关系。",
        "output": "可追溯的 repo → PR → commit → release / vulnerability 图。",
        "failure": "没有显式证据时保持 unknown，不用文本相似度强行生成 fix relation。",
        "payload": {
          "origin": "deterministic_derived",
          "evidence_required": true
        },
        "note": "这也是 M3 enrichment-v1 中 fix/remediation 维度的一部分。"
      },
      {
        "id": "projection",
        "title": "生成 repo security 当前视图",
        "description": "关系和对象变化通过 outbox 触发可重建的 repo-security projection。",
        "owner": "packages/intelligence/projections",
        "storage": "PostgreSQL derived state",
        "object": "current_repo_security_view",
        "input": "Repo / Issue / PR / Commit / Release 当前对象与关系。",
        "process": "汇总当前开发对象数量、显式安全关系和可供后续 M4 读取的图状态。",
        "output": "低成本读取的 development graph 当前投影。",
        "failure": "projection 失败不会修改底层证据与 canonical graph。",
        "payload": {
          "object_types": [
            "Issue",
            "PullRequest",
            "Commit",
            "Release"
          ],
          "rebuildable": true
        },
        "note": "当前视图是派生状态，不是新的来源权威。"
      }
    ],
    "pathLabel": "开发对象关系图",
    "flowSummary": "重点仓库对象先固定来源版本，再映射为 Repo / Issue / PullRequest / Commit / Release；显式引用进入确定性 relation，形成可查询、可追溯的 development graph。",
    "sampleKind": "公开开发对象案例"
  },
  {
    "id": "skillsecurer",
    "path": "durable_managed",
    "title": "arXiv:2609.14079 · SkillSecurer",
    "status": "Managed Content + retrieval indexing 已实现",
    "summary": "这篇 2026-09-12 发布的论文用于展示 durable_managed 路径：保存原始 PDF 与文档版本，解析正文切块，先构建 PostgreSQL lexical FTS；配置模型时继续生成 dense embedding 与 evidence-gated semantic extraction。",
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
      "论文新版本是否追加 DocumentRevision，而不是覆盖旧 PDF。",
      "正文 chunk 是否保留页码 / 文本位置并进入 lexical-ready / retrieval-ready 状态。",
      "模型语义抽取是否只能引用 verbatim span，并将未进入 enrichment-v1 闭集的发现保留为 exploratory。"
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
        "title": "发现论文更新",
        "description": "系统按照预设的 AI 安全检索条件读取 arXiv 更新，发现新论文或已有论文的新版本。",
        "owner": "packages/sources/adapters/arxiv.py",
        "storage": "arXiv / PostgreSQL",
        "object": "DiscoveredRef",
        "input": "AI 安全论文检索条件和当前采集游标。",
        "process": "解析 arXiv 条目，提取论文 ID、标题、发布时间、更新时间和 PDF 地址。",
        "output": "arXiv:2609.14079 的待处理记录。",
        "failure": "来源缺字段、限流或抓取失败会进入采集失败状态，未处理完成前不越过当前游标。",
        "payload": {
          "arxiv_id": "2609.14079",
          "source_id": "arxiv-ai-security"
        },
        "note": "论文元数据只负责发现，长期证据还需要完整正文。"
      },
      {
        "id": "artifact",
        "title": "保存原始论文",
        "description": "系统下载 PDF，并先保存具体论文版本和原始文件，再进行后续解析。",
        "owner": "packages/intelligence/documents + ingestion",
        "storage": "PostgreSQL + S3/MinIO",
        "object": "Observation · EvidenceArtifact",
        "input": "当前论文版本对应的 PDF。",
        "process": "按 arXiv 版本和内容哈希固定来源版本，并保存原始文件。",
        "output": "可追溯到具体论文版本的原始证据。",
        "failure": "相同版本重复处理直接复用已有记录；新版本不会覆盖旧文件。",
        "payload": {
          "external_object_id": "2609.14079",
          "media_type": "application/pdf"
        },
        "note": "原始 PDF 是长期证据，后续正文投影和切块都可以重新生成。"
      },
      {
        "id": "document",
        "title": "建立论文版本",
        "description": "系统把论文作为长期研究对象保存，并为每次来源更新建立独立的文档版本。",
        "owner": "packages/intelligence/documents/service.py",
        "storage": "PostgreSQL",
        "object": "ResearchWork · Document · DocumentRevision",
        "input": "原始来源观察和解析后的论文元数据。",
        "process": "使用 arXiv ID 作为稳定外部标识，把标题、来源和当前文档版本连接到长期研究对象。",
        "output": "长期论文对象和不可覆盖的版本记录。",
        "failure": "同一论文的新版本追加保存，不通过更新单行覆盖历史。",
        "payload": {
          "object_type": "ResearchWork",
          "canonical_key": "arxiv:2609.14079",
          "change_type": "new_document"
        },
        "note": "长期研究对象表示“这篇论文”，文档版本表示“这一次具体来源版本”。"
      },
      {
        "id": "chunks",
        "title": "解析正文并切块",
        "description": "系统解析 PDF 正文，并按章节、页码和文本范围生成可检索、可引用的正文片段。",
        "owner": "packages/intelligence/documents/parsers + chunking.py",
        "storage": "PostgreSQL",
        "object": "DocumentChunk",
        "input": "当前论文版本对应的 PDF。",
        "process": "按照章节、页码和文本范围切块，计算内容哈希，并标记后续索引状态。",
        "output": "带精确位置的正文片段。",
        "failure": "正文片段属于版本派生状态；解析器或切块策略变化后可以重新生成。",
        "payload": {
          "locator": {
            "kind": "pdf_page",
            "page": 1
          },
          "index_status": "pending"
        },
        "note": "后续引用应尽量落到具体正文位置，而不是只给整篇论文链接。"
      },
      {
        "id": "index",
        "title": "构建检索索引",
        "description": "worker 对新文档版本先构建 PostgreSQL lexical FTS；配置 embedding provider 时再补 dense state。",
        "owner": "packages/intelligence/retrieval/indexing.py",
        "storage": "PostgreSQL FTS + pgvector",
        "object": "DocumentChunk index state",
        "input": "带 locator 的 DocumentChunk。",
        "process": "lexical index 总是可执行；dense embedding 由 provider-neutral contract 可选构建。",
        "output": "lexical_ready 或 retrieval_ready 的正文片段。",
        "failure": "没有模型配置时保持 lexical-only，不把 provider 缺失当成文档 ingest 失败。",
        "payload": {
          "lexical": "postgres-fts-simple-v1",
          "dense": "provider-neutral / optional"
        },
        "note": "M4 后续可以区分 lexical-only 与 fully retrieval-ready chunk。"
      },
      {
        "id": "semantic",
        "title": "证据门控语义抽取",
        "description": "配置模型后，语义处理只能把可回指原文片段的结果写入候选知识。",
        "owner": "packages/enrichment/semantic/documents.py",
        "storage": "PostgreSQL Knowledge / InsightCandidate",
        "object": "evidence-backed semantic candidate",
        "input": "DocumentChunk + exact source locator。",
        "process": "结构化抽取结果必须绑定 verbatim evidence；未注册语义保留为 exploratory。",
        "output": "可追溯的研究语义候选。",
        "failure": "无法定位原文的模型输出不得升级为 accepted fact。",
        "payload": {
          "vocabulary": "enrichment-v1",
          "evidence_gate": "verbatim-span-required"
        },
        "note": "开放研究洞见可以存在，但不会偷偷进入正式 closed-set enrichment P/R。"
      },
      {
        "id": "insight",
        "title": "生成洞见候选",
        "description": "每个新论文版本都会建立一个等待后续语义抽取和研判的洞见候选，并与原文版本绑定。",
        "owner": "packages/intelligence/documents/service.py",
        "storage": "PostgreSQL",
        "object": "InsightCandidate",
        "input": "论文版本及其长期研究对象。",
        "process": "记录本次变化类型、当前证据成熟度和候选状态。",
        "output": "与具体论文版本绑定的研究洞见候选。",
        "failure": "候选不等于已经确认的结论；论文中的实验结果不会因为采集成功自动成为系统事实。",
        "payload": {
          "change_type": "new_document",
          "evidence_maturity": "raw_managed",
          "promotion_state": "candidate"
        },
        "note": "这一层把“论文里说了什么”和“系统确认了什么”明确分开。"
      },
      {
        "id": "change",
        "title": "通知后续处理",
        "description": "论文对象或文档版本写入后，系统通过事务性消息通知后续索引和处理任务。",
        "owner": "packages/intelligence/documents/service.py",
        "storage": "PostgreSQL 事务消息",
        "object": "knowledge.changed",
        "input": "本次论文处理形成的知识版本。",
        "process": "长期状态和后续处理消息在同一事务中提交。",
        "output": "后续索引和处理可以从明确的版本继续执行。",
        "failure": "长期状态和通知一起提交，避免“数据写入成功但后续任务没有收到”的分裂状态。",
        "payload": {
          "topic": "knowledge.changed",
          "object": "arxiv:2609.14079"
        },
        "note": "当前页面到数据平面为止，不把后续检索和 Agent 研判写成已经实现。"
      }
    ],
    "pathLabel": "研究内容归档",
    "flowSummary": "研究内容从论文发现开始，先保存原始 PDF 和版本，再解析正文并建立可精确引用的切块；论文中的结论仍保留为来源明确的研究候选，不直接视为系统已确认事实。",
    "sampleKind": "公开研究案例"
  },
  {
    "id": "normative-fixture",
    "path": "durable_managed",
    "sampleKind": "可执行契约样例",
    "title": "NIST AI RMF · Normative extraction fixture",
    "status": "Managed Content → retrieval_ready → typed Requirement 已实现",
    "summary": "主仓库用 nist-ai-rmf SourceDefinition 和固定文本 fixture 验证规范知识路径：文档先走 Managed Content，构建 lexical/dense 检索状态，再按 normative semantic profile 生成 typed Requirement。这个 fixture 验证 runtime contract，不冒充某个 NIST 页面当前在线版本。",
    "identity": [
      "source:nist-ai-rmf",
      "NormativeDocument",
      "NormativeRequirement"
    ],
    "sourceFacts": [
      [
        "SourceDefinition",
        "nist-ai-rmf 作为 durable_managed 规范来源进入统一来源生命周期。"
      ],
      [
        "Fixture semantics",
        "测试文本声明 AI RMF 为 voluntary framework，并含“Organizations should document AI risk controls.”"
      ],
      [
        "Typed projection",
        "抽取 Requirement 后 applicability_status 初始为 not_evaluated，不会因为语义抽取就自动判断适用性。"
      ]
    ],
    "checks": [
      "规范正文是否先作为 evidence data 保存，再进行模型抽取。",
      "Requirement 是否保留 modality / subject / action / object / applicability 与 verbatim evidence。",
      "运行时 policy 只能消费经过 03 定义的 compiled / approved RuntimePolicy，不能直接把自然语言规范当执行权限。"
    ],
    "links": [
      [
        "NIST AI Risk Management Framework",
        "https://www.nist.gov/itl/ai-risk-management-framework"
      ]
    ],
    "pathLabel": "Normative Knowledge Fixture",
    "flowSummary": "规范来源进入 durable Managed Content，先固定版本并建立 retrieval-ready 文档状态，再用 normative profile 提取 typed Requirement；适用性和 RuntimePolicy 仍是独立层，不由模型一次性决定。",
    "stages": [
      {
        "id": "ingest",
        "title": "固定规范文档",
        "description": "规范文本先作为 Managed Content 进入 EvidenceIngress。",
        "owner": "packages/intelligence/documents",
        "storage": "PostgreSQL + ArtifactStore",
        "object": "DocumentRevision",
        "input": "nist-ai-rmf fixture IngestEnvelope。",
        "process": "保存来源、版本、正文与 content hash。",
        "output": "可重放的规范文档版本。",
        "failure": "解析失败不产生 Requirement；原始 evidence 仍可保留。",
        "payload": {
          "source_id": "nist-ai-rmf",
          "media_type": "text/plain"
        },
        "note": "规范文档首先是 evidence，而不是 prompt 里的规则字符串。"
      },
      {
        "id": "index",
        "title": "建立 lexical / dense 检索状态",
        "description": "worker 总是先构建 lexical FTS，fixture 同时验证配置 embedding provider 后进入 retrieval_ready。",
        "owner": "packages/intelligence/retrieval/indexing.py",
        "storage": "PostgreSQL FTS + pgvector",
        "object": "DocumentChunk",
        "input": "规范文档 chunks。",
        "process": "lexical index + provider-neutral dense embedding。",
        "output": "retrieval_ready chunks。",
        "failure": "无 embedding provider 时保持 lexical_ready，不影响原文可读。",
        "payload": {
          "index_status": "retrieval_ready",
          "embedding_model": "runtime-embedding"
        },
        "note": "检索能力状态和规范语义抽取状态分开。"
      },
      {
        "id": "extract",
        "title": "抽取 typed Requirement",
        "description": "normative semantic profile 从原文片段生成结构化 Requirement。",
        "owner": "packages/enrichment/normative",
        "storage": "PostgreSQL",
        "object": "NormativeRequirement",
        "input": "带 verbatim locator 的规范 chunk。",
        "process": "抽取 modality、subject、action、object、applicability 与 risk mapping，并绑定原文证据。",
        "output": "typed normative requirement。",
        "failure": "没有 verbatim evidence 的模型输出不得写入 typed projection。",
        "payload": {
          "modality": "recommendation",
          "applicability_status": "not_evaluated"
        },
        "note": "“抽出来了”不等于“已判断对当前系统适用”。"
      },
      {
        "id": "insight",
        "title": "更新规范洞见候选",
        "description": "文档语义处理后更新对应 InsightCandidate 的 evidence maturity。",
        "owner": "apps/worker + packages/intelligence/documents",
        "storage": "PostgreSQL",
        "object": "InsightCandidate",
        "input": "typed normative extraction result。",
        "process": "标记 normative_update 与 normative_extracted，不把规范要求直接升级成系统事实。",
        "output": "供后续 applicability / policy 编译使用的规范知识入口。",
        "failure": "模型 provider 不可用时保留原始 managed evidence 与 lexical index。",
        "payload": {
          "change_type": "normative_update",
          "evidence_maturity": "normative_extracted"
        },
        "note": "后续 M4/M5 读取规范知识，Execution Control Plane 只消费编译后的 RuntimePolicy。"
      }
    ]
  },
  {
    "id": "asset-fixture",
    "path": "time_bounded",
    "sampleKind": "可执行契约样例",
    "title": "vLLM 公网资产 · Shodan/Censys observation fixture",
    "status": "time_bounded query / EphemeralObservation / explicit promotion 已实现",
    "summary": "这个 fixture 使用文档保留地址 203.0.113.10 / 198.51.100.20 验证互联网资产路径：查询结果先是带 provider、query 和 observed_at 的短时观测，不会因为 API 返回了主机就自动成为永久知识；只有需要支撑回答或 InvestigationState 时才显式 EvidenceIngress promotion。",
    "identity": [
      "product:vLLM",
      "203.0.113.10:8000/tcp",
      "time_bounded observation"
    ],
    "sourceFacts": [
      [
        "Shodan fixture",
        "product=vLLM，version=0.10.1，port=8000，observed_at=2026-09-26T08:00Z。"
      ],
      [
        "Censys normalization fixture",
        "provider-neutral mapper 同样接受 vLLM / version / endpoint / organization / location 字段。"
      ],
      [
        "持久化边界",
        "query 成功后 ObservationModel 仍为 0；只有 service.promote() 后才写入长期 Observation。"
      ]
    ],
    "checks": [
      "QuerySpec、provider、observed_at 与 mapping version 是否跟随结果，避免把一次时点观测写成永久事实。",
      "缺少 Shodan API key 是否明确返回 auth failure，而不是静默空结果。",
      "资产→漏洞 affected 判断需要后续 applicability join；当前 provider-neutral AssetObservation 不应越权直接断言受影响。"
    ],
    "links": [],
    "pathLabel": "Internet Asset Observation Fixture",
    "flowSummary": "互联网资产查询是 time_bounded side path：provider query 先返回 EphemeralObservation，只有需要长期引用时才显式 promotion。这个设计把 provider 当前状态、资产观测时间和长期 Knowledge 分开。",
    "stages": [
      {
        "id": "query",
        "title": "发起有时间边界的资产查询",
        "description": "M3 根据具体产品 / 版本问题调用 time_bounded source，而不是让 scheduler 周期性镜像整个互联网。",
        "owner": "packages/enrichment/assets/service.py",
        "storage": "AcquisitionRun",
        "object": "QuerySpec",
        "input": "例如 product:\"vLLM\"。",
        "process": "创建 INVESTIGATION trigger 的 AcquisitionRun，并把 query/filter 放入 run metadata。",
        "output": "provider query context。",
        "failure": "缺凭据返回 SourceAuthFailed；不把认证问题解释成“没有资产”。",
        "payload": {
          "source_id": "shodan-assets",
          "query": "product:\"vLLM\""
        },
        "note": "time_bounded source 不进入常规 scheduler。"
      },
      {
        "id": "observe",
        "title": "归一短时观测",
        "description": "Provider response 被映射成 provider-neutral AssetObservation。",
        "owner": "packages/enrichment/assets/service.py",
        "storage": "ephemeral runtime state",
        "object": "AssetObservation",
        "input": "Shodan / Censys provider payload。",
        "process": "统一 ip、port、transport、product、version、organization、location、observed_at，同时保留 provider/query。",
        "output": "EphemeralObservation。",
        "failure": "缺少可解释字段时保留 unknown，不通过指纹猜完整产品版本。",
        "payload": {
          "ip": "203.0.113.10",
          "port": 8000,
          "product": "vLLM",
          "version": "0.10.1",
          "observed_at": "2026-09-26T08:00:00Z"
        },
        "note": "203.0.113.0/24 是文档保留地址；这是 contract fixture，不是真实暴露资产。"
      },
      {
        "id": "ephemeral",
        "title": "保持 EphemeralObservation",
        "description": "一次外部搜索结果默认不进入 durable knowledge。",
        "owner": "Technical Design 1 asset observation contract",
        "storage": "runtime / query result",
        "object": "EphemeralObservation",
        "input": "provider-normalized AssetObservation。",
        "process": "结果可用于当前调查，但持久层 Observation 计数仍保持不变。",
        "output": "带 query/provider/time provenance 的短时事实。",
        "failure": "过期观测不会被当成当前互联网状态。",
        "payload": {
          "durable_observation_before_promotion": 0,
          "time_bounded": true
        },
        "note": "这正是互联网资产与普通 durable source 最大的生命周期差异。"
      },
      {
        "id": "promote",
        "title": "按需要显式晋升证据",
        "description": "当观测需要支撑回答、citation 或 InvestigationState 时，才进入 EvidenceIngress。",
        "owner": "packages/enrichment/assets/service.py + EvidenceIngress",
        "storage": "PostgreSQL Evidence",
        "object": "Observation",
        "input": "选中的 EphemeralObservation。",
        "process": "固定 provider、query、observed_at 与原始响应引用。",
        "output": "可长期引用的时点资产证据。",
        "failure": "重复 promotion 保持幂等；晋升不改变其时点语义。",
        "payload": {
          "promotion": "explicit",
          "durable_observation_after_promotion": 1
        },
        "note": "后续 asset→applicability join 仍是 M3 显式 backlog。"
      }
    ]
  },
  {
    "id": "bitget-incident",
    "path": "incident_signal",
    "title": "Bitget 热钱包安全事件 · 2026-09-25",
    "status": "事件来源归属与生命周期已闭合；在线可达性按手动报告处理",
    "summary": "BlockBeats 快讯转述 Lookonchain：约 3.516 亿美元资产被盗，攻击者把 EVM 链上大部分资金兑换为 67,982 ETH。Bitget 官方公告独立确认安全事件、约 3.516 亿美元受影响并暂停提现。",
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
        "当前实现边界",
        "事件信号、事件关联、晋升和长期保存策略已经实现；BlockBeats、Lookonchain 等来源已有显式 runtime owner，一手来源可由调查时 resolver 继续解析。"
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
        "id": "source-gap",
        "title": "解析事件来源归属",
        "description": "BlockBeats 与 Lookonchain 已有固定运行归属；受影响项目或厂商公告等一手来源在事件发生后由调查时 resolver 解析，并继续进入统一采集与证据链。",
        "owner": "packages/sources + config/sources",
        "storage": "外部来源 / PostgreSQL",
        "object": "IngestEnvelope（适配后）",
        "input": "BlockBeats 快讯、Lookonchain 上游监测和 Bitget 官方公告。",
        "process": "采集继续保留原始链接、发布时间、上游来源、来源角色和可以用于事件关联的强关联信息；是否此刻在线可达不改变来源归属。",
        "output": "符合事件处理接口的统一采集记录。",
        "failure": "提供方被反爬、限流、网络或凭据阻断时记录为 live reachability 状态，不把一次连接失败改写成生命周期未实现。",
        "payload": {
          "source_role": "signal / primary",
          "upstream_source": "Lookonchain",
          "runtime_ownership": "fixed_or_dynamic"
        },
        "note": "这个样例展示来源角色与事件生命周期；发布时不重新请求外部 URL 验证在线状态。"
      },
      {
        "id": "signal",
        "title": "提取事件信号",
        "description": "对已经接入的数据源，系统把标题、摘要、来源关系和关联信息整理成统一事件信号。",
        "owner": "packages/intelligence/incident/contracts.py",
        "storage": "Redis 事件信号暂存区",
        "object": "SignalItem",
        "input": "标题、摘要、来源角色、上游来源、实体线索、关联信息和待确认问题。",
        "process": "独立来源按上游来源或来源族归并；因此 BlockBeats 转述 Lookonchain 时，两条内容仍然属于同一个独立来源。",
        "output": "保留来源关系和强关联信息的统一事件信号。",
        "failure": "缺少标题、关联信息结构错误或上游来源格式非法时，不进入后续事件关联。",
        "payload": {
          "title": "Bitget security incident",
          "upstream_source": "Lookonchain",
          "anchors": {
            "address": [
              "0x770b10b273fC44Fe9197D6bF20F145c2e98463Ee"
            ]
          }
        },
        "note": "媒体数量不等于独立证据数量；转载链从这里开始折叠。"
      },
      {
        "id": "candidate",
        "title": "关联同一事件",
        "description": "系统使用交易哈希、链上地址、CVE/GHSA、IOC、域名、IP、事件编号、公告编号和提交记录等强关联信息查找同一事件。",
        "owner": "packages/intelligence/incident/correlator.py",
        "storage": "Redis 短期事件候选",
        "object": "IncidentCandidate",
        "input": "一个或多个已经规范化的事件信号。",
        "process": "根据强关联信息的重合情况合并事件候选，同时统计独立来源并更新待确认问题、关注优先级和下次检查时间。",
        "output": "与 Bitget 安全事件对应的短期事件候选。",
        "failure": "没有强关联信息时，不会仅凭标题相似或金额接近强行合并到已有事件。",
        "payload": {
          "anchor_set": {
            "address": [
              "0x770b10b273fC44Fe9197D6bF20F145c2e98463Ee"
            ],
            "advisory_id": [
              "12560603896024"
            ]
          },
          "independent_source_count": 2
        },
        "note": "页面中的地址和公告编号用于说明关联方式，并不表示每个来源都同时公开了这些字段。"
      },
      {
        "id": "promotion",
        "title": "判断是否长期保存",
        "description": "系统根据人工固定、官方或一手来源、直接证据，以及同一强关联信息上的独立来源互证，决定事件是否进入长期存储。",
        "owner": "packages/intelligence/incident/promotion.py",
        "storage": "策略判断",
        "object": "IncidentPromotionDecision",
        "input": "短期事件候选和仍然有效的支持来源。",
        "process": "Bitget 官方公告属于一手来源，可以单独满足长期保存条件；BlockBeats 与 Lookonchain 不会被错误计算为两份独立互证。",
        "output": "是否长期保存，以及对应的保存理由。",
        "failure": "两个来源如果支持的是不同关联信息，不能被当成“同一强关联信息上的独立互证”。",
        "payload": {
          "eligible": true,
          "reason": "primary_or_authority"
        },
        "note": "进入长期事件，只表示这个事件值得持续维护，并不等于其中每条细节都已经确认。"
      },
      {
        "id": "evidence",
        "title": "固定支持证据",
        "description": "系统选择真正支持长期保存理由的来源，并把原始信号重新经过统一证据入口保存。",
        "owner": "packages/intelligence/incident/promotion.py + ingestion",
        "storage": "PostgreSQL + S3/MinIO",
        "object": "Observation",
        "input": "被策略选中的官方来源、一手来源、直接证据或独立互证来源。",
        "process": "保存原始信号内容、来源角色、上游来源和具体来源观察记录。",
        "output": "长期事件可以直接引用的来源证据。",
        "failure": "同一事件重复执行不会重复创建长期事件；原始信号内容和记录不一致时拒绝继续。",
        "payload": {
          "promoted_from": "incident:signal:<signal_id>",
          "source_role": "primary"
        },
        "note": "“事件确实发生”和“67,982 ETH”这类链上细节可以由不同来源分别支撑。"
      },
      {
        "id": "incident",
        "title": "建立事件与时间线",
        "description": "满足长期保存条件后，系统建立长期安全事件、事件版本、时间线和来源关系，并保留各来源之间的独立性。",
        "owner": "packages/intelligence/storage/incident_models.py",
        "storage": "PostgreSQL",
        "object": "SecurityIncident · TimelineEvent · SourceLink",
        "input": "已经晋升的事件候选和对应来源证据。",
        "process": "形成当前摘要，为每条来源观察建立时间线事件和来源链接，并通知后续处理。",
        "output": "可以持续更新的安全事件状态和来源时间线。",
        "failure": "同一事件候选重复执行不会创建重复事件；来源链接继续保留上游来源和独立来源标识。",
        "payload": {
          "incident_type": "security-incident",
          "lifecycle": "active",
          "promotion_reason": "primary_or_authority"
        },
        "note": "事件对象把多来源组织在一起，但不会把不同来源支撑的具体事实压成一条无来源结论。"
      },
      {
        "id": "projection",
        "title": "生成当前事件视图",
        "description": "系统从长期事件、时间线和来源关系生成面向 API 和后续检索使用的当前事件视图。",
        "owner": "packages/intelligence/projections",
        "storage": "PostgreSQL 派生状态",
        "object": "current_incident_view",
        "input": "长期事件版本、时间线和来源关系。",
        "process": "汇总事件生命周期、当前摘要、时间线和来源多样性。",
        "output": "面向读取的当前事件状态。",
        "failure": "当前视图可以从底层事件状态重建；重建失败不会破坏时间线和原始来源证据。",
        "payload": {
          "incident": "Bitget security incident",
          "source_diversity": [
            "Lookonchain",
            "Bitget"
          ],
          "lifecycle": "active"
        },
        "note": "后续冲突研判可以继续基于这些来源级事实工作。"
      }
    ],
    "pathLabel": "安全事件信号",
    "flowSummary": "事件信号先保留来源和上游转载关系，再利用链上地址、交易哈希、公告编号等强关联信息判断是否属于同一事件；满足官方确认、直接证据或独立来源互证条件后，才转入长期事件和时间线。",
    "sampleKind": "公开事件案例"
  }
];
