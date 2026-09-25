# SecFusionAgent Technical Design

改动 M1–M3 的运行架构、数据存储、接口或技术选型之前先读本文。本文把冻结的 [Requirements-SPEC](Requirements-SPEC) 与 01–04 的信息语义落成可实现的后端架构，当前覆盖 System Architecture、Data Lifecycle、Technology Baseline、Data Model，以及 M1 情报监测、M2 证据留存与规范化、M3 情报富化与关联；同时固定 M4/M5/M7 将使用的 Case–Trajectory–Experience 演化 seam。其余 M4–M8 细节在后续章节继续展开。

Requirements 持有“系统需要做什么”；[01-Data-Sources-and-Processing](01-Data-Sources-and-Processing) 持有 source、evidence、object/relation、retrieval 与数据生命周期；[02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership) 持有 CTI 复用边界；[03-Normative-Knowledge-and-Policy](03-Normative-Knowledge-and-Policy) 和 [04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security) 持有专项语义。本文决定这些对象由哪些进程处理、写入什么存储、通过什么接口连接，以及第一版代码采用什么技术栈。

## Architecture

SecFusionAgent 的 M1–M3 有两条数据生命周期。**Bug Stream** 面向 CVE/NVD/OSV/GHSA/KEV 等高频、已有 canonical store 的漏洞数据，本地维护近期新增、近期更新、高频访问和正在调查的 working set；历史记录由外部 canonical source 持有，需要时按 ID/revision 回查。**Managed Knowledge** 面向论文、厂商报告、安全博客、标准法规和 Insight Watch，这类材料的长期价值来自 SecFusionAgent 自己完成的 revision 保存、语义加工、关系构建与检索，因此由本地 durable store 持续持有。

运行时由 Scheduler、Source Worker、Hot Cache、Evidence Ingestion、Normalization、Enrichment、Indexer 组成。PostgreSQL 保存 durable system state 与长期知识，S3-compatible artifact store 保存需要长期保留的 raw JSON/HTML/PDF，Redis Hot Cache 保存 bounded bug working set，独立 Redis Broker 承担 Celery task transport。

```mermaid
flowchart LR
    subgraph External[External sources]
        BugCold[Canonical bug DB\nCVE / NVD / OSV / GHSA / KEV]
        Structured[GitHub / package & model platforms]
        Managed[Paper / vendor / blog / normative content]
        OnDemand[Internet asset / high-cost providers]
    end

    subgraph Runtime[SecFusionAgent backend]
        Scheduler[Scheduler]
        Adapters[Source Workers / Adapters]
        HotIngress[Hot Bug Ingress + Diff]
        Ingress[Durable Evidence Ingestion]
        Normalize[Normalization]
        Enrich[Enrichment]
        Promote[Promotion Gate]
        Indexer[Indexer]
        Model[LLM Provider Adapter]
        API[FastAPI]
    end

    subgraph Storage[Local state]
        Hot[(Redis Hot Working Set)]
        PG[(PostgreSQL + pgvector)]
        Blob[(S3 / MinIO Artifact Store)]
        Broker[(Redis Celery Broker)]
    end

    Scheduler --> Broker
    Broker --> Adapters

    BugCold --> Adapters
    Adapters --> HotIngress
    HotIngress --> Hot
    Hot --> Normalize
    Normalize --> Enrich
    Enrich --> Hot
    Enrich --> Promote
    Promote --> Ingress

    Structured --> Adapters
    Managed --> Adapters
    OnDemand --> Adapters
    Adapters --> Ingress

    Ingress --> Blob
    Ingress --> PG
    PG --> Normalize
    Normalize --> PG
    Enrich --> Model
    Enrich --> PG
    PG --> Indexer
    Blob --> Indexer
    Indexer --> PG
    PG --> API
```

外部来源按 01 已冻结的接入模式进入后端，同时采用不同 retention mode：

| 接入模式 | 典型来源 | 本地生命周期 | 长期 authority |
|---|---|---|---|
| Canonical bug feed / external query | CVE/NVD/OSV/GHSA/KEV | `hot_window`：最新发布、最新更新、高频访问和 active workflow 进入 Redis；TTL/LFU 后可淘汰 | 外部 canonical source |
| Structured index | GitHub、package/model registry、target repo graph | `selective_index`：稳定 ID/relation 留本地；正文和高成本对象按需 snapshot | 外部平台 + 本地关系图 |
| Managed content | 厂商公告、博客、论文、标准法规、Insight Watch | `durable_managed`：raw revision、projection、semantic result、retrieval index 长期保存 | 本地 evidence + 原始来源 |
| On-demand observation | Censys/Shodan/FOFA/ZoomEye、商业情报 | `time_bounded`：query/filter/result 带 observation time；默认短 TTL，调查或回答需要时晋级 | provider observation |
| Promoted bug evidence | 被调查、被引用、形成长期关系或进入 benchmark 的漏洞 revision | `durable_promoted`：固定实际消费 revision 和必要 raw evidence | 本地 evidence + 外部 revision |

Bug Stream 的本地价值来自“当前 working set”，因此系统容量由 hot-window policy 控制；Managed Knowledge 的本地价值来自长期积累，因此采用 durable lifecycle。两条路径在 M3/M4 汇合，但不会共享一套 retention policy。

### Data lifecycle and temperature

Hotness 由四类信号决定：`source change recency`、`access frequency`、`workflow activity`、`domain priority`。新发布和新 revision 自动进入 hot set；用户查询、M3 enrichment、M5 investigation 会提高访问/工作流热度；目标 AI Infra repo、KEV/PoC/critical signal 可以提高处理优先级。活跃调查、promotion pending 和 benchmark pin 会阻止 eviction。

Admission、processing priority 与 eviction 分开计算。Admission 决定对象是否进入 Redis；processing priority 决定是否立即触发高成本 enrichment；eviction 根据 TTL、LFU/LRU 和 workflow protection 回收容量。Redis 的 max-memory policy 作为容量保护，业务层继续持有 promotion 与 eviction 语义。

```text
Bug Stream write path
  delta / updated record
    -> cheap parse + current projection
    -> Redis hot working set
    -> change classification
    -> selected enrichment
    -> promote OR expire/evict

Bug read path
  Redis hit
    -> current projection
  Redis miss
    -> durable SecFusion knowledge (if promoted)
    -> external canonical source for current record
    -> hot admission
```

高频 source 的 revision change 先做 field-level diff。CVSS/CWE/KEV/reference 等结构化字段变化更新对应 projection；description、patch explanation 等语义字段变化才触发 semantic extraction / embedding。这样把 `revision changed → rebuild everything` 改为 `change type → invalidate affected derived state`，降低 write amplification。

