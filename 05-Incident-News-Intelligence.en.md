# 05 Incident / News Intelligence

English | [中文](05-Incident-News-Intelligence.md)

This document supplements the **Incident / News Watch** that [01-Data-Sources-and-Processing](01-Data-Sources-and-Processing.en) does not expand separately. It handles security events that appear suddenly in the real world, evolve continuously and carry initially incomplete evidence: attacks, thefts, data breaches, supply-chain accidents, in-the-wild exploitation, fund transfers, service outages and the emergency response that follows.

Incident Intelligence uses the same source/evidence/provenance contract as Bug Stream and Insight Watch, but the data lifecycle differs. The value of News comes first from **discovering events and tracking changes**, and a technical fact can only be promoted after primary / forensic / authoritative evidence appears; repeated republication does not itself increase evidence strength.

## Information role

Input to Incident Watch is managed by source role, rather than treating all media as knowledge sources of equal rank:

| Source role | Problem solved | Typical content | Contribution to a claim |
|---|---|---|---|
| `signal` | what may be happening | news flashes, news, researcher disclosures, on-chain alerts | triggers discovery and follow-up |
| `telemetry` | whether the real-world state changed | transaction, address movement, IOC, status/telemetry | supports observations with a time boundary |
| `primary` | what the affected party actually confirmed | project/vendor announcements, security/status page, GitHub advisory/release | high-authority factual source |
| `forensic` | how the attack happened and how impact spread | IR, on-chain/off-chain analysis, technical postmortem | supports root cause, attack path, impact |
| `authority` | how the authorities define the threat and response | alerts/advisories from CISA/CERT/CC and others | supports threat/mitigation/known exploitation |
| `reference` | background, trends and secondary curation | industry media, monthly reports, features | discovery and context, does not raise technical authority on its own |

Each `SourceDefinition` records `source_role`, `source_family` and `upstream_source`. For example, in "BlockBeats according to Lookonchain monitoring", BlockBeats is the publishing source and Lookonchain is the cited/upstream source; when two media outlets relay the same Lookonchain signal, the corroboration count is still one independent upstream source.

## First-batch monitoring sources

The following sources are layered by first-version availability and event value. The access method states only confirmed public capabilities; sources without a verified stable API/RSS are handled as a Web adapter / manual probe first.

### Web3 breaking and timeline

