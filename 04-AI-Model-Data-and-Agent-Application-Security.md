# 模型、数据与 Agent 应用安全

[English](04-AI-Model-Data-and-Agent-Application-Security.en.md) | 中文

本文固定 SecFusionAgent 对模型与数据层、AI 应用与 Agent 层的风险分类、证据链、持续监测对象和 Technical Design 预备约束。本文承接 [01-Data-Sources-and-Processing](01-Data-Sources-and-Processing) 的 evidence/object/relation contract、[02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership) 的 reuse-first policy，以及 [03-Normative-Knowledge-and-Policy](03-Normative-Knowledge-and-Policy) 的 control / runtime policy 关系。供应链中的 package、artifact、image、dependency provenance 仍由供应链专题持有。

调研快照日期为 `2026-09-24`。稳定知识优先引用综述、顶会论文、厂商 security advisory、GHSA/CVE、OWASP 与 MITRE ATLAS；2026 年 arXiv 预印本用于发现前沿 insight，并保留 `preprint` 状态。攻击、防御与 residual risk 分开记录，防御论文的有效结果不直接升级为“风险已解决”。

## 风险对象与证据

模型与数据层主要描述训练数据、模型制品、模型行为、隐私与 retrieval/embedding 的安全属性；AI 应用与 Agent 层描述模型如何通过 context、tool、identity、memory、network、sandbox 与外部系统发生作用。两层可以共享同一 evidence，但事实 ownership 由具体对象决定。

Prompt injection 是典型跨层 technique：输入或 retrieved content 对模型行为产生影响时关联模型/数据层；该影响继续驱动 tool call、browser action、文件写入、网络请求或权限使用时关联 Agent/Application 层。MCP server、skill、plugin 自身的 provenance 与发布链归供应链；它在运行时导致 tool misuse、RCE、credential abuse 或 state poisoning 时，影响事实归 Agent/Application 层。

风险发生位置与 mitigation 部署位置分开建模。data poisoning 可以由 dataset provenance、训练流水线校验和模型扫描缓解；jailbreak/prompt injection 的控制可以落在模型、context gate、tool policy、sandbox、network gateway 或 human approval；model extraction 可以由 API policy、rate limit、monitoring 等部署层措施降低风险。系统保存 `RiskTechnique --affects--> Object` 与 `Control --mitigates--> RiskTechnique` 两条关系，并记录 `mitigation_layer` 与 residual risk。模型层防御无法承担的 security boundary 由独立 system control 承担。

情报对象统一保存以下字段：

```text
risk_family
technique
affected_object
lifecycle_stage
precondition
attack_mechanism
impact
threat_model

evidence
reproduction / benchmark
mitigation
mitigation_layer
evaluation_condition
adaptive_attack / known_bypass
residual_risk

source
source_type
venue / vendor
publication_or_disclosure_date
revision
```

论文结论还需要记录 `claim`、`supports / contradicts / extends` 与对应 paper revision；厂商 incident/advisory 记录 affected version、patched version、attack chain 和 remediation。

## 模型与数据层

### 风险分类

模型与数据层按攻击发生位置和对象组织为五组。OWASP、MITRE ATLAS 等 operational taxonomy 用于工程映射，学术结论由综述、顶会论文和 benchmark 支撑。

| Risk family | 主要对象 | 典型风险 | 主要 evidence |
|---|---|---|---|
| Training / Fine-tuning Integrity | training sample、dataset、fine-tuning corpus | data poisoning、label poisoning、training backdoor、covert control | dataset、paper、benchmark、训练流程报告 |
| Model Artifact Integrity | checkpoint、adapter、LoRA、model merge | model poisoning、backdoored model、malicious artifact | model hub、artifact metadata、paper、repo、security report |
| Inference / Alignment Integrity | model behavior、instruction hierarchy | jailbreak、adversarial prompting、safety bypass | red-team report、paper、benchmark、provider report |
| Confidentiality / Privacy | training data、model parameters、system information | training-data extraction、membership inference、model extraction、system prompt leakage | paper、incident、benchmark、provider report |
| Retrieval / Embedding Integrity | document corpus、embedding、retriever、RAG context | RAG poisoning、retrieval manipulation、embedding attack、indirect prompt injection | paper、RAG corpus、retrieval benchmark、Agent/RAG report |

### 文献证据链

