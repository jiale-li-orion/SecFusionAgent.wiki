window.SECFUSION_EXAMPLES = [
  {
    id: 'vllm-cve', path: 'hot_window', title: 'CVE-2026-48746 · vLLM OpenAI API auth bypass', status: 'Current path implemented',
    summary: 'NVD provides high-frequency vulnerability discovery; after promotion, GHSA and OSV add package, affected-range, patch and source-code relations. The sample also connects to vLLM PR #43426.',
    identity: ['CVE-2026-48746','GHSA-94f4-hr76-p5j6','pkg:pypi/vllm'],
    sourceFacts: [['GitHub Advisory','Critical / CVSS 9.1; vLLM >= 0.3.0, < 0.22.0; patched 0.22.0'],['OSV','Adds PyPI package range and Git introduced/fixed events'],['vLLM repository','PR #43426 fixes AuthenticationMiddleware path extraction']],
    flow: ['NVD','HotBugRecord','Promotion','Observation','Object / Claim','GHSA + OSV enrichment','Current Projection'],
    checks: ['CVE, GHSA, package and repo identities should converge on one Vulnerability object.','Affected ranges and patch versions remain source-backed instead of overwriting one another.','PR / commit relations belong in selective_index rather than being copied into vulnerability prose.'],
    links: [['GitHub Advisory','https://github.com/advisories/GHSA-94f4-hr76-p5j6'],['OSV','https://osv.dev/vulnerability/GHSA-94f4-hr76-p5j6'],['NVD','https://nvd.nist.gov/vuln/detail/CVE-2026-48746'],['vLLM PR #43426','https://github.com/vllm-project/vllm/pull/43426']]
  },
  {
    id:'vllm-pr', path:'selective_index', title:'vllm-project/vllm · PR #43426', status:'Repo metadata implemented; PR / commit graph pending',
    summary:'Merged on 2026-05-22, the PR is titled “[Frontend] Simplify AuthenticationMiddleware path extraction” and directly states “Fixes GHSA-94f4-hr76-p5j6”. It supplies repair context that a vulnerability database cannot represent by itself.',
    identity:['repo:vllm-project/vllm','pull_request:43426','GHSA-94f4-hr76-p5j6'],
    sourceFacts:[['Repository','vllm-project/vllm is already in the target-repo registry'],['Pull request','Merged 2026-05-22; one commit; directly linked to the GHSA'],['Change intent','Use scope["path"] directly instead of reconstructing the path through URL(scope=scope).path']],
    flow:['GitHub repo watch','Repo revision','PR / commit object','Relation to GHSA','Evidence promotion when needed'],
    checks:['repo full_name, PR number and commit SHA are separate stable external identifiers.','The explicit “Fixes GHSA” edge can connect the change to the vulnerability without semantic guessing.','The current repo adapter covers metadata first; this sample defines a concrete acceptance target for the later issue / PR / commit graph.'],
    links:[['vLLM PR #43426','https://github.com/vllm-project/vllm/pull/43426'],['vLLM Security Advisory','https://github.com/vllm-project/vllm/security/advisories/GHSA-94f4-hr76-p5j6']]
  },
  {
    id:'skillsecurer', path:'durable_managed', title:'arXiv:2609.14079 · SkillSecurer', status:'Current path implemented',
    summary:'Published on 2026-09-12, this paper studies generation, detection, localisation and remediation of prompt-injection risks in AI agent skills. It is a durable managed-content example: preserve document revisions first, then derive traceable InsightCandidates.',
    identity:['arXiv:2609.14079','research_work','agent-skill-security'],
    sourceFacts:[['Title','SkillSecurer: Detecting and Patching Prompt-Injection Vulnerabilities in AI Agent Skills'],['Authors','Donato Mecca, Alberto Verna, Youness Bouchari, Nikhil Jha, Marco Mellia'],['Paper claims','Nine threat types, controlled benchmarks and in-the-wild skill analysis; these remain paper claims rather than automatically confirmed system facts']],
    flow:['arXiv Atom','PDF artifact','ResearchWork','DocumentRevision','Chunk','InsightCandidate'],
    checks:['A new paper version creates a new revision instead of replacing the old PDF.','Experimental conclusions retain paper evidence and do not become unattributed facts.','Agent Skill, prompt injection, scanners and benchmarks can later connect to the risk semantics in document 04.'],
    links:[['arXiv','https://arxiv.org/abs/2609.14079']]
  },
  {
    id:'bitget-incident', path:'incident_signal', title:'Bitget hot-wallet security incident · 2026-09-25', status:'Incident model implemented; BlockBeats / on-chain adapters pending',
    summary:'A BlockBeats 08:19 newsflash relayed Lookonchain’s report that attackers converted most stolen EVM funds into 67,982 ETH after roughly $351.6M was stolen. Bitget independently confirmed approximately $351.6M affected, abnormal hot/warm-wallet transfers, cold wallets unaffected and withdrawals paused.',
    identity:['Bitget security notice 12560603896024','0x770b10b273fC44Fe9197D6bF20F145c2e98463Ee','tx:0xc19560f5...37be6'],
    sourceFacts:[['BlockBeats / Lookonchain','67,982 ETH / about $183M; BlockBeats explicitly attributes the claim to Lookonchain, so the two are not independent corroboration'],['Bitget official','Detected abnormal transfers at 18:31 UTC; about $351.6M affected; cold wallets unaffected; withdrawals paused'],['On-chain timeline','Attacker address, test transaction and multichain transfer hashes provide strong correlation anchors']],
    flow:['News / on-chain signal','SignalItem','Strong-anchor correlation','IncidentCandidate','Primary confirmation','SecurityIncident + Timeline'],
    checks:['Reprints collapse through upstream_source; BlockBeats + Lookonchain do not count as two independent sources.','Address / tx hash are strong anchors; approximate amount alone should not merge incidents.','The official notice confirms the incident and affected amount, but not the 67,982 ETH claim; provenance remains claim-level.','This sample exposes a current source gap: Web3 breaking news and on-chain telemetry still need stable adapters.'],
    links:[['BlockBeats Newsflash','https://www.theblockbeats.info/newsflash/'],['Lookonchain','https://lookonchain.com/feeds/74094'],['Bitget official notice','https://www.bitget.com/support/articles/12560603896024'],['BlockBeats timeline mirror','https://www.binance.com/en/square/post/370308706619901']]
  }
];
