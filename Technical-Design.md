# SecFusionAgent Technical Design

本文把冻结的 [Requirements-SPEC](Requirements-SPEC) 和 01–04 的信息输入 contract 落成系统架构、数据模型与处理接口。当前设计展开 System Architecture、Data Model、M1 情报监测、M2 证据留存与规范化、M3 情报富化与关联；M4–M8 消费本文固定的 knowledge contract，后续在同一文档继续展开。

数据库产品、CTI kernel、消息系统和检索产品仍处于 design decision / probe 阶段。本文先固定这些产品变化后仍保持稳定的 ownership、状态、接口、事务边界和 failure semantics。

## Design inputs

[Requirements-SPEC](Requirements-SPEC) 持有 M1–M8、C1–C3、风险分类与验收口径；[01-Data-Sources-and-Processing](01-Data-Sources-and-Processing) 持有 source registry、evidence、object/relation、retrieval 与数据生命周期；[02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership) 持有 STIX/TAXII、OpenCTI/MISP 复用边界和 deterministic rule / LLM ownership；[03-Normative-Knowledge-and-Policy](03-Normative-Knowledge-and-Policy) 持有 normative document、requirement、control 与 runtime policy 语义；[04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security) 持有模型/数据与 Agent/Application 的 risk family、evidence strategy 和 Agent Security Control Plane 预备约束。主仓库的 [Product Repository Standard](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/PRODUCT-REPO-STANDARD.zh.md) 持有代码 package ownership 与工程规则。

本文继承五条数据约束：raw evidence revision 保持不可变；同一外部 revision 重放保持幂等；加工结果定位到输入 evidence 与 processor revision；full-text/vector 等 retrieval index 可以从上游状态重建；外部内容进入系统时保留 provenance 与 untrusted 标记，instruction authority 与 execution privilege 固定为 none。

## System Architecture

### System boundary

系统按四个责任面组织。Acquisition plane 负责发现和取得外部材料；evidence / knowledge plane 负责固化证据、统一身份和形成可查询知识；investigation / delivery plane 由 M4–M6 消费知识状态并产生调查与回答；M7 与 M8 横切全部运行路径，分别承担质量验证和工程运行。

| Responsibility plane | Requirements module | Code owner | 当前设计状态 |
|---|---|---|---|
| Source acquisition | M1；M3 on-demand acquisition | `packages/sources`、`packages/monitoring` | 本文展开 |
| Evidence & knowledge | M2、M3 | `packages/intelligence`、`packages/enrichment` | 本文展开 |
| Investigation & delivery | M4、M5、M6 | `packages/investigation` + 后续 application/API owner | 后续展开 |
| Quality & operations | M7、M8 | `packages/evaluation`、`packages/security_testing`、deploy/ops | 横切设计后续展开 |

前端和 API 通过 M4–M6 暴露的 application contract 读取调查状态与回答；它们不直接读取 storage schema。M5 需要新增外部 evidence 时重新进入 acquisition plane，新增材料经过 M2/M3 后写回 knowledge state。M7 从冻结 benchmark 和各模块运行结果计算指标，M8 承载 job、日志、metrics、trace、告警和恢复。

### Component ownership

M1–M3 使用九个逻辑组件。逻辑组件表达行为 ownership；进程数量、数据库数量和部署拓扑在 physical design 中决定。

| Component | Module responsibility | Code owner | Input | Output |
|---|---|---|---|---|
| Source Registry | M1 定义来源；M3 查询 on-demand provider | `packages/sources` | source 配置、authority、access/update semantics | `SourceDefinition` |
| Collection Scheduler | M1 | `packages/monitoring` | `SourceDefinition`、`SourceState` | scheduled `AcquisitionRun` |
| Source Adapter Runtime | M1 / M3 | `packages/sources` | acquisition request、credential ref、source state | `IngestEnvelope`、adapter result |
| Evidence Ingress | M2；由 M1/M3 调用 | `packages/intelligence` | `IngestEnvelope` | `ObservationAck` |
| Evidence Repository | M2 | `packages/intelligence` | accepted envelope | `Observation`、`EvidenceArtifact` |
| Identity & Normalization | M2 | `packages/intelligence` | evidence revision、external identifiers | canonical `Object`、source claim/relation、candidate match |
| Knowledge Repository | M2 / M3 | `packages/intelligence` | object、claim、relation、evidence link | revisioned knowledge state |
| Enrichment Runtime | M3 | `packages/enrichment` | knowledge revision、enrichment request | enriched claim/relation、`InsightCandidate` |
| Derived Index Builder | M2 / M3 | `packages/intelligence` | evidence/document/object/claim/relation revision | full-text/vector/metadata index |

