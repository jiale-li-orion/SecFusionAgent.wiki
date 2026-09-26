window.SECFUSION_EXAMPLES = [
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
    "flowSummary": "高频漏洞更新先进入临时工作集；当记录进入调查、需要引用或出现来源冲突时，再固定原始证据并写入长期漏洞知识，随后补充其他来源的版本范围与修复信息。"
  },
  {
    "id": "vllm-pr",
    "path": "selective_index",
    "title": "vllm-project/vllm · PR #43426",
    "status": "仓库元数据已实现；代码变更关系待扩展",
    "summary": "PR #43426 提供了漏洞修复的直接代码上下文。当前系统已经能够保存重点仓库的元数据和来源证据，但还没有把 PR、Issue 和提交记录作为一等对象建立关系图。",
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
        "当前映射器处理的是仓库元数据；PR 和提交记录还没有进入正式关系图。"
      ]
    ],
    "checks": [
      "仓库全名、GitHub 数字 ID 和 node_id 是否能够稳定标识同一个仓库。",
      "仓库新快照出现时，可变字段如何结束同一来源旧值的当前状态。",
      "PR #43426 目前还不能作为独立对象被系统采集；PR/提交关系是明确的下一阶段缺口。"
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
        "title": "发现目标仓库",
        "description": "系统从重点仓库清单读取需要持续关注的仓库，并根据仓库更新时间维护采集进度。",
        "owner": "config/sources + packages/sources/adapters/github_repo.py",
        "storage": "PostgreSQL / GitHub",
        "object": "DiscoveredRef",
        "input": "配置中的 vllm-project/vllm 重点仓库。",
        "process": "检查仓库当前版本并调用 GitHub 仓库接口获取最新元数据。",
        "output": "当前仓库版本的统一采集记录。",
        "failure": "GitHub 认证、限流或数据结构错误都会记录为采集失败，并保留原有游标。",
        "payload": {
          "source_id": "github-target-repos",
          "repo_full_name": "vllm-project/vllm"
        },
        "note": "当前正式接入的对象粒度是仓库，还不是 PR。"
      },
      {
        "id": "evidence",
        "title": "固定仓库快照",
        "description": "写入仓库字段前，系统先保存本次 GitHub 返回的原始快照和来源版本。",
        "owner": "packages/intelligence/structured/service.py",
        "storage": "PostgreSQL + S3/MinIO",
        "object": "Observation",
        "input": "GitHub 仓库接口返回的统一采集记录。",
        "process": "保存原始返回内容和来源版本，再交给仓库映射器处理。",
        "output": "可重放的仓库来源观察。",
        "failure": "相同来源版本重复处理不会制造重复的长期状态。",
        "payload": {
          "full_name": "vllm-project/vllm",
          "object_type": "repository"
        },
        "note": "重点仓库索引仍然先固定证据，并不是直接把接口结果写进搜索索引。"
      },
      {
        "id": "mapping",
        "title": "提取仓库字段",
        "description": "系统从 GitHub 返回内容中提取仓库身份和可持续维护的结构化字段。",
        "owner": "packages/intelligence/structured/github_repo.py",
        "storage": "Normalization candidate",
        "object": "Repo · ClaimCandidate",
        "input": "已经固定来源的仓库 JSON。",
        "process": "提取仓库全名、GitHub ID、node_id、默认分支、可见性、star、fork、主要语言、许可证和时间字段。",
        "output": "仓库对象、稳定外部标识和仓库字段候选。",
        "failure": "缺少仓库全名等关键身份字段时拒绝写入，不通过猜测补全身份。",
        "payload": {
          "canonical_key": "github:vllm-project/vllm",
          "identifiers": [
            "github_repo",
            "github_repo_id",
            "github_node_id"
          ]
        },
        "note": "同一来源的新仓库快照会结束旧的可变字段当前状态。"
      },
      {
        "id": "knowledge",
        "title": "写入长期仓库状态",
        "description": "经过规范化的仓库字段连同来源证据一起写入长期知识，并形成新的知识版本。",
        "owner": "packages/intelligence/knowledge",
        "storage": "PostgreSQL",
        "object": "Repo · Claim · KnowledgeRevision",
        "input": "仓库对象和已经规范化的字段候选。",
        "process": "通过统一的证据写入边界保存仓库对象和字段。",
        "output": "可查询、可追溯的仓库当前字段和历史字段。",
        "failure": "重复快照按来源版本保持幂等；同一来源消失的字段会结束旧的当前状态。",
        "payload": {
          "repo": "vllm-project/vllm",
          "claims": [
            "github_default_branch",
            "github_language",
            "github_pushed_at"
          ]
        },
        "note": "当前正式实现到这里为止；PR #43426 还不是独立的长期对象。"
      },
      {
        "id": "gap",
        "title": "扩展代码变更关系",
        "description": "PR #43426 说明仅有仓库元数据还不足以表达“哪个代码变更修复了哪个漏洞”，因此需要继续接入 PR 和提交记录。",
        "owner": "尚未实现",
        "storage": "待设计",
        "object": "PullRequest · Commit · fixes Relation",
        "input": "PR #43426、对应的合并提交和 GHSA-94f4-hr76-p5j6。",
        "process": "后续需要采集 PR 和提交对象，并利用明确的修复引用建立代码变更到漏洞的关系。",
        "output": "仓库、PR、提交记录和漏洞之间的可追溯关系。",
        "failure": "在这部分适配器实现前，页面不能把 PR 样例描述成系统已经正式采集的对象。",
        "payload": {
          "planned_object": "PullRequest:43426",
          "planned_relation": "fixes -> GHSA-94f4-hr76-p5j6"
        },
        "note": "这一阶段是明确的实现缺口，用真实 PR 作为后续验收对象。"
      }
    ],
    "pathLabel": "重点仓库索引",
    "flowSummary": "当前路径从受管仓库清单出发，固定仓库快照并写入长期仓库状态；PR #43426 用来检验下一阶段是否能把代码变更和漏洞修复关系继续接入。"
  },
  {
    "id": "skillsecurer",
    "path": "durable_managed",
    "title": "arXiv:2609.14079 · SkillSecurer",
    "status": "当前路径已实现",
    "summary": "这篇 2026-09-12 发布的论文研究 AI Agent Skill 中的提示注入风险。该类内容会长期保存论文版本、原始 PDF 和正文切块，并生成等待后续研判的研究洞见候选。",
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
      "论文发布新版本时是否新增版本记录，而不是覆盖旧 PDF。",
      "正文切块是否保留页码和文本位置，使后续引用能够回到原文。",
      "研究洞见候选当前只表示“已归档的原始证据”，后续仍需要语义抽取和研判。"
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
    "flowSummary": "研究内容从论文发现开始，先保存原始 PDF 和版本，再解析正文并建立可精确引用的切块；论文中的结论仍保留为来源明确的研究候选，不直接视为系统已确认事实。"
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
    "flowSummary": "事件信号先保留来源和上游转载关系，再利用链上地址、交易哈希、公告编号等强关联信息判断是否属于同一事件；满足官方确认、直接证据或独立来源互证条件后，才转入长期事件和时间线。"
  }
];
