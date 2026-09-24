# SecFusionAgent Technical Design

改动 M1–M3 的运行架构、数据存储、接口或技术选型之前先读本文。本文把冻结的 [Requirements-SPEC](Requirements-SPEC) 与 01–04 的信息语义落成可实现的后端架构，当前覆盖 System Architecture、Technology Baseline、Data Model，以及 M1 情报监测、M2 证据留存与规范化、M3 情报富化与关联。M4–M8 在这套 knowledge plane 上继续设计。

Requirements 持有“系统需要做什么”；[01-Data-Sources-and-Processing](01-Data-Sources-and-Processing) 持有 source、evidence、object/relation、retrieval 与数据生命周期；[02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership) 持有 CTI 复用边界；[03-Normative-Knowledge-and-Policy](03-Normative-Knowledge-and-Policy) 和 [04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security) 持有专项语义。本文决定这些对象由哪些进程处理、写入什么存储、通过什么接口连接，以及第一版代码采用什么技术栈。

## Architecture

SecFusionAgent 的 M1–M3 运行链由六个后端职责组成：Scheduler 决定何时检查来源；Source Worker 通过 API、Git、RSS、Web 或 query 获取外部数据；Ingestion 固化本次实际消费的 raw evidence；Normalization 把来源格式映射为统一对象和关系；Enrichment 补充跨源事实、语义关系和前沿 insight；Indexer 为后续 M4–M6 构建可重建检索视图。PostgreSQL 保存系统自己的结构化状态，S3-compatible artifact store 保存原始 JSON/HTML/PDF 等大对象，Redis/Celery 负责后台任务传递。

```mermaid
flowchart LR
    subgraph External[External sources]
        Canonical[CVE / NVD / OSV / KEV]
        Structured[GitHub / package & model platforms]
        Content[Vendor / blog / paper / normative content]
        OnDemand[Internet asset / high-cost providers]
    end

    subgraph Runtime[SecFusionAgent backend]
        Scheduler[Scheduler]
        Adapters[Source Workers / Adapters]
        Ingress[Evidence Ingestion]
        Normalize[Normalization]
        Enrich[Enrichment]
        Indexer[Indexer]
        Model[LLM Provider Adapter]
        API[FastAPI]
    end

    subgraph Storage[Local state]
        PG[(PostgreSQL + pgvector)]
        Blob[(S3 / MinIO Artifact Store)]
        Redis[(Redis task broker)]
    end

    Scheduler --> Redis
    Redis --> Adapters
    Canonical --> Adapters
    Structured --> Adapters
    Content --> Adapters
    OnDemand --> Adapters
    Adapters --> Ingress
    Ingress --> Blob
    Ingress --> PG
    PG --> Normalize
    Normalize --> PG
    PG --> Enrich
    Enrich --> Adapters
    Enrich --> Model
    Enrich --> PG
    PG --> Indexer
    Blob --> Indexer
    Indexer --> PG
    PG --> API
```

外部来源按 01 已冻结的四种接入模式进入同一后端，但本地持久化策略不同：

| 接入模式 | 外部对象 | 后端行为 | 本地长期保存 |
|---|---|---|---|
| External query | CVE/NVD/OSV/KEV 等成熟数据库 | 增量发现或按对象查询；消费某条记录时固定该 revision | 外部 ID、关键索引字段、被消费 revision 的 evidence、规范化结果 |
| Structured index | GitHub、package/model registry | 跟踪 object/revision/relation；高价值正文按需抓取 | repo/issue/PR/commit/release/package 等对象索引与关系，已消费正文 evidence |
| Managed content | 厂商公告、博客、论文、标准法规 | 发现新页面/版本，保存 snapshot，解析正文 | raw artifact、document projection、抽取对象/claim/relation、检索索引 |
| On-demand enrichment | Censys/Shodan/FOFA/ZoomEye、商业情报 | M3/M5 针对具体问题发起查询 | query、filter、observation time、返回 evidence 与映射结果 |