| Source | Role | Access baseline | Value | Retention |
|---|---|---|---|---|
| [BlockBeats newsflash](https://www.theblockbeats.info/newsflash/) | `signal/reference` | public newsflash Web page; first version HTML/list adapter | high-frequency Chinese Web3 newsflashes, relayed on-chain sleuthing, relayed project announcements; suited to early discovery | `incident_signal` |
| [Foresight News Timeline](https://foresightnews.pro/timeline) | `signal/reference` | public Timeline page | already has a "security incident tracking" product form, with nodes appended continuously to the same event, suited to timeline watch | `incident_signal`; high-value node promotion |
| [The Block Exploits](https://www.theblock.co/tag/exploits) | `signal/reference` | public tag/list page | global Web3 exploits, protocol/exchange security incidents, subsequent fund and handling developments | `incident_signal` |

BlockBeats and Foresight News are suited to discovering Chinese Web3 events; The Block supplements English global coverage. All three are secondary signals, and technical conclusions continue to be traced back to the original project, on-chain data or security vendors.

### On-chain and independent signals

| Source | Role | Access baseline | Value | Retention |
|---|---|---|---|---|
| Lookonchain | `telemetry/signal` | public disclosure on social platforms; stable automated interface to be probed | attacker / whale address, token movement, fund swaps and cross-chain transfers | `incident_signal/time_bounded` |
| PeckShieldAlert | `telemetry/forensic-signal` | public disclosure on social platforms; stable automated interface to be probed | exploit alerts, loss estimates, fund paths, monthly incident statistics | `incident_signal/time_bounded` |
| ZachXBT | `signal/independent` | public disclosure on social platforms; stable automated interface to be probed | independent investigations, address links, scam/attacker leads | `incident_signal`; important evidence promotion |

This layer discovers events very fast, but platform access stability and automation permissions may change, so the first version does not make it the only monitoring chain. When an on-chain conclusion can be traced directly back to a transaction / address, the final evidence cites the on-chain object or a later forensic report with priority.

### Web3 forensic and incident databases

| Source | Role | Access baseline | Value | Retention |
|---|---|---|---|---|
| [CertiK Incident Analysis](https://www.certik.com/blog/research?tab=incident-analysis) | `forensic` | public Incident Analysis page | independent incident postmortems, covering vulnerability mechanics, attack paths, losses and follow-up | `durable_managed` |
| [CertiK Security Dashboard](https://www.certik.com/certik-report/dashboard) | `reference/forensic` | public dashboard | incident statistics, losses, major monthly incidents, usable for incident discovery and benchmark sampling | `selective_index` |
| [SlowMist Hacked / SlowMist](https://www.slowmist.com/) | `forensic/reference` | official public statements indicate a Hacked incident database exists; the actual crawl interface is to be probed | Web3 attack incident database, emergency response, on-chain/off-chain analysis, fund tracing | `selective_index/durable_managed` |
| [SlowMist Reports](https://www.slowmist.com/report/) | `forensic/reference` | public reports / PDF | half-year and annual incident statistics, attack types and losses, used for long-term trends and case sampling | `durable_managed` |
| Cyvers | `forensic/telemetry` | public security product/research content; the specific feed/API is to be probed | real-time Web3 security monitoring, incident/fund flow analysis | `incident_signal` initially, to be decided after provider capabilities are confirmed |
| Chainalysis | `forensic/reference` | public research/blog; commercial capabilities assessed separately | fund tracing, attack/criminal patterns, cross-incident correlation and post-incident analysis | `durable_managed` |

### General cybersecurity breaking news

| Source | Role | Access baseline | Value | Retention |
|---|---|---|---|---|
| [BleepingComputer](https://www.bleepingcomputer.com/) | `signal/reference` | RSS provided officially | data breaches, ransomware, zero-day, supply chain and vendor security incidents; suited to automated monitoring | `incident_signal` |
| [SecurityWeek](https://www.securityweek.com/) | `signal/reference` | public section/list pages | breach, ransomware, ICS/OT, supply chain, enterprise security incidents | `incident_signal` |

For the first version, general cyber breaking sources prioritize BleepingComputer, which has a stable RSS/feed; other media are added gradually according to source diversity and coverage, avoiding the maintenance of a large number of homogeneous news adapters.

### Threat intelligence and incident response research

| Source | Role | Access baseline | Value | Retention |
|---|---|---|---|---|
| [Google Threat Intelligence / Mandiant](https://cloud.google.com/blog/topics/threat-intelligence) | `forensic/threat-intel` | public blog/index | incident investigation, campaign, TTP, supply chain, real-world attacks on AI security | `durable_managed` |
| [Unit 42](https://unit42.paloaltonetworks.com/) | `forensic/threat-intel` | public research index | high-profile threats, IR, active exploitation, AI/identity/supply-chain investigation | `durable_managed` |
| [Cisco Talos Blog](https://blog.talosintelligence.com/) | `forensic/threat-intel` | public blog/newsletter | threat research, campaign, malware, vulnerability exploitation | `durable_managed` |

This class of source usually updates more slowly than breaking news but has high technical density. It can both enrich an Incident from "it happened" to "how it happened" and enter the Insight Corpus after the event ends.

### Primary and authoritative confirmation

| Source | Role | Access baseline | Value | Retention |
|---|---|---|---|---|
| Affected project/vendor security blog, status page, incident report | `primary` | each project onboarded through the source registry | impact scope, handling, recovery, official timeline | promoted incidents use `durable_managed` |
| GitHub security advisory / issue / release / commit | `primary/structured` | GitHub API/Git | fix, affected version, patch, public technical response | `selective_index` + evidence promotion |
| [CISA Cybersecurity Alerts & Advisories](https://www.cisa.gov/news-events/cybersecurity-advisories) | `authority` | public advisory list | ongoing/high-impact threats, known exploitation, IOC/TTP, mitigation | `durable_managed` |
| CERT/CC and national/sector CERTs | `authority` | Web/feed probed per specific source | coordinated disclosure, alert, emergency response and mitigation | `durable_managed` |

The URL of a primary source often has to be discovered dynamically after the event occurs, so it is both a long-term provider family in the source registry and a dynamic source target generated during M3/M5 follow-up.

## Incident lifecycle

The data lifecycle of News/Incident is divided into three layers: signal, candidate and promoted incident:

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

`SignalItem` is a short-lived monitoring object that retains:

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

Web3 anchors prioritize project, chain, token, address, tx hash, amount and time window; general cyber anchors prioritize organization, product, domain/IP, CVE/GHSA, threat actor, campaign and time window.

### IncidentCandidate

`IncidentCandidate` means "multiple signals may belong to the same real-world event". It maintains:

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

Clustering uses deterministic anchors first, with semantic similarity supplementing weak identity. `upstream_source` is used to identify republication dependencies, preventing ten reports from the same origin being counted as ten independent confirmations.

### Promotion

Any one of the following conditions allows entry into a durable `SecurityIncident`:

- confirmation by the affected project/vendor or an authority source;
- corroboration from two or more genuinely independent sources around the same verifiable anchor;
- direct evidence such as a transaction, IOC or GitHub advisory/patch;
- the event requires continuous M4/M5 investigation or user queries;
- analyst / benchmark pin.

Promotion fixes the source revisions that genuinely support the claim/timeline. After that, each piece of news still passes through SignalItem first; only nodes that produce a material change enter the durable timeline.

## Incident timeline and enrichment

The timeline of a durable Incident uses append-only events:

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

Later enrichment of an event focuses on:

- affected objects, products, repos, packages, versions;
- exploit / vulnerability / patch / fix commit;
- threat actor / campaign / IOC;
- Web3 address / transaction / fund flow;
- impact amount, user/asset scope and status revisions;
- mitigation, recovery, fund freeze/return;
- source conflict, unconfirmed root cause and attribution;
- postmortem and long-term security insight.

M4 organizes the timeline and evidence into `confirmed / conflict / unknown`; M5 can actively supplement sources for an unresolved question; the investigation trajectory after the event ends enters Experience Evolution.

## Source onboarding priority

The first round of Incident Watch does not pursue source quantity, and forms a complementary chain first:

1. BlockBeats + Foresight News: Chinese Web3 breaking / timeline;
2. BleepingComputer RSS: general cyber breaking;
3. CertiK Incident Analysis: Web3 forensic;
4. CISA Advisories: authority;
5. affected project / GitHub: primary follow-up.

The second round then adds The Block, SlowMist Hacked/Reports, Unit 42, Mandiant, Talos, and telemetry sources such as Lookonchain/PeckShield/Cyvers that can be onboarded stably.

Each newly added source needs to complete: access probe, source role, upstream/citation semantics, retention mode, time/identity semantics, fixture, dedup test and one real IncidentCandidate E2E.

### Implementation status — 2026-09-26

The first Web3 breaking path now runs through the real M1–M3 runtime: `blockbeats-newsflash` uses the `html_incident` adapter to discover signals, while M1 normalizes only title / URL / basic payload and M2 `GenericNewsSignalExtractor` performs deterministic extraction of security anchors such as CVE / GHSA / address / tx hash. Incident adapters are required to register a signal extractor. After promotion, durable `SecurityIncident` state continues to absorb later material signals into incident revisions, timeline events, source links and evidence, while exact duplicates remain replay.

Primary / forensic / authority sources reuse the Managed Content / EvidenceIngress path, while dynamic project/vendor/GitHub follow-up remains a later M4/M5 investigation choice. The last live-probe run is retained only as a reachability snapshot: some HTML/RSS sources are affected by anti-bot controls, regional network conditions, credentials or rate limits, and those conditions are not part of Incident lifecycle-ownership acceptance. Current implementation acceptance focuses on source role, upstream-source dependency, signal extraction, promotion, material-update continuation, evidence binding and the M3→M4 handoff.

## Open questions for probe

- whether BlockBeats / Foresight / The Block have a stable RSS/API, and if not, what the page change frequency and anti-crawling constraints of an HTML adapter are;
- stable and lawful access methods for high-timeliness researcher signals on X/Telegram and similar platforms;
- what granularity public/commercial interfaces such as SlowMist Hacked, Cyvers and MistTrack can provide;
- the weights of deterministic anchor and semantic similarity in IncidentCandidate clustering;
- which secondary news snapshots must be retained after promotion in order to reach a stable boundary between provenance and storage cost;
- priority decay, polling cadence and stop condition of adaptive follow-up.
