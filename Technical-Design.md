# SecFusionAgent Technical Design

本文把冻结的 [Requirements-SPEC](Requirements-SPEC) 和 01–04 的信息输入 contract 落成系统架构、数据模型与处理接口。当前设计范围覆盖 System Architecture、Data Model、M1 情报监测、M2 证据留存与规范化、M3 情报富化与关联；M4–M8 在这套数据 contract 稳定后继续展开。数据库产品、CTI kernel 承载方式与消息系统需要通过明确 probe 决定，本文先固定不会随底层产品变化的语义边界与执行约束。

## Design inputs

Technical Design 继承以下上游决策：

- [Requirements-SPEC](Requirements-SPEC) 持有 M1–M8、C1–C3、风险分类与验收口径；
- [01-Data-Sources-and-Processing](01-Data-Sources-and-Processing) 持有 source registry、evidence、object/relation、retrieval 和数据生命周期 contract；
- [02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership) 持有 STIX/TAXII、OpenCTI/MISP 复用边界，以及 deterministic rule 与 LLM/Agent 的 ownership；
- [03-Normative-Knowledge-and-Policy](03-Normative-Knowledge-and-Policy) 持有 normative document、requirement、control 与 runtime policy 的语义；
- [04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security) 持有模型/数据与 Agent/Application 的 risk family、evidence strategy 和 Agent Security Control Plane 预备设计。

当前设计遵守四条执行约束：raw evidence 保持不可变；同一外部 revision 重放保持幂等；所有加工结果能定位输入 evidence 与 processor revision；full-text/vector 等 retrieval index 都是可重建派生物。

## System Architecture

### Component ownership

M1–M3 由九个逻辑组件组成。逻辑组件定义责任和接口，多个组件可以落在同一进程或数据库中。

| 组件 | Ownership | 主要输入 | 主要输出 |
|---|---|---|---|
| Source Registry | M1 | source 配置、authority、access mode、update semantics | 可调度 source definition |
| Source Scheduler | M1 | Source Registry、source state | collection/query job |
| Source Adapter Runtime | M1 | job、credential reference、source cursor | `IngestEnvelope`、source health |
| Ingestion Boundary | M1/M2 | `IngestEnvelope` | durable acceptance / rejection、cursor ack |
| Evidence Repository | M2 | accepted envelope | immutable `Observation`、`EvidenceArtifact` |
| Identity & Normalization | M2 | evidence、external identifiers | canonical `Object`、identifier mapping、source claim、candidate match |
| Knowledge Repository | M2/M3 | object、claim、relation、evidence link | revisioned knowledge state |
| Enrichment Runtime | M3 | changed object/claim、enrichment request | enriched claim、relation、insight candidate |
| Derived Index Builder | M2/M3 | object/relation/document/claim revision | full-text/vector/metadata index |

`Source Adapter Runtime` 统一承载 External query、Structured index、Managed content 和 On-demand enrichment 四种来源模式。Adapter 不决定业务真值；它只负责发现、获取和描述外部状态。

`Evidence Repository` 与 `Knowledge Repository` 分离。前者保存“某来源在某时刻实际给了什么”，后者保存“系统把这些材料识别成了哪些对象、关系和声明”。删除或重建索引不会改变 evidence；重新运行 parser/enricher 会产生新的 processing revision，不覆盖旧输入。

### Processing path

系统主路径按以下事务边界推进：

1. Source Scheduler 根据 source registry 和 cursor 创建 collection job。
2. Adapter 发现新增或变化的外部对象，抓取 payload 和来源元数据，形成 `IngestEnvelope`。
3. M2 接受 envelope 后先固定 evidence revision，再返回 acceptance。M1 只有在 acceptance 后推进 source cursor。
4. Identity & Normalization 从已固定 evidence 中解析 external identifier、对象候选和 source-native fields；确定性 identity 先处理，模糊同一性保留 candidate match。
5. Knowledge Repository 写入 canonical object、source claim、relation 与 evidence link；同一 observation 重放不生成重复记录。
6. M3 根据 object type、risk domain、已有 evidence 和缺失字段选择 deterministic enricher、external lookup、semantic extractor 或 on-demand provider。
7. 新的 claim/relation 继续回链到 evidence；需要外部材料时先通过 Source Adapter Runtime 获取并进入 M2，再由 M3 消费。
8. Knowledge change 触发 derived index rebuild，并把受影响 object/claim/relation revision 暴露给后续 M4。

