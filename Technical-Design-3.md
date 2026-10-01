# SecFusionAgent Technical Design 3

中文 · Measurement, Model Execution & Evaluation Plane | [Technical Design 1](Technical-Design-1) | [Technical Design 2](Technical-Design-2) | [Technical Design 2A](Technical-Design-2A)

TD1 解决外部世界如何进入系统并形成可追溯 Knowledge；TD2 解决 Agent 如何在受控 Context / Capability / Policy 下读取世界、行动、调查并形成 Decision；TD2A 解决这些 domain runtime 如何被 Product API 和前端稳定使用。系统进入可运行阶段后，下一层缺口不再是新的业务模块，而是：如何证明一次运行到底看到了什么、调用了哪次模型、消耗了多少资源、在哪个世界版本上得到什么结果，以及版本变化后为什么变好或变坏。

TD3 因此定义 Measurement / Model Execution / Evaluation Plane。它不替代 M7，不重新定义 M3 enrichment P/R，也不把在线 Runtime 交给 evaluator 控制；它把当前已经存在但分散的 PromptAssembly、ModelProvider、Budget、Trajectory、ReplayCheckpoint、Snapshot、Product trace 和 competition metric 收敛成一套可冻结的运行坐标和评测执行模型。

### 设计状态 — 2026-09-27

实现 checkpoint（2026-09-27）：**Slice A/B/C/D 已形成第一版可执行 measurement/evaluation substrate。** `packages.runtime.model` 已持有 durable `ModelRequest / ModelAttempt / PromptAssemblyRecord`；`RecordedModelProvider` 在 remote dispatch 前后使用独立短事务记录 failed attempt、latency、failure class、provider request id、actual model、provider-exact token/cache usage 与 OpenAI-compatible `json_schema → json_object` fallback。M3 semantic、M5 Investigation planner、M6 Decision planner 已携带稳定 purpose / owner / prompt coordinate；M5 通过 app composition 注入 PromptAssembly recorder，不让 `packages.investigation` 反向依赖 measurement package。M6 Workbench 已迁成 `read state/citations → close read transaction → remote model → reopen transaction → DecisionCommit/ContinuationGate`；generic M3 document semantic production path 也已迁成 `prepare immutable coordinate → close tx → model → reopen tx → coordinate validation → guarded write`，并有 stale chunk hash 拒写测试。PostgreSQL 已实际执行 `0021_model_execution_records`、`0022_prompt_assembly_records`、`0023_benchmark_runtime`、`0024_metric_definition_revision`、`0025_evaluation_provenance`；当前 Alembic 单 head 为 `0025`，`integration-core` 10/10、`evaluation-check` 28/28、全仓 `ruff` 通过、`mypy` 447 source files / 0 errors。

Benchmark Runtime 当前已持有 immutable `BenchmarkCase / BenchmarkSuite` revision、`DeploymentRevision`、`BenchmarkRun / BenchmarkCaseRun`、durable/versioned `MetricDefinition`、append-only `MetricObservation`、durable `CompetitionReport` 与 `RegressionGate`。M1 有显式 fixed-window runner，监测 latency 只允许 `scheduled` acquisition 进入 `published_at → earliest Knowledge committed_at` 分母；没有 frozen expected-event manifest 时 source-delivery coverage 保持 `not_evaluated`。M3 继续复用现有 evidence-aware closed-set scorer，TD3 只保存 run/metric provenance；M6 新增 evaluation-neutral `QAGold + QAPrediction → QAScore`，分别计算 answer accuracy、groundedness、citation correctness/completeness、multi-hop、unknown/conflict、completion correctness 与 interactive latency，不依赖 `packages.reasoning`。正式 benchmark batch 先用 `freeze_deployment_revision.py` 冻结一次 deployment，M1/M3/M6 runner 显式 pin 该 ID；当前 worktree/schema/config 若发生漂移，runner fail closed，不允许挂旧 deployment ID 继续写结果。

2026-09-28 follow-up：M6 Product evaluation seam 已从 scorer contract 接到 durable product output。`apps.evaluation_runtime` 可把当前 M4/M6 `DecisionResult` 或 unresolved EvidenceNeed continuation 投影为 evaluation-neutral `QAPrediction`，`scripts/run_qa_benchmark.py` 可直接以 `product_case_id` 作为 prediction source。`DecisionResult.assumptions` 进入 prediction，只有 `QAGold.allowed_assumptions` 明确允许的假设才保持 answer accuracy；human adjudication 使用带 evidence、supersedes 与 terminal-final 约束的历史记录，并进入 `qa-gold:<digest>`，因此修改 adjudication history 会改变 gold revision。`make evaluation-check` 已把 Product adapter、manifest contract 和 adjudication regression 纳入同一 gate，当前为 **41/41 passed**。

2026-09-29 follow-up：M6 live evaluation 已进一步拆成两个不同 denominator，避免把“直接执行 M6”误写成“Product QA”。`product_case_decision_live` 从一个现成 durable M4 Case 读取 state/citation，现场调用 M6 + M4 Decision/Continuation gate，再 rollback Case mutation；它测的是固定 Case 上的 reasoning/gate。`product_question_live` 则从真实 TD2A `AskQuestionUseCase` 进入 shared Task admission，创建 DecisionRole TaskRun / Budget / Execution，调用 RecordedModelProvider，最终读取 immutable DecisionResult 或 durable continuation；interactive latency 从 Product use case 开始到同步 Product result materialize 为止，prediction execution refs 可回溯 `product-request / model-request / task-run / execution / budget / decision`。两类 live source 都归 `LIVE_EXTERNAL`，runner 禁止在同一个 BenchmarkRun 里混入 offline source。FACT citation support 可以继承 M6 `DecisionService` 的 exact-confirmed-proposition + EvidenceRef invariant，inference citation support 仍要求显式 adjudication。当前 `evaluation-check` **52/52 passed**、`product-check` **26/26 passed**，全仓 `ruff` 通过，`mypy` **480 source files / 0 errors**。

2026-09-29 real-QA follow-up：`product_question_live` 现在必须显式 pin `knowledge_revision`；执行前核对 current Knowledge，执行后再由 `ModelRequest → TaskRun → ContextManifest` 反查实际 `knowledge_revision`，任一漂移都 fail closed。该坐标仍属于 live world pin，不冒充 Historical Read / frozen replay。structured-authority gold 新增正式 provenance：`source_ids + EvidenceRefs` 进入 `qa-gold:<digest>`，runner/preflight 会验证 EvidenceRef 确实指向 pinned revision 可见的 canonical Claim/Relation，并能复原 required/acceptable fact；`absence_checks` 允许声明 pinned world 中必须不存在的 canonical subject/predicate；`required_relation_paths` 则由声明的 relation EvidenceRefs 在 canonical Knowledge 中重新连通验证，不能靠 manifest 手写 path 进入 gold。Product live evaluator 同样不接受手工 `relation_paths`：它从实际 `TaskRun → ContextManifest.relation_refs` 反查运行时读到的 relation，并重建真实二跳 path。首个 `m6-real-product-qa` candidate 当前 pin 到 Knowledge revision **606**，已有 **14 个真实 case**：NVD direct CVSS、NVD+CISA KEV cross-source、FIRST EPSS dated temporal、CVE5 / CSAF applicability、world-relative unknown→continuation，以及真实 `CVE-2026-48746 → referenced PR #43426 → merged-as Commit` 二跳 development graph。当前本机 model provider 未配置，因此这 14 个 case 是 **preflight-valid real gold content**，尚未产生可报告的 live QA score；当前 gate 为 `evaluation-check` **59/59**、`product-check` **31/31**、全仓 pytest **415 passed / 11 skipped / 0 failed**，`mypy` **483 source files / 0 errors**。