这张表决定“外部数据源—后端聚合—本地数据库”的 ownership。成熟外部数据库继续持有完整 canonical history；SecFusionAgent 本地保存稳定索引、实际消费过的 evidence revision，以及经过规范化和富化后形成的知识。Managed content 的 raw content、document projection 与语义结果由本地完整持有。

### Runtime ownership

| Runtime | Code owner | 状态 owner | 职责 |
|---|---|---|---|
| `api` | `apps/api` | 无独立业务状态 | 暴露 source health / knowledge read API，后续承载 M4–M6 application API |
| `scheduler` | `packages/monitoring` | `sources/source_state` | 读取 source schedule，创建 scheduled acquisition task |
| `source worker` | `packages/sources` | `acquisition_runs` | 执行 API/Git/RSS/Web/query adapter，产生 `IngestEnvelope` |
| `ingestion / normalization worker` | `packages/intelligence` | evidence + canonical knowledge | 固化 raw evidence、解析、去重、identity resolution、写 object/claim/relation |
| `enrichment worker` | `packages/enrichment` | processing result | deterministic、graph、semantic 与 provider-backed enrichment |
| `index worker` | `packages/intelligence` | derived index | document chunk、lexical/vector index、metadata projection |

`apps/worker` 使用同一 Python image 启动不同 Celery queue；deployment 可以按 workload 把 I/O collection、semantic processing 和 indexing 拆成独立 worker，也可以在开发环境合并运行。业务行为仍由对应 package 持有。

### Processing spine

一条外部情报进入系统后的主链如下。这个顺序同时定义了 transaction、retry 和 provenance 边界。

1. Scheduler 从 `sources` 与 `source_state` 找出到期来源，在 PostgreSQL 创建 `AcquisitionRun`，再把任务投递到 collection queue。
2. Source Worker 调用对应 adapter 的 `discover/fetch/query`，把 provider 原始 metadata 与 payload 封装成 `IngestEnvelope`。
3. Ingestion 先把 raw JSON/HTML/PDF 等写入 artifact store，再在 PostgreSQL 创建 immutable `Observation` 与 `EvidenceArtifact` metadata；事务提交后返回 `ObservationAck`。scheduled cursor 到这里才推进。
4. Normalization 读取 observation，通过 source-specific parser 与 canonical mapper 生成 `Object`、`ExternalIdentifier`、source-asserted `Claim/Relation` 与 `EvidenceLink`。该事务提交产生新的 `knowledge_revision`，Requirements 中“进入 M2 可用记录”的时间点在这里结束。
5. Knowledge change 触发 M3。Enrichment 根据对象类型和缺失字段选择 deterministic processor、graph processor、semantic processor 或 provider-backed processor。
6. Provider-backed processor 需要新外部状态时调用 Source Adapter，再次经过 Ingestion 与 Normalization。外部查询和持续监测因此共享同一 evidence path。
7. Semantic processor 从已持久化 evidence/document 读取文本，通过 LLM Provider Adapter 请求结构化输出。模型返回 typed candidate，经 schema、identity、evidence locator 和 provenance gate 后写入 canonical knowledge。
8. Knowledge commit 触发 index worker。document chunk、lexical index 与 vector embedding 写入 derived index；M4 后续从 canonical knowledge 与 index 读取上下文，M1–M3 继续持有知识写入。

Redis/Celery 提供 at-least-once task delivery；PostgreSQL 保存 run state 和幂等键。重复任务允许重新执行，`Observation`、`Claim`、`Relation` 的 unique/idempotency contract 把重复执行收敛为同一状态。

### Cross-cutting constraints

Requirements 的 C1–C3 直接映射到运行边界：