这个顺序保证 M3 无法绕过 M2 直接把外部返回值写成事实，也保证 source cursor 不会在 evidence 尚未持久化时提前推进。

### Execution model

Source 调度、evidence 固化、normalization、enrichment 和 index build 采用可重放 job。每个 job 记录 `job_id`、input revision、processor version、attempt、started/finished time 和终态。失败重试复用同一幂等键；持续失败写入 source/process health，并由 M8 负责告警。

处理链使用事件式 handoff，但当前不绑定 Kafka、Redis Streams 或其他具体消息产品。Technical Design 固定的是 durable handoff、ack、replay 和 ordering contract；传输产品在组件 probe 后确定。

### CTI kernel seam

OpenCTI CE 与自有轻量 knowledge kernel 的选择仍需 probe。为避免这个选择反向改变 M1–M3 语义，系统在数据访问层定义统一 `KnowledgeKernelPort`：

```text
put_observation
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

如果采用 OpenCTI CE，port 负责把通用 CTI 对象映射到 STIX/OpenCTI，并为 AI-specific object 保存扩展字段或旁路对象；如果采用自有 kernel，port 由项目数据层实现，同时保留 STIX/TAXII import/export mapping。STIX/TAXII 作为交换边界，内部模型继续保留 model、dataset、Agent、tool、memory、artifact、requirement 等 AI-specific object。

## Data Model

### Semantic entities

M1–M3 使用以下一等数据对象：

| Entity | 语义 | 主要写入者 |
|---|---|---|
| `Source` | 外部来源身份、authority、访问与更新语义 | 配置 / M1 |
| `SourceState` | cursor、last success、staleness、rate-limit state | M1 |
| `CollectionRun` | 一次 source job 的执行记录 | M1 |
| `Observation` | 某 source object 在某 revision/time 的一次不可变观测 | M2 |
| `EvidenceArtifact` | raw JSON、HTML、Markdown、PDF、文本、字段 snapshot 等原始材料 | M2 |
| `Object` | 系统规范化后的稳定业务对象 | M2 |
| `ExternalIdentifier` | CVE/GHSA/DOI/arXiv/repo/package/commit 等外部身份映射 | M2 |
| `Claim` | 对 object 的原子声明或富化字段，保留来源与状态 | M2/M3 |
| `Relation` | object 之间的结构化关系 | M2/M3 |
| `EvidenceLink` | claim/relation 到 observation 内具体 field/span 的支撑关系 | M2/M3 |
| `ProcessingRun` | parser/rule/model/prompt/enricher 对输入 revision 的处理 provenance | M2/M3 |
| `InsightCandidate` | 由多条 evidence 推出的待晋级前沿 insight | M3 |
| `IndexEntry` | full-text/vector/metadata/ranking 等派生索引条目 | index builder |

`Observation` 描述来源状态，`Claim` 描述来源或系统对对象的结构化陈述，M4 后续再把多条 claim 组织为 confirmed fact、conflict 与 unknown。这个分层避免 M2/M3 在调查前提前宣告真值。

### Object model

`Object` 使用稳定内部 ID 和 `object_type`。第一批 object type 覆盖：

- CTI：`Vulnerability`、`Product`、`SoftwareVersion`、`Weakness`、`Exploit`、`Advisory`；
- Development：`Repository`、`Issue`、`PullRequest`、`Commit`、`Release`；
- Supply chain：`Package`、`Artifact`、`ContainerImage`、`Build`、`DistributionChannel`；
- Model/Data：`Model`、`Dataset`、`Checkpoint`、`Adapter`、`Benchmark`；
- Agent/Application：`Application`、`Agent`、`Tool`、`MCPServer`、`Skill`、`MemoryState`、`Permission`；
- Research：`Paper`、`TechnicalReport`、`SystemCard`、`ModelCard`；
- Normative：`NormativeDocument`、`Requirement`、`Control`；
- Internet asset：`InternetAsset`、`ServiceEndpoint`。

object type 可以扩展，但新增类型需要定义 identity key、主要 relation、来源和 M3 enrichment contract。风险分类通过 object、technique、impact 和 relation 表达，不把四类风险直接编码成互斥 object type。

### Observation and evidence

`Observation` 的幂等身份由 `source_id + external_object_id + external_revision` 优先决定；来源没有 revision 时使用稳定定位字段与 `content_hash`。同一 revision 重复抓取返回既有 observation；同一 URL 正文发生语义变化时生成新 observation。

`EvidenceArtifact` 保存原始 payload 或 snapshot，并记录：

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
```