`Source Adapter Runtime` 承载 External query、Structured index、Managed content 和 On-demand enrichment 四种来源模式。Scheduled monitoring 与 on-demand enrichment 共用 adapter contract；调度状态由 M1 持有，M3 的临时 query 通过独立 `AcquisitionRun` 进入同一 ingestion path。

`Evidence Ingress` 属于 M2。M1/M3 把外部 payload 交给它，并在 `Observation` 与 raw artifact 达到 durable state 后取得 ack。这个 ownership 让 cursor、retry 和 raw evidence 的提交边界保持清楚。

`Evidence Repository` 保存“来源在某个 revision 实际提供了什么”，`Knowledge Repository` 保存“系统如何识别这些材料中的对象、声明和关系”。解析器、enricher 与索引都可以重新运行，raw evidence revision 保持稳定。

### End-to-end processing path

M1–M3 的主路径由 durable evidence commit 划开 source state 与后续 processing state：

1. `Collection Scheduler` 根据 `SourceDefinition` 与 `SourceState` 创建 `AcquisitionRun(trigger=scheduled)`。
2. Adapter 执行 discover/fetch，形成 `IngestEnvelope`；来源无变化也产生明确的 run result。
3. `Evidence Ingress` 校验来源身份和 payload 完整性，固化 `EvidenceArtifact` 与 `Observation`，返回 `ObservationAck(created|existing)`。这个时间点定义 raw evidence 已被系统可靠接收，也是 source cursor 的提交边界。
4. M1 收到 ack 后提交 scheduled cursor。ack 前的任务可以安全重放；ack 后 normalization 失败不会回滚 source cursor，M2 根据同一 observation revision 重试 processing。
5. `Identity & Normalization` 从已固化 evidence 提取 external identifier、确定性字段与 source-native relation，写入 `Object`、`ExternalIdentifier`、`Claim`、`Relation` 与 `EvidenceLink`。`NormalizationResult` 提交后形成 Requirements 所说的 M2 可用记录；监测时效 benchmark 以该时间作为终点。
6. M3 根据 object type、已有 claim、risk domain、source authority 与信息缺口生成 enrichment work。只依赖现有 knowledge 的处理直接执行；需要新外部材料时创建 `AcquisitionRun(trigger=on_demand)`，再次经过 Adapter 与 M2 ingress。
7. M3 对 typed candidate 执行 schema、identity、evidence locator、processing provenance 和幂等检查，通过后写入 knowledge revision。来源冲突保留独立 claim/relation revision。
8. Knowledge commit 产生 `KnowledgeChange`。Derived Index Builder 异步推进 `indexed_revision`；M4 后续直接消费 canonical knowledge revision 与 change event，检索索引的短暂滞后不会改变知识真值。

M3 的外部查询不能直接写入 knowledge store。Internet asset provider、vendor page、paper、GitHub object 和其他临时 lookup 都先形成 observation，随后进入 normalization / enrichment。这样持续采集与临时调查共享 provenance、dedup 和 revision 语义。

### Execution model

外部获取使用 `AcquisitionRun`，M2/M3 的解析和加工使用 `ProcessingRun`。两类 run 都记录输入 revision、processor/adapter version、attempt、开始结束时间和终态；scheduled acquisition 额外关联 source cursor，on-demand acquisition 关联发起它的 processing/investigation request。

组件 handoff 需要 durable enqueue/claim/ack/replay 语义。当前设计不绑定 Kafka、Redis Streams 或数据库 job queue；传输实现进入 Technical Review / Probe。相同幂等键的 replay 收敛到同一 observation 或同一 processing result。