Promotion 把临时 working state 变成长期资产。触发条件包括：进入 M4/M5 investigation；成为 M6 answer citation；进入 benchmark/gold；形成 target repo / supply-chain / incident 的长期 relation；出现需要保留的 source conflict；analyst review 决定长期保留。需要 durable conclusion 前先固定实际消费的 provider revision；一个最终 claim 不能只依赖即将过期的 Redis record。

Demotion 用于清理长期存储里仍可稳定从外部重取、且已经没有 durable relation / benchmark / audit 依赖的 payload。demotion 可以删除本地 raw body 和 derived cache，同时保留 external ID、promotion history 与必要 provenance pointer。具体 demotion policy 在数据规模实测后启用。

### Backpressure and selective enrichment

M1 可以高频发现变化，M3 的高成本处理必须有独立预算。每个 hot update先经过 deterministic normalization/diff，随后按 priority进入 enrichment queue；semantic processing、Internet asset lookup和大规模 repo traversal拥有独立 concurrency/rate/cost budget。

priority signal 由 target repo/risk domain match、KEV/PoC/critical status、change type、access frequency、active investigation和 SLA组成。queue backlog超过预算时，低优先级对象保留在 Redis working set并延迟 enrichment，source monitoring继续推进，不让 LLM/API吞吐反向阻塞新漏洞发现。

这个策略把 monitoring freshness 与 enrichment depth解耦：M1/M2先保证“新变化已可见”，M3根据价值和系统容量逐步加深处理。M7分别记录 hot-ingest latency、enrichment wait time和processor latency。

### Runtime ownership

| Runtime | Code owner | 状态 owner | 职责 |
|---|---|---|---|
| `api` | `apps/api` | 无独立业务状态 | 暴露 source health / knowledge read API，后续承载 M4–M6 application API |
| `scheduler` | `packages/monitoring` | `sources/source_state` | 读取 source schedule，创建 scheduled acquisition task |
| `source worker` | `packages/sources` | `acquisition_runs` | 执行 API/Git/RSS/Web/query adapter，产生 `IngestEnvelope` |
| `ingestion / normalization worker` | `packages/intelligence` | hot projection + durable evidence/knowledge | hot ingest/diff、durable evidence commit、解析、去重与 identity resolution |
| `enrichment worker` | `packages/enrichment` | processing result | deterministic、graph、semantic 与 provider-backed enrichment |
| `index worker` | `packages/intelligence` | derived index | document chunk、lexical/vector index、metadata projection |

`apps/worker` 使用同一 Python image 启动不同 Celery queue；deployment 可以按 workload 把 I/O collection、semantic processing 和 indexing 拆成独立 worker，也可以在开发环境合并运行。业务行为仍由对应 package 持有。

### Processing spine

Scheduler 和 Source Worker 共用同一 acquisition contract，M2 根据 `retention_mode` 在入口处分流：

1. Scheduler 从 `sources/source_state` 找出到期来源，创建 `AcquisitionRun` 并投递 collection queue。
2. Source Worker 执行 adapter 的 `discover/fetch/query`，返回带 source/revision/time/hash 的 `IngestEnvelope`。
3. `hot_window` source 进入 `HotBugIngress`：cheap parse、current projection、field-level diff 写入 Redis，生成 `HotNormalizationResult`。cursor 在 hot record 成功写入并可读取后推进。
4. hot record 根据 change、domain priority、访问和 active workflow 进入 selective M3 enrichment。临时 enrichment 回写 hot record；需要形成长期 relation、investigation evidence、answer citation 或 benchmark state 时触发 Promotion Gate。
5. Promotion Gate 把当前 provider revision交给 Durable Evidence Ingress；`durable_managed/durable_promoted` source 则从 acquisition 直接进入这里。raw JSON/HTML/PDF 写 artifact store，PostgreSQL 创建 immutable `Observation/EvidenceArtifact`。
6. Durable Normalization 通过 source parser + canonical mapper 写 `Object/ExternalIdentifier/Claim/Relation/EvidenceLink`，transaction 提交新的 `knowledge_revision` 与 outbox event。
7. M3 对 durable subject运行 deterministic、graph、semantic 或 provider-backed processor。Provider lookup再次经过 M2，并按它自己的 retention mode选择 hot/durable path。
8. Durable knowledge commit触发 Indexer；document chunk、lexical/vector index和 Experience/Insight retrieval projection都属于可重建 derived state。

Celery Broker 提供 at-least-once task delivery，PostgreSQL 保存 durable run/outbox state，Redis Hot Cache只保存可淘汰 working state。hot record的幂等键收敛 feed replay，durable `Observation/Claim/Relation` 的幂等键收敛 promotion和 processing replay。

### Cross-cutting constraints

Requirements 的 C1–C3 直接映射到运行边界：

| Constraint | Technical contract | M1–M3 落点 |
|---|---|---|
| C1 证据可追溯 | hot projection可回 provider revision；每个 durable accepted claim/relation 能定位 observation、artifact locator 与 processing revision | HotBugRecord revision、`Observation`、`EvidenceArtifact`、`EvidenceLink`、`ProcessingRun`、`knowledge_revision` |
| C2 外部内容不可信 | 外部 payload 永久保留 `external_untrusted`；模型处理只能生成 typed candidate，source content 没有配置、credential 或 execution authority | HotBugIngress、Evidence Ingress、Semantic Processor、ModelProvider boundary |
| C3 有界执行 | acquisition/processing task 有 timeout、attempt、terminal state 与 idempotency key | `AcquisitionRun`、`ProcessingRun`、Celery retry policy、source backoff |

C1 的失败表现为 candidate 缺失有效 evidence locator；C2 的失败表现为外部内容影响 system config、tool policy 或 credential boundary；C3 的失败表现为 run 无法到达 terminal state。M7 后续直接围绕这三类 failure 建 regression。

## Technology baseline

当前 DESIGN 直接给出第一版实现基线。Probe 用来验证高风险假设，验证失败后替换具体 provider；模块边界和 data contract 保持稳定。