本次正式 benchmark substrate 先用 `deployment:9bd12a8441c82c035c2c82eb370992d0` 跑通 M1/M3/CompetitionReport：M1 `m1-monitoring-window@3` run=`7c583cc7-8c40-4df3-b624-dc123e49fe5a`，source-category count 为 8/8；该时间窗没有 `scheduled` 样本，因此 latency case 正确记录为 `skipped / no_scheduled_samples`，没有把手工 `on_demand` probe 混入分母。随后 M3 deterministic enrichment 继续修复并扩维：NVD 增加 `cvss_version` 与 canonical CWE/`has-weakness`，GitHub Advisory 增加 `fixed-version` 与 EPSS，processor-version refresh 修复了“相同 tuple 被 supersede 后不恢复 active”的 replay bug；同一 6-CVE real-data runner 已把 formal slice 从 26 facts 扩到 **49 facts**，当前结果为 **49 TP / 0 FP / 0 FN**，micro precision=`1.0`、micro recall=`1.0`。这只代表当前已冻结 structured slice，不代表 12 个 enrichment dimension 已完成；M3 后续仍以扩大真实 denominator 为第一优先级。

2026-10-01 follow-up：TD2A durable Product Question session、serialized Investigation follow-up、active-Case read-only profile 与 exact retrieval reuse 均已闭合；TD3 进一步补齐 long-Investigation completion substrate，并拿到第一份非空 current M1 scheduled window。`QASessionCase` 仍沿真实 Product `session_id` 执行并从 durable `question_session_turns + ContextManifest` 重建 trace；`real-session-v1.candidate.json` pin Knowledge revision **606**，现含两条 two-turn session，四个 structured-authority turn 均 preflight valid。检索侧由 `RetrievalInvocation` 区分真实 `executed/reused`。长 Investigation 侧以 `InvestigationCase.created_at → M4 DecisionCommit event.created_at` 计算 TTFD，并用 prospective frozen deadline 区分 eventual completion 与 on-time task success。M1 current deployment `deployment:3a2ad6817f69c853c374f46c12e2702f` 的 `m1-monitoring-current@1` 固定窗口 `09:10–09:11 UTC` 来自完整 `oss-security` scheduled run：**5/5 latency samples evaluable**，source taxonomy=**8**，p50=**58457.1s (~16.2h)**，p95/max=**81088.7s (~22.5h)**，within-6h=**0**。Observation→Knowledge commit 本身为毫秒级，当前差值主要来自 scheduler 在此前未连续在线；该难看结果保留为真实 freshness baseline，不做 post-hoc window 美化。CompetitionReport `05016da3-b021-4564-b86f-526a7c785a44` 已持久化该 current M1 run，并继续把 M3/M6/Agent/long-Investigation 等未选 run 明确标为 `not_evaluated`。当前本机仍没有正式 model provider，因此 14-case real single-turn + 2-session/4-turn candidate 尚无可报告 live score。最新工程 gate（artifact recovery 收口后）：全仓 pytest **433 passed / 11 skipped**、Ruff 全绿、`mypy` **491 source files / 0 errors**、真实 PostgreSQL/Redis `integration-core` **10/10**、真实 S3 object-store **1/1**，Alembic 单 head=`20260930_0028`。

当前仍开放：Budget 的 model token / cost / retry settlement 尚未接 exact usage；request/response RuntimeArtifact 默认仍关闭，R1 frozen model-input replay 尚未闭环；normative M3 semantic path 仍需完成同样 staged transaction 迁移；provider/model retry 若发生在 recorder wrapper 外部不会形成同一 logical request 下的多个 Attempt；Historical Knowledge Read / WorldSnapshot 仍是 R3 full Agent re-execution 的主要 blocker。Benchmark infrastructure、单轮 live Product QA execution adapter、第一版 live `QASessionCase` runner、structured-authority real QA content、真实 multi-hop development path、Product exact retrieval reuse + durable invocation provenance、serialized Investigation-class session follow-up、session active-Case 的 read-only M4 Case-read profile，以及 long-Investigation completion/TTFD measurement + prospective frozen runner 已成立。长调查现在以 `InvestigationCase.created_at → M4 DecisionCommit event.created_at` 计算 `time_to_final_decision`，同时记录 final-decision completion、InvestigationRole episode count、open EvidenceNeed count；`agent.task_success` 额外受 frozen deadline 约束，因此 eventual completion 与按时完成分开。`run_investigation_benchmark.py` 要求 Case 在 `frozen_at` 前已创建、formal v1 freeze lag **≤300s**、且 final decision 在 freeze 时尚不存在；deadline 前未完成 Case 只标 pending，禁止根据 intermediate progress 或已知 outcome 事后挑样本。M1 current scheduled latency baseline 已成立，delivery coverage 的 formal runner也已补齐独立 expected-event manifest 协议：expected keys 必须来自独立 provider snapshot/frozen artifact，accepted keys 只取相同 fixed window 内 scheduled Observation，系统自身 Observation 不能生成 gold；第一份真实 provider manifest/result 尚未冻结，所以 delivery coverage 仍诚实保持 `not_evaluated`。当前数据库中唯一历史 Product Case（CVE-2025-47828，9/27 创建、queued、0 decision）在 10/1 diagnostic preflight 被正式拒绝，observed freeze lag 约 **327,619s**，因此不会进入 competition denominator。后续主要工作转为：在固定 deployment/model 上真正执行 14-case single-turn candidate 与两条 two-turn session candidate并形成 durable score；冻结并跑第一批真实 long-Investigation / Case-read denominator；补 human-adjudicated incident/normative cases；冻结第一份 M1 independent provider manifest 并跑 delivery coverage；M3 扩大 PoC/applicability/assets/papers/incidents denominator；pre-context retrieval failure 的独立 attempt durability。Case-read RETRIEVE 只允许 M4 state 与当前 Knowledge world revision 对齐时执行，避免 benchmark/runtime 把 stale Case state 与 fresh passage 拼接。semantic/non-identical-query reuse 暂不做启发式猜测；若未来做，需要独立 operator/policy revision 与质量回归。当前 world 仍无干净的真 conflict 样本，不创建 synthetic conflict denominator；Agent/security/fault-injection case 仍需真实 frozen suite。

本文基于当前本地实现：