Canonical knowledge 与 derived index 使用不同 revision。Knowledge commit 先完成，index builder 再推进 `indexed_revision`；查询层可以根据所需一致性读取 canonical state 或指定 index version。M7 记录 benchmark 使用的 knowledge revision 与 index version。

### Storage and CTI kernel seams

Evidence storage 与 canonical knowledge 使用两个独立 port。这个分离允许 OpenCTI 承担 CTI knowledge kernel，同时让 raw evidence、AI-specific claim 和版本化文档继续遵守 SecFusionAgent 的 provenance contract。

`EvidenceStorePort`：

```text
put_artifact
put_observation
get_observation
read_artifact
resolve_evidence_locator
```

`KnowledgeKernelPort`：

```text
put_object
bind_external_identifier
put_claim
put_relation
link_evidence
get_object
get_claims
traverse_relations
query_revision
```

如果采用 OpenCTI CE，`KnowledgeKernelPort` 把通用 CTI 对象映射到 STIX/OpenCTI，并为 AI-specific object/claim 保存 extension 或旁路 representation；如果采用自有 kernel，port 由项目数据层实现，同时维护 STIX/TAXII import/export mapping。STIX/TAXII 是交换 contract，内部模型继续表达 model、dataset、Agent、tool、memory、artifact、risk technique、requirement 等 AI Security 对象。

## Data Model

### Requirements mapping

Requirements 中的产品概念在设计层映射为明确数据对象：

| Requirements concept | Design representation |
|---|---|
| 来源与来源健康 | `SourceDefinition`、`SourceState`、`AcquisitionRun` |
| raw evidence | `Observation` + `EvidenceArtifact` |
| 去重后的情报对象 | `Object` + `ExternalIdentifier` |
| 标量字段 / 文本陈述 | `Claim` + `EvidenceLink` |
| 具有稳定对象身份的跨对象关系 | `Relation` + `EvidenceLink` |
| 可重建全文 / 向量检索 | `DocumentProjection` + `IndexEntry` |
| 前沿 insight 候选 | `InsightCandidate`，引用 claim/relation/evidence revision |
| M4 已确认事实、冲突、未知 | 后续 Context model；消费 M2/M3 claim/relation，不改变其历史 revision |

`Claim` 是 01 中 normalized/enriched fact 在 Technical Design 的统一 representation。`Requirement`、`Control`、`RiskTechnique` 等领域对象仍由 03/04 的语义持有；它们通过同一 Object / Relation / EvidenceLink kernel 获得 provenance。

### Write ownership

| Writer | Owned writes | Boundary |
|---|---|---|
| M1 | `SourceState`、scheduled `AcquisitionRun` | 外部 payload 通过 `Evidence Ingress` 交给 M2 |
| M2 | `Observation`、`EvidenceArtifact`、`DocumentProjection`、`Object`、`ExternalIdentifier`、source-asserted `Claim/Relation`、normalization `ProcessingRun` | 语义推断与跨源富化进入 M3 |
| M3 | derived `Claim/Relation`、`InsightCandidate`、enrichment `ProcessingRun`、on-demand `AcquisitionRun` | 新外部材料重新进入 M2；confirmed/conflict/unknown 进入 M4 |
| Index Builder | `IndexEntry` 与 index revision | canonical evidence / knowledge 保持上游 authority |

M1、M3 和后续 M5 都通过同一个 evidence ingress 接收新外部材料。这个 write boundary 使 C1 provenance 和 C2 untrusted-content 约束在一个入口执行。

### Semantic entities