| Constraint | Technical contract | M1–M3 落点 |
|---|---|---|
| C1 证据可追溯 | 每个 accepted claim/relation 都能定位 observation、artifact locator 与 processing revision | `Observation`、`EvidenceArtifact`、`EvidenceLink`、`ProcessingRun`、`knowledge_revision` |
| C2 外部内容不可信 | 外部 payload 永久保留 `external_untrusted`；模型处理只能生成 typed candidate，source content 没有配置、credential 或 execution authority | Evidence Ingress、Semantic Processor、ModelProvider boundary |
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
| Vector / lexical retrieval | pgvector + PostgreSQL FTS/`pg_trgm` | 第一版避免额外搜索集群；结构化 filter、vector 与 knowledge revision 保持同库 |
| Raw artifact | S3-compatible object storage；本地/CI 使用 MinIO | JSON/HTML/PDF 与 canonical DB 分离，content hash 可复用，生产可换 S3/OSS |
| Background jobs | Celery + Redis | collection、normalization、enrichment、indexing 分 queue；生态成熟，支持 retry/rate limit |
| Scheduling | 单实例 scheduler + source-level `next_due_at` | source cadence 由 registry 决定，避免为每个来源硬编码 cron |
| HTTP client | `httpx` | async request、timeout、redirect、streaming 和 adapter test 易控制 |
| Content parsing | source mapper + HTML/PDF parser adapter；HTML 采用 `trafilatura/selectolax`，PDF 采用 PyMuPDF | parsing 与业务语义分开，raw artifact 始终可重新处理 |
| LLM integration | 自有 `ModelProvider` interface + provider adapter；Pydantic/JSON Schema structured output | M3 模型调用是 semantic processor，prompt/model/provenance 保持显式 |
| CTI interoperability | STIX 2.1 / TAXII 2.1 adapter，外接 OpenCTI/MISP | 复用标准和成熟生态，同时保留 AI-specific data model |
| Deployment | Docker Compose 作为开发、CI 和比赛部署基线 | API、worker、scheduler、PostgreSQL、Redis、MinIO 可一键复现 |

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

本地数据分为 source runtime、raw evidence、canonical knowledge、derived retrieval 四组。PostgreSQL 持有 metadata 与 canonical state，artifact store 持有 raw body；derived retrieval 可以从前三组重建。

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

### Evidence and revision

`Observation` 表示“某来源在某次 revision 实际提供的内容”。优先幂等键为 `source_id + external_object_id + external_revision`；来源缺少 revision 时使用稳定 locator + `content_hash`。同一 revision replay 返回既有 observation；mutable page 内容变化产生新 observation。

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
retention_mode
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

`discover` 返回当前 batch 和 `next_cursor`。Source Worker 抓取 batch 内 object revision，逐条取得 `ObservationAck`；该 checkpoint 覆盖的 item 全部 ack 后提交 `next_cursor`。中途失败时 cursor 保持旧值，下一轮 replay 整个 checkpoint，M2 幂等约束吸收已经成功的 item。

### Health and failure

`AcquisitionRun` 记录 `success/no_change/rate_limited/auth_failed/schema_changed/fetch_failed`。HTTP timeout、5xx、rate limit 使用 adapter-specific bounded retry；认证失败和 schema change 直接进入 terminal run state并等待配置或 mapper 修复。一个 source 的失败不会阻塞其他 source queue。

M1 记录两个延迟：`published_at → ObservationAck.accepted_at` 表示 acquisition latency；比赛要求的 monitoring latency 使用 `published_at → NormalizationResult.committed_at`，对应 Requirements 中 M2 可用记录。M7 后续分别统计，定位采集慢还是 M2 processing 慢。

## M2 Evidence and Normalization

M2 由 `packages/intelligence` 持有。Ingestion 负责可靠固定来源材料，Normalization 负责把来源格式投影到本地 canonical knowledge。M2 的 source-of-truth 是 raw evidence + canonical identity；parser、document projection 和索引可以重算。

### Ingestion

`IngestEnvelope` 是所有外部材料进入 knowledge plane 的入口：