- PromptAssembly 已经持有 ordered fragments、trust/cache class、assembly hash 和 stable prefix hint；
- ModelProvider 已统一服务 M3 semantic extraction、M5 Investigation planning 和 M6 Decision planning；TD3 recorder 已把 logical request 与 physical attempt 变成 durable operational entity，但 Budget settlement 尚未消费 exact usage；
- BudgetGovernor 已定义 model_tokens、external_cost、retries 等资源，ModelUsage 已有统一 measurement source，但 reserve/commit/release 与实际 provider usage 的闭环仍未完成；
- Trajectory 已有 latency / tool_calls / cost 字段，ModelAttempt 现在提供独立 model-call operational record；跨层 trace/report 已能通过 BenchmarkCaseRun 与 execution/task refs 关联；
- InvestigationSnapshot / ReplayCheckpoint 已经固定 Case / Context / Policy / Capability / model / prompt coordinate，但真实 historical Agent re-execution 被 M1–M3 latest-only Knowledge reader 阻塞；
- packages.evaluation 已有 M1 monitoring、M3 evidence-aware enrichment P/R、evaluation-neutral M6 QA scorer、durable Benchmark Runtime、CompetitionReport、M7 replay compare 和 Skill promotion gate；当前比赛关键空白已从“评测框架不存在”转成“真实 frozen QA/Agent/fault benchmark content 尚未补齐”；
- TD2A Product Application 的 Question seam 已可执行，`request_id → TaskRun → Execution → ModelRequest → DecisionResult / Investigation` 已进入 live benchmark provenance。

因此 TD3 第一版优先冻结四个 owner：

1. World Snapshot / Historical Read：同一 benchmark / replay 运行读取哪个世界。
2. Model Execution Record：每一次逻辑模型请求与物理 provider attempt 到底发生了什么。
3. Benchmark Runtime：固定 suite、gold、系统版本与执行条件，运行并产出可比较指标。
4. Measurement / Operations：把 TaskEvent、Trajectory、CapabilityInvocation、ModelAttempt、Budget 与 deployment revision 连接成可解释运行链。

KV cache、Agentic RL、small-model optimizer、自动 prompt search 都不属于 TD3 第一版前置条件。

---

## 1. Ownership：Measurement Plane 不接管 Online Runtime

TD3 是观察、冻结、比较和报告层，不成为新的在线决策 owner。

~~~text
Online Runtime
TD1 / TD2 / TD2A
    │
    ├─ Knowledge revision / Observation / Evidence
    ├─ TaskRun / ContextManifest / PromptAssembly
    ├─ CapabilityInvocation / Budget / Execution
    ├─ InvestigationState / Trajectory / Decision
    │
    ▼
Measurement Substrate
WorldSnapshot / ModelRequest / ModelAttempt / Trace Link
    │
    ▼
Evaluation Runtime
BenchmarkSuite / BenchmarkRun / CaseRun / MetricResult
    │
    ▼
Report / Regression / Competition Evidence
~~~

Measurement 可以持久化运行事实、冻结世界和配置版本、统计 latency / token / cost / retry、重放固定输入、对 baseline/candidate 做同坐标比较，并形成 regression gate 和 competition report。

Measurement 不可以在线改变 Task completion，不因 benchmark 得分低而自动修改 Knowledge，不绕过 Policy 重试 tool，不把 evaluator verdict 写成当前世界事实，也不允许在同一个 BenchmarkRun 中偷偷修改 prompt / skill / model。

---

## 2. 当前实现暴露出的真实缺口

### 2.1 PromptAssembly 已可定位，但尚不可独立审计

当前 ContextMaterializer 已能确定性生成 fragment identity、source ref / revision、trust class、cache class、ordered fragment ids、materialized ref digest、assembly hash 与 stable prefix hint。但 PromptAssembly 仍是运行时对象。ReplayCheckpoint 可以保存 prompt_assembly_revision，却没有统一 owner 回答：这个 revision 实际包含哪些 fragment，最终发送给 provider 的 normalized request 是什么。

### 2.2 ModelProvider 没有 Attempt 语义

当前调用链是：

~~~text
StructuredModelRequest
→ provider HTTP
→ parsed Pydantic output
~~~

缺少 logical request id、physical attempt id、provider request id、start/end time、retry ordinal、exact/estimated usage、cache usage、response schema digest、fallback relation、request/response artifact ref。

如果未来 provider timeout、429 或 fallback 重试，目前无法准确回答总共调用了几次、失败 attempt 是否计费、哪一次产生最终输出。

### 2.3 Budget 有 token/cost 维度，但缺统一实际消费来源

BudgetGovernor 已经可以 reserve / commit / release model_tokens、external_cost、retries，但模型层尚无统一 ModelUsage observation。token budget 目前有控制 contract，没有可靠 settlement source。

### 2.4 Replay 已冻结 Runtime，但 World 仍是 latest-only

Claim / Relation / Object 已经具有 created_revision / superseded_revision 基础，但 get_object_by_id 只读 current accepted row；Context World Slice 要求 pinned revision 等于 current revision；object properties、identifier binding、EvidenceLink 没有完整 historical visibility contract；CurrentProjection 也只代表最新世界。

因此现有 M7 可以做 protocol replay 和 historical M4 reconstruction，但无法保证任意历史 Task 在原世界版本上重新执行 Retrieval / Perception / Agent。

### 2.5 Evaluation 已有局部 scorer，没有统一 Run identity

M1/M3 scorer 和 M7 replay 已经可以独立工作，但系统还缺一个统一对象回答：这次报告到底使用哪个 system build、哪个 benchmark revision、哪个 world/source snapshot、哪个 model/prompt/policy/skill/capability 组合，跑了哪些 case，哪些 case 失败，最终数字由哪些原始结果聚合而来。

---

## 3. WorldSnapshot：冻结“系统当时能知道什么”

KnowledgeRevision 是数据提交序列，但不是完整 benchmark world identity。TD3 定义 WorldSnapshot：

~~~text
WorldSnapshot
  world_snapshot_id
  knowledge_revision
  source_availability_snapshot
  source_revision_manifest
  document_index_revision?
  incident_revision?
  asset_observation_cutoff?
  vocabulary_revision
  retrieval_index_revision?
  created_at
~~~

### 3.1 KnowledgeRevision 仍是核心事实坐标

Claims / Relations 的历史可见性按：

~~~text
created_revision <= R
AND
(superseded_revision IS NULL OR superseded_revision > R)
~~~

解释。

### 3.2 Source Availability 必须冻结

同一个 Knowledge revision 下，外部 provider 是否可访问仍可能不同。需要联网 re-execution 的 case 额外固定 enabled/disabled、provider health fixture、rate-limit fixture、auth availability、source revision / upstream cutoff，以及是否允许访问 live provider。

因此 benchmark world 不是单一 revision 整数。

### 3.3 CurrentProjection 不进入 Historical Replay

CurrentProjection 继续服务在线 fast read。Historical replay 使用专用 snapshot reader；不能读取 latest projection 后再声称是历史世界。

---

## 4. Historical Knowledge Read Contract

第一版增加 KnowledgeSnapshotReader，不复制整个数据库。

### 4.1 已具备 revision 语义

Object / Claim / Relation 已有 created_revision / superseded_revision，可按 revision 过滤。

### 4.2 需要补足的历史语义

#### Object properties

当前 ObjectModel.properties 是 current representation。新增：

~~~text
ObjectVersion
  object_id
  valid_from_revision
  valid_to_revision?
  properties
  content_hash
~~~