| Entity | Contract | Writer |
|---|---|---|
| `SourceDefinition` | 来源身份、authority scope、访问方式、更新语义和 schedule policy | configuration / `packages/sources` |
| `SourceState` | scheduled cursor、last attempt/success/change、backoff 与 rate-limit state | M1 |
| `AcquisitionRun` | 一次 scheduled / on-demand / replay 外部获取 | M1 / M3 |
| `Observation` | 某 source object 在一个 revision/time 的不可变观测 | M2 |
| `EvidenceArtifact` | raw JSON、HTML、Markdown、PDF、文本、字段 snapshot 等材料 | M2 |
| `DocumentProjection` | 从 artifact 派生的清洗文本、section 与 locator mapping | M2 |
| `Object` | 系统规范化后的稳定领域对象 | M2 |
| `ExternalIdentifier` | CVE/GHSA/DOI/arXiv/repo/package/commit 等 provider identity | M2 |
| `Claim` | evidence-backed 原子陈述或富化字段 | M2 / M3 |
| `Relation` | object 之间的结构化边 | M2 / M3 |
| `EvidenceLink` | claim/relation 到 observation/artifact 内具体 locator 的支撑关系 | M2 / M3 |
| `ProcessingRun` | parser/rule/model/prompt/enricher 的处理 provenance | M2 / M3 |
| `InsightCandidate` | 改变既有风险认识的待晋级分析结果 | M3 |
| `IndexEntry` | full-text/vector/metadata/ranking 的派生检索条目 | index builder |

`SourceDefinition.authority_scope` 描述来源能对哪些事实提供一手或二手证据；它不赋予内容 instruction authority。来自 Web、repo、paper、tool/provider 的 payload 在 semantic processor 中保持 `external_untrusted` trust class。

### Object model

`Object` 使用稳定内部 ID 与 `object_type`。第一批 object family 覆盖当前 01–04 已冻结的语义：

| Family | Object types |
|---|---|
| Vulnerability / CTI | `Vulnerability`、`Product`、`SoftwareVersion`、`Weakness`、`Exploit`、`Advisory` |
| Development | `Repository`、`Issue`、`PullRequest`、`Commit`、`Release` |
| Supply chain | `Package`、`Artifact`、`ContainerImage`、`Build`、`DistributionChannel` |
| Model / Data | `Model`、`Dataset`、`Checkpoint`、`Adapter`、`Benchmark` |
| Agent / Application | `Application`、`Agent`、`Tool`、`MCPServer`、`Skill`、`MemoryState`、`Identity`、`Permission`、`ExecutionBoundary` |
| Security semantics | `RiskTechnique`、`SecurityIncident` |
| Research | `Paper`、`TechnicalReport`、`SystemCard`、`ModelCard` |
| Normative | `NormativeDocument`、`Requirement`、`Control` |
| Internet asset | `InternetAsset`、`ServiceEndpoint` |

新增 object type 需要同时定义 identity contract、主要 relation、来源与 enrichment contract。四类风险通过 object family、`RiskTechnique`、impact claim 和 relation 组合表达；同一事件可以同时连接 AI Infra、Model/Data、Agent/Application 与 Supply Chain 对象。

`RuntimePolicy` 在 03 中已经定义语义，由后续 M8 design 持有执行 lifecycle；M1–M3 保存其上游 `NormativeDocument`、`Requirement` 与 `Control`。

### Observation and evidence

`Observation` 的幂等身份优先使用 `source_id + external_object_id + external_revision`。来源没有 revision 时，identity contract 使用稳定 locator 与 `content_hash`。同一 revision replay 返回既有 observation；正文发生语义变化时形成新的 observation revision。

一个 observation 可以关联多个 artifact，例如 provider JSON、HTML page 与下载 PDF。`EvidenceArtifact` 记录：

```text
artifact_id
observation_id
media_type
canonical_url
published_at
updated_at
fetched_at
content_hash
external_revision
storage_ref
access_rights
trust_class
```

`trust_class` 描述数据来源与处理边界；外部材料使用 `external_untrusted`。`access_rights` 保留收费标准、受限文档等内容的访问条件。

结构化字段、PDF 页面、HTML section 与纯文本 span 通过 `EvidenceLink.locator` 引用。locator 记录 source-native JSON path / field 或 artifact page / section / span；`DocumentProjection` 保存清洗文本和原始 locator 的 mapping，使 citation 在重新 chunk / embedding 后仍能回到原始 artifact。

### Identity