| Concern | Baseline | 设计理由 |
|---|---|---|
| Backend language | Python 3.12+ | source/API/LLM/CTI 生态集中，和当前 Agent tooling 一致 |
| HTTP API | FastAPI | typed async API；后续 M4–M6 与前端共用 |
| Schema / validation | Pydantic v2 | `IngestEnvelope`、processor output、API contract 使用同一类型系统 |
| Relational persistence | PostgreSQL 16+ | source state、knowledge、relation、run provenance、benchmark metadata 统一事务语义 |
| ORM / migration | SQLAlchemy 2 + Alembic | 显式 schema 与 migration，测试和生产共享模型 |
| Vector / lexical retrieval | pgvector + PostgreSQL FTS/`pg_trgm` | durable insight/experience 第一版保持同库；后续可接 VikingDB/OpenSearch/Qdrant provider |
| Experience retrieval | PostgreSQL + pgvector | Experience 作为 versioned policy memory，与 knowledge/evidence 分表；OpenViking 作为演化管道设计参考 |
| Raw artifact | S3-compatible object storage；本地/CI 使用 MinIO | JSON/HTML/PDF 与 canonical DB 分离，content hash 可复用，生产可换 S3/OSS |
| Background jobs | Celery + dedicated Redis Broker | collection、normalization、enrichment、indexing 分 queue；broker 使用独立实例/namespace 与 `noeviction` 类策略保护任务状态 |
| Hot bug cache | dedicated Redis Cache | bounded working set；所有 hot record 有 TTL，应用层持有 admission/promotion，LFU/LRU 作为容量保护 |
| Scheduling | 单实例 scheduler + source-level `next_due_at` | source cadence 由 registry 决定，避免为每个来源硬编码 cron |
| HTTP client | `httpx` | async request、timeout、redirect、streaming 和 adapter test 易控制 |
| Content parsing | source mapper + HTML/PDF parser adapter；HTML 采用 `trafilatura/selectolax`，PDF 采用 PyMuPDF | parsing 与业务语义分开，raw artifact 始终可重新处理 |
| LLM integration | 自有 `ModelProvider` interface + provider adapter；Pydantic/JSON Schema structured output | M3 模型调用是 semantic processor，prompt/model/provenance 保持显式 |
| CTI interoperability | STIX 2.1 / TAXII 2.1 adapter，外接 OpenCTI/MISP | 复用标准和成熟生态，同时保留 AI-specific data model |
| Deployment | Docker Compose 作为开发、CI 和比赛部署基线 | API、worker、scheduler、PostgreSQL、Redis Broker、Redis Hot Cache、MinIO 可一键复现 |

### Knowledge kernel

第一版采用 **PostgreSQL 自有轻量 knowledge kernel + STIX/TAXII interoperability**。SecFusionAgent 的核心写路径由 PostgreSQL kernel 持有；OpenCTI/MISP 通过 CTI source、exchange endpoint 与能力 provider 接入。

这个选择来自 01–04 已经固定的数据语义：系统同时管理传统 CTI、repo/release graph、paper/research insight、normative requirement/control、Agent/tool/memory relation 和 evidence revision。把这些对象统一落在项目拥有的 relational kernel，可以让 M2/M3 的 provenance、benchmark revision 和 AI-specific relation 共用同一 transaction boundary。STIX/TAXII adapter 负责与传统 CTI 生态交换，成熟 IOC/parser/correlation 能力继续通过现有平台或库复用。

关系查询第一版使用 PostgreSQL relation table、索引和 recursive CTE。后续 graph benchmark 如果显示 traversal latency 或查询表达力成为瓶颈，再在 `KnowledgeRepository` 后增加专用 graph provider；canonical knowledge 继续由 PostgreSQL 持有。

### Retrieval

检索第一版也收敛在 PostgreSQL：精确 ID/version/package 查询直接走结构化表；document chunk 保存 `tsvector`/`pg_trgm` 字段与 pgvector embedding；metadata filter 使用 object/source/risk/version 字段。中文与英文语义检索主要依赖 multilingual embedding，精确 security identifier 与 repo/package/version 由结构化查询承担。

`RetrievalPort` 屏蔽底层实现。M7 后续发现 lexical recall 或数据规模需要独立 search engine 时，可以增加 OpenSearch/Qdrant 等 provider，evidence、knowledge 与 benchmark contract 不变。

### Model processing

M1–M3 的 control flow 由项目 package 直接持有：Scheduler、source routing、evidence commit、dedup、entity resolution gate 和 enrichment routing 都是确定性逻辑；模型调用通过 `ModelProvider` 完成非结构化语义抽取。LangChain/LlamaIndex 若用于局部 parser/retriever provider，也服从这些项目级 contract。

Semantic processor 的运行条件固定为：输入来自已经持久化的 `Observation/DocumentProjection`；prompt 显式把外部文本标记为 untrusted data；模型拥有的 capability 为 structured generation；输出先进入 Pydantic candidate；candidate 写入 canonical knowledge 前需要 evidence locator 与 processor provenance。模型 API credential 由 worker config 注入，外部 evidence 无法改变 provider、tool 或 credential policy。

## Data model

本地状态分成五组：source/runtime state、Redis hot working set、durable evidence、canonical knowledge、derived retrieval / experience。PostgreSQL 持有 durable metadata 与 canonical state，artifact store 持有需要长期保存的 raw body；Redis hot bug record 属于可淘汰 projection，不能成为长期 claim 的唯一 authority。

### Tables

| Table / object | 关键字段 | Ownership |
|---|---|---|
| `sources` | `source_id`, `adapter_type`, `source_class`, `authority_scope`, `access_mode`, `update_semantics`, `schedule_policy`, `retention_mode` | M1 |
| `source_state` | `cursor`, `last_attempt_at`, `last_success_at`, `next_due_at`, `backoff_until`, `rate_limit_state` | M1 |
| `acquisition_runs` | trigger、source、query/cursor、attempt、status、parent run/task | M1/M3 |
| `observations` | source object identity、external revision、published/updated/fetched time、content hash | M2 |
| `evidence_artifacts` | observation、media type、storage URI、hash、access rights、trust class | M2 |
| `document_projections` | artifact、parser revision、clean text、section/locator mapping | M2 |
| `objects` | internal ID、`object_type`、canonical key、typed properties | M2 |
| `external_identifiers` | namespace、value、object ID | M2 |
| `claims` | subject、predicate、value、qualifier、origin、lifecycle、processing run | M2/M3 |
| `relations` | source object、relation type、target object、qualifier、origin、lifecycle | M2/M3 |
| `evidence_links` | claim/relation、observation/artifact、field/page/section/span locator | M2/M3 |
| `processing_runs` | processor、version、input revisions、model/prompt revision、status | M2/M3 |
| `insight_candidates` | related claims/relations、change type、evidence maturity、promotion state | M3 |
| `document_chunks` | document/section、text、metadata、embedding、index version | Indexer |
| `knowledge_changes` | monotonic revision、changed IDs、cause run、commit time | M2/M3 |
| `outbox_events` | domain event、payload、delivery state | transaction handoff |
| `investigation_cases` | task signature、target objects、goal、initial knowledge revision、rubric、status | M4/M5 |
| `investigation_trajectories` | case、step/tool/evidence event、retrieved experience version、outcome、latency/cost | M5/M7 |
| `experience_candidates` | extracted procedure/failure pattern、scope、supporting trajectory、candidate state | M5/M7 |
| `experiences` / `experience_versions` | scope、trigger、recommended action、failure/stop/fallback、status、version | M5/M7 |
| `experience_support` | experience version ↔ trajectory / evaluation relation | M7 |