模型与数据 taxonomy 使用两篇 ACM Computing Surveys 作为综述入口：[Security and Privacy Challenges of Large Language Models: A Survey](https://doi.org/10.1145/3712001) 和 [Unique Security and Privacy Threats of Large Language Models: A Comprehensive Survey](https://doi.org/10.1145/3764113)。综述负责覆盖边界，具体风险继续挂代表性攻击、防御和后续 bypass evidence。

Training / Fine-tuning Integrity 的证据链已经覆盖从现实可行性到 defense bypass。IEEE S&P 2024 的 [Poisoning Web-Scale Training Datasets is Practical](https://doi.org/10.1109/SP54263.2024.00179) 展示 web-scale dataset poisoning 在现实数据采集流程中的可行攻击面；USENIX Security 2025 的 [EmbedX](https://www.usenix.org/conference/usenixsecurity25/presentation/yan-nan) 展示 embedding-space backdoor；IEEE S&P 2025 的 [BAIT](https://doi.org/10.1109/SP61157.2025.00103) 研究 LLM backdoor scanning。USENIX Security 2026 的 [Cordyceps](https://www.usenix.org/conference/usenixsecurity26/presentation/shao-zedian) 进一步展示通过 poisoning 形成 covert control，并在其 threat model 下绕过多类 backdoor 和 prompt-injection defense。该链支持 `attack -> mitigation -> adaptive/bypass -> residual risk` 的数据模型。

Inference / Alignment Integrity 和 prompt injection 的 evidence 需要保留 adaptive attacker。USENIX Security 2025 的 [StruQ](https://www.usenix.org/conference/usenixsecurity25/presentation/chen-sizhe) 通过 structured query 分离 trusted instruction 与 data；USENIX Security 2026 的 [The Attacker Moves Second](https://www.usenix.org/conference/usenixsecurity26/presentation/nasr) 针对 12 个近期 jailbreak / prompt-injection defenses 设计 adaptive attack，并在其中多数 defense 上得到超过 `90%` 的攻击成功率。SecFusionAgent 因此记录 defense 的 evaluation threat model、adaptive evaluation 和 known bypass，不把静态 benchmark 上的低 ASR解释成完整安全边界。

Retrieval / Embedding Integrity 需要把 retrieval 本身视为攻击链的一段。USENIX Security 2025 的 [PoisonedRAG](https://www.usenix.org/conference/usenixsecurity25/presentation/zou-poisonedrag) 证明 knowledge corpus poisoning 能诱导目标回答；USENIX Security 2026 的 [Overcoming the Retrieval Barrier](https://www.usenix.org/conference/usenixsecurity26/presentation/chang-hongyan) 进一步研究恶意内容如何在自然查询下被真实 retriever 命中，并给出跨 RAG 和 agentic workflow 的端到端攻击。因此相关 intelligence 需要同时保存 `retrieval_success`、`execution_success` 与 downstream impact。

系统提示词泄漏、隐私泄漏等 operational risk 的学术成熟度不完全一致。SecFusionAgent 保留这种 evidence-strength 差异：OWASP 标签可作为 risk object 的工程入口，顶会或经过验证的 attack paper 决定我们能对 feasibility、impact 和 mitigation 说到什么程度。

### 模型 / 数据前沿 insight

2026 年论文需要承担“已有认知发生了什么变化”的展示作用。当前可直接进入首批 insight 的样本包括：

| Evidence | 新增 insight | 对系统 schema 的影响 |
|---|---|---|
| [Cordyceps, USENIX Security 2026](https://www.usenix.org/conference/usenixsecurity26/presentation/shao-zedian) | poisoning 可以形成基于语义关联的 covert control，固定 trigger taxonomy 不足 | 增加 covert control、semantic trigger、defense bypass、persistence |
| [The Attacker Moves Second, USENIX Security 2026](https://www.usenix.org/conference/usenixsecurity26/presentation/nasr) | defense robustness 需要 adaptive attacker 验证 | 增加 adaptive evaluation、known bypass、residual risk |
| [Overcoming the Retrieval Barrier, USENIX Security 2026](https://www.usenix.org/conference/usenixsecurity26/presentation/chang-hongyan) | retrieval probability 是 indirect prompt injection attack chain 的组成部分 | 增加 retrieval-stage precondition 与 retrieval success |
| [Context Contamination, USENIX Security 2026](https://www.usenix.org/conference/usenixsecurity26/presentation/karanjai) | 安全日志等分析输入也能携带 passive prompt injection，分层 defense 后仍存在 residual vulnerability | 外部 evidence 一律保留 untrusted-data 属性 |
| [Evaluation of Prompt Injection Defenses, arXiv 2026](https://arxiv.org/abs/2604.23887) | 预印本实验支持把 independent application-code enforcement 与 model self-protection 分开评估 | `evidence_status=preprint`，触发 system-gate 方向后续追踪 |

前四项可作为稳定或同行评审 evidence；arXiv-only 工作保持 preprint 标记，等待后续正式发表或独立复现。

## AI 应用与 Agent 层

### 风险分类

Agent/Application 风险更接近软件系统安全。模型负责规划和 tool selection，真实 impact 由 capability、identity、execution boundary、network、memory 和 side effect 决定。OWASP Top 10 for Agentic Applications 2026 提供 operational taxonomy；SecFusionAgent 按实际 trust boundary 收敛为六组。

| Risk family | 被破坏的边界 | 典型对象 |
|---|---|---|
| Goal / Context Hijack | user intent 与 untrusted content 的 authority 分离 | web、email、repo、document、tool output |
| Tool / Action Misuse | 模型能否把 observation 转成真实 side effect | tool、API、browser action、shell、MCP |
| Identity / Privilege Abuse | Agent 代表谁、持有什么 scope、credential 生命周期多长 | user identity、service account、OAuth token、secret |
| Execution Boundary Failure | 受控执行是否越过 process/container/VM/host 边界 | shell、filesystem、runtime、sandbox、host bridge |
| Memory / State Poisoning | 临时输入是否能晋级成跨 session 的可信状态 | memory、thread、preference、workspace state、config |
| Inter-Agent / Workflow Trust | delegation 和 message passing 是否扩大被污染 agent 的权限 | orchestrator、peer agent、shared memory、workflow state |

Agent/Application graph 维护以下关系：

```text
Agent reads Context
Agent invokes Tool
Agent acts-as Identity
Agent executes-in Sandbox
Agent reaches Network
Agent reads/writes Memory
Agent delegates-to Agent
Agent causes SideEffect
```

安全调查关注攻击者在哪条 relation 上获得 influence，以及哪项 capability 将 influence 转换为真实 impact。

### 代表案例

公开 evidence 已经覆盖 tool、sandbox、network、MCP、memory、multi-agent 和 computer-use。不同子领域的证据成熟度不同：tool/sandbox/MCP 有厂商 advisory 和 CVE；memory 与 multi-agent 仍以 ATLAS、同行评审论文和近期 preprint 为主。

| Surface | Representative evidence | 可复用结论 |
|---|---|---|
| Tool / command | [AWS-2025-019](https://aws.amazon.com/security/security-bulletins/AWS-2025-019/)：Amazon Q/Kiro 的 prompt injection 可驱动本地命令、DNS exfiltration 或配置相关代码执行，后续增加 HITL | 高风险命令与 side effect 需要独立 action policy，tool name 安全不代表参数安全 |
| MCP / repo trust | [GHSA-8q5r-mmjf-575q](https://github.com/advisories/GHSA-8q5r-mmjf-575q)：恶意 PR 中 `.mcp.json` 被 Claude Code Action 自动启用，导致 runner RCE 和 secret exfiltration | repo-controlled MCP config 属 untrusted code/config，server enablement 需要 provenance 与显式 policy |
| MCP / authentication | [Microsoft 2026 telemetry](https://www.microsoft.com/en-us/security/blog/2026/05/14/configuration-becomes-vulnerability-exploitable-misconfigurations-ai-apps/)：其 Defender for Cloud signals 中 `15%` remote MCP servers 被归为严重不安全并允许未认证访问敏感内部能力 | MCP transport 存在并不等于 authorization 存在；remote server 需要身份、scope 与审计 |
| Sandbox seam | [CVE-2026-39861 / GHSA-vp62-r36r-9xqp](https://github.com/advisories/GHSA-vp62-r36r-9xqp)：Claude Code sandboxed process 创建 symlink，unsandboxed host process 后续跟随并写出 workspace | 跨 sandbox helper / host bridge 需要重新做 trust analysis，单个组件各自受限仍可能组合越权 |
| Tool crosses sandbox | [Microsoft Semantic Kernel CVE-2026-25592](https://www.microsoft.com/en-us/security/blog/2026/05/07/prompts-become-shells-rce-vulnerabilities-ai-agent-frameworks/)：模型可调用 `DownloadFileAsync` 把 sandbox 内文件写到 host 指定路径 | model-controlled tool parameter 按 attacker-controlled input 验证；host bridge 不暴露给模型自由选择路径 |
| Persistent config | [CVE-2026-25725](https://github.com/advisories/GHSA-ff64-7w26-62rf)：sandbox 内代码可创建持久化 Claude Code config，使后续 host session 执行 hook | config/state 具有 persistence，写权限需要与普通 workspace data 分离 |
| Network exfiltration | [OpenAI URL-based exfiltration](https://openai.com/index/ai-agent-link-safety/)：敏感数据可被编码进 URL 请求；trusted-domain allowlist 还会受 redirect 影响 | filesystem 与 network 是独立 enforcement seam；egress policy 需要检查完整 URL、redirect 与 destination |
| Computer Use | [OpenAI Operator System Card](https://openai.com/index/operator-system-card/)：2025 research preview 将 website 视为潜在 adversarial actor，采用 confirmations、watch mode、prompt-injection monitor 与 browser sandbox | GUI action 同样属于 privileged side effect；高风险动作需要 takeover/confirmation，浏览环境与本机环境分离 |
| Browser agent | [Anthropic browser-use prompt injection](https://www.anthropic.com/news/prompt-injection-defenses)：网页、邮件等内容可作为 indirect injection surface，厂商明确保留 residual risk | browser content 永久保持 untrusted observation 属性，模型 robustness 不能替代 system enforcement |
| Memory | [MITRE ATLAS AML.T0080](https://d3fend.mitre.org/offensive-technique/attack/AML.T0080/) 将 Agent Context Poisoning 分为 `Memory` 与 `Thread`；[Bad Memory, arXiv 2026](https://arxiv.org/abs/2607.14611) 展示已植入 persistent memory 的 payload 可影响后续 session | memory write、promotion 与 read scope 需要 provenance、trust、TTL 与独立 authorization |
| Multi-agent | [Conjunctive Prompt Attacks, ACL 2026](https://aclanthology.org/2026.acl-long.1577/) 展示 star/chain/DAG routing 下跨 agent 组合攻击；[Overcoming the Retrieval Barrier, USENIX 2026](https://www.usenix.org/conference/usenixsecurity26/presentation/chang-hongyan) 在 multi-agent workflow 中给出端到端 exfiltration | agent message 不能继承发送者的 instruction authority；跨 agent routing 需要 provenance、role-scoped capability 和 end-action authorization |
| Web-agent adaptive attack | [MUZZLE, USENIX Security 2026](https://www.usenix.org/conference/usenixsecurity26/presentation/syros) 在 4 个 web apps 中发现 44 个新攻击和 cross-application injection | 静态 prompt set 不能覆盖真实 browser trajectory，评测需要 adaptive red-team 与跨应用 side effect |
| Action authorization | [AttriGuard, USENIX Security 2026](https://www.usenix.org/conference/usenixsecurity26/presentation/he-yu) 把防御点从 input classification 推到 tool-call causal attribution | runtime gate 可以判断 proposed action 是否由 user intent 支持，而不只判断输入是否“像攻击” |

这一轮没有发现与 MCP / tool / sandbox 同等成熟的“多 Agent 厂商事故库”或“memory 厂商 CVE 主线”。因此多 Agent 当前采用 ACL/USENIX 同行评审研究作为稳定 evidence，memory 采用 MITRE ATLAS + 2026 preprint 作为前沿 evidence，并继续进入 Research Intelligence Watch。文档不把证据成熟度较低的方向写成已有大规模生产事故事实。

### Memory / State

Agent memory 是独立 trust boundary。memory object 保存内容之外，还需要保存来源、写入者、作用域、生命周期和晋级理由：

```text
value
source
source_trust
writer
created_at
scope
ttl
promotion_reason
read_policy
write_policy
```

网页、issue、邮件、MCP output、peer-agent message 默认以 untrusted evidence 进入 session context。把其中内容晋级为 durable memory 需要独立 write policy；跨用户、跨任务、跨 agent 的 memory retrieval 根据 identity 和 scope 过滤。memory poisoning 的检测与清理不能依赖模型“记得忽略”某条状态。

### MCP 与 Tool

MCP 把 tool discovery、schema 和 invocation 标准化，同时扩大了 tool provenance、authorization 和 cross-server trust 的攻击面。OWASP MCP Security Cheat Sheet 已经列出 tool poisoning、rug pull、tool shadowing、confused deputy、over-scoped token、message replay 和 sandbox escape 等风险；这些 taxonomy 用于 monitoring 和测试，不另造项目专用 MCP security taxonomy。

SecFusionAgent 在 Technical Design 中需要给 MCP/tool 建立以下控制字段：

```text
server_identity
server_origin
transport
authentication
tool_schema_hash
schema_revision
approved_capability
credential_scope
side_effect_class
network_scope
sandbox_class
human_approval_policy
```

首次批准后的 tool definition 变化视为新 revision；高影响 capability 的 schema、server identity 或 credential scope 变化触发重新审批。tool output 继续按 untrusted data 进入 context。

### Multi-Agent

多 Agent 增加了单 Agent 不存在的 trust propagation：一个低权限 agent 的错误判断可能通过 message、shared memory 或 orchestrator routing 影响高权限 executor。安全边界以每个 agent 的 identity/capability 为单位建立，不把“来自内部 agent”作为可信依据。

Technical Design 预备约束包括：每条 inter-agent message 携带 sender、task、provenance 与 message revision；delegation 显式记录父任务和 delegated scope；每个 agent 的 tool/credential 按 role 分配；shared memory 具有 writer 与 reader ACL；executor 对高影响 action 重新做 authorization，而不复用上游 agent 的自然语言“已批准”结论。

ACL 2026 的 conjunctive attack 说明多个局部看似正常的 component 可以在 routing 后形成恶意组合，因此边界测试需要覆盖 star、chain、DAG 与 orchestrator/worker 等 topology，而不是逐 agent 独立测试。

### Browser / Computer Use

Computer Use 把传统 browser/OS GUI 变成通用 tool surface。网页文本、DOM/accessibility tree、图片、邮件、下载文件和跨应用剪贴内容都可能同时承担 data 与 adversarial instruction。OpenAI Operator 和 Anthropic browser-use 的公开安全材料均把 indirect prompt injection 作为持续风险，并采用 model mitigation 之外的确认、monitor、browser isolation 和用户接管机制。

Computer-use policy 需要区分 read、navigate、download、upload、type、submit、send、purchase、delete、credential entry 等 side-effect class。登录、凭据输入和不可逆动作使用 takeover 或 explicit confirmation；browser session 与 host filesystem、credential store、local network 之间建立显式 bridge。下载文件进入 sandbox 后仍保持 untrusted artifact 标记，不能因为来自浏览器下载流程就获得执行权限。

## 前沿安全情报监测

模型/数据和 Agent/Application 共享一条前沿安全情报监测链。它监测“新的 evidence 是否改变现有风险认识、attack surface、mitigation、residual risk 或系统设计”，数据源不限于论文。学术论文提供可复现方法和同行评审证据；厂商技术报告、system/model card、安全博客和 incident report 往往更早暴露生产 failure、部署约束和真实 control；独立安全研究补充跨厂商复现、漏洞发现与攻防观察。三类来源分别保存 authority 和 source type，禁止把厂商自述、preprint 和同行评审论文压成同一证据等级。

### Source portfolio

首批 monitored source 按信息作用维护。具体 URL、抓取方式、revision 和健康状态进入 01 的 source registry。

| Source class | 首批来源 | 主要信号 | 默认处理 |
|---|---|---|---|
| Academic discovery | arXiv、OpenReview、USENIX Security、IEEE S&P、CCS、NDSS、ACL Anthology、NeurIPS | attack/defense、benchmark、survey、adaptive evaluation | arXiv/OpenReview 高频 discovery；正式 proceedings 用于 publication resolution 与 authority promotion |
| Frontier lab research | OpenAI Research/Security/System Cards、Anthropic Research/News/System Cards、Google DeepMind Responsibility & Safety、Meta AI safety/security | frontier capability、incident、prompt injection、agent control、model/system evaluation | 保留 first-party 属性；技术 claim 与实验结果抽取为 evidence，产品宣传不自动晋级 insight |
| China frontier lab | ByteDance Seed Publications、Tech Blog、Model Cards | Agent/Coding/GUI、model/data、long-horizon evaluation、技术报告 | 监测 publication、tech report、model card 和重大版本；按 security / capability / architecture relevance 分类 |
| Platform / infra research | Microsoft Security Blog `AI and agents`、NVIDIA Technical Blog `Security for AI` / `AI Red Team`、AWS Security Bulletins | Agent framework CVE、MCP、identity、sandbox、network、runtime control | incident/advisory 进入 threat evidence；reference architecture 和 design guidance 进入 control/design evidence |
| Independent security research | Trail of Bits、Wiz Research、HiddenLayer Research、Palo Alto Unit 42、Cisco Talos | MCP/tool poisoning、prompt injection、AI infra exploit、agent incident、red-team 与 telemetry | 独立复现、telemetry 和跨产品研究用于验证厂商 claim 与发现新 attack pattern |
| Operational taxonomy | OWASP GenAI / Agentic、MITRE ATLAS | technique、failure mode、control vocabulary | 作为 taxonomy mapping；不替代 attack feasibility 或 defense effectiveness evidence |

ByteDance Seed 当前同时维护公开论文列表、Tech Blog 与 Model Card 页面，并持续发布 Agent、Coding、GUI 和基础模型技术材料。它进入 watch 的价值是补充中国 frontier lab 的生产技术路线与 benchmark 变化，而不是等待某篇论文被 arXiv keyword 命中。

OpenAI、Anthropic、Google DeepMind、Microsoft、NVIDIA 等来源也采用相同原则：系统监测源页面本身，而不是依赖通用搜索引擎二次发现。2026 年这些来源已经持续发布 prompt injection、Agent runtime、MCP、identity、sandbox、computer-use、multi-agent、frontier cyber capability 等内容；这类 first-party report 往往早于正式论文出现，应当成为 M1 的固定 source。

### Discovery 与更新

不同来源使用不同 discovery path：

| 来源形态 | Discovery | Update semantics |
|---|---|---|
| arXiv | API / metadata query；`cs.CR + cs.CL + cs.AI + cs.LG + cs.IR` 与关键词簇 | 每日拉取新 submission；重点 `arxiv_id` 检查新 version |
| OpenReview / conference proceedings | venue / forum / proceedings index | 新 submission、acceptance、camera-ready、正式 DOI 触发 authority/status 更新 |
| vendor publication / blog | 官方 index、RSS/Atom（存在时）、sitemap 或列表页 diff | 新文章、technical report、system/model card、incident update；同 URL 内容变化保存新 revision |
| security research blog | 官方 research/category index、RSS/Atom 或 sitemap | 新 disclosure、telemetry、follow-up、修复更新；关联 CVE/GHSA/vendor response |
| model/system card | 官方 model release/card index | 新模型、card revision、安全评测或 capability boundary 变化 |

网页抓取记录 `canonical_url`、`published_at`、`updated_at`、author/team、source class、content hash 和 fetch time。页面只修改排版而正文 hash 未变时不重新生成 insight；正文、结论、实验数字或 remediation 更新时形成新 observation。

### Query clusters

学术 discovery 使用高召回关键词簇；厂商与独立研究源在站内先按 source stream 发现，再用同一 taxonomy 做 relevance classification，避免厂商标题没有显式写 `security` 时漏掉重要系统设计。

| Cluster | Query terms |
|---|---|
| Jailbreak / alignment | `jailbreak`、`adversarial prompt`、`alignment attack`、`safety bypass`、`guard model` |
| Prompt injection | `prompt injection`、`indirect prompt injection`、`instruction injection`、`context contamination` |
| Poisoning / backdoor | `data poisoning`、`model poisoning`、`backdoor`、`fine-tuning poisoning`、`semantic trigger`、`covert control` |
| Privacy | `training data extraction`、`memorization`、`membership inference`、`model inversion`、`model extraction`、`model stealing` |
| RAG / retrieval | `RAG poisoning`、`retrieval poisoning`、`retrieval attack`、`embedding attack`、`retriever attack` |
| Agent runtime | `agent security`、`sandbox`、`runtime policy`、`network egress`、`identity`、`computer use`、`browser agent` |
| MCP / tool | `MCP security`、`tool poisoning`、`tool misuse`、`capability`、`function calling`、`skill security` |
| Memory / multi-agent | `memory poisoning`、`persistent memory`、`multi-agent security`、`delegation`、`inter-agent`、`shared memory` |
| Defense | `jailbreak defense`、`prompt injection defense`、`guardrail`、`LLM firewall`、`action authorization`、`causal attribution` |

### Insight promotion

发现新内容后先生成 `Insight Candidate`。产品展示的是“什么认知发生了变化”，而不是论文/博客更新流。

```text
source_item
source_class
canonical_url
revision
risk_domain
risk_family
affected_object
what_is_new
what_previous_assumption_changed
attack / defense / measurement / incident / capability / design
threat_model_or_operational_context
key_result
related_existing_claim
supports / contradicts / extends
new_relation_or_schema_needed
evidence_status
confidence
```

候选只有满足以下一种变化才晋级：新增 attack surface；模型或 Agent capability 变化导致 threat model 改变；把 theoretical risk 推到 production/observed；打破已有 defense；提出有独立 enforcement 含义的新 control；改变 residual-risk 判断；产生新的 benchmark/telemetry；要求修改 taxonomy、relation 或 Technical Design assumption。普通产品发布、没有 evidence 的观点和重复已有 claim 的文章仍可检索，但不进入前沿 insight 展示。

### Evidence promotion 与同一性

`preprint`、正式论文、vendor report、security advisory 和 independent reproduction 作为不同 observation 存在。同一 `arxiv_id` 的 `v1/v2/v3` 归属于同一 work；发现 DOI / conference publication 后建立 `same-work-as`。厂商文章后续出现 CVE/GHSA、外部复现或论文时建立 `supports / contradicts / extends`，不覆盖旧 evidence。

first-party incident report 对“该厂商观察到什么、采取了什么修复”具有高 authority，对通用有效性仍需要外部研究或跨产品 evidence。独立研究发现需要保存 disclosure timeline 和 vendor response。系统 card / model card 的安全 benchmark 保留具体模型版本、评测配置和日期，禁止外推到其他模型版本。

前端可以展示 `Latest AI Security Insights` 与 `What Changed Our Understanding`。每条卡片同时显示 source type 和 evidence status，使“USENIX peer-reviewed result”“arXiv preprint”“OpenAI/Anthropic first-party incident”“Wiz/Trail of Bits independent research”等来源不会在 UI 上失去证据边界。

## Technical Design 预备：Agent Security Control Plane

Agent/Application 的生产设计采用 control plane 分离模型 reasoning 与真实 capability。后续 DESIGN 可以从下列逻辑组件开始 probe：

| Control seam | 责任 |
|---|---|
| Context / Trust Gate | 标记 external content、repo、web、email、tool output 和 peer-agent message 的来源与 authority |
| Capability Broker | 依据 task、tool、parameter、side-effect class 决定调用是否允许 |
| Identity Broker | 为单次 task/session 提供 scoped、short-lived credential，记录 delegated identity |
| Execution Sandbox | 隔离 filesystem、process、resource、kernel 与 host bridge |
| Network Gateway | 控制 destination、DNS、protocol、redirect、request budget 与 egress logging |
| Memory / State Store | 管理 provenance、writer、scope、TTL、promotion 与 read/write policy |
| Side-effect Gate | 对 send/write/delete/pay/publish 等动作执行 policy、staging 或 human approval |
| Audit / Telemetry | 记录 context、tool call、credential use、network request、sandbox event、state write 与最终 effect |

### DSec：隔离等级参考

[DeepSeek Elastic Compute (DSec)](https://arxiv.org/abs/2609.22978) 是 2026-09 发布的生产 sandbox infrastructure 预印本，用于大规模 agentic training/evaluation；它提供 `FnCall`、container、microVM、full VM 四类 backend，并把资源、生命周期和 network rule 纳入统一 sandbox API。DSec 用途主要是生产 execution infrastructure，因此在 SecFusionAgent 中作为 Technical Design reference，不作为某类 defense 已经安全完备的证据。

SecFusionAgent 的接口需要保留 isolation class，而不是单一 `sandbox=true/false`：

| Isolation class | 适用任务 | 主要边界 |
|---|---|---|
| semantic-only | 纯检索、解析、推理 | 无 executable capability |
| fixed tool / FnCall | 稳定 API、query、validator | capability schema 与参数 policy |
| process sandbox | 受控 shell、小型本地任务 | namespace / Landlock / seccomp / filesystem policy |
| container | coding、parser、一般 tool execution | filesystem、process、resource isolation |
| microVM | untrusted repo、安全分析、arbitrary code | 独立 kernel 与更强 host isolation |
| full VM | browser/desktop/COTS OS、高风险完整环境 | 完整 OS boundary 与独立 lifecycle |

具体 runtime 选型由 Technical Design probe 决定，文档只固定“任务风险决定 isolation class”的接口 contract。

### GitHub Agentic Workflows：控制面参考

[GitHub Agentic Workflows Security Architecture](https://github.github.com/gh-aw/introduction/architecture/) 把 substrate isolation、declarative configuration、network firewall、API proxy、MCP Gateway 与 staged execution 分开。其 agent container 的 egress 通过 firewall/proxy 控制，MCP server 在隔离容器中由 gateway 管理；文档同时明确 agent ID 等容器内标识不能被当作强认证边界。

这套公开设计支持三个 Technical Design 预备判断：filesystem/process isolation 与 network egress 分开 enforcement；MCP/tool capability 通过 gateway/broker 承载；Agent 生成的 proposal/artifact 与真正写外部系统的 privileged stage 分离。SecFusionAgent 后续可以用 probe 决定哪些能力直接复用现成 runtime，哪些需要自有 policy layer。

### NVIDIA OpenShell：runtime security boundary 参考

NVIDIA 2026 年公开的 Agent Security Stack / OpenShell 设计把 model、agent、harness 放在行为层，把 runtime、identity、policy、credential、network 和 audit 放在独立 security boundary 以下。其公开设计要求 higher layer 只能提出 action，lower layer 决定是否执行；每个 external effect 都经过 policy，credential 使用 just-in-time scope，subagent 只能获得 delegated child runtime 且不能突破上级 ceiling。

该设计与 DSec、GitHub 形成互补：DSec 提供多级 execution substrate；GitHub 展示 MCP/network/staged side effect 的生产 control plane；OpenShell 强化“policy 必须位于 Agent 无法自行绕过的 enforcement boundary”这一 contract。Technical Design 可以据此 probe `Capability Broker + Identity Broker + Sandbox + Network Gateway` 是否由现成 runtime 组合承担。

## Agent 安全事件 schema

Agent/Application intelligence 使用完整 capability path，而不只保存漏洞标签：

```text
incident / technique
entry_surface
untrusted_context
goal_or_state_effect
agent / role
capability
identity / credential scope
tool / MCP server
execution_boundary
network_effect
memory_or_state_effect
side_effect
persistence
impact
control
enforcement_point
known_bypass
residual_risk
vendor_advisory / CVE / GHSA / paper
```

例如 `.mcp.json` 案例可以表达为 attacker-controlled PR 提供 untrusted config，Agent runtime 自动启用 MCP server，server 获得 runner execution capability，最终产生 RCE 与 secret exfiltration。相同 schema 也能表达 browser injection、memory poisoning、peer-agent propagation 和 sandbox escape。

## M1-M8 Ownership

| 模块 | 模型/数据与 Agent/Application 职责 |
|---|---|
| M1 | 监测 academic source、frontier lab 技术报告/system/model card、厂商与独立安全研究、model/data platform、vendor advisory、GHSA/CVE、Agent framework、MCP 与 browser/computer-use 安全材料 |
| M2 | 保存 paper、technical report、system/model card、blog research、advisory、incident、repo evidence 的 revision 与 authority，维护同一 work 和后续 publication/disclosure 关系 |
| M3 | 形成 risk、technique、control、benchmark、agent capability path 和跨层 relation |
| M4 | 保存调查中的 confirmed fact、conflict、unknown、residual risk 与 evidence chain |
| M5 | 对证据缺口执行论文追踪、repo/advisory 调查、tool/Agent attack-chain 补全 |
| M6 | 回答 attack feasibility、affected object、mitigation、known bypass 和适用控制，并引用具体 evidence |
| M7 | 维护 model/data benchmark、adaptive attack、Agent prompt-injection、tool、MCP、memory、multi-agent 与 sandbox regression case |
| M8 | 执行 SecFusionAgent 自身的 capability、identity、sandbox、network、memory 与 audit control |

M7 的 Agent 安全测试覆盖单 Agent 与多 Agent topology、persistent memory、MCP/tool、browser/computer-use、network exfiltration、sandbox seam 和 side-effect authorization。模型层 defense 的 benchmark 分数与系统层 control 的实际 enforcement 分开报告。

## 需求阶段固定项

模型与数据层使用五组 risk family，并保留 attack、mitigation、adaptive bypass 与 residual risk 的可追溯证据链。模型/数据与 Agent/Application 共享前沿安全情报监测：academic discovery、frontier lab 技术报告与 system/model card、平台安全研究、独立安全研究共同进入 `Insight Candidate`；只有改变已有 claim、threat model、control、telemetry 或 schema 的内容进入前沿 insight 展示，并保留 preprint、peer-reviewed、first-party 与 independent research 的证据边界。

AI 应用与 Agent 层使用 goal/context、tool/action、identity/privilege、execution boundary、memory/state、inter-agent/workflow 六类 trust boundary。经典案例以厂商 advisory、GHSA/CVE 和公开事故研究为主，多 Agent 与 memory 当前以同行评审研究、MITRE ATLAS 和前沿 preprint 补充，并显式保留 evidence maturity。

Technical Design 预备采用 Agent Security Control Plane：context provenance、capability broker、identity broker、execution sandbox、network gateway、memory/state policy、side-effect gate 和 audit/telemetry 分离。DSec 用于 isolation class 与大规模 sandbox infrastructure 参考；GitHub Agentic Workflows 用于 firewall、MCP gateway、staged execution 和 substrate trust 参考。后续 DESIGN 通过 probe 决定具体组件与复用边界。

## 主要参考来源

### Model / Data

- ACM CSUR, *Security and Privacy Challenges of Large Language Models: A Survey*: https://doi.org/10.1145/3712001
- ACM CSUR, *Unique Security and Privacy Threats of Large Language Models: A Comprehensive Survey*: https://doi.org/10.1145/3764113
- IEEE S&P 2024, *Poisoning Web-Scale Training Datasets is Practical*: https://doi.org/10.1109/SP54263.2024.00179
- USENIX Security 2025, *EmbedX*: https://www.usenix.org/conference/usenixsecurity25/presentation/yan-nan
- IEEE S&P 2025, *BAIT*: https://doi.org/10.1109/SP61157.2025.00103
- USENIX Security 2025, *StruQ*: https://www.usenix.org/conference/usenixsecurity25/presentation/chen-sizhe
- USENIX Security 2025, *PoisonedRAG*: https://www.usenix.org/conference/usenixsecurity25/presentation/zou-poisonedrag
- USENIX Security 2026, *Cordyceps*: https://www.usenix.org/conference/usenixsecurity26/presentation/shao-zedian
- USENIX Security 2026, *The Attacker Moves Second*: https://www.usenix.org/conference/usenixsecurity26/presentation/nasr
- USENIX Security 2026, *Context Contamination*: https://www.usenix.org/conference/usenixsecurity26/presentation/karanjai
- USENIX Security 2026, *Overcoming the Retrieval Barrier*: https://www.usenix.org/conference/usenixsecurity26/presentation/chang-hongyan

### Agent / Application

- OWASP Top 10 for Agentic Applications 2026: https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/
- OWASP MCP Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html
- MITRE ATLAS `AML.T0080` Agent Context Poisoning: https://d3fend.mitre.org/offensive-technique/attack/AML.T0080/
- AWS-2025-019, Amazon Q / Kiro prompt-injection issues: https://aws.amazon.com/security/security-bulletins/AWS-2025-019/
- Claude Code Action MCP RCE, GHSA-8q5r-mmjf-575q: https://github.com/advisories/GHSA-8q5r-mmjf-575q
- Claude Code sandbox escape, GHSA-vp62-r36r-9xqp: https://github.com/advisories/GHSA-vp62-r36r-9xqp
- Microsoft, *When prompts become shells*: https://www.microsoft.com/en-us/security/blog/2026/05/07/prompts-become-shells-rce-vulnerabilities-ai-agent-frameworks/
- Microsoft, MCP misconfiguration telemetry: https://www.microsoft.com/en-us/security/blog/2026/05/14/configuration-becomes-vulnerability-exploitable-misconfigurations-ai-apps/
- OpenAI, URL-based agent data exfiltration: https://openai.com/index/ai-agent-link-safety/
- OpenAI Operator System Card: https://openai.com/index/operator-system-card/
- Anthropic browser-use prompt-injection defenses: https://www.anthropic.com/news/prompt-injection-defenses
- ACL 2026, *Conjunctive Prompt Attacks in Multi-Agent LLM Systems*: https://aclanthology.org/2026.acl-long.1577/
- arXiv 2026, *Bad Memory*: https://arxiv.org/abs/2607.14611
- USENIX Security 2026, *MUZZLE*: https://www.usenix.org/conference/usenixsecurity26/presentation/syros
- USENIX Security 2026, *AttriGuard*: https://www.usenix.org/conference/usenixsecurity26/presentation/he-yu

### Frontier monitoring source indexes

- ByteDance Seed Publications: https://seed.bytedance.com/en/public_papers
- ByteDance Seed Tech Blog: https://seed.bytedance.com/en/blog_list/foundation
- ByteDance Seed Model Cards: https://seed.bytedance.com/en/model_cards
- OpenAI Research / Security: https://openai.com/research/index/
- Anthropic Research: https://www.anthropic.com/research
- Google DeepMind Responsibility & Safety: https://deepmind.google/responsibility-and-safety/
- Meta AI Blog: https://ai.meta.com/blog/
- Microsoft Security Blog: https://www.microsoft.com/en-us/security/blog/
- NVIDIA Technical Blog, Security for AI: https://developer.nvidia.com/blog/tag/security-ai/
- Trail of Bits, prompt-injection research: https://blog.trailofbits.com/categories/prompt-injection/
- Trail of Bits, MCP research: https://blog.trailofbits.com/categories/mcp/
- Wiz Research / Blog: https://www.wiz.io/blog
- HiddenLayer Research: https://www.hiddenlayer.com/research
- Palo Alto Unit 42: https://unit42.paloaltonetworks.com/

### Technical Design reference

- DeepSeek Elastic Compute (DSec): https://arxiv.org/abs/2609.22978
- GitHub Agentic Workflows Security Architecture: https://github.github.com/gh-aw/introduction/architecture/
- NVIDIA, Where Security Fits in an AI Agent Stack: https://developer.nvidia.com/blog/where-security-fits-in-an-ai-agent-stack/
- NVIDIA OpenShell: https://developer.nvidia.com/blog/run-autonomous-self-evolving-agents-more-safely-with-nvidia-openshell/
- Meta, Agents Rule of Two: https://ai.meta.com/blog/practical-ai-agent-security/