`ExternalIdentifier` 保留 provider 原生 identity，例如 CVE ID、GHSA ID、CPE、PURL、repo full name、commit SHA、DOI、arXiv ID、model/dataset ID。M2 按 identity strength 处理同一性：canonical identifier、provider cross-reference、object-type-specific deterministic key 可以自动绑定；semantic match 写成 `candidate_same_as` relation，保留 processor revision 与 evidence，等待规则、更多 evidence 或 analyst exception path 晋级。

identity resolution 合并 canonical object，不合并 observation。NVD、GHSA、vendor advisory 和 issue 即使指向同一个 `Vulnerability`，各自 observation 与 claim 仍保持独立 provenance。

### Claim

`Claim` 保存一个可以由 evidence 支撑的原子陈述：

```text
claim_id
subject_object_id
predicate
value
qualifiers
claim_origin
lifecycle_state
valid_time
processing_run_id
```

`claim_origin` 使用 `source_asserted | deterministic_derived | semantic_derived`；`lifecycle_state` 描述记录生命周期，例如 `candidate | accepted | superseded | retracted`。`accepted` 表示通过 M2/M3 写入 gate，并不等于 M4 已确认该陈述为当前真值。confirmed / conflict / unknown 属于 M4 的调查状态。

`Claim` 保存 scalar / structured literal，例如 severity、known-exploited、exploit condition、applicability result、retrieval result 等。一个事实已经存在稳定 object target 时使用 `Relation`：漏洞与受影响 `SoftwareVersion`、修复 `Release/Commit`、公开 `Exploit`、`Control` 等对象通过 edge 连接。version range 等无法自然实例化为单个对象的值保存在 claim qualifier 中。同一 subject/predicate 可以保存多个互相冲突的 claim；每条 claim 通过 `EvidenceLink` 保留自己的来源。

### Relation

`Relation` 表达 object-to-object edge，并允许 qualifiers 保存 version range、time range、role、scope 等 edge-local 约束。通用 relation 包括 `same-as`、`references`、`affected-by`、`fixed-by`、`depends-on`、`contains`、`built-from`、`published-as`、`distributed-as`、`deployed-with`、`integrates-with`、`invokes`、`can-access`、`writes-state`、`delegates`、`trusts`、`derived-from`、`trained-on`、`evaluated-by`。专项语义继续使用 03/04 已固定的 `RiskTechnique --affects--> Object`、`Control --mitigates--> RiskTechnique`、`Requirement --implemented-by--> Control` 等关系。

relation 记录 `relation_origin = deterministic | source_asserted | semantic_derived` 与 lifecycle state。semantic-derived relation 需要 `ProcessingRun` 和 `EvidenceLink`；语义模型首先产生 candidate，经过 M3 write gate 后才进入 accepted relation state。claim-to-claim 的 supports / contradicts / extends 由 `InsightCandidate` 或后续 M4 context link 保存，不进入 object relation graph。

### Processing provenance

M2/M3 的非原始写入关联 `ProcessingRun`：

```text
processing_run_id
processor_type
processor_name
processor_version
rule_or_schema_version
model
prompt_version
input_revision_ids
started_at
finished_at
status
```

确定性 parser 的 model/prompt 字段为空。LLM processor 保存 model 与 prompt revision；benchmark 结果同时记录输入 knowledge revision、processor revision 和 index version。

### Derived data

`DocumentProjection`、`IndexEntry` 和 `InsightCandidate` 都是派生数据。Document projection 可以从 artifact + parser revision 重建；full-text/vector/metadata/ranking index 可以从 projection 与 canonical knowledge 重建；`InsightCandidate` 保留生成它的 claims、relations、evidence 与 processing revision，candidate 本身不提升 source authority。

Index entry 记录 `index_version`、chunk/embedding/ranker version 和上游 revision。Knowledge Repository 持有 `knowledge_revision`，每个 index 持有 `indexed_revision`；M7 在评测记录中固定二者，避免索引异步更新造成不可复现比较。

### Integration events

M1–M3 对外使用两个稳定 handoff：`ObservationAck` 表示 raw evidence 已 durable commit；`KnowledgeChange` 表示 canonical knowledge revision 已提交。