```text
acquisition_run_id
trigger = scheduled | on_demand | investigation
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

Evidence Ingress 校验 source、时间、hash 与 payload 可读性，按 retention mode 决定 snapshot/pointer/document/metadata-only。参与 normalization、enrichment、QA 或 benchmark 的外部 record会固定实际消费 revision；managed content 固定正文 snapshot。

artifact 写入成功后，PostgreSQL transaction 创建 `Observation`/`EvidenceArtifact` metadata 与 downstream outbox event。commit 后返回 `ObservationAck`，M1 可以推进 cursor。Normalization 作为独立 task 读取 observation，即使 parser 临时失败，raw evidence 仍然存在并能重放。

### Parsing and normalization

每个 source 先经过 source-specific parser，再进入 canonical mapper。parser 解决“外部字段在哪里”；canonical mapper 解决“这个字段在 SecFusionAgent 表示什么”。

确定性 mapping 覆盖 CVE/GHSA/NVD/OSV 的 vulnerability/package/version/CWE/CVSS/reference，GitHub repo/issue/PR/commit/release，package/model registry identity，DOI/arXiv work identity，以及 normative document 的 issuer/jurisdiction/status/version。HTML/PDF parser 只负责 document structure、明确 identifier 和 locator mapping；impact、attack condition、隐式 relation、risk/control mapping 进入 M3 semantic processor。

Normalization 在一个 PostgreSQL transaction 中完成 object upsert、external identifier binding、source claim/relation、evidence link、processing run 与 `KnowledgeChange`。transaction 同时写 outbox，commit 后触发 M3 与 indexer。

### Identity and dedup

M2 区分 transport duplicate、cross-source identity 和 semantic candidate。transport replay 由 observation idempotency key 收敛；CVE/GHSA/DOI/repo/package/commit 等强 identifier 直接绑定既有 object；provider 明确 cross-reference 和稳定 normalized key也可以自动绑定。缺少强 identity 的相似记录保持独立 object，并生成 `candidate_same_as` 供 M3/analyst 后续判断。

Object merge 保留全部 observation。NVD、GHSA、vendor advisory 和 issue 可以映射到同一个 vulnerability object，各自的 raw evidence、时间和 source claim继续独立存在。

### M2 output

M2 的稳定输出是 `NormalizationResult` 与 `KnowledgeChange`：

```text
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

`committed_at` 是 Requirements 的 monitoring latency 终点。M3 和 Indexer 消费 `KnowledgeChange`，不依赖 source adapter 的内部格式。

## M3 Enrichment and Association

M3 由 `packages/enrichment` 持有，消费 canonical object/evidence，补充支持安全研判的字段与关系。M3 的外部读写都通过已有 port：读取 `KnowledgeRepository`/`RetrievalPort`，新增外部材料调用 `AcquisitionService`，最终结果通过 `KnowledgeRepository` transaction 写回。

### Processor routing

Enrichment Planner 根据 object type、risk domain、source authority、已有 claim 和信息缺口创建 processor jobs。

| Processor | 输入 | 适用任务 |
|---|---|---|
| deterministic | structured knowledge | CVSS/CWE/KEV mapping、version compare、taxonomy mapping、固定 graph rule |
| graph / artifact | repo/package/artifact relation | issue–PR–commit–release、dependency、SBOM、container/component propagation |
| semantic | persisted document/evidence | attack condition、impact、patch/workaround、TTP、risk/control、implicit relation |
| provider-backed | query spec | NVD/OSV/KEV/GHSA refresh、Internet asset intelligence、商业/实时 provider |

Planner 使用 rule/config 决定 processor 组合；LLM 接收 Planner 已确定的 semantic extraction task。每个 processor 产生 `ProcessingRun`，输入 revision 和 processor version固定后可以独立回归。

### Provider re-entry