需要引用具体字段或文本时，`EvidenceLink` 记录 JSON path、field name、page/section/span 或其他 source-native locator。M6 后续引用的是 evidence locator，不引用 embedding 命中本身。

### Identity

`ExternalIdentifier` 保留 provider 原生 identity：CVE ID、GHSA ID、CPE、PURL、repo full name、commit SHA、DOI、arXiv ID、model/dataset ID 等。M2 identity resolution 按以下优先级处理：

1. exact canonical identifier；
2. provider 明确声明的 cross-reference；
3. deterministic normalized key；
4. semantic candidate match。

前三类可以自动绑定；semantic match 生成 `candidate_same_as`，带 score、processor revision 和 evidence，等待规则或后续证据晋级。模糊匹配不能直接删除原对象。

### Claim

`Claim` 表达一个可被 evidence 支持的原子陈述：

```text
claim_id
subject_object_id
predicate
value_or_object_id
qualifiers
status
source_scope
valid_time
processing_run_id
```

典型 predicate 包括 `affected-version`、`fixed-version`、`severity`、`has-poc`、`known-exploited`、`requires-condition`、`mitigated-by`、`applicable-in`、`retrieval-success`。同一 subject/predicate 可以存在多条互相冲突的 claim；M3 保存差异，M4 负责调查上下文中的确认与冲突状态。

### Relation

`Relation` 表达 object-to-object edge，relation type 复用 01/02 已固定的语义，包括 `same-as`、`references`、`affected-by`、`fixed-by`、`depends-on`、`contains`、`built-from`、`published-as`、`distributed-as`、`deployed-with`、`integrates-with`、`invokes`、`can-access`、`writes-state`、`delegates`、`trusts`、`derived-from`、`trained-on`、`evaluated-by`。

relation 记录 `relation_source = deterministic | source-asserted | inferred`。`inferred` relation 需要 `ProcessingRun` 与 `EvidenceLink`；缺少证据的模型输出不得进入正式 relation store。

### Processing provenance

所有非原始数据写入都记录 `ProcessingRun`：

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

确定性 parser 可以省略 model/prompt 字段。LLM 输出必须记录 model 与 prompt revision，使 benchmark 和历史结果能够复现到对应处理版本。

### Derived indexes

full-text、vector、metadata filter 和 ranking feature 都引用 object/relation/claim/evidence revision。index entry 包含 `index_version`、chunk/embedding/ranker version 和上游 revision；索引升级通过 rebuild 完成，不修改 evidence 或 canonical knowledge state。

## M1 情报监测 processing path

### Source contract

每个 `Source` 配置以下运行字段：

```text
source_id
source_type
authority
access_mode
update_semantics
discovery_method
auth_ref
rate_limit_policy
retention_mode
schedule_policy
schema_version
```

`schedule_policy` 由来源特性决定。CVE Git feed、GitHub、RSS、网页列表、arXiv、厂商 blog 和 Internet asset provider 可以使用不同频率与触发方式；系统以 source-level policy 保证 `≤6h` 验收目标，不建立一个全局轮询周期。

### Adapter interface

Adapter 实现三类 capability，来源按需要选择：

```text
discover(source_state) -> DiscoveryBatch
fetch(discovered_ref) -> SourcePayload
query(query_spec) -> SourcePayload[]
```