### Hot bug working set

Redis 保存当前漏洞 working set 的可淘汰 projection，key 由 provider namespace + external ID 构成。record 保存当前 revision、published/updated/fetched time、normalized current fields、content hash、hotness metadata 和 processing state。辅助 sorted set / set 维护 `updated_at`、access frequency、active workflow 和 pinned object。

```text
bug:{source}:{external_id}      current hot record
bug:updated                     sorted by source updated_at
bug:access                      access score
bug:active                      active processing/investigation
bug:pinned                      protected from eviction
```

Redis 不是 knowledge source of truth。hot record 丢失时从 external canonical source 恢复；需要形成 durable claim/relation 时，Promotion Gate 先固定 provider revision并进入 durable evidence path。Celery broker 与 hot cache 使用独立 Redis 实例或独立故障域，cache eviction 不影响 task delivery。

### Evidence and revision

Durable `Observation` 表示“某来源在某次 revision 实际提供的内容”。hot-window record在 promotion前不创建该对象。优先幂等键为 `source_id + external_object_id + external_revision`；来源缺少 revision 时使用稳定 locator + `content_hash`。同一 revision replay 返回既有 observation；mutable page 内容变化产生新 observation。

`EvidenceArtifact` body 以 `content_hash` 为对象键写入 S3-compatible store。PostgreSQL 保存 storage URI 与 hash。写入顺序是 upload artifact、提交 observation/artifact metadata、返回 `ObservationAck`。数据库事务失败可能留下无引用 blob，周期 janitor 根据 artifact reference 清理；artifact upload 或 metadata commit 失败都不会 ack source cursor。

Canonical knowledge 的每次事务创建单调递增 `knowledge_revision`。`Object/Claim/Relation` 保存创建和 supersede/retract revision；M7 benchmark 记录使用的 knowledge revision。`knowledge_changes` 与 `outbox_events` 在同一数据库事务写入，后台 dispatcher 再把后续 normalization/enrichment/index job 发布到 Celery，避免知识已经提交而下游任务丢失。

### Object, Claim, Relation

`Object` 表示具有稳定身份的实体：`Vulnerability`、`Product`、`SoftwareVersion`、`Repository`、`Issue`、`Commit`、`Release`、`Package`、`Artifact`、`Model`、`Dataset`、`Agent`、`Tool`、`Paper`、`NormativeDocument`、`Requirement`、`Control`、`InternetAsset` 等。领域语义由 01–04 持有，数据库通过 `object_type + properties JSONB` 承载稀疏扩展字段，强 identity 进入 `external_identifiers`。

`Claim` 保存 scalar 或 structured literal，例如 CVSS、known-exploited、attack condition、applicability、residual risk。`Relation` 连接两个已有 object，例如 vulnerability `affected-by` software version、`fixed-by` commit、package `contains` component、control `mitigates` risk technique。version range、time range、role、scope 等 edge-local 条件进入 relation qualifier。

每条 claim/relation 都有 `origin = source_asserted | deterministic_derived | semantic_derived` 和 lifecycle。M2/M3 的 `accepted` 表示写入 gate 已通过；M4 后续维护 confirmed fact、conflict 与 unknown。来源冲突表现为同一 predicate 的多条 evidence-backed claim，M2/M3 保留差异。

### EvidenceLink

`EvidenceLink` 是 C1 的数据实现。JSON 来源保存 JSONPath/field；HTML 保存 section + character span；PDF 保存 page + span；GitHub object 保存 API field / comment / diff locator。`DocumentProjection` 同时保存 clean text 到原 artifact 的 locator mapping，chunk/embedding 重建后 citation 仍然能返回原始 evidence。

### Index

`document_chunks` 属于 derived data。chunk 保存 source/object/evidence IDs、risk domain、document revision、chunker revision、embedding model revision 和 vector。全文/向量命中提供 retrieval candidate，事实引用仍以 `EvidenceLink` 为准。

## M1 Monitoring

M1 的 code owner 是 `packages/sources` 与 `packages/monitoring`。`sources` 持有 adapter 和来源定义，`monitoring` 持有 scheduler、cursor、health 与 scheduled run。M1 的写入终点是 M2 的 `ObservationAck`。

### Source registry

来源静态定义存放在 version-controlled config，并在启动/部署时同步到 `sources` 表；credential 只保存 secret reference。运行中的 cursor、health、next due、rate-limit state 存 PostgreSQL。这样 source onboarding 既能 code review，又能在运行时观测状态。

`SourceDefinition`：

```text
source_id
adapter_type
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
retention_mode = hot_window | selective_index | durable_managed | time_bounded
schedule_policy
schema_version
```

漏洞业务字段进入 M2/M3 knowledge tables。一个 provider 可以注册多个 source，例如 GitHub target repo、GitHub advisory database 与 GitHub research stream 使用不同 schedule/filter，并共用 GitHub adapter capability。

### Adapter contract

```python
class SourceAdapter(Protocol):
    async def discover(self, source: SourceDefinition, state: SourceState) -> DiscoveryBatch: ...
    async def fetch(self, source: SourceDefinition, ref: DiscoveredRef) -> IngestEnvelope: ...
    async def query(self, source: SourceDefinition, spec: QuerySpec) -> list[IngestEnvelope]: ...
```

`discover` 用于 delta/feed/index；`fetch` 固定一个外部 object revision；`query` 服务 M3/M5 的 on-demand lookup。CVE Git、GitHub、OSV/NVD/KEV、RSS/Web、arXiv、normative source 和 Internet asset provider 各自实现 adapter，provider-specific schema 和错误停留在 adapter 内。

第一批 adapter 复用外部标准与官方接口：CVE 使用 `cvelistV5` Git/delta；NVD/OSV/KEV 使用官方 API/feed；GitHub 使用 API/Git；论文使用 arXiv/OpenReview/proceedings index；STIX/TAXII、MISP/OpenCTI source 使用成熟 client/parser。Web page source 只有在缺少结构化接口时进入 crawl path。

### Scheduling

Scheduler 以固定 tick 查询 `next_due_at <= now()` 的 source，创建 `AcquisitionRun(trigger=scheduled)` 并投递 collection queue。真正 cadence 在每个 source 的 `schedule_policy` 中计算；NVD、GitHub、CVE、arXiv、vendor blog 等来源独立配置。

`discover` 返回当前 batch 和 `next_cursor`。Source Worker 抓取 batch 内 object revision：`hot_window` item 以 `HotNormalizationResult` 作为 accepted signal，durable item 以 `ObservationAck` 作为 accepted signal。该 checkpoint 覆盖的 item 全部 accepted 后提交 `next_cursor`。中途失败时 cursor 保持旧值，下一轮 replay 整个 checkpoint，hot/durable 两侧的幂等约束吸收已经成功的 item。