```text
ObservationAck
  observation_id
  ingest_status = created | existing
  accepted_at
  evidence_revision

KnowledgeChange
  change_id
  knowledge_revision
  committed_at
  object_ids
  claim_ids
  relation_ids
  insight_candidate_ids
  evidence_ids
  cause_processing_run_id
```

M1 使用 `ObservationAck` 提交 cursor；Derived Index Builder 与后续 M4 消费 `KnowledgeChange`。具体 event transport 由 pending probe 选择。

## M1 情报监测 processing path

### Source contract

每个来源由 `SourceDefinition` 描述：

```text
source_id
source_type
source_class
authority_scope
access_mode
update_semantics
discovery_method
time_semantics
identity_semantics
auth_ref
rate_limit_policy
access_rights
retention_mode
schedule_policy
schema_version
```

`schedule_policy` 根据 source update semantics 配置。CVE Git delta、GitHub advisory/release、RSS、网页列表、arXiv、厂商 blog 和规范性来源可以采用不同 cadence；Internet asset intelligence 等高成本来源主要由 M3 on-demand query 触发。比赛 `≤6h` 由 source-level schedule 与 source health 共同保证。

Scheduled monitoring 的 `SourceState` 保存：

```text
cursor
last_attempt_at
last_success_at
last_change_at
next_due_at
consecutive_failures
backoff_until
rate_limit_state
```

health freshness 使用 `last_success_at` 与 `schedule_policy` 判断。`time_semantics` 记录 provider 的 publish/update/observed/fetched 字段如何解释，`identity_semantics` 记录 canonical ID / revision 的来源字段。低频来源长期没有新文章不会因此被误判为 source outage。

### Adapter interface

Adapter 按来源能力实现 discover、fetch、query：

```text
discover(source_definition, source_state) -> DiscoveryBatch
fetch(source_definition, discovered_ref, run_context) -> IngestEnvelope
query(source_definition, query_spec, run_context) -> IngestEnvelope[]
```

`discover` 处理 feed/delta/index；`fetch` 固定一个外部对象 revision；`query` 服务 external query 与 M3 on-demand enrichment。Adapter 解析 provider protocol，并保留 source-native metadata；entity merge、severity 取舍、risk judgement 由 M2/M3 持有。

`IngestEnvelope` 是 M1/M3 到 M2 的唯一外部数据写入 contract：

```text
acquisition_run_id
trigger = scheduled | on_demand | replay
source_id
external_object_id
canonical_url
published_at
updated_at
external_revision
media_type
payload_ref / payload
content_hash
request_metadata
observed_at
idempotency_key
```

### Cursor and acknowledgement

Scheduled `AcquisitionRun` 读取当前 `SourceState.cursor`。`discover` 返回待处理 items 与下一 checkpoint；每个 item 的 fetch result 都进入 `Evidence Ingress`。该 checkpoint 覆盖的 envelope 全部取得 `ObservationAck` 后，M1 才提交 `next_cursor`。中途失败时 cursor 保持原值，下一次 run replay 整个未提交 checkpoint，M2 的 observation 幂等键吸收已经成功的 items。

M2 完成 raw evidence durable commit 后即可 ack。后续 normalization/parser failure 进入独立 `ProcessingRun`，不会把已经成功接收的 source revision 重新抓取。M3 发起的 on-demand acquisition 不修改 scheduled cursor；它把 parent processing/task reference 写入 `AcquisitionRun`，便于 tracing。

### Source health

M1 区分 `success`、`no_change`、`rate_limited`、`auth_failed`、`schema_changed`、`fetch_failed`。`success` 与 `no_change` 都能证明来源可达；`rate_limited` 进入 backoff；认证、schema 和 fetch failure 分别进入对应 remediation path。M8 后续根据连续失败、next due 与 source SLA 产生告警。