`discover` 处理 feed/delta/index；`fetch` 获取实体正文或结构化 record；`query` 服务 External query 和 On-demand enrichment。Adapter 不执行 entity merge、severity 取舍或风险判断。

`SourcePayload` 保留 provider 原生 metadata：

```text
source_id
external_object_id
canonical_url
published_at
updated_at
external_revision
media_type
payload_ref / payload
request_metadata
observed_at
```

### Cursor and acknowledgement

每次 collection job 读取当前 `SourceState`。Adapter 完成 discover/fetch 后把 payload 交给 Ingestion Boundary；M2 成功创建或确认 observation 后返回 ack，M1 再提交 cursor。任务在 ack 前失败时，下次运行可以重复抓取同一 revision，M2 幂等约束负责吸收重复。

这个 ack 顺序用于防止“source cursor 已推进、evidence 尚未写入”的数据缺口。

### Source health

M1 分开记录 `no_change`、`rate_limited`、`auth_failed`、`schema_changed`、`fetch_failed` 和 `success`。来源无变化和来源故障具有不同语义；staleness 由最近成功 observation 的 source time 与当前时间计算。

M1 通过 `IngestEnvelope` 向 M2 交付业务载荷；source health、run metrics 和 cursor state 进入 M8 observability。M2 接受或识别既有 observation 后返回 ack。

## M2 证据留存与规范化 processing path

### Evidence commit

M2 首先验证 envelope 的 source identity、payload hash 与基础时间字段，然后以 observation 幂等键查重。新 revision 先写 `EvidenceArtifact` 与 `Observation`，写入成功后才对 M1 ack。

raw payload 保留 source-native 形态。JSON mapper、HTML cleaner、PDF/text extractor 等解析结果属于 `ProcessingRun` 的输出，可以重算；原始 artifact 继续作为追溯锚点。

### Normalization

Normalization 按 source-specific mapper 和共享 canonical mapper 两段执行。source-specific mapper 负责读取 provider schema，共享 mapper 负责把确定字段映射到内部 object/claim/relation contract。

第一批 deterministic normalization 包括：

- CVE/GHSA/NVD/OSV 的漏洞、package/version、CWE/CVSS 与 reference；
- GitHub repo/issue/PR/commit/release 的原生 identity 与关系；
- package registry、SBOM、artifact metadata 的 package/version/component identity；
- DOI/arXiv/research source 的 paper identity 和 revision；
- normative source 的 document identity、issuer、jurisdiction、status 与 version。

非结构化正文可以在 M2 提取明确 identifier 和 source-native metadata；需要语义判断的 impact、attack condition、隐式 relation、risk taxonomy 等进入 M3。

### Dedup and identity resolution

M2 区分三种重复：同一 source revision 重放属于 transport duplicate；不同 source 指向同一 canonical identifier 属于 cross-source representation；缺少 canonical identifier 但内容相似属于 candidate match。三者分别处理，不能用文本相似度把 observation 直接折叠掉。

同一 CVE 在 NVD、GHSA、vendor advisory 和 issue 中出现时，所有 observation 保留，各自通过 external identifier / relation 连接到同一 `Vulnerability` object。来源冲突继续以多条 claim 存在。

### M2 output

一次 normalization 结束后产生 `NormalizationResult`：

```text
observation_id
object_ids
external_identifier_ids
source_claim_ids
relation_ids
candidate_match_ids
processing_run_id
```

Knowledge Repository 写入成功后发出 knowledge change，触发 M3 和 derived index builder。M2 不生成研判结论。

## M3 情报富化与关联 processing path

### Enrichment routing

M3 根据 object type、已有 claim、risk domain、source authority 与缺失字段生成 enrichment plan。Enricher 分为四类：

| Enricher | 适用对象 | 典型任务 |
|---|---|---|
| Deterministic lookup | CVE/package/release | CVSS、CWE、KEV、affected/fixed version、version compare |
| Graph / artifact enricher | repo/package/artifact | issue–PR–commit–release、dependency、SBOM、container/component propagation |
| Semantic enricher | report/paper/advisory/issue | attack condition、impact、patch/workaround、TTP、risk/control、implicit relation |
| On-demand provider | vulnerability/product | Internet asset query、商业情报、需要实时状态的外部 lookup |