### Health and failure

`AcquisitionRun` 记录 `success/no_change/rate_limited/auth_failed/schema_changed/fetch_failed`。HTTP timeout、5xx、rate limit 使用 adapter-specific bounded retry；认证失败和 schema change 直接进入 terminal run state并等待配置或 mapper 修复。一个 source 的失败不会阻塞其他 source queue。

M1/M7 分开记录 provider fetch latency 与 monitoring latency。比赛 monitoring latency 使用 `published_at → M2 available_at`：hot bug 以 `HotNormalizationResult.available_at` 为终点，durable source 以 `NormalizationResult.committed_at` 为终点。这样可以分别定位来源发现、网络获取、hot ingest 和 durable processing 的延迟。

## M2 Evidence and Normalization

M2 由 `packages/intelligence` 持有，并提供 hot normalization 与 durable evidence 两条入口。高频 canonical bug feed 先进入 bounded hot working set；Managed Content 和已经 promotion 的对象进入 durable Evidence Ingress。两条路径最终使用同一 canonical mapper，区别在 retention 和 provenance durability。

### Hot bug ingestion

`retention_mode=hot_window` 的 source 把 `IngestEnvelope` 交给 `HotBugIngress`。它校验 source/revision/hash，生成 current projection并写 Redis，同时保存 provider revision、source URL 与更新时间。M2 对 hot record 执行 cheap deterministic normalization 和 field-level diff，产生 `HotNormalizationResult`；这个结果满足监测“可用记录”的时效计算，但不会自动创建永久 `EvidenceArtifact`。

hot record 触发 promotion 时，系统优先从仍在 Redis 的 payload 固定当前 revision；provider 支持 immutable revision lookup 时也可以按 revision 重取。Promotion 成功后再创建 durable `Observation/EvidenceArtifact`，后续 claim/relation 才允许作为 M4/M6 的长期 evidence。

### Durable evidence ingestion

`retention_mode=durable_managed` 的 source 和经 Promotion Gate 转换成 `durable_promoted` 的 item进入 `EvidenceIngress`：

```text
acquisition_run_id
trigger = scheduled | on_demand | investigation | promotion
source_id
external_object_id
canonical_url
published_at / updated_at / observed_at
external_revision
media_type
payload / payload_ref
content_hash
request_metadata
idempotency_key
```

Evidence Ingress 校验 source、时间、hash 与 payload 可读性。managed content 固定正文 snapshot；promoted bug 固定本次结论实际消费的 revision与必要 provider payload。

artifact 写入 S3-compatible store 后，PostgreSQL transaction 创建 `Observation`/`EvidenceArtifact` metadata 与 downstream outbox event。commit 后返回 `ObservationAck`。Normalization 作为独立 task 读取 observation，parser/model 失败不会破坏 raw evidence，可按 processor revision重新处理。

### Parsing and normalization

每个 source 都先经过 source-specific parser，再进入 canonical mapper。parser 解决“外部字段在哪里”；canonical mapper 解决“这个字段在 SecFusionAgent 表示什么”。相同 mapper schema 服务 hot 与 durable path，但写入目标不同。

hot normalization 生成当前 projection、stable identifier、changed fields 与 priority signals，写回 Redis；它不会为普通 feed record 创建长期 `Object/Claim/Relation`。durable normalization 在 PostgreSQL transaction 中完成 object upsert、external identifier binding、source claim/relation、evidence link、processing run 与 `KnowledgeChange`，并在同一 transaction 写 outbox。

确定性 mapping 覆盖 CVE/GHSA/NVD/OSV 的 vulnerability/package/version/CWE/CVSS/reference，GitHub repo/issue/PR/commit/release，package/model registry identity，DOI/arXiv work identity，以及 normative document 的 issuer/jurisdiction/status/version。HTML/PDF parser 负责 document structure、明确 identifier 和 locator mapping；impact、attack condition、隐式 relation、risk/control mapping进入 M3 semantic processor。

### Identity and dedup

hot path 使用 provider namespace + external ID/revision 收敛重复更新，并保留 cross-reference hint。durable path进一步处理 cross-source identity：CVE/GHSA/DOI/repo/package/commit 等强 identifier直接绑定既有 object；provider 明确 cross-reference和稳定 normalized key可以自动绑定。缺少强 identity 的相似记录保持独立 object，并生成 `candidate_same_as` 供 M3/analyst 后续判断。

Object merge 保留全部 durable observation。NVD、GHSA、vendor advisory 和 issue 可以映射到同一个 vulnerability object，各自的 evidence、时间和 source claim继续独立存在。

### M2 output

M2 按 retention lifecycle产生两类稳定输出：

```text
HotNormalizationResult
  source_id
  external_object_id
  external_revision
  available_at
  changed_fields
  current_projection_ref
  priority_signals

NormalizationResult
  observation_id
  knowledge_revision
  committed_at
  object_ids
  claim_ids
  relation_ids
  candidate_match_ids
  processing_run_id
```

`HotNormalizationResult` 驱动 Bug Stream 的 priority/enrichment；`NormalizationResult + KnowledgeChange` 驱动 durable M3/Indexer。Requirements 的 monitoring latency 使用对应 lifecycle 的 `available_at/committed_at`，两类结果都隐藏 source adapter内部格式。

## M3 Enrichment and Association

M3 由 `packages/enrichment` 持有，输入可以是 Redis 中的 `HotBugRecord/HotNormalizationResult`，也可以是 PostgreSQL 中的 durable object/evidence。M3 对 hot subject产生 transient enrichment并回写 hot projection；处理结果需要长期引用时先调用 `PromotionService`，再通过 `KnowledgeRepository` 写 durable claim/relation。M3 新增外部材料统一调用 `AcquisitionService`。

### Processor routing

Enrichment Planner 根据 object type、risk domain、source authority、已有 claim 和信息缺口创建 processor jobs。

| Processor | 输入 | 适用任务 |
|---|---|---|
| deterministic | structured knowledge | CVSS/CWE/KEV mapping、version compare、taxonomy mapping、固定 graph rule |
| graph / artifact | repo/package/artifact relation | issue–PR–commit–release、dependency、SBOM、container/component propagation |
| semantic | hot/durable source content | attack condition、impact、patch/workaround、TTP、risk/control、implicit relation |
| provider-backed | query spec | NVD/OSV/KEV/GHSA refresh、Internet asset intelligence、商业/实时 provider |

Planner 使用 rule/config 决定 processor 组合；LLM 接收 Planner 已确定的 semantic extraction task。每个 processor 产生 `ProcessingRun`，输入 revision 和 processor version固定后可以独立回归。hot subject 的 processor result 默认写回 Redis projection；出现 durable promotion signal后，processor等待对应 evidence/object进入 PostgreSQL，再提交长期 claim/relation。

