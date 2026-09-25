window.SECFUSION_EXAMPLES = [
  {
    id: 'vllm-cve',
    path: 'hot_window',
    title: 'CVE-2026-48746 · vLLM OpenAI API 认证绕过',
    status: '当前路径已实现',
    summary: 'NVD 负责高频漏洞发现；进入调查后由 GHSA / OSV 补充 package、affected range、patch 和源码关系。该样例同时连接到 vLLM 修复 PR #43426。',
    identity: ['CVE-2026-48746', 'GHSA-94f4-hr76-p5j6', 'pkg:pypi/vllm'],
    sourceFacts: [
      ['GitHub Advisory', 'Critical / CVSS 9.1；vLLM >= 0.3.0, < 0.22.0；patched 0.22.0'],
      ['OSV', '补充 PyPI package range 与 Git introduced/fixed events'],
      ['vLLM repository', 'PR #43426 修正 AuthenticationMiddleware path extraction']
    ],
    flow: ['NVD', 'HotBugRecord', 'Promotion', 'Observation', 'Object / Claim', 'GHSA + OSV enrichment', 'Current Projection'],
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
    ]
  },
  {
    id: 'vllm-pr',
    path: 'selective_index',
    title: 'vllm-project/vllm · PR #43426',
    status: 'Repo metadata 已实现；PR / commit graph 待扩展',
    summary: '该 PR 于 2026-05-22 合并，标题为 “[Frontend] Simplify AuthenticationMiddleware path extraction”，并直接标注 Fixes GHSA-94f4-hr76-p5j6。它提供漏洞记录无法完整表达的修复上下文。',
    identity: ['repo:vllm-project/vllm', 'pull_request:43426', 'GHSA-94f4-hr76-p5j6'],
    sourceFacts: [
      ['Repository', 'vllm-project/vllm，已在 target repo registry 中'],
      ['Pull request', '2026-05-22 merged；1 commit；直接关联 GHSA'],
      ['Change intent', '直接使用 scope["path"]，避免通过 URL(scope=scope).path 重建路径']
    ],
    flow: ['GitHub repo watch', 'Repo revision', 'PR / commit object', 'Relation to GHSA', 'Evidence promotion when needed'],
    checks: [
      'repo full_name、PR number、commit SHA 应分别成为稳定外部标识。',
      'PR 的 “Fixes GHSA” 关系可以直接连接 vulnerability，而不是依赖语义检索猜测。',
      '当前 repo adapter 只做到元数据 first pass；这个样例给出了下一阶段 issue / PR / commit graph 的验收对象。'
    ],
    links: [
      ['vLLM PR #43426', 'https://github.com/vllm-project/vllm/pull/43426'],
      ['vLLM Security Advisory', 'https://github.com/vllm-project/vllm/security/advisories/GHSA-94f4-hr76-p5j6']
    ]
  },
  {
    id: 'skillsecurer',
    path: 'durable_managed',
    title: 'arXiv:2609.14079 · SkillSecurer',
    status: '当前路径已实现',
    summary: '2026-09-12 发布的 Agent Skill 安全论文，讨论 prompt-injection 风险的生成、检测、定位与修复。该类内容适合保存完整文档 revision，再从正文中生成可追溯 InsightCandidate。',
    identity: ['arXiv:2609.14079', 'research_work', 'agent-skill-security'],
    sourceFacts: [
      ['Title', 'SkillSecurer: Detecting and Patching Prompt-Injection Vulnerabilities in AI Agent Skills'],
      ['Authors', 'Donato Mecca, Alberto Verna, Youness Bouchari, Nikhil Jha, Marco Mellia'],
      ['Paper claims', '九类 threat；controlled benchmark 与 in-the-wild skill analysis；结果属于论文 claim，不直接升级为系统事实']
    ],
    flow: ['arXiv Atom', 'PDF artifact', 'ResearchWork', 'DocumentRevision', 'Chunk', 'InsightCandidate'],
    checks: [
      '论文版本变化时保留 revision，而不是覆盖旧 PDF。',
      '论文中的实验结论必须保留 paper evidence，不转写成无来源的“已知事实”。',
      '可抽取 Agent Skill、prompt injection、scanner、benchmark 等实体，与 04 风险语义建立后续 relation。'
    ],
    links: [
      ['arXiv', 'https://arxiv.org/abs/2609.14079']
    ]
  },
  {
    id: 'bitget-incident',
    path: 'incident_signal',
    title: 'Bitget 热钱包安全事件 · 2026-09-25',
    status: 'Incident model 已实现；BlockBeats / 链上 source adapter 待接入',
    summary: 'BlockBeats 08:19 快讯转述 Lookonchain：约 3.516 亿美元资产被盗，攻击者将 EVM 链上大部分资金兑换为 67,982 ETH。Bitget 官方公告独立确认约 3.516 亿美元受影响、部分热/温钱包异常、冷钱包未受影响并暂停提现。',
    identity: ['Bitget security notice 12560603896024', '0x770b10b273fC44Fe9197D6bF20F145c2e98463Ee', 'tx:0xc19560f5...37be6'],
    sourceFacts: [
      ['BlockBeats / Lookonchain', '67,982 ETH / 约 1.83 亿美元；BlockBeats 明确上游为 Lookonchain，因此两者不能算独立 corroboration'],
      ['Bitget official', '18:31 UTC 检测到异常转账；约 3.516 亿美元受影响；冷钱包未受影响；提现暂停'],
      ['On-chain timeline', '存在可用于关联的攻击地址、测试交易和多链转账 transaction hash']
    ],
    flow: ['News / on-chain signal', 'SignalItem', 'Strong-anchor correlation', 'IncidentCandidate', 'Primary confirmation', 'SecurityIncident + Timeline'],
    checks: [
      '转载关系必须折叠 upstream_source；BlockBeats + Lookonchain 不构成两份独立证据。',
      'address / tx hash 可以作为强锚点；“金额接近”本身不应独立触发事件合并。',
      '官方公告确认 incident 与影响范围，但不确认 67,982 ETH 这一链上 claim；claim 级 provenance 必须分开。',
      '这个样例暴露当前 source gap：Web3 高频 news 与 on-chain telemetry 还没有稳定 adapter。'
    ],
    links: [
      ['BlockBeats Newsflash', 'https://www.theblockbeats.info/newsflash/'],
      ['Lookonchain', 'https://lookonchain.com/feeds/74094'],
      ['Bitget official notice', 'https://www.bitget.com/zh-CN/support/articles/12560603896024'],
      ['BlockBeats timeline mirror', 'https://www.binance.com/en/square/post/370308706619901']
    ]
  }
];