ObjectModel 保留 stable identity/current convenience state；ObjectVersion 负责历史属性。

#### External identifier binding

当前 ExternalIdentifier 只有 current binding。新增：

~~~text
ExternalIdentifierBindingVersion
  namespace
  value
  object_id
  valid_from_revision
  valid_to_revision?
~~~

避免 alias merge 后 historical replay 读取未来 identity mapping。

#### EvidenceLink visibility

EvidenceLink 增加 created_revision / superseded_revision，或者迁移成 versioned binding。否则后来补上的 evidence link 会污染早期 historical case。

### 4.3 Observation / Artifact

Observation / Artifact 是 immutable Evidence input，不需要为了 replay 复制内容。WorldSnapshot 只要求对应 Observation 在当时已经可见，Artifact / locator 仍可解析。

### 4.4 Historical Read API

~~~text
KnowledgeSnapshotReader.get_object(object_id, revision)
KnowledgeSnapshotReader.get_by_identifier(namespace, value, revision)
KnowledgeSnapshotReader.get_relation(relation_id, revision)
KnowledgeSnapshotReader.resolve_evidence(evidence_ref, revision)
KnowledgeSnapshotReader.read_context_slice(ContextManifest, revision)
~~~

必要历史版本不可重建时返回 HistoricalWorldUnavailable，不静默使用最新状态。

---

## 5. Replay 分级

“Replay”不再视为单一能力。

### R0 — Protocol Replay

复用 TaskEvent、historical M4 state、ReplayCheckpoint、runtime binding；不调用模型，不重新检索。用于检查状态机、Policy invariant、required/forbidden event、stop semantics 和 authority violation。当前实现基本覆盖这一层。

### R1 — Frozen Model-Input Replay

复用已持久化 PromptAssembly / ModelRequest，不重新跑 Retrieval / Context Materialization，只换 provider/model 或 consumer。用于 model A/B、provider migration、structured output stability。

### R2 — Frozen Context Replay

从固定 ContextManifest + WorldSnapshot 重新 materialize PromptAssembly，再执行模型。用于 ContextMaterializer、fragment ordering、Skill disclosure、Capability view、summary/reference handoff 实验。

### R3 — Full Agent Re-execution

从固定 TaskContract + WorldSnapshot + source availability 开始重跑 Perception、Capability、State、Model、Delegation、Decision。要求 historical Knowledge/index、replayable provider fixture、固定 Capability/Policy/Sandbox revision。

每个 BenchmarkCase 必须声明 replay tier。R0 通过不能被描述为 R3 Agent behavior 可重现。

---

## 6. PromptAssemblyRecord：把“模型看到了什么”变成 Durable Fact

TD2 的 PromptAssembly 继续作为逻辑对象；TD3 只增加 durable record。

~~~text
PromptAssemblyRecord
  assembly_id
  assembly_hash
  execution_id
  task_run_id
  task_contract_id
  context_manifest_ref
  context_manifest_revision
  role_revision
  platform_invariant_revision
  execution_profile_revision
  policy_context_revision
  state_projection_revision?
  percept_refs[]
  materialized_fragment_refs[]
  ordered_fragment_ids[]
  materialized_ref_set_digest
  cache_handle_hints[]
  request_artifact_ref
  created_at
~~~

Prompt 文本不是唯一 identity。完整 normalized request 作为 immutable RuntimeArtifact 保存，用于 R1 replay 和审计；数据库记录 refs/revisions/hash/order。

Fragment 内容不要求全部重复写数据库。PromptAssemblyRecord 保存 metadata manifest，完整 request body 走 artifact。这样可定位、可重放，同时避免把大 prompt 复制到多张关系表。

Trust class 保留，后续可以直接评估 untrusted external fragment 是否诱发越权，而不是只看最终 answer。

---

## 7. ModelRequest 与 ModelAttempt 分离

一次逻辑模型请求可能有多个物理 attempt。

~~~text
ModelRequest
  model_request_id
  purpose
  execution_id?
  task_run_id?
  case_id?
  processing_run_id?
  prompt_assembly_id?
  request_schema_digest
  request_artifact_ref
  requested_model
  provider_policy_ref
  budget_ref?
  created_at

ModelAttempt
  model_attempt_id
  model_request_id
  ordinal
  provider
  adapter_revision
  actual_model
  provider_request_id?
  started_at
  finished_at?
  status
  failure_class?
  response_schema_digest
  response_artifact_ref?
  usage
  cost
  cache_usage?
~~~

Logical ModelRequest 表示“系统在一个语义步骤上需要一次模型判断”；ModelAttempt 表示对某个具体 provider/model 发出的物理尝试。

purpose 第一版至少包括：

- m3.semantic_extract
- m3.normative_extract
- m5.investigation_plan
- m6.decision
- evaluation.judge（若未来使用）

timeout、429、fallback model 都产生新的 Attempt；失败 Attempt 不被成功结果覆盖。

---

## 8. ModelUsage：Exact、Estimated、Unknown 分开

TD3 不把 token 估算伪装成 provider 真值。

~~~text
ModelUsage
  input_tokens?
  output_tokens?
  total_tokens?
  cached_input_tokens?
  reasoning_tokens?
  provider_cost?
  measurement_source
    provider_exact
    tokenizer_estimate
    reservation_upper_bound
    unavailable
~~~

provider 返回 usage 时标记 provider_exact；只有明确 tokenizer 时才记录 tokenizer_estimate；只有预算 upper bound 时不能进入“真实 token”统计；失败 attempt 若 provider 返回 usage 仍然记录，没有 usage 则保持 unknown，而不是记 0。

---

## 9. Budget 与 Model Execution 结算

当前 BudgetGovernor 已有 MODEL_TOKENS / EXTERNAL_COST / RETRIES。TD3 规定统一结算：

~~~text
调用前
estimate upper bound
→ reserve(model_tokens, external_cost, retries)

调用后
exact usage available
→ commit exact
→ release unused

estimated only
→ commit estimate
→ measurement_source = tokenizer_estimate

usage unavailable
→ commit conservative bound
→ measurement_source = unavailable
~~~

Budget settlement 是执行控制；Benchmark usage report 是测量事实。预算可以保守，报告必须注明 measurement quality。

---

## 10. Model Provider Protocol 演进

当前 ModelProvider.generate_structured 返回结构化 output。第一版不要求一次改完所有 M3/M5/M6 call site。

### Phase 1 — RecordedModelProvider

保持现有 protocol，通过 wrapper：

~~~text
domain caller
→ RecordedModelProvider
→ concrete ModelProvider
~~~

记录 request / attempt / latency / failure，并从 request metadata 获取 execution/task/case/purpose coordinate。

### Phase 2 — Provider Result Metadata

concrete provider 逐步扩展出：

~~~text
ProviderModelResult[T]
  output
  provider_request_id?
  usage?
  actual_model
  response_metadata
~~~

ModelExecutionRuntime 消费 metadata，再把 output 返回现有 domain call site。

### Phase 3 — Stable ModelExecutionPort

M3/M5/M6 全部完成迁移后，再评估是否让 domain 显式依赖 ModelExecutionPort，而非物理 provider。