Provider-backed processor 调用 `AcquisitionService.query(source_id, query_spec, parent_run_id)`。Source Adapter 返回的 `IngestEnvelope` 进入 M2；M3 等对应 observation/knowledge revision提交后恢复 parent enrichment job。NVD lookup、GitHub object、vendor page、论文和 Internet asset query 因此都遵守同一 provenance 与 dedup 规则。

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

CVE adapter 从 `cvelistV5` delta 发现新 revision并写 raw JSON；M2 生成 `Vulnerability`、CVE identifier、source claim/reference。M3 根据 vulnerability 缺失字段查询 NVD/OSV/KEV/GHSA，每个 provider response重新进入 M2，再把 CVSS、CWE、package/version、known-exploited、advisory relation 写入 knowledge。GitHub advisory/repo 存在时继续连接 issue、PR、fix commit 与 release。最终数据库持有统一 vulnerability object、多来源 evidence 和相互独立的 claim/relation provenance。

### Target repo / supply chain

GitHub adapter 持续索引 Core/Extended repo 的 advisory、release、security issue、PR、commit 与 integration；M2 使用 repo full name、commit SHA、release tag 等确定 identity 建图。M3 graph processor沿 issue–PR–commit–release、package/container/dependency relation补全 affected/fixed path，并使用 OSV、SBOM、registry 或 scanner 结果验证 artifact 是否真实包含受影响版本。长 issue、vendor PSIRT 或 patch explanation按 managed content保存并交给 semantic processor抽取隐式条件。

### Paper / vendor / research insight

arXiv、OpenReview、正式 proceedings、vendor/security research index发现新 item；adapter 固定 metadata 与 PDF/HTML snapshot。M2 创建 `Paper/TechnicalReport/SystemCard/...` object、document projection和 citation locator。M3 semantic processor映射 risk family、affected object、attack/defense、benchmark、mitigation、known bypass与 residual risk；符合 04 promotion criteria 的内容生成 `InsightCandidate`。Indexer构建文档检索视图，后续 M4–M6 可以从 insight 回到论文具体 page/span。

### Internet asset

M3 在某个 vulnerability/product/version需要受影响公网资产时创建 on-demand query。Censys/Shodan/FOFA/ZoomEye adapter把 query/filter、provider response和 observation time写入 M2；M3 使用版本/指纹 mapping生成 candidate `InternetAsset/ServiceEndpoint` relation。relation 保留 query time 和 provider observation，使资产判断始终带时间边界。

## Interfaces

M1–M3 之间保留少量稳定 port，具体存储和任务框架停留在 provider 层。

```text
SourceAdapter.discover / fetch / query
AcquisitionService.schedule / query
EvidenceIngress.accept -> ObservationAck
KnowledgeRepository.read / commit -> KnowledgeChange
ArtifactStore.put / get
RetrievalPort.search
ModelProvider.generate_structured
```

`EvidenceIngress` contract 由 `packages/intelligence` 持有；`packages/sources` 产生符合该 contract 的 envelope。`KnowledgeRepository` 由 intelligence 持有，M3 通过它写 canonical knowledge。`AcquisitionService` 由 sources/monitoring 持有，M3/M5 通过它获得新外部 evidence。依赖方向保持 `apps → capability package → lower-level contract/provider`；runtime entrypoint 依赖 domain，domain 保持与 `apps` 解耦。

## Reliability

系统采用 at-least-once execution + idempotent state transition。Redis 可以重复投递或丢失瞬时 worker state，canonical run/evidence/knowledge 状态留在 PostgreSQL；scheduler/recovery worker可以根据 `queued/running` 超时和 outbox delivery state重发任务。