M1 的业务输出是进入 M2 的 envelope 与 accepted observation；source health、cursor、run metrics 属于 M1/M8 运行状态。`accepted_at` 衡量 acquisition ingress latency；比赛监测延迟使用 source `published_at` 到 `NormalizationResult.committed_at`，并按 Requirements 排除没有可靠发布时间的样本。M7 同时保留两个时间点，便于把来源发现延迟与 M2 processing 延迟分开定位。

## M2 证据留存与规范化 processing path

### Evidence commit

`Evidence Ingress` 先验证 `source_id`、payload 可读取性、content hash 与 idempotency key。新 revision 的 raw artifact 达到 durable state 后创建 `Observation`，随后返回 `ObservationAck`。物理存储如果跨 object store 与 metadata database，Technical Design 的 physical-storage probe 需要保证“artifact 已可读取”先于 ack，并提供 orphan cleanup / retry 机制。

raw payload 保持 source-native 形态。JSON mapper、HTML cleaner、PDF/text extractor 等输出写成 `DocumentProjection` 或 normalization result，并关联 `ProcessingRun`；parser 升级后可以重新处理同一 evidence revision。

### Normalization

Normalization 分为 source-specific mapper 与 canonical mapper。source-specific mapper 读取 provider schema，canonical mapper 把明确 identity、source-native field 和确定 relation 映射到共享数据模型。

第一批 deterministic normalization 覆盖：

- CVE/GHSA/NVD/OSV 的 vulnerability、package/version、CWE/CVSS、reference；
- GitHub repo/issue/PR/commit/release 的原生 identity 与显式关系；
- package registry、SBOM、artifact metadata 的 package/version/component identity；
- DOI/arXiv/research source 的 work identity 与 revision；
- normative source 的 document identity、issuer、jurisdiction、status 与 version。

非结构化正文在 M2 提取明确 identifier、document structure 与 source-native metadata。impact、attack condition、implicit relation、risk taxonomy、control mapping 等需要语义判断的结果进入 M3。

### Dedup and identity resolution

M2 区分 transport replay、cross-source representation 和 semantic candidate 三种同一性问题。相同 source revision replay 收敛到既有 observation；不同来源共享 canonical identifier 时连接到同一 `Object`；缺少强 identity 的相似对象保留独立 object，并生成 `candidate_same_as`。

同一个 CVE 出现在 NVD、GHSA、vendor advisory 和 issue 时，所有 observation 保留，各自 claim 连接到同一个 `Vulnerability`。来源冲突保留多条 claim，由 M4 后续形成 conflict state。

### M2 output

一次 normalization commit 形成 `NormalizationResult`：

```text
observation_id
knowledge_revision
committed_at
object_ids
external_identifier_ids
source_claim_ids
relation_ids
candidate_match_ids
processing_run_id
```

commit 后发布 `KnowledgeChange`，M3 与 Derived Index Builder 消费该 revision。M2 形成 source assertion 和确定性 relation，研判与语义富化留给后续模块。

## M3 情报富化与关联 processing path

### Enrichment routing

M3 根据 object type、已有 claim、risk domain、source authority 与字段缺口生成 enrichment work。处理器按行为分为四类：

| Processor | Data dependency | Typical work |
|---|---|---|
| Deterministic processor | 现有 evidence / knowledge | version compare、schema mapping、taxonomy ID mapping、固定 graph rule |
| Graph / artifact processor | repo/package/artifact graph | issue–PR–commit–release、dependency、SBOM、container/component propagation |
| Semantic processor | 已持久化 document/evidence | attack condition、impact、patch/workaround、TTP、risk/control、implicit relation |
| Provider-backed processor | 新外部状态 | NVD/OSV/KEV/GHSA lookup、Internet asset intelligence、商业/高时效 provider |

Provider-backed processor 发出 acquisition request，外部返回值经过 Source Adapter Runtime 与 M2 re-entry 后再继续 enrichment。Semantic processor 使用 `semantic-only` execution class：输入是已经固化且标记 untrusted 的 evidence，输出是 typed candidate；processor 没有外部 action、secret 或高权限 tool capability。

确定性 identifier、版本比较、schema mapping 与 graph traversal优先由规则处理。LLM 负责非结构化语义和规则覆盖不到的 relation candidate，并保留 model/prompt revision。