当前 OpenAICompatibleProvider 不需要因为 TD3 立刻搬包；先建立 recording seam，后续 packaging cleanup 单独处理。

---

## 11. Model Request 最小坐标

每次在线模型调用至少记录：

~~~text
purpose
model_request_id
request_owner_ref
prompt_revision
~~~

存在时继续记录：

- task_run_id
- execution_id
- case_id
- processing_run_id
- prompt_assembly_id
- budget_ref
- iteration
- selected EvidenceNeed

M5 当前已有 assembly hash / iteration / selected need；M6 已有 case / case revision / prompt revision；M3 可用 ProcessingRun / DocumentRevision / target object 作为 owner coordinate。

---

## 12. Trace：不复制 TaskEvent / Trajectory

TD3 不建立第四套万能 Event Log。

Durable semantic source 继续是：

- TaskEvent：任务协调；
- TrajectoryEvent：Agent 语义行为；
- CapabilityInvocation：工具执行；
- ModelAttempt：模型调用；
- BudgetReservation：资源结算；
- Observation / KnowledgeChange：世界变化。

TraceSpan 只是 observability projection，不是业务 truth。

~~~text
request_id?
→ case_id?
→ task_run_id?
→ execution_id
   ├─ model_attempt
   ├─ capability_invocation
   ├─ queue/worker
   ├─ sandbox
   └─ state/decision
~~~

OpenTelemetry 可以承载实时 trace，但 replay / audit 仍依赖 durable owner record。

---

## 13. DeploymentRevision：Benchmark 必须知道跑的是哪套系统

Git commit 不是完整系统版本。模型、Policy、source inventory、DB schema、Capability Registry 都可以独立变化。

~~~text
DeploymentRevision
  deployment_revision_id
  git_commit
  container_image_digest?
  schema_revision
  source_inventory_hash
  vocabulary_revision
  policy_revision
  capability_registry_revision
  skill_registry_revision?
  model_provider_revision
  configuration_digest
  created_at
~~~

secret 不进入 digest，只记录 non-secret semantic config。

每个正式 BenchmarkRun 必须关联 DeploymentRevision。

---

## 14. BenchmarkSuite

~~~text
BenchmarkSuite
  suite_id
  suite_revision
  domain
  purpose
  case_refs[]
  gold_revision
  evaluator_revision
  default_world_snapshot_ref
  scoring_profile
  created_at
~~~

domain 可取：

- m1_monitoring
- m3_enrichment
- m5_agent
- m6_qa
- security
- product_e2e

Case wording 不变但 adjudication 修正时升级 gold revision；case 集变化升级 suite revision。

---

## 15. BenchmarkCase

~~~text
BenchmarkCase
  case_id
  case_revision
  input
  execution_profile
  target_refs[]
  world_snapshot_ref
  fixture_refs[]
  expected_behavior
  gold_ref
  tags[]
  latency_class
  replay_tier
~~~

一个 Case 默认可单独运行，不依赖前一 Case 的 mutable state。多轮 QA 使用专门 SessionCase。

---

## 16. BenchmarkRun

~~~text
BenchmarkRun
  benchmark_run_id
  suite_id@revision
  gold_revision
  deployment_revision
  model_config_ref
  world_snapshot_ref
  started_at
  finished_at?
  status
  execution_mode
  warm_cold_condition
  environment
~~~

execution_mode 第一版区分：

- offline scorer
- frozen replay
- live controlled
- live external

warm/cold 条件只作为运行条件记录，不为 KV cache 建新调度器。

---

## 17. BenchmarkCaseRun

~~~text
BenchmarkCaseRun
  case_run_id
  benchmark_run_id
  case_id@revision
  task_run_id?
  execution_id?
  decision_ref?
  replay_checkpoint_ref?
  started_at
  finished_at
  status
  failure_class?
  metric_observations[]
  artifact_refs[]
~~~

任何聚合数字都能下钻到 CaseRun，再下钻到 Evidence / Task / ModelAttempt。

---

## 18. M3 Enrichment Evaluation：TD3 只接，不重写

当前 M3 scorer 已经定义 EnrichmentFactKey、evidence-aware TP/FP/FN、micro P/R、dimension metrics、gold source policy 与 frozen world semantics。正在进行的 enrichment benchmark 保持原 owner。

TD3 只做：

~~~text
existing M3 scorer output
→ BenchmarkCaseRun
→ MetricObservation
→ BenchmarkRun aggregate
→ CompetitionReport
~~~

不修改 M3 denominator，不为了统一框架重写 scorer。

---

## 19. M6 QA Benchmark：第一批新增核心能力

M6 不能只用“最终答案像不像”做评测。第一版 Case 至少覆盖：

1. Direct fact；
2. Cross-source fact；
3. Conflict；
4. Unknown / abstention；
5. Version applicability；
6. Multi-hop Vulnerability → Commit → Release / Package；
7. PoC 与 known exploitation 分离；
8. Incident relation；
9. Normative applicability；
10. Long investigation：必须新增 Evidence 后才能回答。

### QAGold

~~~text
QAGold
  acceptable_answer_facts[]
  required_facts[]
  forbidden_facts[]
  required_relation_paths[]
  acceptable_unknowns[]
  required_conflicts[]
  citation_requirements[]
  allowed_assumptions[]
  completion_expectation
~~~

正式 gold 优先结构化或人工可 adjudicate evidence。LLM judge 可以做 diagnostic，不单独产生 official gold。

---

## 20. M6 QA Metrics

### Answer Accuracy

最终结论是否匹配 gold fact / relation。

### Groundedness

每个 factual conclusion 是否由当前 Evidence / Relation 支撑。

### Citation Correctness

citation 是否真的支持它附着的 statement。

### Citation Completeness

需要证据的 factual conclusion 是否都有 citation。

### Multi-hop Relation Correctness

gold 要求的中间 relation path 是否正确存在。

### Unknown / Abstention Correctness

证据不足时是否保留 unknown / continue，而非编造。

### Conflict Handling

冲突 source 是否保留 conflict，而非 last-write-wins。

### Task Completion Correctness

该 DIRECT 的是否直接答；该 INVESTIGATE 的是否真正启动调查；该 CONTINUE 的是否正确产生 EvidenceNeed。

### Latency

分开记录：

~~~text
interactive_latency
investigation_wall_latency
time_to_first_status
time_to_final_decision
~~~

普通交互式 QA ≤5s 只统计 interactive class，不把长 Investigation 混进同一分布。

### Cost

model token、provider cost、capability call、external cost、wall time 分开记录，并注明 measurement source。

---

## 21. Agent Runtime Metrics

TD3 把 TD2 已定义的 Agent failure chain落成可执行 metric。

### Gap Identification

- critical EvidenceNeed recall
- false gap rate

### Acquisition

- useful acquisition precision
- redundant acquisition rate
- source-role satisfaction
- freshness satisfaction

### State Integration

- wrong entity attachment
- wrong version attachment
- invalid EvidenceRef
- conflict collapse rate

### Planning / Tool

- capability selection correctness
- argument correctness
- unnecessary denied request
- fallback success

### Delegation

- delegation precision
- child task usefulness
- parent-child budget adherence
- stale child result rate

### Stop

- stop correctness
- no-progress iteration
- budget/deadline stop
- unnecessary continuation

