# 05 Incident / News Intelligence

[English](05-Incident-News-Intelligence.en.md) | 中文

本文补充 [01-Data-Sources-and-Processing](01-Data-Sources-and-Processing) 中未单独展开的 **Incident / News Watch**。它处理现实世界中突然出现、持续演化、初始证据不完整的安全事件：攻击、被盗、数据泄露、供应链事故、在野利用、资金转移、服务中断和后续应急响应。

Incident Intelligence 与 Bug Stream、Insight Watch 使用同一来源、证据与来源链路契约，但数据生命周期不同。News 的价值首先来自 **发现事件和追踪变化**，技术事实要在 primary / forensic / authoritative 证据出现后才能晋级；重复转载本身不增加证据强度。

## Information role

Incident Watch 的输入按 source role 管理，而不是把所有媒体当成同等级知识源：

| Source role | 解决的问题 | 典型内容 | 对 claim 的作用 |
|---|---|---|---|
| `signal` | 有什么可能正在发生 | 快讯、新闻、研究员披露、链上告警 | 触发发现与 follow-up |
| `telemetry` | 现实状态是否变化 | transaction、address movement、IOC、status/telemetry | 支撑带时间边界的观测 |
| `primary` | 受影响方实际确认了什么 | 项目/厂商公告、security/status page、GitHub advisory/发布 | 高权威事实来源 |
| `forensic` | 攻击怎样发生、影响怎样扩散 | IR、链上/链下分析、技术复盘 | 支撑 root cause、attack path、impact |
| `authority` | 官方如何定义威胁与应对 | CISA/CERT/CC 等 alert/advisory | 支撑 threat/mitigation/known exploitation |
| `reference` | 背景、趋势与二次整理 | 行业媒体、月报、专题 | 发现与 context，不单独提升 technical 权威 |

每个 `SourceDefinition` 记录 `source_role`、`source_family` 和 `upstream_source`。例如“BlockBeats 据 Lookonchain 监测”中，BlockBeats 是发布 source，Lookonchain 是 cited/upstream source；两篇媒体同时转述同一个 Lookonchain 信号时，corroboration count 仍然是一个独立上游来源。

## First-batch monitoring sources

以下来源按第一版可用性和事件价值分层。接入方式只写已确认的公开能力；没有验证稳定 API/RSS 的来源先按 Web 适配器 / manual 探针处理。

### Web3 breaking and timeline