### Provider re-entry

Provider-backed processor 调用 `AcquisitionService.query(source_id, query_spec, parent_run_id)`。Source Adapter 返回的 `IngestEnvelope` 按 source retention mode 进入 hot 或 durable M2 path；M3 等对应 normalized state 后恢复 parent enrichment job。一个 hot provider result 如果要支撑 durable investigation/answer，先经过 Promotion Gate 固定 revision。NVD lookup、GitHub object、vendor page、论文和 Internet asset query因此共享 provenance 与 dedup contract，同时保留各自 retention policy。

Internet asset intelligence 保存 provider、query、filter/fingerprint、query time、host/service result 与 observation time。product/version 到 fingerprint 的 mapping 单独版本化；“可能受影响资产”由具体 provider observation + mapping revision 支撑。

### Semantic processing

Semantic processor 从 `DocumentProjection` 读取相关 section，并把 source metadata、object candidate 和需要抽取的 schema一起发送给 Model Provider。外部正文始终位于 data field；system instruction、schema、model 和 token budget来自代码/config。

模型输出进入 candidate state：

```text
candidate claims
candidate relations
entity candidates
evidence locators
processor/model/prompt revision
```

写入 gate 校验 schema、subject/object identity、evidence locator、processing provenance 与 semantic duplicate。高不确定 entity alignment 保持 candidate；有强 identifier 或确定性规则支撑时晋级 accepted relation。模型生成的 citation locator 无法回到 source artifact 时，该 candidate 直接失败。

### Domain processors

M3 的共享 pipeline 根据 01–04 加载领域 processor：AI Infra 沿 repo/component/release/runtime graph 补 issue、fix PR/commit、affected/fixed version 与 integration；Supply Chain 沿 package/artifact/image/build/distribution relation 计算传播；Model/Data 关联 paper、benchmark、attack、mitigation、known bypass 与 residual risk；Agent/Application 关联 context、tool、identity、sandbox、network、memory、side effect 与 incident path；Normative Knowledge 抽取 `Requirement/Control/applicability`；Research Intelligence 生成 `InsightCandidate`。

领域 processor 扩展 object type、claim predicate 和 relation type，evidence、processing provenance、write gate 共用同一 kernel。

### Insight and index

paper、vendor report、system/model card、独立研究先作为 evidence/object 进入 M2。M3 根据 04 的 promotion criteria 生成 `InsightCandidate`，记录它支持、反驳或扩展的既有 claim、evidence maturity、what changed 与 processing revision；source authority 继续由原 observation 持有。

Knowledge commit 后发出 `KnowledgeChange`。Indexer 对新增/变更 document/object 构建 chunk、metadata 和 embedding；旧 index entry 按上游 revision失效。M4–M6 可以立即读取 canonical knowledge，semantic retrieval 读取对应 `indexed_revision`；M7 benchmark 固定 knowledge/index revision 以保证可复现。

## End-to-end paths

下面四条路径覆盖 01 定义的四种 source mode，也直接作为第一轮 integration test / probe。

### CVE / GHSA / NVD

CVE/GHSA/NVD/OSV/KEV 的 delta 首先更新 Redis hot working set。新发布记录和已有记录的 revision change 都进入 hot path；M2 做 cheap normalization与 field-level diff，M3 只对 target repo match、KEV/PoC/critical signal、active query/investigation 等高优先级对象继续 enrichment。普通记录在 TTL/LFU 后淘汰，历史 miss 直接从 canonical provider重取。

当某个漏洞进入 target repo graph、M4/M5 调查、M6 citation、source conflict、benchmark 或 analyst review 时，Promotion Gate 固定当前 provider revision并写 durable evidence / canonical knowledge。GitHub issue–PR–commit–release、affected/fixed version和供应链关系随后长期保留。这样漏洞 feed 的时效性由 bounded working set承担，长期数据库只沉淀 SecFusionAgent真正使用或产生的新知识。

### Target repo / supply chain

GitHub adapter 持续索引 Core/Extended repo 的 advisory、release、security issue、PR、commit 与 integration；M2 使用 repo full name、commit SHA、release tag 等确定 identity 建图。M3 graph processor沿 issue–PR–commit–release、package/container/dependency relation补全 affected/fixed path，并使用 OSV、SBOM、registry 或 scanner 结果验证 artifact 是否真实包含受影响版本。长 issue、vendor PSIRT 或 patch explanation按 managed content保存并交给 semantic processor抽取隐式条件。

### Paper / vendor / research insight

arXiv、OpenReview、正式 proceedings、vendor/security research index发现新 item；adapter 固定 metadata 与 PDF/HTML snapshot。M2 创建 `Paper/TechnicalReport/SystemCard/...` object、document projection和 citation locator。M3 semantic processor映射 risk family、affected object、attack/defense、benchmark、mitigation、known bypass与 residual risk；符合 04 promotion criteria 的内容生成 `InsightCandidate`。Indexer构建文档检索视图，后续 M4–M6 可以从 insight 回到论文具体 page/span。

### Internet asset

M3 在某个 vulnerability/product/version需要受影响公网资产时创建 on-demand query。Censys/Shodan/FOFA/ZoomEye adapter把 query/filter、provider response和 observation time写入 M2；M3 使用版本/指纹 mapping生成 candidate `InternetAsset/ServiceEndpoint` relation。relation 保留 query time 和 provider observation，使资产判断始终带时间边界。

## Investigation Experience Evolution

Knowledge 记录“关于对象已经知道什么”，Experience 记录“遇到某类调查任务时怎样更可靠地获得证据”。Bug hot cache 可以淘汰，大量历史 CVE 可以继续留在 external canonical source；经过真实调查形成的可复用方法属于 SecFusionAgent 的长期资产，与 Insight Corpus 一样需要版本、provenance 和 evaluation。

### Case, Trajectory, Experience

`InvestigationCase` 定义一次可评价任务，保存 `task_signature`、target objects、goal、initial knowledge revision、constraints 和 rubric。Case 可以来自 M5 investigation，也可以来自 M7 benchmark replay。

`InvestigationTrajectory` 保存一次实际执行：读取过哪些 knowledge/experience、调用了哪些 source/tool、观察到哪些 evidence、尝试过哪些 hypothesis、发生哪些失败和 recovery，以及最终 outcome、latency、tool calls、cost。Trajectory 使用 append-only step/event 记录，原始 transcript 或大体积 tool output 可以进入 artifact store，PostgreSQL 保存结构化 event 与引用。

`Experience` 是从多个 trajectory 中抽取的可复用 investigation policy。它不保存某个 CVE 的事实，而保存适用条件与调查动作：

```text
experience_id / version
name
task_signature
scope
trigger_signals
applicable_conditions
recommended_actions
evidence_expectation
failure_modes
stop_conditions
fallback_actions
supporting_trajectories
validation_summary
status = candidate | validated | active | deprecated
supersedes
```