### External enrichment re-entry

M3 创建 `AcquisitionRun(trigger=on_demand)` 调用 provider。返回的 `IngestEnvelope` 经过 Evidence Ingress、normalization 与 knowledge commit 后，原 enrichment run 通过 `KnowledgeChange` 或显式 observation/object reference 继续。scheduled acquisition 和 on-demand acquisition 共享 evidence versioning、identity resolution 与 citation path。

Internet asset enrichment 使用 provider observation 保存 query time、filter/fingerprint、host/service result 与 provider evidence。product/version 到 fingerprint 的映射作为 M3 processing input 单独版本化，资产结论带 observation time 与匹配依据。

### Entity resolution

M3 处理需要上下文的模糊对齐，例如 repo/product alias、package 与 release 的非直接映射、optional backend、vendored component、paper 与实现 repo、model artifact 与 loader。semantic model 产生 candidate 与依据；可验证 identifier 或确定性规则满足 acceptance policy 后晋级，其他候选保留 `candidate` 状态或进入 analyst exception path。

### Claim and relation write gates

M3 写入 candidate / accepted claim 与 relation 前执行统一 gate：

1. schema validation；
2. subject/object identity validation；
3. evidence locator validation；
4. processing provenance validation；
5. idempotency / semantic duplicate validation。

来源对 affected version、severity、fix status 或 exploitability 给出不同值时，各自 claim 保留 evidence 和 valid time。M3 不做 destructive merge，也不写 M4 的 confirmed/conflict 状态。

### Domain-specific enrichment

共享 pipeline 上加载各领域 processor：AI Infra 使用 repo/component/release/runtime graph，补 issue、fix PR/commit、affected/fixed version 与 integration；Model/Data 关联 paper、benchmark、attack、mitigation、known bypass 和 residual risk；Agent/Application 关联 context、tool、identity、sandbox、network、memory、side effect 与 incident path；Supply Chain 沿 package/artifact/image/build/distribution relation 计算传播候选；Normative Knowledge 从 document clause 抽取 `Requirement` / `Control` 与 mapping，runtime policy 留给 M8；Internet asset 把 product/version/fingerprint 与带时间的 provider observation 关联。

领域 processor 扩展 object type、claim predicate 与 relation type，继续使用同一 EvidenceLink 与 ProcessingRun contract。

### Insight processing

paper、vendor report、system/model card 与 independent research 先经 M2 形成 evidence/object，M3 再根据 04 的 promotion criteria 生成 `InsightCandidate`。candidate 记录关联的既有 claim、supports/contradicts/extends relation、evidence maturity 与 processing revision。Insight candidate 属于 derived analysis；它引用的 evidence authority 继续由原 source 持有。

### M3 output to M4

M3 commit 后发布 `KnowledgeChange`，其中包含新增或更新的 object、claim、relation、insight candidate 与 evidence IDs。M4 后续从 canonical knowledge revision 维护 confirmed fact、conflict、unknown 和 investigation state。Derived index 同时消费 change event，M4 的状态更新不依赖 index 已经追平最新 revision。

## Pending design probes

当前 Technical Design 保留四项实现 probe：

| Probe | Decision | Stable contract |
|---|---|---|
| CTI kernel | OpenCTI CE 作为 kernel，或自有轻量 kernel + STIX/TAXII mapping | Evidence/knowledge 分层、Object/Claim/Relation/EvidenceLink 语义 |
| Physical storage | raw artifact、canonical knowledge、document projection、search/vector index 的实际存储产品 | 数据 ownership、revision、可重建关系 |
| Durable job handoff | DB-backed jobs、queue/stream 或其他实现 | enqueue/claim/ack/replay/idempotency contract |
| Representative source E2E | CVE/GitHub/managed content/on-demand asset 各跑通一个来源 | Source Adapter、Evidence Ingress、cursor ack、revision/replay、M2 re-entry |

Probe 改变组件产品、部署方式或性能参数时更新 Technical Design。Probe 需要改变 M1–M8、C1–C3、验收口径或冻结风险分类时重新进入 Requirements Review。