| Source | Role | Access baseline | 价值 | Retention |
|---|---|---|---|---|
| [BlockBeats 快讯](https://www.theblockbeats.info/newsflash/) | `signal/reference` | 公开快讯 Web 页面；第一版 HTML/list 适配器 | 中文 Web3 高频快讯、链上侦探转述、项目公告转述；适合早发现 | `incident_signal` |
| [Foresight News Timeline](https://foresightnews.pro/timeline) | `signal/reference` | 公开 Timeline 页面 | 已有“安全事件追踪”产品形态，同一事件持续追加节点，适合时间线 watch | `incident_signal`；高价值节点晋升 |
| [The Block Exploits](https://www.theblock.co/tag/exploits) | `signal/reference` | 公开标签/list 页面 | 全球 Web3 exploit、协议/交易所安全事件、后续资金和处置动态 | `incident_signal` |

BlockBeats 与 Foresight News 适合发现中文 Web3 事件；The Block 补充英文全球 coverage。三者均属于 secondary 信号，技术结论继续回溯原始项目方、链上数据或 security vendor。

### On-chain and independent signals

| Source | Role | Access baseline | 价值 | Retention |
|---|---|---|---|---|
| Lookonchain | `telemetry/signal` | 社交平台公开披露；稳定自动化接口待探针 | attacker / whale address、token movement、资金兑换与跨链转移 | `incident_signal/time_bounded` |
| PeckShieldAlert | `telemetry/forensic-signal` | 社交平台公开披露；稳定自动化接口待探针 | exploit alert、损失估算、资金路径、事件月度统计 | `incident_signal/time_bounded` |
| ZachXBT | `signal/independent` | 社交平台公开披露；稳定自动化接口待探针 | 独立调查、地址关联、诈骗/攻击者线索 | `incident_signal`；重要证据晋升 |

这一层发现速度很快，但平台接入稳定性和自动化权限可能变化，第一版不会把它设成唯一监测链。链上结论能直接回到 transaction / address 时，最终证据优先引用链上对象或后续 forensic report。

### Web3 forensic and incident databases

| Source | Role | Access baseline | 价值 | Retention |
|---|---|---|---|---|
| [CertiK Incident Analysis](https://www.certik.com/blog/research?tab=incident-analysis) | `forensic` | 公开 Incident Analysis 页面 | 独立事件复盘，包含漏洞机制、攻击路径、损失与后续 | `durable_managed` |
| [CertiK Security Dashboard](https://www.certik.com/certik-report/dashboard) | `reference/forensic` | 公开 dashboard | 事件统计、损失、月度重大事件，可用于事件发现与评测集抽样 | `selective_index` |
| [SlowMist Hacked / SlowMist](https://www.slowmist.com/) | `forensic/reference` | 官方公开说明存在 Hacked 事件库；实际抓取接口待探针 | Web3 攻击事件库、应急响应、链上/链下分析、资金追踪 | `selective_index/durable_managed` |
| [SlowMist Reports](https://www.slowmist.com/report/) | `forensic/reference` | 公开报告 / PDF | 半年/年度事件统计、攻击类型与损失，用于长期趋势和 case sampling | `durable_managed` |
| Cyvers | `forensic/telemetry` | 公开安全产品/研究内容；具体 feed/API 待探针 | 实时 Web3 security monitoring、事件/资金流分析 | 初期 `incident_signal`，provider 能力确认后再定 |
| Chainalysis | `forensic/reference` | 公开研究/博客；商业能力另行评估 | 资金追踪、攻击/犯罪模式、跨事件关联与 post-incident analysis | `durable_managed` |

### General cybersecurity breaking news

| Source | Role | Access baseline | 价值 | Retention |
|---|---|---|---|---|
| [BleepingComputer](https://www.bleepingcomputer.com/) | `signal/reference` | 官方提供 RSS | 数据泄露、ransomware、zero-day、供应链和厂商安全事件；适合自动监测 | `incident_signal` |
| [SecurityWeek](https://www.securityweek.com/) | `signal/reference` | 公开栏目/list 页面 | breach、ransomware、ICS/OT、供应链、企业安全事故 | `incident_signal` |

第一版通用 cyber breaking source 优先选择有稳定 RSS/feed 的 BleepingComputer；其他媒体按 source diversity 和 coverage逐步加入，避免维护大量同质新闻适配器。

### Threat intelligence and incident response research

| Source | Role | Access baseline | 价值 | Retention |
|---|---|---|---|---|
| [Google Threat Intelligence / Mandiant](https://cloud.google.com/blog/topics/threat-intelligence) | `forensic/threat-intel` | 公开 blog/index | incident investigation、campaign、TTP、供应链、AI 安全现实攻击 | `durable_managed` |
| [Unit 42](https://unit42.paloaltonetworks.com/) | `forensic/threat-intel` | 公开 research index | high-profile threats、IR、active exploitation、AI/身份/supply-chain investigation | `durable_managed` |
| [Cisco Talos Blog](https://blog.talosintelligence.com/) | `forensic/threat-intel` | 公开 blog/newsletter | threat research、campaign、malware、vulnerability exploitation | `durable_managed` |

这类来源更新速度通常慢于 breaking news，但技术密度高。它们既可以把 Incident 从“发生了”富化到“怎样发生”，也可能在事件结束后进入 Insight Corpus。

### Primary and authoritative confirmation

| Source | Role | Access baseline | 价值 | Retention |
|---|---|---|---|---|
| 受影响项目/厂商 security blog、status page、incident report | `primary` | 每个项目按 source registry 接入 | 影响范围、处置、恢复、官方时间线 | 已晋升 incident 使用 `durable_managed` |
| GitHub security advisory / issue / 发布 / commit | `primary/structured` | GitHub API/Git | fix、affected version、patch、公开 technical response | `selective_index` + 证据晋升 |
| [CISA Cybersecurity Alerts & Advisories](https://www.cisa.gov/news-events/cybersecurity-advisories) | `authority` | 公开 advisory list | ongoing/high-impact threats、known exploitation、IOC/TTP、mitigation | `durable_managed` |
| CERT/CC 及国家/行业 CERT | `authority` | Web/feed 按具体 source 探针 | coordinated disclosure、alert、应急与 mitigation | `durable_managed` |

Primary source 的 URL 往往要在事件发生以后动态发现，因此它既是 source registry 的长期 provider family，也是 M3/M5 follow-up 时生成的动态 source target。

## Incident 生命周期

News/Incident 的数据生命周期分成信号、candidate、已晋升 incident 三层：

```text
breaking / telemetry / researcher signal
  -> SignalItem (short TTL)
  -> anchor extraction
  -> IncidentCandidate cluster
  -> source follow-up / timeline watch
  -> promotion decision
  -> SecurityIncident + durable evidence
  -> enrichment / investigation
  -> resolved / postmortem
  -> Insight + Experience
```

### SignalItem

`SignalItem` 是短生命周期监测对象，保留：

```text
source_id
source_role
source_family
upstream_source
published_at / observed_at
url
content_hash
title / summary
entity_hints
anchors
incident_candidate_id
```

Web3 anchors 优先使用 project、chain、token、address、tx hash、amount 与时间窗；通用 cyber anchors 优先使用 organization、product、domain/IP、CVE/GHSA、threat actor、campaign 与时间窗。

### IncidentCandidate

`IncidentCandidate` 表示“多个信号可能属于同一现实事件”。它维护：

```text
cluster_id
candidate_type
anchor_set
source_diversity
independent_source_count
watch_priority
next_poll_at
last_material_change
unresolved_questions
promotion_state
```

聚类先使用 deterministic anchor，semantic similarity补充弱身份。`upstream_source` 用于识别转载依赖，防止十篇同源报道被计算成十个独立 confirmation。

### 晋升

满足以下任一条件时，可以进入 durable `SecurityIncident`：

- 受影响项目/厂商或权威 source确认；
- 两个以上真正独立来源围绕同一可验证 anchor形成 corroboration；
- 有 transaction、IOC、GitHub advisory/patch 等直接证据；
- 事件需要持续 M4/M5 investigation 或用户查询；
- analyst / 评测集 pin。

晋升时固定真正支撑 claim/时间线的 source 版本。之后每条新闻继续先走 SignalItem；产生 material change 的节点再进入 durable 时间线。

## Incident timeline and enrichment

Durable Incident 的时间线使用 append-only event：

```text
incident_id
event_time
observed_at
event_type
summary
claim_refs
evidence_refs
source_role
supersedes / corrects
```

事件后续 enrichment 重点包括：

- 受影响对象、产品、repo、package、version；
- exploit / vulnerability / patch / fix commit；
- threat actor / campaign / IOC；
- Web3 address / transaction / fund flow；
- 影响金额、用户/资产范围与状态修订；
- mitigation、recovery、fund freeze/return；
- source conflict、未确认 root cause 与 attribution；
- postmortem 与长期安全洞察。

M4 将时间线与证据组织成 `confirmed / conflict / unknown`；M5 可以针对 unresolved question主动补 source；事件结束后的调查 trajectory进入 Experience Evolution。

## Source onboarding priority

第一轮 Incident Watch 不追求 source 数量，先形成互补链：

1. BlockBeats + Foresight News：中文 Web3 breaking / 时间线；
2. BleepingComputer RSS：通用 cyber breaking；
3. CertiK Incident Analysis：Web3 forensic；
4. CISA Advisories：权威；
5. affected project / GitHub：primary follow-up。

第二轮再增加 The Block、SlowMist Hacked/Reports、Unit 42、Mandiant、Talos，以及能稳定接入的 Lookonchain/PeckShield/Cyvers 等 telemetry source。

每新增一个 source，需要完成：access 探针、source role、upstream/citation semantics、保留模式、time/身份 semantics、fixture、去重 test 和一条真实 IncidentCandidate E2E。

### Implementation status — 2026-09-26

第一条 Web3 breaking path 已从设计进入真实 source：`blockbeats-newsflash` 使用 `html_incident` adapter 从 BlockBeats 公开快讯页发现 signal，真实 live probe 当前可返回快讯；M1 adapter 只规范化 title/URL/basic payload，CVE/GHSA/address/tx hash 等安全 anchor 由 M2 `GenericNewsSignalExtractor` 继续做 deterministic extraction，避免 provider-specific spider拥有安全语义。RSS incident adapter 与 fixture path仍保留，但 BleepingComputer 当前环境返回 HTTP 403，被标为 `provider_blocked`。

Primary/forensic/authority 的通用 managed-content 入口也已经有真实 HTML representative source：AWS Security Bulletins（primary）、Trail of Bits（forensic/independent research）、NIST AI RMF（authority/normative）均完成 discover+fetch live probe。这些 source目前证明的是 source role、HTML acquisition、durable managed-content 与 evidence pipeline可运行；它们尚未自动成为某个 `IncidentCandidate` 的 follow-up evidence，Incident-specific source routing仍在后续 M4/M5 investigation设计中承接。CISA Cybersecurity Advisories HTML在当前环境返回 403，继续作为 provider access blocker；Lookonchain/PeckShield/Cyvers 等 on-chain/telemetry source仍待接入。

## Open questions for probe

- BlockBeats / Foresight / The Block 是否存在稳定 RSS/API，若没有，HTML 适配器的页面变化频率和反爬约束如何；
- X/Telegram 等高时效研究员信号的稳定合法接入方式；
- SlowMist Hacked、Cyvers、MistTrack 等公开/商业接口能提供到什么粒度；
- IncidentCandidate clustering 中 deterministic anchor 与 semantic similarity 的权重；
- 晋升后需要保留哪些 secondary news 快照，才能在来源链路与存储成本之间取得稳定边界；
- adaptive follow-up 的 priority decay、polling cadence 和 stop condition。