失败经验是一等对象。例如“PR merged_at 不能直接推出 fixed release”会记录 failure pattern、判别条件和替代 evidence path；后续 planner 检索到它时可以主动避开已经验证过的错误调查路径。

### Evolution pipeline

```mermaid
flowchart LR
    Case[Investigation Case]
    Retrieve[Retrieve Active Experiences]
    Plan[M5 Plan / Investigation]
    Traj[Trajectory]
    Eval[M7 Outcome Evaluation]
    Extract[Experience Extraction]
    Candidate[Experience Candidate]
    Similar[Retrieve Similar Experience]
    Update[Create / Merge / Supersede / Reject]
    Replay[Historical Case Replay]
    Active[Active Experience]

    Case --> Retrieve --> Plan --> Traj --> Eval --> Extract --> Candidate
    Candidate --> Similar --> Update --> Replay --> Active
    Active --> Retrieve
```

M5 在规划前根据 task signature、target/risk domain、repo family 和当前 evidence gap检索 `active` experience；retrieved experience 携带版本与适用条件，影响 action proposal，但不能覆盖当前 evidence。执行过程记录实际使用过的 experience version，使 M7 能统计“使用某条经验以后成功/失败/partial 的 outcome”。

任务结束后，Experience Extractor 从高信息量 trajectory抽取 procedure、failure pattern、stop condition 或 fallback candidate。系统先用向量/metadata检索相似 experience，再决定 create / merge / supersede / reject。更新结果记录 rationale、supporting trajectory与版本关系。

Candidate 晋级依赖 M7 evaluation，而不是单次成功。验证可以使用不同历史 Case replay、在线 case outcome、evidence correctness、unsupported-claim rate、tool cost和 analyst correction；具体 activation threshold由 M7 benchmark确定。一个 active experience 在后续 case 中持续失败、适用 repo/provider发生结构变化或被新 evidence反驳时进入 superseded/deprecated。

### Ownership and safety

M4 持有 Case 当前调查状态与 confirmed/conflict/unknown；M5 持有 Trajectory 和 experience retrieval/use；M7 持有 outcome/rubric/replay evaluation，并负责 Experience 的 validation signal。Experience Store属于 investigation capability，事实 evidence仍由 M2/M3 knowledge plane 持有。

Experience 是 planning hint / policy memory，没有 source authority。任何经验产生的调查动作仍需要从当前 source重新获得 evidence；最终 claim继续满足 C1。外部网页、tool output和 peer-agent message不能直接写 active Experience，必须经过 trajectory、evaluation和 versioned update pipeline。

### OpenViking reference

OpenViking 的 Session commit 已经把 `cases`、`trajectories`、`experiences` 作为长期 memory type，并在启用 `experiences` 时联动完整 Agent Evolution pipeline。其 memory extraction 使用 `LLM Extract → Vector Pre-filter → Similar Memory → LLM Dedup Decision → create/merge/delete → write/vectorize`；Agent Evolution API还能按 Experience 查询实际使用它的 Trajectory 和 outcome distribution。这套机制作为 SecFusionAgent Experience Evolution 的直接设计参考。

SecFusionAgent 保留 domain ownership：Case rubric、security evidence provenance、tool trajectory、knowledge revision、benchmark result和 Experience validation都由本项目数据模型持有。OpenViking未来可以作为 experience retrieval/memory provider接入 `ExperienceStorePort`，但 Experience 的 lifecycle和评价contract由 SecFusionAgent定义。

## Interfaces

M1–M3 之间保留少量稳定 port，具体存储和任务框架停留在 provider 层。

```text
SourceAdapter.discover / fetch / query
AcquisitionService.schedule / query
HotBugIngress.accept -> HotNormalizationResult
EvidenceIngress.accept -> ObservationAck
KnowledgeRepository.read / commit -> KnowledgeChange
HotBugCache.get / admit / touch / evict / pin
PromotionService.promote
ArtifactStore.put / get
RetrievalPort.search
ExperienceStore.retrieve / append_candidate / activate / supersede
ModelProvider.generate_structured
```

`EvidenceIngress` contract 由 `packages/intelligence` 持有；`packages/sources` 产生符合该 contract 的 envelope。`KnowledgeRepository` 由 intelligence 持有，M3 通过它写 canonical knowledge。`AcquisitionService` 由 sources/monitoring 持有，M3/M5 通过它获得新外部 evidence。依赖方向保持 `apps → capability package → lower-level contract/provider`；runtime entrypoint 依赖 domain，domain 保持与 `apps` 解耦。

## Reliability

系统采用 at-least-once execution + idempotent state transition。Celery Broker Redis 与 Hot Cache Redis分离：broker承载任务传输并避免 eviction，cache承担 bounded working set并允许 TTL/LFU 回收。canonical run、durable evidence、knowledge和 experience version留在 PostgreSQL；scheduler/recovery worker根据 `queued/running` 超时和 outbox delivery state重发任务。

Durable `Observation` 写入成功后 raw evidence可重放；hot bug record 丢失或淘汰时从 external canonical source 恢复。Normalization、Enrichment、Indexing 的失败分别记录 `ProcessingRun` 并独立 retry。Promotion 在 durable conclusion之前完成，避免最终 evidence依赖已淘汰 cache。Source failure按 source隔离，持续故障通过 M8 observability进入告警。

Database write和 downstream task之间使用 transactional outbox：knowledge transaction 同时写 domain state、`KnowledgeChange` 和 `outbox_events`；dispatcher把 committed event送入 Celery，consumer 使用 event ID / input revision作为幂等键。进程在 DB commit 后崩溃时，outbox仍能恢复下游处理。

## Repository mapping

第一版代码按当前 repo standard 建立以下责任，对应 capability 开始实现时再落目录。

```text
apps/
├── api/                     # FastAPI bootstrap
└── worker/                  # Celery worker / scheduler bootstrap

packages/
├── sources/
│   ├── registry/            # SourceDefinition + config loader
│   ├── adapters/            # CVE, GitHub, NVD, OSV, arXiv, Web, asset ...
│   └── acquisition/         # AcquisitionService
├── monitoring/
│   ├── scheduler/           # due-source scheduling
│   └── health/              # cursor / failure / freshness
├── intelligence/
│   ├── domain/              # Object / Claim / Relation / Evidence contracts
│   ├── hot_cache/           # Redis hot working set + admission/eviction
│   ├── ingestion/           # durable EvidenceIngress + PromotionService
│   ├── normalization/       # parser + canonical mapper + identity/diff
│   ├── storage/             # PostgreSQL repositories + ArtifactStore provider
│   └── retrieval/           # PostgreSQL/pgvector RetrievalPort
├── enrichment/
│   ├── planner/             # deterministic routing
│   ├── processors/          # deterministic / graph / provider-backed
│   ├── semantic/            # LLM typed extraction
│   └── insight/             # InsightCandidate
├── investigation/
│   ├── cases/               # InvestigationCase / context handoff
│   ├── trajectory/          # append-only investigation trajectory
│   └── experience/          # Experience Store / evolution lifecycle
└── shared/                  # config/logging/clock 等业务无关基础能力
```