`Observation` 写入成功后 raw evidence 永久可重放；Normalization、Enrichment、Indexing 的失败分别记录 `ProcessingRun` 并独立 retry。M2 raw evidence 与 canonical knowledge 在下游 processor failure 时保持可用；Source failure按 source隔离，持续故障通过 M8 observability进入告警。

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
│   ├── ingestion/           # EvidenceIngress
│   ├── normalization/       # parser + canonical mapper + identity
│   ├── storage/             # PostgreSQL repositories + ArtifactStore provider
│   └── retrieval/           # PostgreSQL/pgvector RetrievalPort
├── enrichment/
│   ├── planner/             # deterministic routing
│   ├── processors/          # deterministic / graph / provider-backed
│   ├── semantic/            # LLM typed extraction
│   └── insight/             # InsightCandidate
└── shared/                  # config/logging/clock 等业务无关基础能力
```

数据库 migration 归拥有对应表语义的 package，但统一由 Alembic migration history发布。source adapter依赖 intelligence 的 ingress contract；intelligence保持 source-agnostic。enrichment依赖 intelligence repository与 acquisition service，monitoring依赖 source registry/adapters。这个依赖图保持单向，M1/M2/M3 通过 contract协作。

## Implementation slices

第一轮实现按可独立验收的 vertical slice推进：

1. **Foundation**：Docker Compose 启动 PostgreSQL/pgvector、Redis、MinIO；建立 FastAPI/worker bootstrap、配置加载、SQLAlchemy/Alembic、`sources/source_state/acquisition_runs/processing_runs/outbox_events`。
2. **CVE ingest slice**：实现 `cvelistV5` adapter、Evidence Ingress、artifact store、Observation 幂等与 cursor replay；这一阶段验证 M1→M2 raw evidence 链。
3. **Canonical knowledge slice**：实现 CVE/GHSA/NVD/OSV parser、Object/ExternalIdentifier/Claim/Relation/EvidenceLink、knowledge revision 与对象查询 API；M2 到这里形成完整可用记录。
4. **Enrichment slice**：实现 NVD/OSV/KEV/GitHub provider-backed processor、deterministic version mapping 与 graph processor，再接 Semantic Processor；M3 所有外部 lookup 继续走 M2 re-entry。
5. **Managed content / retrieval slice**：实现 HTML/PDF projection、evidence locator、chunk/embedding 与 `RetrievalPort`，随后接 arXiv/vendor/research source 和 `InsightCandidate`。
6. **Source expansion**：在同一 adapter contract 上增加 target repo、normative source、Internet asset provider；每增加一类 source 同时增加 fixture、contract test 与 M7 benchmark case。

每个 slice 都能从真实 external source 跑到本地持久化并产生可查询结果；下一 slice复用前一 slice 的 contract，避免先铺满 adapters 再补 evidence/normalization。

## Technical review and probes

Technical Review 需要确认本文的 runtime、storage 和 code ownership能完整承接 Requirements。进入正式实现前做四个短 probe，结果用于验证技术基线：

| Probe | 实际跑什么 | 判别结果 |
|---|---|---|
| Structured source E2E | `cvelistV5` 或 GitHub：discover → evidence → normalize → enrich → replay | cursor、revision、idempotency、outbox 与 source failure语义成立 |
| Managed content E2E | 一篇 PDF + 一篇动态网页：snapshot → projection → evidence locator → semantic extraction → embedding | citation能回原文；parser/model升级可重算 |
| PostgreSQL knowledge/retrieval | repo/vulnerability/package graph + 文档 chunk 上运行结构化、recursive relation、vector/metadata query | 当前规模下 latency/recall 支撑 M3/M4；失败时才引入独立 graph/search provider |
| On-demand asset | 一个漏洞/产品映射到一个 asset provider query，保存 query/revision/time，再 replay | 高时效 observation与长期 knowledge边界清楚，provider failure可恢复 |

OpenCTI/MISP interoperability 作为 integration test：导入/导出一组 STIX object并验证内部 object/relation/evidence mapping。若 probe 发现某个成熟平台可以直接替换自研 provider，优先替换 provider；Requirements 中的 evidence、knowledge、risk 与 benchmark contract继续保持。