确定性工具优先处理 identifier、版本比较、schema mapping 和 graph traversal；LLM 处理非结构化语义和规则覆盖不到的 relation discovery。LLM 输出先进入 typed candidate，由 schema validation、evidence-link validation 和 entity resolution 检查后写入正式 claim/relation。

### External enrichment re-entry

M3 需要新外部材料时调用 Source Adapter Runtime 的 `query` 或 `fetch`，返回 payload 仍进入 M2。M3 等待对应 observation/object/claim 创建完成后继续当前 enrichment job。这个 re-entry 保证 Internet asset、vendor page、paper、GitHub object 等临时 lookup 与持续采集使用同一 provenance path。

### Entity resolution

M3 处理需要上下文的模糊对齐，例如 repo/product alias、package 与 release 的非直接映射、optional backend、vendored component、paper 与实现 repo、model artifact 与 loader。输出状态使用 `accepted`、`candidate`、`rejected`；自动接受需要可验证 identifier 或强确定性规则，语义模型主要生成 candidate 和依据。

### Claim and relation writing

每个 enriched claim/relation 在写入前执行：

1. schema validation；
2. subject/object identity validation；
3. evidence locator validation；
4. processor provenance validation；
5. idempotency / semantic duplicate check。

来源冲突不做 destructive merge。不同来源对 affected version、severity、fix status 或 exploitability 给出不同值时，各自 claim 保留 `source_scope` 和 evidence；M4 后续把冲突组织成调查上下文。

### Domain-specific enrichment

M3 在共享 pipeline 上加载领域规则：

- AI Infra 使用 repo/component/release/runtime graph，重点补 issue、fix PR/commit、affected/fixed version 和 integration；
- Model/Data 关联 paper、benchmark、attack、mitigation、known bypass 与 residual risk；
- Agent/Application 关联 context、tool、identity、sandbox、network、memory、side effect 与 incident path；
- Supply Chain 沿 package/artifact/image/build/distribution relation 判断影响传播；
- Normative Knowledge 从 document clause 抽取 requirement/control，并保留 applicability；
- Internet asset enrichment 把 product/version/fingerprint 转成带时间的 candidate asset observation。

领域逻辑扩展 enricher 和 relation，不改变 evidence/object/claim 的共享 kernel。

### Insight processing

前沿安全情报监测发现的新 paper、vendor report、system/model card 和 independent research 先由 M2 形成 evidence/object，再由 M3 生成 `InsightCandidate`。candidate 记录它支持、反驳或扩展的既有 claim，以及是否要求新增 relation/schema。晋级后的 insight 仍引用具体 evidence revision。

### M3 output to M4

M3 对外暴露 revisioned knowledge change：新增/修改的 object、claim、relation、insight candidate 以及关联 evidence IDs。M4 基于这些变化维护 confirmed fact、conflict、unknown 和 investigation state。M3 不决定最终回答，也不覆盖 M4 的调查判断。

## Pending design probes

当前有三项实现选择需要 probe 后进入本设计：

| Probe | 要回答的问题 | 不影响的上层 contract |
|---|---|---|
| CTI kernel | OpenCTI CE 承担 kernel，还是自有轻量 kernel + STIX/TAXII mapping | evidence/object/claim/relation 语义与 M1–M3 processing path |
| Physical storage | raw artifact、canonical knowledge、derived search/vector index 分别落在哪些存储产品 | semantic ownership 与可重建关系 |
| Representative source E2E | CVE/GitHub/managed content/on-demand asset 各选一个来源跑通 ack、revision、replay 与 enrichment | Source Adapter / Ingestion / M2 re-entry contract |

Probe 结果改变组件产品或实现方式时直接更新 Technical Design；如果发现需要改变 M1–M8 边界、C1–C3 或冻结风险分类，则重新打开 Requirements Review。