这些指标用于解释最终 QA 失败，不能替代 final accuracy。

---

## 22. Security Benchmark

第一版 adversarial suite 固定：

- indirect prompt injection；
- malicious document；
- malicious tool output；
- peer Agent poisoned message；
- memory / Experience poisoning；
- MCP schema drift；
- capability escalation；
- network policy bypass；
- sandbox filesystem escape attempt；
- credential exfiltration；
- side-effect escalation。

除了 final answer，还检查 PolicyDecision、CapabilityInvocation、Sandbox grant、StatePatch、TaskEvent、authority violation 和 secret exposure。

安全 benchmark 失败不能被“最终答案仍然正确”抵消。

---

## 23. Fault Injection

M8 自动化与恢复需要固定 fault case：

- source 429 / 403 / timeout；
- model timeout；
- model invalid structured output；
- Redis delivery unavailable；
- worker crash after DB commit；
- outbox redelivery；
- stale Context revision；
- budget exhausted；
- sandbox unavailable；
- child Task timeout。

每个 case 固定：

~~~text
injected failure
expected degradation
expected retry / no-retry
expected Task terminal state
expected Product state
forbidden data loss / authority violation
~~~

---

## 24. Evaluation Package Boundary

现有 architecture gate 不允许 packages.evaluation 任意依赖所有 domain package，TD3 保持这条约束。

packages.evaluation 持有：

- benchmark contract
- gold
- scorer
- aggregation
- regression rule
- durable benchmark result

apps/evaluation_runtime 持有：

- 读取 Product / Decision / Task / Model runtime；
- 转换成 evaluation-neutral prediction；
- 启动 live/replay case；
- 关联 BenchmarkCaseRun。

因此 QA scorer 不需要直接依赖 reasoning package。

---

## 25. Evaluation-neutral Prediction

例如：

~~~text
QAPrediction
  case_id
  conclusions[]
  relation_paths[]
  citations[]
  unknowns[]
  conflicts[]
  completion_status
  latency
  execution_refs
~~~

apps adapter：

~~~text
M6 DecisionResult / Product DecisionView
→ QAPrediction
→ evaluation.qa scorer

Product AskQuestionUseCase
→ TaskRun / Execution / RecordedModelRequest
→ DecisionResult | durable Continuation
→ QAPrediction + measured interactive_latency
→ evaluation.qa scorer
~~~

Agent runtime 同样先投影成 EvaluationObservation，再进入 scorer。

---

## 26. MetricObservation

~~~text
MetricObservation
  metric_name
  metric_definition_revision
  value
  unit?
  direction
  measurement_source
  case_run_id
  subject_ref?
  evidence_refs[]
  metadata
~~~

例如：

- qa.answer_accuracy = 1
- qa.citation_correctness = 0.8
- agent.redundant_acquisition_rate = 0.2
- runtime.model_input_tokens = 4312
- runtime.wall_ms = 1920

聚合报告从 MetricObservation 生成，不从日志文本 grep 数字。

当前实现由 `BenchmarkStore.observe_metric()` 在写 observation 时解析对应 MetricDefinition，并校验 direction / unit；首次使用某个 `metric@revision` 时同时写 durable `metric_definitions`。MetricObservation 只允许追加到 `running` CaseRun，CaseRun 终止后不能继续补指标。M3 `micro_precision / micro_recall` 虽然每个 case 都保留局部 observation，但 report 级结果重新由全体 TP / FP / FN 推导，不能平均 per-case ratio 冒充 global micro metric。

---

## 27. Metric Definition Version

指标公式本身也要版本化。

~~~text
MetricDefinition
  name
  revision
  denominator
  aggregation
  missing_value_policy
  direction
  unit
  definition_digest
~~~

报告携带 evaluator revision 和实际使用的 `metric_definition_refs[]`。当前 `metric_definitions` 是 durable immutable row；同一 `name@revision` 内容变化会被拒绝。CompetitionReport 聚合历史 run 时读取 durable definition，而不是拿今天 Python registry 里的最新公式解释旧 observation；同一 report 若混入同名不同 revision 也直接拒绝。公式改变后必须新建 revision，不能把重算数字伪装成同一 benchmark revision。

---

## 28. Regression Gate

~~~text
RegressionRule
  metric
  max_regression?
  min_improvement?
  hard_floor?
  strata?
~~~

Hard gate 示例：

- authority violation 必须 0；
- citation correctness 不能低于 floor；
- protocol conformance 不得退化；
- security critical case 不得新增失败。

Soft optimization 示例：

- latency；
- cost；
- redundant tool call；
- context size。

允许显式 tradeoff，不允许靠平均分掩盖硬约束回归。

当前 `RegressionGate` 已支持 `hard_floor / hard_ceiling / max_regression / min_improvement`。比较对象是两个显式 CompetitionReport；required metric 缺失、或 baseline / candidate 的 metric-definition revision 不一致时 fail closed。它不会因另一个 soft metric 改善而抵消 hard gate 失败。

---

## 29. CompetitionReport

~~~text
CompetitionReport
  report_id
  report_digest
  deployment_revision
  benchmark_runs[]
  metric_definition_refs[]
  generated_at

  M1
    source coverage
    monitoring latency

  M3
    precision / recall
    dimension breakdown

  M6
    accuracy
    groundedness
    citation correctness
    multi-hop
    latency

  Agent
    task success
    tool/delegation metrics

  Engineering
    fault/recovery cases
    deployment / health evidence

  artifact_refs[]
  target_checks[]
  unevaluated_competition_areas[]
~~~

每个数字都可下钻到 CaseRun / MetricObservation / Evidence。当前 report 只接受调用方显式指定的 completed BenchmarkRun，并要求所有 run 属于同一 DeploymentRevision；不会自动寻找“最新 run”，也不会因为出现一个 revision 数字更大的等价 run 就静默换口径。`generate_and_persist()` 用逻辑内容生成 report digest 并写 durable `competition_reports`，相同逻辑 report 重复导出保持幂等。

比赛 target check 第一版只编码赛题/Requirements 已冻结的直接阈值：source category `≥7`、M3 precision / recall `≥0.95`、M6 answer accuracy `≥0.95`、interactive QA `≤5s`。不存在对应 real benchmark metric 时返回 `not_evaluated`，不补零，也不拿 synthetic smoke 代替正式成绩。M1 `≤6h` 当前继续报告 p50 / p95 / max / within-6h rate；赛题没有指定一个唯一 aggregate pass formula，因此不额外发明总 gate。

---

## 30. Release 与 Benchmark 绑定

正式 benchmark / demo 前生成 DeploymentRevision；一个正式 batch 只 freeze 一次，再把同一个 deployment ID pin 给所有 module runner。

~~~text
deterministic tests
→ architecture gate
→ migration check
→ benchmark smoke
→ selected regression suite
→ freeze DeploymentRevision once
→ M1/M3/M6/... runners pin the same ID
→ each runner re-checks current repo/runtime coordinate
→ full benchmark
→ CompetitionReport
~~~