数据库 migration 归拥有对应表语义的 package，但统一由 Alembic migration history发布。source adapter依赖 intelligence 的 ingress contract；intelligence保持 source-agnostic。enrichment依赖 intelligence repository与 acquisition service，monitoring依赖 source registry/adapters。这个依赖图保持单向，M1/M2/M3 通过 contract协作。

## Implementation slices

第一轮实现按可独立验收的 vertical slice推进：

1. **Foundation**：Docker Compose 启动 PostgreSQL/pgvector、Redis Broker、Redis Hot Cache、MinIO；建立 FastAPI/worker bootstrap、配置加载、SQLAlchemy/Alembic、`sources/source_state/acquisition_runs/processing_runs/outbox_events`。
2. **Hot bug slice**：实现 `cvelistV5`/NVD 等 delta、Redis admission/TTL/LFU、HotNormalizationResult、field-level diff、cursor replay与 external miss fallback；验证 high-frequency bug working set。
3. **Promotion / canonical knowledge slice**：实现 Promotion Gate、durable Evidence Ingress、Object/ExternalIdentifier/Claim/Relation/EvidenceLink、knowledge revision与查询 API；用真实 active bug验证 hot → durable promotion。
4. **Enrichment slice**：实现 NVD/OSV/KEV/GitHub provider-backed processor、deterministic version mapping 与 graph processor，再接 Semantic Processor；M3 所有外部 lookup 继续走 M2 re-entry。
5. **Managed content / retrieval slice**：实现 HTML/PDF projection、evidence locator、chunk/embedding 与 `RetrievalPort`，随后接 arXiv/vendor/research source 和 `InsightCandidate`。
6. **Source expansion**：增加 target repo、normative source、Internet asset provider；每增加一类 source同时固定 retention mode、fixture、contract test与 M7 benchmark case。
7. **Experience slice**：建立 Case/Trajectory/Experience schema，用一组真实 AI Infra 调查 case记录 trajectory，抽取正/负经验，做 similarity merge与历史 replay；M5/M7 后续直接复用这套 lifecycle。

每个 slice 都能从真实 external source 跑到本地持久化并产生可查询结果；下一 slice复用前一 slice 的 contract，避免先铺满 adapters 再补 evidence/normalization。

## Design references

这些系统用于验证架构 seam 与生命周期设计，SecFusionAgent 复用机制和接口思想，内部 ownership 仍由 Requirements 与本文决定。

| Reference | 借鉴点 | SecFusionAgent 对应设计 |
|---|---|---|
| [OpenCTI Automated Import](https://docs.opencti.io/latest/usage/import/getting-started/) / [Analyst Workbench](https://docs.opencti.io/latest/usage/workbench/) | connector/stream/TAXII/RSS 等统一 ingestion；import 后先进入 workbench，再由 analyst review进入正式 knowledge | SourceAdapter、candidate/write gate、durable evidence 与 analyst exception path |
| [TheHive / Cortex analyzer workflow](https://docs.strangebee.com/thehive/user-guides/analyst-corner/cases/observables/run-analyzers-on-an-observable/) | case、observable、analyzer enrichment 和 investigation context分层 | M4 Case、M5 enrichment/investigation、evidence write-back |
| [OpenViking Session / Memory](https://github.com/volcengine/OpenViking/blob/main/docs/en/concepts/08-session.md) | `cases/trajectories/experiences`、commit extraction、vector pre-filter、similar-memory dedup/merge | Experience Evolution pipeline |
| [OpenViking Agent Evolution](https://github.com/volcengine/OpenViking/blob/main/docs/zh/api/19-agent-evolution.md) | 查询 Experience 被哪些 Trajectory 使用，以及 success/failure/partial outcome distribution | M7 对 experience effectiveness 的追踪 |
| [VikingDB](https://www.volcengine.com/docs/84313/1860732?lang=zh) | collection/index、vector/scalar/hybrid retrieval、update/delete 与索引异步刷新 | `RetrievalPort` / future vector provider；第一版仍用 pgvector |
| [UBASE, ByteDance, 2026](https://arxiv.org/abs/2608.30607) | sustained ingestion 下的 vector indexing、memory/SSD hybrid residency、record-level cache调节 memory/latency/cost | data temperature、hot/cold tiering和未来大规模 retrieval优化参考 |

UBASE 和 VikingDB 面向远大于比赛规模的向量数据；本文借鉴的是 workload-aware residency、index/update separation 和 provider seam，不复制其分布式实现。OpenViking 提供通用 memory evolution范式；SecFusionAgent 增加 security-domain Case rubric、evidence provenance和 M7 replay validation。

## Technical review and probes

Technical Review 需要确认本文的 runtime、storage 和 code ownership能完整承接 Requirements。进入正式实现前做四个短 probe，结果用于验证技术基线：

| Probe | 实际跑什么 | 判别结果 |
|---|---|---|
| Hot bug lifecycle | CVE/NVD delta：new/update → Redis → diff/enrich → TTL eviction → miss re-fetch → promotion | working set bounded；更新时效正确；promoted evidence不依赖 cache |
| Structured source E2E | GitHub target repo：discover → normalize → relation → replay | cursor、revision、idempotency、outbox与 source failure语义成立 |
| Managed content E2E | 一篇 PDF + 一篇动态网页：snapshot → projection → evidence locator → semantic extraction → embedding | citation能回原文；parser/model升级可重算 |
| PostgreSQL knowledge/retrieval | repo/vulnerability/package graph + 文档 chunk 上运行结构化、recursive relation、vector/metadata query | 当前规模下 latency/recall 支撑 M3/M4；失败时才引入独立 graph/search provider |
| On-demand asset | 一个漏洞/产品映射到一个 asset provider query，保存 query/revision/time，再 replay | 高时效 observation与长期 knowledge边界清楚，provider failure可恢复 |
| Experience evolution | 5–10 个已知调查 case：trajectory → candidate → merge/create → replay → outcome | 正/负经验可追溯；错误经验不会单次成功后直接进入 active |

OpenCTI/MISP interoperability 作为 integration test：导入/导出一组 STIX object并验证内部 object/relation/evidence mapping。若 probe 发现某个成熟平台可以直接替换自研 provider，优先替换 provider；Requirements 中的 evidence、knowledge、risk 与 benchmark contract继续保持。
