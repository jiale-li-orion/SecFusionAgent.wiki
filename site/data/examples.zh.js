window.SECFUSION_EXAMPLES = [
  {
    id: 'vllm-cve',
    path: 'hot_window',
    title: 'CVE-2026-48746 · vLLM OpenAI API 认证绕过',
    status: '当前路径已实现',
    summary: 'NVD 负责高频漏洞发现；进入长期路径后由 GHSA / OSV 补充 package、affected range、patch 和源码关系。该样例同时连接到 vLLM 修复 PR #43426。',
    identity: ['CVE-2026-48746', 'GHSA-94f4-hr76-p5j6', 'pkg:pypi/vllm'],
    sourceFacts: [
      ['GitHub Advisory', 'Critical / CVSS 9.1；vLLM >= 0.3.0, < 0.22.0；patched 0.22.0'],
      ['OSV', '补充 PyPI package range 与 Git introduced/fixed events'],
      ['vLLM repository', 'PR #43426 修正 AuthenticationMiddleware path extraction']
    ],
    flow: ['NVD', 'AcquisitionRun', 'HotBugRecord', 'Promotion', 'Observation', 'Object / Claim', 'GHSA + OSV', 'Current Projection'],
    checks: [
      'CVE、GHSA、package 和 repo 能否归并到同一 Vulnerability 对象。',
      'GHSA / OSV 的 affected range 与 patch version 如何保留来源差异，而不是直接覆盖。',
      'repo PR / commit 关系应进入 selective_index，而不是复制进漏洞正文。'
    ],
    links: [
      ['GitHub Advisory', 'https://github.com/advisories/GHSA-94f4-hr76-p5j6'],
      ['OSV', 'https://osv.dev/vulnerability/GHSA-94f4-hr76-p5j6'],
      ['NVD', 'https://nvd.nist.gov/vuln/detail/CVE-2026-48746'],
      ['vLLM PR #43426', 'https://github.com/vllm-project/vllm/pull/43426']
    ],
    stages: [
      {
        id: 'discover', title: '来源发现与抓取',
        description: 'NVD Source Adapter 按 source cursor 发现更新记录，并把具体 CVE revision 抓取为统一 IngestEnvelope。',
        owner: 'packages/sources + packages/monitoring', storage: 'NVD / AcquisitionRun', object: 'DiscoveredRef · IngestEnvelope',
        input: 'SourceDefinition、SourceState 与上次 last-modified cursor。',
        process: 'discover 得到待处理 CVE；fetch 固定 external_object_id、external_revision、canonical_url 与 acquisition_run_id。',
        output: 'CVE-2026-48746 对应的 IngestEnvelope。',
        failure: '来源超时、限流或 schema 变化写入 AcquisitionRun；checkpoint 未完整接受时不推进 cursor。',
        payload: {source_id: 'nvd-cves-2', external_object_id: 'CVE-2026-48746', trigger: 'scheduled'},
        note: '读取成功只表示拿到了来源版本，不等于已经形成长期知识。'
      },
      {
        id: 'acquisition', title: '采集运行状态',
        description: 'Collection runtime 在实际来源调用前建立 AcquisitionRun，并在整个 checkpoint 完成后提交 next cursor。',
        owner: 'packages/monitoring/run_service.py + runtime.py', storage: 'PostgreSQL', object: 'AcquisitionRun · SourceState',
        input: 'NVD source definition、trigger 与当前 cursor。',
        process: '记录 run 状态，调用 adapter/collector，并在 accepted items 完整处理后更新 source cursor。',
        output: '可审计的采集运行记录与安全推进的 next cursor。',
        failure: 'timeout / auth / rate limit / schema failure 会写入 run failure；部分失败不会越过 checkpoint。',
        payload: {source_id: 'nvd-cves-2', trigger: 'scheduled', status: 'running', cursor_policy: 'commit-after-accept'},
        note: 'AcquisitionRun 负责外部访问的运行 provenance；HotBugRecord 负责漏洞工作状态，两者不是同一层。'
      },
      {
        id: 'hot', title: '热工作集',
        description: 'NVD 属于 hot_window。HotBugIngress 做字段级变化检测并把当前工作状态写入 Redis。',
        owner: 'packages/intelligence/normalization + hot_cache', storage: 'Redis Hot Cache', object: 'HotBugRecord',
        input: 'NVD IngestEnvelope。',
        process: '比较 change recency 与字段差异，更新 projection、changed_fields 和 priority signals。',
        output: '有界、可淘汰的当前漏洞工作记录。',
        failure: 'Redis 热状态允许 TTL / LFU / LRU 淘汰；采集失败保留旧 cursor，重复记录由幂等吸收。',
        payload: {cve_id: 'CVE-2026-48746', cvss_v3: 9.1, retention_mode: 'hot_window'},
        note: 'Hot cache 不是 authority；它服务高频变化和工作集，而不是保存完整历史。'
      },
      {
        id: 'promotion', title: '晋升长期路径',
        description: '当记录进入调查、引用、评测、来源冲突或形成长期关系时，PromotionService 把热状态带回长期证据路径。',
        owner: 'packages/intelligence/promotion', storage: 'PostgreSQL transaction + Artifact Store', object: 'PromotionResult',
        input: 'HotBugRecord + 明确的 promotion reason。',
        process: '重新构造可追溯输入，先固定 evidence，再执行 canonical knowledge write。',
        output: 'Observation、Artifact、规范对象和后续 outbox 事件。',
        failure: '长期事务成功前不认为晋升完成；相同来源 revision 重放必须幂等。',
        payload: {cve_id: 'CVE-2026-48746', reason: 'investigation_requested', promote: true},
        note: '晋升是 hot_window 与 durable knowledge 的写入门。'
      },
      {
        id: 'evidence', title: '证据固定',
        description: 'EvidenceIngress 保存来源 revision、原始内容和 locator，使后续 claim 可以回到具体证据位置。',
        owner: 'packages/intelligence/ingestion', storage: 'PostgreSQL + S3/MinIO', object: 'Observation · EvidenceArtifact · EvidenceLink',
        input: '需要长期保存的 CVE 来源版本。',
        process: '按 source revision 建 Observation；需要保存的原始 JSON 写入 Artifact Store，并生成 locator。',
        output: '稳定的 evidence reference。',
        failure: 'source revision 是重放和幂等边界；长期 claim 不允许绕过 EvidenceIngress。',
        payload: {source_id: 'nvd-cves-2', external_object_id: 'CVE-2026-48746', locator: {kind: 'jsonpath', path: '$.cve.metrics'}},
        note: '从这里开始，长期状态具备来源版本和定位信息。'
      },
      {
        id: 'knowledge', title: '规范知识',
        description: 'EvidenceBackedKnowledgeWriter 把漏洞写成 Object / ExternalIdentifier / Claim / Relation，并维护 knowledge revision。',
        owner: 'packages/intelligence/knowledge', storage: 'PostgreSQL', object: 'Object · Claim · Relation · KnowledgeRevision',
        input: 'Evidence-backed normalization candidate。',
        process: '同一来源的新 snapshot supersede 旧 current predicates；跨来源差异继续并存。',
        output: 'Vulnerability 对象、CVE/GHSA 外部标识、带 provenance 的字段与关系。',
        failure: '重复 revision 保持幂等；跨来源冲突不通过 last-write-wins 消失。',
        payload: {object: 'Vulnerability:CVE-2026-48746', external_ids: ['CVE-2026-48746', 'GHSA-94f4-hr76-p5j6'], cvss_score: 9.1},
        note: 'M2/M3 accepted 是写入门，不代表 M4 已经确认冲突值。'
      },
      {
        id: 'enrichment', title: 'Provider 富化',
        description: 'canonical knowledge 变化通过 outbox 请求 OSV / GitHub Advisory 等 provider-backed enrichment；每次查询重新建立 AcquisitionRun。',
        owner: 'packages/enrichment + apps/worker', storage: 'PostgreSQL + Artifact Store', object: 'enrichment.requested · child AcquisitionRun',
        input: 'CVE-2026-48746 的 canonical object 与 enrichment.requested。',
        process: '按 CVE/GHSA 查询 OSV 和 GitHub Advisory；返回结果再次经过 Acquisition + Evidence。',
        output: 'affected range、patched version、GHSA identifier 等新增 claim / relation。',
        failure: 'outbox 与 canonical transaction 同事务提交；consumer 以 revision / idempotency key 安全重放。',
        payload: {providers: ['osv', 'github-global-advisory'], affected: '>=0.3.0,<0.22.0', patched: '0.22.0'},
        note: '富化不是 provenance 旁路，provider 返回值仍然是外部证据。'
      },
      {
        id: 'projection', title: '当前漏洞视图',
        description: 'CurrentProjectionService 从 revisioned knowledge 生成 API / Retrieval 使用的可重建当前视图。',
        owner: 'packages/intelligence/projections', storage: 'PostgreSQL derived state', object: 'current_vulnerability_view',
        input: 'knowledge.changed + durable claims / relations。',
        process: '选择 current value，同时保留来源和 conflict alternatives。',
        output: '面向读取的漏洞当前状态。',
        failure: 'projection 可从底层 revisioned state 重建；重建失败不修改 evidence / claim / relation。',
        payload: {cve_id: 'CVE-2026-48746', cvss_score: 9.1, affected: '>=0.3.0,<0.22.0', patched: '0.22.0'},
        note: '当前视图是派生状态，不是新的证据 authority。'
      }
    ]
  },
  {
    id: 'vllm-pr',
    path: 'selective_index',
    title: 'vllm-project/vllm · PR #43426',
    status: 'Repo metadata 已实现；PR / commit graph 待扩展',
    summary: 'PR #43426 为漏洞修复提供了直接的代码上下文。当前 selective_index 已能持久化 target repo 元数据与来源证据，但 PR / issue / commit graph 尚未实现，因此该 PR 同时作为后续扩展的验收对象。',
    identity: ['repo:vllm-project/vllm', 'pull_request:43426', 'GHSA-94f4-hr76-p5j6'],
    sourceFacts: [
      ['Repository', 'vllm-project/vllm 已在 target repo registry 中'],
      ['Pull request', '2026-05-22 merged；直接标注 Fixes GHSA-94f4-hr76-p5j6'],
      ['Current boundary', '当前 mapper 只处理 repository payload；PR / commit 尚未进入正式 graph']
    ],
    flow: ['Target repo registry', 'GitHubRepoAdapter', 'Observation', 'GitHubRepoMapper', 'Repo + claims', 'knowledge.changed'],
    checks: [
      'repo full_name、provider id、node_id 已可作为稳定外部标识。',
      'repository snapshot 的可变字段使用 replace_predicates 结束同源旧 current state。',
      'PR #43426 目前不能被当前 adapter 作为一等对象 ingest；PR / commit graph 是明确的 source expansion gap。'
    ],
    links: [
      ['vLLM repository', 'https://github.com/vllm-project/vllm'],
      ['vLLM PR #43426', 'https://github.com/vllm-project/vllm/pull/43426'],
      ['vLLM Security Advisory', 'https://github.com/vllm-project/vllm/security/advisories/GHSA-94f4-hr76-p5j6']
    ],
    stages: [
      {
        id: 'registry', title: '目标仓库发现',
        description: 'GitHub repo source 从 registry 中读取受管仓库列表，并根据 repo pushed_at / updated_at 维护采集 cursor。',
        owner: 'config/sources + packages/sources/adapters/github_repo.py', storage: 'SourceState / AcquisitionRun', object: 'DiscoveredRef',
        input: '配置中的 vllm-project/vllm target repo。',
        process: 'discover 读取仓库当前 metadata revision；fetch 调 GitHub repository API。',
        output: 'repository IngestEnvelope。',
        failure: 'GitHub auth、rate limit、schema error 由 AcquisitionRun 记录；失败不推进 cursor。',
        payload: {source_id: 'github-target-repos', repo_full_name: 'vllm-project/vllm'},
        note: '当前 source contract 的对象粒度是 repository，不是 PR。'
      },
      {
        id: 'evidence', title: '仓库证据固定',
        description: 'StructuredIndexService 先调用 EvidenceIngress，把 repository API snapshot 固定成 Observation。',
        owner: 'packages/intelligence/structured/service.py', storage: 'PostgreSQL + S3/MinIO', object: 'Observation',
        input: 'GitHub repository IngestEnvelope。',
        process: '保存原始 provider payload 与 source revision，再进入 mapper。',
        output: '可重放的 repository observation。',
        failure: '相同 observation replay 不重复制造长期状态。',
        payload: {full_name: 'vllm-project/vllm', object_type: 'repository'},
        note: 'selective_index 不是“只存索引”；当前实现仍先保存 evidence。'
      },
      {
        id: 'mapping', title: 'Repo 规范化',
        description: 'GitHubRepoMapper 把 provider payload 规范成 Repo 对象、稳定外部标识和 repository claims。',
        owner: 'packages/intelligence/structured/github_repo.py', storage: 'Normalization candidate', object: 'Repo · ClaimCandidate',
        input: 'repository Observation 对应的原始 JSON。',
        process: '提取 full_name、provider id、node_id、default_branch、visibility、stars、forks、language、license、时间字段。',
        output: 'Repo root object + repository claims + replace_predicates。',
        failure: '缺少 full_name 等 schema contract 时拒绝写入；不会猜测 repo identity。',
        payload: {canonical_key: 'github:vllm-project/vllm', identifiers: ['github_repo', 'github_repo_id', 'github_node_id']},
        note: '同一来源的新 repository snapshot 会结束旧的可变 claim current state。'
      },
      {
        id: 'knowledge', title: '长期 Repo 状态',
        description: 'EvidenceBackedKnowledgeWriter 把 Repo candidate 写入规范知识，并产生 knowledge revision。',
        owner: 'packages/intelligence/knowledge', storage: 'PostgreSQL', object: 'Repo · Claim · KnowledgeRevision',
        input: 'GitHubRepoMapper 产生的 candidate。',
        process: '以 evidence-backed write 写入 Repo 对象和 claims。',
        output: '可查询、可追溯的 repository 当前与历史字段。',
        failure: '重复 snapshot 按来源 revision 幂等；同源被删除字段通过 replace_predicates 结束 current state。',
        payload: {repo: 'vllm-project/vllm', claims: ['github_default_branch', 'github_language', 'github_pushed_at']},
        note: '当前输出到这里为止；PR #43426 尚未成为独立 Object / Relation。'
      },
      {
        id: 'gap', title: 'PR / commit 扩展边界',
        description: 'PR #43426 已证明 repo-level metadata 不足以表达“漏洞由哪个变更修复”。这是下一阶段 source expansion 的具体验收对象。',
        owner: '尚未实现', storage: '待设计', object: 'PullRequest · Commit · fixes Relation',
        input: 'PR #43426、merge commit、GHSA-94f4-hr76-p5j6。',
        process: '未来需要抓取 PR / commit，并使用显式 Fixes GHSA 关系连接 vulnerability。',
        output: 'repo → PR → commit → vulnerability 的可追溯 graph。',
        failure: '在 adapter 未实现前，不能把页面上的 PR 样例写成当前运行时已经 ingest 的对象。',
        payload: {planned_object: 'PullRequest:43426', planned_relation: 'fixes -> GHSA-94f4-hr76-p5j6'},
        note: '该阶段是明确的实现缺口，不属于当前已完成数据路径。'
      }
    ]
  },
  {
    id: 'skillsecurer',
    path: 'durable_managed',
    title: 'arXiv:2609.14079 · SkillSecurer',
    status: '当前路径已实现',
    summary: '2026-09-12 发布的 Agent Skill 安全论文，讨论 prompt-injection 风险的生成、检测、定位与修复。该类内容直接保存文档 revision、原始 PDF、切块和 InsightCandidate。',
    identity: ['arXiv:2609.14079', 'ResearchWork', 'DocumentRevision'],
    sourceFacts: [
      ['Title', 'SkillSecurer: Detecting and Patching Prompt-Injection Vulnerabilities in AI Agent Skills'],
      ['Authors', 'Donato Mecca, Alberto Verna, Youness Bouchari, Nikhil Jha, Marco Mellia'],
      ['Evidence semantics', '论文实验结论保留为 paper-backed candidate，不直接升级为系统已确认事实']
    ],
    flow: ['arXiv Atom', 'PDF fetch', 'Observation + Artifact', 'ResearchWork', 'DocumentRevision', 'Chunk', 'InsightCandidate', 'knowledge.changed'],
    checks: [
      '论文版本变化时保留新的 DocumentRevision，而不是覆盖旧 PDF。',
      'Chunk locator 保留 page / text range，使后续引用能回到原文。',
      'InsightCandidate 当前 evidence_maturity=raw_managed，后续仍需更高层语义处理。'
    ],
    links: [['arXiv', 'https://arxiv.org/abs/2609.14079']],
    stages: [
      {
        id: 'discover', title: '论文发现',
        description: 'ArxivAdapter 使用 source search_query 读取 Atom feed，发现论文及其外部 revision。',
        owner: 'packages/sources/adapters/arxiv.py', storage: 'arXiv / AcquisitionRun', object: 'DiscoveredRef',
        input: 'AI security managed-content query + SourceState cursor。',
        process: '解析 Atom entry，提取 arXiv id、title、published/updated 和 PDF URL。',
        output: 'arXiv:2609.14079 DiscoveredRef。',
        failure: 'Atom schema 缺字段、rate limit、fetch failure 进入 source failure state；cursor 不越过失败 checkpoint。',
        payload: {arxiv_id: '2609.14079', source_id: 'arxiv-ai-security'},
        note: '发现 metadata 后仍需要抓取正文；摘要本身不是长期文档证据的全部内容。'
      },
      {
        id: 'artifact', title: 'PDF 与证据固定',
        description: 'fetch 下载 PDF，ManagedDocumentService 先通过 EvidenceIngress 保存 Observation 和原始 artifact。',
        owner: 'packages/intelligence/documents + ingestion', storage: 'PostgreSQL + S3/MinIO', object: 'Observation · EvidenceArtifact',
        input: 'PDF IngestEnvelope。',
        process: '按 arXiv external_revision / content_hash 固定当前论文版本。',
        output: '可追溯到具体论文 revision 的 artifact。',
        failure: '相同 observation replay 返回现有版本；新 arXiv revision 不覆盖旧 artifact。',
        payload: {external_object_id: '2609.14079', media_type: 'application/pdf'},
        note: '原始 PDF 是长期证据；后续 DocumentProjection 和 chunk 都可以重建。'
      },
      {
        id: 'document', title: 'ResearchWork 与 DocumentRevision',
        description: '服务建立 ResearchWork canonical object，并为这次 Observation 建独立 DocumentRevision。',
        owner: 'packages/intelligence/documents/service.py', storage: 'PostgreSQL', object: 'ResearchWork · Document · DocumentRevision',
        input: 'Observation + parsed document metadata。',
        process: 'arXiv id 成为 external identifier；title/source_family 进入 object properties；revision 绑定 observation。',
        output: '长期 ResearchWork 和不可覆盖的版本记录。',
        failure: '同一 document 的新 revision 追加记录；不通过更新一行覆盖历史。',
        payload: {object_type: 'ResearchWork', canonical_key: 'arxiv:2609.14079', change_type: 'new_document'},
        note: 'Document 是来源投影，ResearchWork 是长期知识对象，两者职责不同。'
      },
      {
        id: 'chunks', title: '正文解析与切块',
        description: 'PDFDocumentParser 解析正文，chunk_sections 产生带 page / char locator 的 DocumentChunk。',
        owner: 'packages/intelligence/documents/parsers + chunking.py', storage: 'PostgreSQL', object: 'DocumentChunk',
        input: '当前 DocumentRevision 对应 PDF。',
        process: '按 section / page / text range 切块，计算 content_hash，并标记 index_status=pending。',
        output: '可检索、可精确引用的 chunks。',
        failure: 'chunk 是 revision 派生状态；parser/chunker 版本可用于后续重建。',
        payload: {locator: {kind: 'pdf_page', page: 1}, index_status: 'pending'},
        note: '后续引用应落到 chunk locator，而不是只引用整篇论文 URL。'
      },
      {
        id: 'insight', title: 'InsightCandidate',
        description: '每个新 DocumentRevision 建立 InsightCandidate，作为后续语义抽取与研判的候选入口。',
        owner: 'packages/intelligence/documents/service.py', storage: 'PostgreSQL', object: 'InsightCandidate',
        input: 'DocumentRevision + related ResearchWork。',
        process: '记录 change_type、evidence_maturity=raw_managed、promotion_state=candidate。',
        output: '与原文 revision 绑定的 insight candidate。',
        failure: '候选不是 confirmed claim；论文结论不会因为 ingest 成功自动成为系统事实。',
        payload: {change_type: 'new_document', evidence_maturity: 'raw_managed', promotion_state: 'candidate'},
        note: '这正是 managed content 与普通网页摘要的关键区别。'
      },
      {
        id: 'change', title: 'Knowledge change 通知',
        description: 'ResearchWork / DocumentRevision 写入后产生 knowledge.changed outbox，供后续索引和处理消费。',
        owner: 'packages/intelligence/documents/service.py', storage: 'PostgreSQL Outbox', object: 'knowledge.changed',
        input: '本次 document processing run 的 knowledge revision。',
        process: '事务内同时提交 knowledge change 和 outbox event。',
        output: '异步消费者可基于 revision 重建索引或启动后续处理。',
        failure: '业务状态和 outbox 同事务，避免“数据写成功但通知丢失”。',
        payload: {topic: 'knowledge.changed', object: 'arxiv:2609.14079'},
        note: '当前页面不把后续 M4–M6 推理假装成已经实现。'
      }
    ]
  },
  {
    id: 'bitget-incident',
    path: 'incident_signal',
    title: 'Bitget 热钱包安全事件 · 2026-09-25',
    status: 'Incident model 已实现；BlockBeats / on-chain adapter 待接入',
    summary: 'BlockBeats 08:19 快讯转述 Lookonchain：约 3.516 亿美元资产被盗，攻击者将 EVM 链上大部分资金兑换为 67,982 ETH。Bitget 官方公告独立确认安全事件、约 3.516 亿美元受影响和暂停提现。',
    identity: ['Bitget notice 12560603896024', '0x770b10b273fC44Fe9197D6bF20F145c2e98463Ee', 'upstream:Lookonchain'],
    sourceFacts: [
      ['BlockBeats / Lookonchain', '67,982 ETH / 约 1.83 亿美元；BlockBeats 明确上游为 Lookonchain，因此二者不是独立 corroboration'],
      ['Bitget official', '18:31 UTC 检测到异常转账；约 3.516 亿美元受影响；冷钱包未受影响；提现暂停'],
      ['Current boundary', 'IncidentSignal / Correlator / Promotion 已实现；BlockBeats 和 on-chain telemetry adapter 尚未进入 source registry']
    ],
    flow: ['News / primary source', 'SignalItem', 'Strong-anchor correlation', 'IncidentCandidate', 'Promotion policy', 'Observation', 'SecurityIncident + Timeline', 'Current Projection'],
    checks: [
      '转载关系必须折叠 upstream_source；BlockBeats + Lookonchain 不构成两份独立证据。',
      'address / advisory_id 等强锚点用于关联；“金额接近”本身不应独立触发事件合并。',
      'Bitget 官方 primary source 可以触发 promotion，但它没有自动确认 Lookonchain 的 67,982 ETH claim。',
      '当前明确 source gap 是 Web3 breaking news 与 on-chain telemetry adapter。'
    ],
    links: [
      ['BlockBeats Newsflash', 'https://www.theblockbeats.info/newsflash/'],
      ['Lookonchain', 'https://lookonchain.com/feeds/74094'],
      ['Bitget official notice', 'https://www.bitget.com/zh-CN/support/articles/12560603896024']
    ],
    stages: [
      {
        id: 'source-gap', title: '事件来源接入',
        description: '当前 runtime 已支持 incident_signal，但 source registry 里只有已接入的 RSS incident source；BlockBeats / Lookonchain / on-chain telemetry 仍是明确接入缺口。',
        owner: 'packages/sources + config/sources', storage: '外部来源 / SourceState', object: 'IngestEnvelope（适配后）',
        input: 'BlockBeats 快讯、Lookonchain 上游监测、Bitget 官方公告。',
        process: '未来 adapter 需要保留 canonical_url、published_at、upstream_source、anchors 与 source role。',
        output: '符合 GenericNewsSignalExtractor schema 的 incident envelope。',
        failure: 'adapter 尚未实现时，网站样例只能作为 source validation，不应伪装成系统已真实采集。',
        payload: {source_role: 'signal / primary', upstream_source: 'Lookonchain', adapter_status: 'pending'},
        note: '这是样例直接暴露出的 source expansion TODO。'
      },
      {
        id: 'signal', title: 'SignalItem 提取',
        description: '对已接入的 incident source，GenericNewsSignalExtractor 把统一 envelope 规范成 SignalItem。',
        owner: 'packages/intelligence/incident/contracts.py', storage: 'Redis incident signal store', object: 'SignalItem',
        input: 'title、summary、source role、upstream_source、entity_hints、anchors、unresolved_questions。',
        process: 'independence_key = upstream_source 或 source_family；因此 BlockBeats 转述 Lookonchain 时二者属于同一独立来源。',
        output: '带 provenance 和 strong anchors 的 SignalItem。',
        failure: '缺 title、错误 anchors schema 或 upstream_source 类型不合法时拒绝进入 correlator。',
        payload: {title: 'Bitget security incident', upstream_source: 'Lookonchain', anchors: {address: ['0x770b10b273fC44Fe9197D6bF20F145c2e98463Ee']}},
        note: '“媒体数量”不是独立证据数量；转载链在这里就开始折叠。'
      },
      {
        id: 'candidate', title: '强锚点关联',
        description: 'IncidentCorrelator 只使用 tx_hash、address、CVE、GHSA、IOC、domain、IP、incident/advisory id、commit 等 strong anchors 查找已有 candidate。',
        owner: 'packages/intelligence/incident/correlator.py', storage: 'Redis + TTL', object: 'IncidentCandidate',
        input: '一个或多个 SignalItem。',
        process: '按 strong anchor overlap 合并 candidate，统计 independence_key，更新 unresolved questions、watch_priority 和 next_poll_at。',
        output: 'Bitget 事件对应的 IncidentCandidate。',
        failure: '没有 strong anchor 时不会仅靠“金额/标题相似”硬合并到已有事件；候选过期后需要重新形成。',
        payload: {anchor_set: {address: ['0x770b10b273fC44Fe9197D6bF20F145c2e98463Ee'], advisory_id: ['12560603896024']}, independent_source_count: 2},
        note: '页面中的两个 anchor 用于展示关联结构，不声称所有来源同时公开了相同字段。'
      },
      {
        id: 'promotion', title: '事件晋升判断',
        description: 'IncidentPromotionPolicy 根据 analyst pin、primary/authority source、direct evidence anchor 或同一 strong anchor 的独立 corroboration 决定是否长期保存。',
        owner: 'packages/intelligence/incident/promotion.py', storage: 'Policy decision', object: 'IncidentPromotionDecision',
        input: 'IncidentCandidate + surviving SignalItems。',
        process: 'Bitget 官方公告属于 primary source，可形成 primary_or_authority promotion；BlockBeats + Lookonchain 不会被错误计为两份独立 corroboration。',
        output: 'eligible + promotion reason。',
        failure: '不同来源只是在不同 anchor 上各说一件事，不满足“同一 strong anchor 独立 corroboration”。',
        payload: {eligible: true, reason: 'primary_or_authority'},
        note: 'promotion 只决定进入长期 incident state，不代表所有事件 claim 都已经 confirmed。'
      },
      {
        id: 'evidence', title: '支持信号固定',
        description: 'PromotionService 选择支持 promotion reason 的 signals，并把它们重新构造成 IngestEnvelope 进入 EvidenceIngress。',
        owner: 'packages/intelligence/incident/promotion.py + ingestion', storage: 'PostgreSQL + S3/MinIO', object: 'Observation',
        input: '被 promotion policy 选中的 primary / authority / direct / independent signals。',
        process: '保存原始 signal payload、source role、upstream_source 和 observation。',
        output: '长期 incident 可引用的 source observations。',
        failure: 'promotion replay 读取已有 SecurityIncident；signal payload hash 与记录不一致时拒绝晋升。',
        payload: {promoted_from: 'incident:signal:<signal_id>', source_role: 'primary'},
        note: '67,982 ETH 这类链上 claim 和“事件确实发生”可以来自不同 observation。'
      },
      {
        id: 'incident', title: 'SecurityIncident 与时间线',
        description: '晋升后建立 SecurityIncident、IncidentRevision、TimelineEvent 和 IncidentSourceLink，并保留 independence_key。',
        owner: 'packages/intelligence/storage/incident_models.py', storage: 'PostgreSQL', object: 'SecurityIncident · TimelineEvent · SourceLink',
        input: 'promoted candidate + selected observations。',
        process: 'latest supporting signal 形成 current_summary；每个 observation 建 timeline event / source link；写 incident.changed outbox。',
        output: '可长期追踪的事件状态与来源时间线。',
        failure: '相同 candidate replay 不重复创建 incident；source link 保留 upstream_source 和 independence_key。',
        payload: {incident_type: 'security-incident', lifecycle: 'active', promotion_reason: 'primary_or_authority'},
        note: '事件对象聚合来源，但不会把不同来源 claim 的 provenance 压平。'
      },
      {
        id: 'projection', title: '当前事件视图',
        description: 'CurrentProjectionService 从 SecurityIncident、timeline 和 source links 生成可重建 current incident view。',
        owner: 'packages/intelligence/projections', storage: 'PostgreSQL derived state', object: 'current_incident_view',
        input: 'incident.changed + durable incident revision。',
        process: '汇总 lifecycle、summary、timeline 和 source diversity。',
        output: '供 API / 后续 Retrieval 使用的当前事件状态。',
        failure: 'projection 是 derived state；重建失败不破坏底层 timeline 与 observations。',
        payload: {incident: 'Bitget security incident', source_diversity: ['Lookonchain', 'Bitget'], lifecycle: 'active'},
        note: '后续 M4 冲突处理可以基于这些来源级事实继续工作。'
      }
    ]
  }
];