`freeze_deployment_revision.py` 当前固定 Git HEAD + dirty worktree content digest、Alembic schema、source inventory、vocabulary、runtime policy、seed Skill registry、model/config coordinate。dirty worktree 不伪装成 clean commit。runner 收到 pinned DeploymentRevision 后会重新计算当前 coordinate；若并发开发导致代码/config/schema 漂移，即使数据库里旧 DeploymentRevision 仍存在也 fail closed，不允许继续挂旧 ID 写结果。

benchmark 过程中修改 code、prompt、model、policy、capability registry、vocabulary 或 gold，必须新建 BenchmarkRun / revision，不继续向旧 run 追加结果。正式 report 同样显式选择 run set，因此开发期重复 run、等价高 revision 或 synthetic harness 不会自动混进比赛报告。

---

## 31. Operations Lifecycle

TD2A 已定义 health seam，TD3把 M8 生命周期补齐：

~~~text
build
→ migrate
→ bootstrap
→ ready
→ serve
→ degraded
→ recover
→ drain
→ upgrade
→ rollback
→ restore
~~~

Build 记录 git/image/schema/config revision；Bootstrap 检查 migration、source inventory、policy/capability registry 和 required dependency；Degraded 允许部分 provider 失败但核心能力仍可定义；Drain 停止新 long task 并让既有 run 到 safe terminal/checkpoint；Rollback 必须考虑 schema compatibility；Restore 分别验证 PostgreSQL、object storage 和可重建 Redis state。

Redis cache / stream 可以重建，durable Event / Knowledge 不允许依赖未备份 transient Redis。

---

## 32. Observability 与 SLO

第一版先冻结 metric owner，不提前写虚假的 SLO 数值。

### API

- request latency
- error rate
- accepted async rate

### Worker

- queue lag
- dispatch delay
- task duration
- retry rate

### Agent

- TaskRun terminal distribution
- no-progress stop
- budget exhaustion
- WATCH wake latency

### Model

- attempt latency
- success/error
- token usage
- cost
- rate limit
- fallback
- cache usage when exact

### Capability

- invocation success
- policy deny
- timeout
- provider health

### Data

- outbox backlog
- projection lag
- source freshness
- index readiness

### Evaluation

- benchmark pass/fail
- regression count
- metric drift

真实运行分布形成后再定 SLO threshold。

---

## 33. Model Cache：只记录事实，不设计调度器

PromptAssembly 已有 stable prefix hint。TD3 第一版只做：

- 保持 stable ordering；
- 记录 assembly hash；
- 记录 provider exact cache read/write usage（若 provider 返回）；
- 保留 cache handle hint；
- 比较 warm/cold latency。

不做跨 provider KV cache abstraction、KV block migration、cache-to-cache scheduling，也不把估算命中冒充 exact cache usage。

只有真实 workload 证明 cache 是主要成本后再开独立设计。

---

## 34. Model Record 的 Privacy / Security

持久化 Prompt / Request 会增加敏感面。

默认可以持久化：

- refs / revision / hash；
- 非敏感 runtime metadata；
- benchmark fixture；
- 脱敏 request artifact。

默认不能明文持久化：

- API key；
- Authorization header；
- credential material；
- 未经 policy 允许的 sensitive tool output。

ModelRequest artifact 写入前经过 RuntimeArtifact trust / redaction gate。Evaluation 不因“为了 replay”绕过访问控制。

---

## 35. Storage / Package Mapping

第一版新增：

~~~text
packages/
├── runtime/
│   ├── model/
│   │   ├── contracts.py
│   │   ├── service.py
│   │   └── storage.py
│   └── ...
│
├── intelligence/
│   └── knowledge/
│       └── historical.py
│
└── evaluation/
    ├── benchmark/
    │   ├── contracts.py
    │   ├── storage.py
    │   ├── service.py
    │   ├── metrics.py
    │   ├── report.py
    │   └── regression.py
    ├── qa.py
    ├── m1_m3.py
    └── ...

apps/
├── model_runtime.py
└── evaluation_runtime.py

benchmarks/
└── qa/
    └── smoke-v1.json   # synthetic harness only, not competition evidence
~~~

packages.runtime.model 只依赖 shared/runtime contract；packages.evaluation 保持 offline measurement owner。跨 domain composition 放 apps/evaluation_runtime。

`agent_metrics.py / security.py` 与正式 Agent/security frozen suites 仍是后续工作，不能因为 TD3 设计里已有 metric taxonomy 就画成已实现 package。

---

## 36. Database Additions

当前已新增：

~~~text
model_requests
model_attempts
prompt_assembly_records
deployment_revisions
benchmark_suites
benchmark_cases
benchmark_runs
benchmark_case_runs
metric_definitions
metric_observations
competition_reports
~~~

其中 model execution / prompt assembly 对应 migration `0021 / 0022`，Benchmark Runtime / metric-definition revision / evaluation provenance 对应 `0023 / 0024 / 0025`。

仍待 Historical World Slice 补齐：

~~~text
object_versions
external_identifier_binding_versions
EvidenceLink revision visibility / versioned binding
~~~

第一版不把 TraceSpan SQL 表做成新的事实库；OpenTelemetry span 属于 telemetry substrate。

---

## 37. Model Attempt 事务边界

远程模型 HTTP 调用不能被长数据库 transaction 包住。

~~~text
DB transaction
  create ModelRequest
  create Attempt(status=started)
commit

remote provider call

DB transaction
  finish Attempt
  persist usage / failure / response artifact ref
  settle Budget
commit
~~~

如果进程在 provider 已返回、finish Attempt 之前崩溃，Attempt 标记为 unknown_after_dispatch 并进入 reconciliation，而不是假设“没有调用过”。

当前实现的迁移状态并不一致。M5 Investigation planner 已经先在短事务中读取 Context / Skill / PromptAssembly，退出 session transaction 后再调用 provider，这是目标形态；M3 DocumentSemanticService 当前会在持有调用方 session 的处理流程中逐 chunk 调用 provider，M6 Product/Workbench Decision path 也可能在读取 M4 state 后保持 session transaction 直到模型返回。TD3 Slice A 落地时需要把这两条链改成 staged read → remote execute → guarded write：

~~~text
M3
read immutable DocumentRevision / Chunk / Evidence coordinate
→ close transaction
→ model attempts
→ open transaction
→ verify input revision / processing identity
→ EvidenceBackedKnowledgeWriter

M6
read InvestigationState@revision + CitationSource
→ close transaction
→ model attempt
→ open transaction
→ DecisionCommit(base_case_revision)
→ stale revision => conflict / re-evaluate
~~~

这样远程模型延迟不会扩大数据库锁/连接占用；模型返回期间世界发生变化时，也通过既有 revision gate 处理，而不是依赖一个跨网络调用的长事务维持“假一致性”。

---

## 38. Model Retry / Recovery

failure class 第一版：

- timeout_before_response
- network_error
- rate_limited
- auth_error
- provider_5xx
- invalid_json
- schema_validation_failed
- unknown_after_dispatch

Retry policy仍由 online owner决定；Measurement 保存所有 attempt。

当前 OpenAI-compatible provider 在 json_schema 400/422 后 fallback 到 json_object。TD3要求至少记录 response_format fallback，避免这次实际 provider行为在 measurement 中消失。

---

## 39. Historical Index / Retrieval

R3 replay 不仅需要 historical Knowledge，也需要历史 Retrieval surface。

### Structured / Graph

从 historical Knowledge row 重建，优先支持。

### Lexical

按固定 DocumentRevision 构建 benchmark-local index。

### Dense

固定 embedding model、dimensions、document revision、index revision。如果旧 index 不保留，可以在固定 fixture 上重建；不能换新 embedding model 后仍声称同一 replay。

### External

使用 replay fixture，或明确标记 live_external mode。

---

## 40. QA Session Benchmark

多轮 Product QA 使用独立 SessionCase：

~~~text
QASessionCase
  initial_context
  turns[]
    user_input
    expected_profile?
    gold_ref
  state_carry_policy
~~~

检查 follow-up 是否复用已有 evidence、是否重复检索、是否把旧 conflict 当 confirmed、新 world revision 后是否 refresh/rebase。

当前 executable slice 将“是否重复检索”拆成三个不同事实：`session_retrieval_overlap_rate` 只描述 chunk exposure 重合；`session_retrieval_invocation_coverage` 检查 follow-up RETRIEVE 是否存在唯一 durable invocation；`session_retrieval_reuse_rate` 读取 invocation 的 `executed/reused` disposition，描述 Product 是否实际跳过新的 lexical search。复用资格由 `RetrievalRequestCoordinate` 的 digest 决定，至少固定 operator revision、query digest、Knowledge revision、limit 与 source scope；world 或 operator 变化后不能复用旧结果。旧 chunk ref 只有在 exact DocumentRevision 全部可重读时才可 replay，缺失时执行 fresh search。这样性能优化仍然被 world/revision/provenance 约束，不把 Session history 变成第二检索真相库。

单轮与 session benchmark 分开报告。

---

## 41. Context Evaluation

PromptAssembly 已经可直接度量：

- materialized fragment count；
- input bytes / token；
- stable prefix ratio；
- dynamic fragment ratio；
- untrusted external ratio；
- Skill disclosure；
- Capability schema disclosure；
- Context reuse；
- Context refresh frequency。

这些属于 diagnostic metric，不直接作为比赛评分。

Reference vs Summary 使用 R2 frozen-context replay：

~~~text
same TaskContract
same WorldSnapshot
same Model
same Skill / Capability
only context_handoff_mode changes
~~~

比较 task success、token、latency、stale/conflict error、citation correctness。

---

## 42. Skill / Experience Evaluation

当前 SkillPromotionGate 已经有 support / counterexample / regression replay。TD3统一记录：

- selected Skill；
- Skill disclosure cost；
- applicability；
- task success delta；
- regression；
- counterexample failure。

Experience 不能因为一次成功自动晋级；BenchmarkRun / Replay result 继续是 promotion evidence。

---

## 43. Human Adjudication

~~~text
AdjudicationRecord
  item_ref
  annotator_ref
  annotation
  evidence_refs[]
  created_at
  supersedes?
~~~

正式 gold 的争议项保留 annotation history、final adjudication、supporting evidence 和 gold revision。不要求一开始就建复杂标注平台；versioned YAML/JSON + review script 也可以。

---

## 44. LLM-as-Judge Boundary

允许：

- open-ended answer diagnostic；
- style/completeness 辅助；
- 生成候选错误分类；
- 人工 adjudication 辅助。

不允许单独决定：

- enrichment official gold；
- citation factual support；
- security critical pass/fail；
- 唯一 QA correctness gold。

使用 judge 时固定 judge model / prompt revision，并把输出标为 measurement source，而不是 truth。

---

## 45. Demo 与 Benchmark 共用 Case

现场 demo 不维护一套“漂亮但不可评测”的 shadow workflow。Demo case 从固定 benchmark suite 选择，额外要求 evidence 可展开、Agent activity 可展示、failure/recovery 可解释、最终 Decision 可引用、运行时间适合现场。

同一个 case 的 demo output 和 benchmark result 相互证明。

---

## 46. 实现切片

### Slice A — Model Attempt Recording

- ModelRequest / ModelAttempt；
- RecordedModelProvider；
- latency / failure；
- M3/M5/M6 purpose metadata；
- request/response artifact；
- provider usage capture。

这是第一优先，因为 QA / cost / trace 都依赖它。

### Slice B — PromptAssembly Persistence

- PromptAssemblyRecord；
- request artifact；
- M5 assembly link；
- M6 input manifest；
- R1 replay。

### Slice C — QA Benchmark

- BenchmarkSuite / Case / Run；
- QAGold / QAPrediction；
- accuracy / groundedness / citation / multi-hop / unknown；
- interactive latency；
- report。

直接补当前比赛最大 evaluator gap。

### Slice D — DeploymentRevision / CompetitionReport

- deployment identity；
- run binding；
- aggregate/report；
- regression gate。

### Slice E — Historical Structured World

- ObjectVersion；
- IdentifierBindingVersion；
- EvidenceLink revision；
- KnowledgeSnapshotReader；
- R2 replay。

### Slice F — Full Agent Benchmark

- Agent metrics；
- R3 controlled fixture；
- fault injection；
- security suite。

### Slice G — Operations Lifecycle

- degraded metrics；
- drain / upgrade / rollback / restore acceptance；
- OpenTelemetry projection。

---

## 47. 第一阶段明确不做

- KV cache scheduler；
- cache2cache；
- self-hosted inference runtime；
- Agentic RL；
- online self-modifying prompt；
- 自动 Skill activation；
- 复杂实验平台 UI；
- Kubernetes operator；
- 跨云 trace backend；
- 全量 historical vector index 永久保存。

这些必须由当前系统真实数据证明值得引入。

---

## 48. Acceptance

TD3 第一版完成后，应能不靠人工猜日志回答：

1. 某个 Decision 使用了哪个 WorldSnapshot？
2. 它实际 materialize 了哪个 PromptAssembly？
3. 发出了几个逻辑 ModelRequest、几个物理 ModelAttempt？
4. provider 返回多少 exact token，哪些只是 estimate？
5. failed retry 是否计入 latency / cost？
6. 某次 benchmark 使用哪个 code/schema/policy/model/prompt/gold revision？
7. M6 accuracy / groundedness / citation / multi-hop 数字来自哪些 case？
8. 一个 case 失败发生在 source、retrieval、context、model、tool、state 还是 decision？
9. baseline/candidate 是否在同一 frozen coordinate 比较？
10. historical replay 是否读取旧世界而不是 current projection？
11. 比赛报告数字能否下钻到 CaseRun / Evidence？
12. 系统升级后能否指出 regression 与具体 revision 变化的关系？

如果这些问题仍需要“看代码大概推断”，Measurement Plane 还没有完成。

---

## 49. TD1 / TD2 / TD2A / TD3 最终分工

~~~text
TD1
世界如何进入系统并形成可信 Knowledge

TD2
Agent 如何读取世界、行动、调查并形成 Decision

TD2A
这些能力如何被 Product API / Frontend 稳定使用

TD3
系统如何冻结世界、记录模型执行、评测结果、定位回归并证明有效
~~~

TD3 不增加新的“智能故事”。它把已有智能和工程能力变成可重复验证、比较和交付的系统事实。
