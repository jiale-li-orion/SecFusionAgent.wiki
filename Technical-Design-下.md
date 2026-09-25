# SecFusionAgent Technical Design（下）

[English](Technical-Design-下.en.md) | 中文（下） | [上篇](Technical-Design) | [Requirements-SPEC](Requirements-SPEC) | [Home](Home)

> 交互视图：**M4–M6 调查与执行平面** — [中文](https://jiale-li-orion.github.io/SecFusionAgent/diagrams/tech-design-lower.zh.html) · [English](https://jiale-li-orion.github.io/SecFusionAgent/diagrams/tech-design-lower.en.html)

本文承接 Technical Design（上）的 M1–M3 Data Plane 与已经验证的 M3→M4 handoff，定义 M4–M6 调查、检索、感知、Agent 执行与研判运行时。Requirements 持有模块职责和验收口径；01–05 持有 source、证据、对象、关系、规范知识、AI Security 与 Incident 语义；本文决定这些对象进入调查任务以后如何被路由、读取、组织、验证、执行和输出。

`本地wiki/tech design cache02.md` 与 `本地wiki/bench与ICML的可能.md` 保存设计形成过程和研究启发，不作为运行时 contract。本文吸收其中已经与 Requirements、01–05 对齐的部分：`Evidence World / Percept / Investigation State` 分离、progressive perception、ephemeral observation、可回放 snapshot、Skill / Experience 分离、有界 capability execution，以及 task-aware routing。研究假设后续由 M7 评测，不改变本文的产品职责边界。

## 架构

M4–M6 由四个运行平面和一个横切执行控制面组成。M1–M3 的 Evidence World 继续持有事实、关系、证据、文档、事件时间线与当前投影；Agent 通过 Perception Plane 读取这个世界；M4 State Plane 保存当前调查状态；M5 Investigation Runtime 选择后续感知与技能；M6 Decision Runtime 从已经形成的状态生成结论与回答。Execution Control Plane 承担 capability、identity、budget、policy、sandbox、network、side effect 与 audit enforcement。

```mermaid
flowchart TB
    Entry[User / Event / Watch]
    Router[Task Router]
    Profile[Execution Profile]
    Query[Query Constructor]
    Skill[Skill Resolver]
    Compose[Context Composer]
    Agent[M5 Investigation Runtime]
    Need[EvidenceNeed / PerceptionRequest]
    Plan[Perception Planner]
    Broker[Capability Broker]
    Exec[Execution Runtime]
    Percept[Percept]
    State[M4 Investigation State]
    Decide[M6 Decision Runtime]
    World[M1-M3 Evidence World]

    Entry --> Router --> Profile
    Profile --> Query
    Query --> Plan
    Profile -->|VERIFY / INVESTIGATE / WATCH| Skill
    Skill --> Compose
    State --> Compose
    Compose --> Agent
    Agent --> Need --> Plan
    Plan --> Broker --> Exec --> Percept --> State
    World --> Plan
    State --> Decide
    Decide -->|evidence gap| Need

    Control[Execution Control Plane\nPolicy · Budget · Identity · Sandbox · Network · Audit]
    Control -.enforces.-> Broker
    Control -.enforces.-> Exec
```

### 运行时不变量

1. M1–M3 的 Knowledge、Incident、Insight 与原始 Evidence 继续是世界状态的事实来源。M4 保存调查状态，不复制一套无来源事实库。
2. Agent 不直接读取数据库、vector index、provider credential 或任意网络端点；所有读取通过 Perception Plane 和 capability contract。
3. retrieval result、tool output、peer-agent message 和 browser content 先进入 observation/percept 语义。需要成为 confirmed/tentative/conflict 状态依据的外部新材料先固定为 M2/M3 可追溯证据。
4. LLM 可以提出 query、candidate relation、EvidenceNeed、PerceptionRequest、StatePatch 与 skill action；事实写入、状态提交、权限、预算和副作用由 deterministic gate 决定。
5. Agent loop 按 Execution Profile 启动。精确查询和普通 retrieval 可以完成于单次执行；验证、调查和 watch 使用不同的 bounded runtime configuration。
6. prompt/context composition 影响模型行为，真实权限由 Execution Control Plane enforcement。动态 evidence 和 tool output 没有 instruction authority。
7. M6 不持有外部 acquisition capability。证据不足时生成 EvidenceNeed 并交给 M5；新增证据进入 M4 后再完成 DecisionResult。
8. Multi-Agent 作为可选 child execution 存在，不预设 Researcher/Analyst/Reporter 等固定角色拓扑。child execution 继承 parent 的 capability ceiling、deadline 与已预留预算。

## 任务入口与执行路由

任务入口来自用户请求、Incident/Event trigger、后台 watch 唤醒和 M6 发现的证据缺口。Task Router 先把入口解析为 `TaskSpec`，再选择 `ExecutionProfile`。任务分类表达任务形状，避免把所有行为压成一个巨大 intent 枚举。

### TaskSpec

```text
TaskSpec
  task_id
  raw_request
  task_kind
    lookup | retrieve | explain | compare
    verify | investigate | applicability | monitor
  domains[]
    vulnerability | repo | supply_chain | incident
    research | normative | agent_security | internet_asset
  targets[]
    object_type / identifier / alias / version / time qualifier
  context_refs[]
    current_case / prior_turn / bound_object
  temporal_mode
    historical | current | live | watch
  evidence_requirements[]
    exact | structured | textual | relational
    corroborated | primary | authority | current_external
  uncertainty
    known | missing | conflicting | open_ended
  requested_output
    fact | comparison | decision | explanation | watch_state
  task_signature
  router_revision
```

`TaskSpec` 描述请求，不授予 capability。用户请求 write、network、sandbox 或其他高影响动作时只记录 requested action；Capability Broker 仍依据 runtime policy、credential、budget 和 side-effect policy 独立决定是否允许。

Task Router 使用 deterministic extraction 优先识别稳定结构：CVE/GHSA、commit SHA、repo full name、package/version、DOI/arXiv ID、IP/domain/address、时间限定词与明确对象类型。无法由 schema/identifier 解析的 task kind、比较维度和证据要求再交给轻量模型结构化。每次路由保存 `router_revision`、deterministic matches 与 model result，M7 可以分别评估规则与模型的 routing error。

Task Router 在分类前执行轻量 `ContextBinding`。自包含 query 不做语义重写；“那修复版本呢”“这个事件后来怎么样”这类省略/指代从当前 Case、上一轮绑定对象和显式 session target 恢复 object ID/time scope。无法唯一绑定时保留 ambiguity 并进入 L2，而不是从通用长期记忆猜测目标。事实型长期状态来自 Knowledge/Incident/Insight 的 Perception read；程序性长期状态来自 Experience/Skill；对话 transcript 只承担交互连续性，不获得事实 authority。

### ExecutionProfile

`ExecutionProfile` 决定是否启动 Agent loop、可见的 perception operation、默认 query construction 等级、budget class 与 runtime capability ceiling。第一版固定五类 profile：

| Profile | 适用任务 | Agent loop | 主要读取 | 外部访问 | 状态生命周期 |
|---|---|---|---|---|---|
| `DIRECT` | 精确 ID、当前字段、稳定结构化事实 | 不启动 | exact / current projection / relation lookup | 默认关闭 | 建立轻量 M4 context 后直接 M6 |
| `RETRIEVE` | 文档、研究、普通解释与有限比较 | 默认不启动；允许一次 synthesis | lexical / dense / metadata / existing graph | 按 source policy 可选 | 保存 query、percept 与引用状态 |
| `VERIFY` | fixed/affected、来源互证、关系确认、冲突裁定 | bounded short loop | graph / evidence zoom / primary source | 允许 | 保存 EvidenceNeed、verification trajectory 与 stop reason |
| `INVESTIGATE` | Incident root cause、跨域影响、复杂多跳调查 | bounded investigation loop | 全部 perception operator | 允许 | 持久 Case / State / Trajectory |
| `WATCH` | Incident、patch、advisory、provider state 的持续跟踪 | episodic loop | delta / refresh / follow-up | 条件触发 | `waiting` 状态；事件或时间到达后短 episode 唤醒 |

`DIRECT` 与 `RETRIEVE` 可以在结果不足时升级为 `VERIFY` 或 `INVESTIGATE`；升级创建新的 ExecutionEnvelope 并重新预算，不能沿用原 profile 暗中扩大 capability。`WATCH` 不维持长时间运行的模型进程，scheduler/event trigger 唤醒一个有界 episode，episode 完成后重新进入 waiting 或终态。

普通交互式 QA 的 `≤5s` 验收目标主要由 `DIRECT/RETRIEVE` fast path 承担；需要联网、sandbox 或多轮验证的任务单独统计 investigation latency。

## Query Construction 与 Retrieval Routing

查询构造按问题复杂度逐级升级。模型不参与能够由原 query 或确定性 parser 正确表达的查询。

### Query construction levels

`L0 Pass-through` 直接保留用户 query，用于 lexical/dense 文档搜索或 provider 自带全文搜索。短语、术语和自然语言主题查询可以直接走该路径，避免无必要的 query rewrite 改变关键词和安全标识。

`L1 Deterministic normalization` 解析稳定 identifier、版本、时间、对象和已知 predicate，生成 exact/structured/graph query。例如 CVE + package version 可以生成 vulnerability lookup、affected range 与 fixed relation 查询，不调用 Agent。

`L2 Semantic construction` 处理比较、复合条件、跨来源说明和开放文本任务。模型产生受 schema 约束的 `QueryIntent`，包括 targets、comparison dimensions、time scope、required evidence types 和 candidate subquestions；Query Planner 再把它编译为 physical query。

`L3 Investigation planning` 由 M5 对当前 InvestigationState 产生 EvidenceNeed，再构造 PerceptionRequest。它解决“当前状态还缺什么、下一步观察什么”，属于调查循环，不作为普通 query rewrite 使用。

### QueryIntent 与 physical query

```text
QueryIntent
  original_text
  targets[]
  requested_predicates[]
  comparison_dimensions[]
  time_scope
  evidence_requirements[]
  candidate_subquestions[]
  query_revision
```

Physical query 由 Perception Planner 生成，当前支持以下 operator class：

| Operator | 适用信息 | 第一版 backend |
|---|---|---|
| exact | CVE/GHSA/DOI/SHA/version/IP/domain/address 等稳定标识 | PostgreSQL indexes / provider exact API |
| structured | current view、metadata、version range、Incident state | PostgreSQL structured query |
| lexical | 函数名、endpoint、package、IOC、技术术语、长文正文 | PostgreSQL FTS；provider 可替换 |
| dense | 机制相似、研究主题、语义相关文档 | pgvector provider contract |
| graph | issue–PR–commit–release、dependency、risk/control、evidence relation | relation store / recursive traversal |
| evidence | claim → EvidenceRef → locator → artifact 的下钻 | evidence-rich read surface |
| external | 最新 provider state、互联网资产、缺失 source evidence | AcquisitionService / provider adapter |
| sandbox | git ancestry、repo inspection、受控分析程序 | Execution Sandbox capability |

`RetrievalPort` 继续作为 physical backend seam。Task Router、Query Constructor 和 Perception Planner 不依赖具体搜索引擎；OpenSearch/VikingDB/其他 provider 只有在 probe 显示 PostgreSQL/pgvector 无法满足目标时进入实现。

### Candidate contract 与集合装配

不同 retriever 输出统一 `RetrievedCandidate`：

```text
RetrievedCandidate
  candidate_id
  candidate_kind
  object_id / relation_id / evidence_ref / document_chunk_id
  source_id
  source_role
  source_family
  upstream_source
  revision
  observed_at / valid_time
  score_channels
    exact / lexical / dense / graph / freshness
  locator
  index_version
  retrieval_run_id
```

Candidate Fusion 保留各 score channel，不把 retrieval score 解释成 evidence authority。Evidence set 的装配同时考虑 task coverage、source independence、complementarity、authority requirement、temporal fit 和 redundancy；`upstream_source/source_family` 用于折叠转载与同源依赖。具体 RRF、weighted fusion、cross-encoder 或 learned rerank 留给 M7 benchmark/probe 决定。

## Perception Plane

Perception Plane 定义 Agent 如何读取 Evidence World。retrieval 是其中一种 physical mechanism；Agent 面向的是语义化 observation operation，而非具体搜索引擎或 provider API。

### EvidenceNeed

`EvidenceNeed` 是 M4 与 M5 之间的稳定问题单元：

```text
EvidenceNeed
  need_id
  case_id
  proposition / question
  purpose
  target_objects[]
  expected_object_types[]
  acceptable_evidence[]
  rejected_evidence_patterns[]
  preferred_source_roles[]
  freshness_requirement
  priority
  status = open | resolved | blocked | abandoned
  opened_at / resolved_at
  resolution_evidence_refs[]
```

例如 fixed release verification 可以要求 `Commit + Release` primary evidence，并明确 `PR merged_at` 单独不足以证明 release containment。EvidenceNeed 使“缺什么证据”进入状态模型，避免只存在于某轮 hidden reasoning 中。

### PerceptionRequest

```text
PerceptionRequest
  request_id
  case_id
  need_id?
  operation
    inspect | expand | trace | zoom | search
    corroborate | contrast | refresh | observe_external | watch
  target
  desired_observation
  evidence_requirement
  time_scope
  current_context_refs[]
  budget_ref
  request_revision
```

各 operation 的语义如下：`inspect` 读取对象当前投影；`expand` 展开指定 relation 邻域；`trace` 沿 provenance、source 或依赖链追踪；`zoom` 提高同一 evidence 的读取 resolution；`search` 发现新对象或文档；`corroborate` 寻找独立支持；`contrast` 主动寻找反例或冲突来源；`refresh` 重新获取可能过期的状态；`observe_external` 获取当前本地 Evidence World 中不存在的外部观测；`watch` 把 EvidenceNeed 转为未来唤醒条件。

### PhysicalPerceptionPlan

Perception Planner 把语义 request 编译为一组 physical operator，并在执行前交给 Capability Broker：

```text
PhysicalPerceptionPlan
  request_id
  steps[]
    operator
    input
    dependency
    expected_output_type
    capability_requirement
    estimated_cost
  stop_condition
  fallback_order
  planner_revision
```

一个 `trace(commit → containing_release)` 可以先读取本地图，再调用 GitHub primary source，仍无法确认时申请 git sandbox 做 ancestry 检查。physical plan 可以静态生成，也可以在 M5 loop 中根据上一轮 Percept 调整。

### Progressive perception

同一事实支持分层读取，避免每轮把全部原始材料装入 context：

| Resolution | 内容 | 典型成本 |
|---|---|---|
| L0 | current projection | 最低 |
| L1 | Claim / Relation / timeline state | 低 |
| L2 | EvidenceRef / snippet / source-level alternatives | 中 |
| L3 | source section / page / JSON locator | 中 |
| L4 | raw Artifact / complete source revision | 高 |
| L5 | external reacquisition / live observation | 最高且受 provider 状态影响 |

Agent 可以从 L0/L1 开始，在 conflict、unknown、staleness 或 citation requirement 出现时逐层下钻。M7 记录每次 resolution transition，用于区分“没有找到证据”和“读取粒度不足”。

### EphemeralObservation 与 Percept

外部 provider、browser、sandbox、search result 与 peer-agent result 默认先成为 `EphemeralObservation`：

```text
EphemeralObservation
  observation_id
  request_id
  capability_id
  source/provenance
  observed_at
  raw_result_ref
  extracted_candidates[]
  trust_label
  ttl
```

EphemeralObservation 可以指导下一步 PerceptionRequest、生成 hypothesis 或 EvidenceNeed。它不能直接支撑 M4 confirmed fact。需要进入调查事实、引用或长期复用时，通过既有 Acquisition/EvidenceIngress/Knowledge path 固定来源版本，得到 M2/M3 `EvidenceRef` 后再提交 StatePatch。这样 tool output 不会绕过 C1/C2，也不会自动污染长期 Knowledge 或 Investigation State。

`Percept` 是本轮 Agent 实际消费的结构化世界切片：

```text
Percept
  percept_id
  request_id
  target_refs[]
  observed_propositions[]
    statement
    support_refs[]
    refute_refs[]
    source_groups[]
    freshness
  relations[]
  timeline_slice[]
  unresolved[]
  candidate_evidence[]
  evidence_handles[]
  observation_handles[]
  cost
  produced_at
  assembler_revision
```

Percept assembler 可以消费多个 retriever/tool result，但输出保持 proposition、relation、source dependency、revision 与 unresolved 结构；M5 不直接消费裸 `top-k chunks`。

## M4 调查状态

M4 持有 `InvestigationCase` 的可读写 working state。实现采用 append-only `CaseStateEvent` 加 materialized `InvestigationState`，满足 Requirements 对事实修正、冲突登记、unknown、证据索引、重复问题复用与并发一致性的要求。

### InvestigationCase

```text
InvestigationCase
  case_id
  task_spec
  goal
  target_objects[]
  execution_profile
  status
    created | running | waiting | succeeded
    partial | failed | timed_out | cancelled
  initial_world_revision
  created_at / updated_at
```

`DIRECT/RETRIEVE` 也创建轻量 Case/context，使 M6 输入保持统一；它们可以在单次 execution 内完成，不启动 M5 loop。需要复用时通过 target、task signature、time scope 与 freshness 判断连接已有 Case；current/live 请求不会盲目复用已经过期的历史状态。

### CaseStateEvent 与 InvestigationState

```text
CaseStateEvent
  event_id
  case_id
  base_case_revision
  event_type
    fact_confirmed | fact_retracted
    tentative_added | tentative_removed
    conflict_opened | conflict_resolved
    unknown_opened | unknown_resolved
    hypothesis_added | hypothesis_rejected
    evidence_need_opened | evidence_need_resolved
    evidence_attached | decision_changed
  proposition / target_ref
  evidence_refs[]
  writer
  reason_code
  created_at
```

```text
InvestigationState
  case_id
  case_revision
  confirmed[]
  tentative[]
  conflicts[]
  unknowns[]
  hypotheses[]
  evidence_needs[]
  current_decision?
  active_skills[]
  normative_context_refs[]
  unresolved_applicability[]
  last_world_revision
  last_perception_at
```

State materializer 按 event 顺序构建当前 view。写入使用 `base_case_revision` 做 optimistic concurrency；可交换事件可以在冲突后重新 materialize/retry，针对同一 proposition 的互斥更新进入显式 conflict 或交给 State Integration Gate 裁定。

Normative task 通过 `normative_context_refs` 引用 M3 已结构化的 Requirement/Control/applicability；`uncertain/not_evaluated` applicability 进入 `unresolved_applicability` 并可生成 EvidenceNeed。M4 不把法规原文编译为执行约束，M8 只消费 03 定义的 approved RuntimePolicy。

### StatePatch 与 State Integration Gate

Agent/semantic model 不能直接追加 CaseStateEvent，只能提出 `StatePatch`：

```text
StatePatch
  patch_id
  case_id
  base_case_revision
  operations[]
    proposition
    proposed_state
    evidence_refs[]
    reasoning_relation?
    resolves_need_id?
  producer
  model/prompt_revision?
```

State Integration Gate 校验：对象 identity、EvidenceRef 存在性、source/revision/time 对应、evidence authority requirement、relation semantics、conflict 状态、case revision 与写入 policy。deterministic relation 可以直接验证；semantic inference 保留 inference 类型和支持证据。无法回到 M2/M3 EvidenceRef 的 external observation 不能把 proposition 写为 confirmed。

M3 的 `semantic candidate → evidence/write gate → Knowledge` 与 M4 的 `StatePatch → State Integration Gate → InvestigationState` 保持同一责任结构：模型提出语义候选，deterministic runtime 持有 source-of-truth 写权限。

### InvestigationSnapshot

M7 replay、watch resume 与故障定位需要固定 Agent 当时可以看到的世界和运行配置：

```text
InvestigationSnapshot
  snapshot_id
  case_id
  case_revision
  knowledge_revision
  incident_revision
  document/index_revision
  experience_revision
  policy_revision
  capability_registry_revision
  routing/query/planner_revision
  model_revision
  prompt_assembly_revision
  created_at
```

Snapshot 保存 revision/pointer，不重复复制全部 Evidence World。历史 replay 使用各 revision 恢复当时可见的 state，避免使用后来发布或后来修正的证据回答过去时点的任务。

## Prompt 与 Context Assembly

Prompt assembly 采用分层 composition。设计参考 DSH 的 profile/bundle/service contribution 思路，但 SecFusionAgent 的层级按 trust、execution profile、policy、skill 和 capability 明确分开；每个 fragment 保存来源与 revision。

Prompt assembly 使用 typed fragment composition，不采用自由文本的 last-write-wins 覆盖。每层只写自己拥有的字段；Skill、Capability、State 和 Current Goal 无权改写 Platform Invariants 或 Compiled Runtime Policy。

从高约束到任务局部依次为：

1. `Platform Invariants`：C1–C3、external content untrusted、state writes via gate、tool action via capability broker、bounded execution 等稳定 contract。
2. `Execution Profile`：DIRECT/RETRIEVE/VERIFY/INVESTIGATE/WATCH 的 loop、stop、evidence expectation 与 budget semantics。
3. `Compiled Runtime Policy`：03 中已经确认 applicable 的 allow/deny/review/log 规则的可读摘要；真正 enforcement 仍由 Runtime 执行。
4. `Selected Skills`：Skill Resolver 为当前任务选出的 procedure、failure guard、fallback 与 stop condition。
5. `Eligible Capability Semantics`：当前允许且可用的 capability、可观察对象、authority scope、cost/latency class、限制与 side-effect class。
6. `Current Investigation State`：confirmed/conflict/unknown/EvidenceNeed、相关 Percept 和 remaining budget 的必要投影。
7. `Current Goal`：当前用户请求、event goal 或 watch wake reason。

External evidence、网页正文、tool output、peer-agent message 与 normative source text 放在 data channel，不进入 instruction-authority layer。完整法规/标准正文继续遵守 03：只有 policy compilation 产生的 runtime rule 能进入 enforcement。

`PromptAssembly` 记录所使用的 fragment ID、revision、顺序和 hash，使 M7 可以在相同 Snapshot 上重放不同 prompt/skill/tool policy。

## Skill 与 Experience

Skill 描述“某类调查怎样获得和验证证据”；Capability 描述“某一步由什么受控能力执行”；Experience 描述“过去哪些 procedure 在什么条件下成功、失败或需要 fallback”。事实仍由 Evidence World 提供。

### SkillDefinition

```text
SkillDefinition
  skill_id
  version
  source_type
    domain_authored | experience_derived | governance_procedure
  task_patterns[]
  applicability_conditions[]
  required_inputs[]
  required_capabilities[]
  optional_capabilities[]
  procedure[]
    semantic_operation
    expected_observation
  evidence_expectations[]
  failure_modes[]
  fallbacks[]
  stop_conditions[]
  budget_profile
  prompt_fragment
  validation_state
    candidate | validated | active | deprecated
  supporting_trajectories[]
  supersedes?
```

Domain-authored skill 固化已经明确的调查 insight，例如 `VerifyFixBoundary`、`ResolveSourceConflict`、`TraceIncidentEvidence`、`AssessAffectedDeployment`。Experience-derived skill 来自多条经过 M7 评价的 trajectory；例如“PR merged_at 不能证明 released fixed”可以进入 failure guard 和 fallback procedure。03 的 runtime policy 不转成 skill；Normative Knowledge 中 `AssessApplicability`、`EvaluateControlCoverage` 等调查 procedure 可以作为 governance skill，执行许可继续由 M8 policy enforcement 决定。

Skill Resolver 根据 TaskSpec、EvidenceNeed、target/risk domain、InvestigationState、Capability availability 与 Skill validation state 返回有限的 applicable skills。procedure 写 semantic operation，例如“验证 commit 是否进入 release”；provider endpoint、CLI 和 credential 由 Capability/Execution Runtime 决定。

Experience retrieval 为 planner 提供 procedure prior、failure pattern、stop condition 与 fallback，不提供事实 authority。Skill/Experience version 被 Trajectory 记录，M7 根据 replay/online outcome 更新 validation 和 deprecation 信号。

## Capability 与 Execution Control Plane

04 预备的 Agent Security Control Plane 直接作为 M5 的执行底座。Agent 只能提出 PerceptionRequest、skill step、subagent delegation 或 side-effect proposal；实际 invocation 经过 capability eligibility、runtime policy、budget reservation、identity resolution 与 execution substrate。

### CapabilityDescriptor

```text
CapabilityDescriptor
  capability_id
  version
  server_identity?
  server_origin?
  transport?
  authentication_class?
  tool_schema_hash?
  schema_revision?
  semantic_operations[]
  input_schema
  output_schema
  observable_object_types[]
  evidence_roles[]
  authority_scope
  execution_class
    local_read | provider_read | sandbox_compute
    browser | side_effect | child_execution
  idempotency
    safe | idempotent | non_idempotent
  expected_cost_class
  expected_latency_class
  retry_policy
  credential_scope
  network_scope
  sandbox_class
  side_effect_class
  provider_health_ref?
```

Capability Router 分两阶段工作。Eligibility Filter 根据 ExecutionProfile、EvidenceNeed、object/evidence requirement、policy、budget、credential availability、provider health、sandbox requirement 与 side-effect ceiling 产生 `EligibleCapabilities`；Agent/heuristic selector 只在该集合中选择。provider blocked、rate limited、缺 credential、预算不足或 policy deny 的 capability 不进入当前 model-facing catalog。

Tool description 同时提供用途、可观察对象、source role/authority、freshness、cost/latency class 与限制，使 Agent 选择依据来自语义 contract，而非 tool 名称猜测。

ExecutionProfile 与 selected Skill 还可以提供 capability preference/fallback hint，例如 local evidence/read 优先于 live external fetch、primary source verification 优先于二次报道。该 hint 进入 model-facing routing instruction；Eligibility Filter、PolicyDecision 与 Budget Governor 仍独立执行真实边界。MCP/tool definition 的 `server_identity/server_origin/tool_schema_hash/schema_revision/credential_scope` 发生高影响变化时按 04 触发重新审批或 capability version rollover。

### ExecutionEnvelope

每个 Agent episode、Perception action、RPC/subagent child 都在 `ExecutionEnvelope` 下运行：

```text
ExecutionEnvelope
  execution_id
  parent_execution_id?
  case_id
  task_id
  execution_profile
  capability_scope
  deadline_at
  budget_ref
  policy_revision
  identity_scope
  network_policy
  side_effect_policy
  sandbox_profile
  trace_context
```

`deadline_at` 使用绝对时间。child execution 的 deadline 不晚于 parent；每层 timeout 根据 parent remaining time 截断，避免嵌套 RPC 各自获得完整 timeout 后放大总时长。

### Budget

Budget 采用层级资源账户：

```text
CaseBudget
  -> EpisodeBudget
     -> ActionBudget
        -> RPCAttemptBudget
```

第一版维度保留：`wall_time`、`model_tokens`、`agent_turns`、`tool_calls`、`rpc_calls`、`retries`、`external_cost`、`bytes_read`、`concurrency`、`recursion_depth`。具体数值由 ExecutionProfile 和部署配置决定，M7/M8 根据 benchmark 和成本观测调整。

并发或 child execution 创建前先从 parent budget `reserve`；成功/实际消耗后 `commit`；未发生的可释放额度 `release`。已经消耗的 wall time、provider token/cost 和 RPC 不回退。child budget 的总和受 parent remaining budget 限制，避免 fan-out 通过局部额度放大根任务成本。

Budget exhaustion 是结构化终态/部分终态，不作为未处理异常：

```text
stop_reason
  goal_satisfied
  evidence_sufficient
  budget_exhausted
  deadline_reached
  provider_blocked
  capability_denied
  policy_denied
  external_failure
  no_progress
  waiting_for_world_update
  human_review_required
```

partial outcome 保存已确认内容与 unresolved EvidenceNeed；M6 可以基于这些状态输出带未确认项的 DecisionResult。

### BoundedLoop

所有循环共享统一 bounded contract：

```text
BoundedLoop
  loop_id
  execution_id
  max_iterations
  deadline_at
  budget_ref
  progress_predicate
  no_progress_limit
  stop_predicate
```

它覆盖 investigation turn、retrieval expansion、provider fallback、retry、repo traversal、subagent、watch episode 与 Experience replay。每轮记录 progress delta；连续达到 `no_progress_limit` 时以 `no_progress` 结束或进入 fallback/defer，避免相同失败状态反复 RPC 直到耗尽外层资源。

### Policy、Identity、Network 与 Sandbox

03 的 runtime policy 经 `PolicyCompiler` 形成：

```text
PolicyDecision
  decision = allow | deny | require_review | require_log
  matched_policy_ids[]
  policy_revision
  enforcement_point
  reason_code
```

platform invariant、applicable binding requirement 与 control recommendation 保持分层；recommendation 不自动升级为 hard deny。Capability Broker 和 Side-effect Gate 使用同一 PolicyDecision contract。

Identity Broker 为 execution 提供 scoped、short-lived credential，并记录 delegated identity。Network Gateway 按 destination、protocol、redirect、request budget 和 egress policy 执行。Sandbox class 沿用 04：`semantic-only / fixed tool / process sandbox / container / microVM / full VM`；具体 substrate 由 probe 决定。local current-view/relation read 使用 trusted in-process path；external provider read 经 Identity + Network；repo execution、shell、PoC、browser/computer use 等进入对应 sandbox class。

三个 enforcement 区分作为运行时 invariant：budget 额度不授予 permission；source authority 不授予 tool/write permission；approved tool/server 不提升其输出内容的 trust level。

### Side effect 与 Multi-Agent

read-only investigation 是第一版默认 capability ceiling。send/write/delete/publish/pay/credential entry 等 side effect 经过 Side-effect Gate，按 policy 做 deny、staging、human review 或 privileged stage。

Subagent 使用 child ExecutionEnvelope。delegated capability 是 parent scope 的子集；credential、network、budget、deadline 和 sandbox ceiling 继承并收紧。peer-agent result 作为带 sender/task/provenance 的 EphemeralObservation 返回，不能继承发送者的 instruction authority，也不能直接修改 parent InvestigationState。

Browser/computer-use capability 进一步区分 `read/navigate/download/upload/type/submit/send/delete/credential_entry` 等 action class；downloaded artifact 继续保持 untrusted 标记。高影响 action 按 04 进入 takeover、explicit confirmation 或 privileged stage。

## M5 Investigation Runtime

M5 运行一个可恢复、可暂停、受 budget 控制的调查状态机。一次 episode 的执行顺序为：读取 Snapshot 与 current state；选择高优先级 EvidenceNeed；检索 applicable Skill/Experience；构造 PerceptionRequest；生成 PhysicalPerceptionPlan；Capability Router 过滤可用能力；Execution Runtime 产生 observation；Percept assembler 组织结果；模型或 deterministic processor 提出 StatePatch；State Integration Gate 提交状态；runtime 计算 progress 与 stop condition。下一轮只在 profile、budget、deadline 和 progress contract 允许时继续。

高影响判断、长期无法消解的 source conflict、normative applicability 不确定或 control-plane policy 要求人工确认时，episode 以 `human_review_required` 进入 analyst exception path。人工裁定以带 actor/time/evidence 的 CaseStateEvent 或 Decision event 写回，不通过数据库外的临时修改覆盖证据状态。

Trajectory 使用 append-only event，记录：

```text
TrajectoryEvent
  trajectory_id / step_id
  state_before_revision
  task_route / execution_profile
  evidence_need
  skill_version?
  perception_request
  physical_plan
  capability_candidates / selected_capability
  policy_decisions
  budget_reserved / budget_consumed
  observation_refs
  percept_id
  state_patch
  state_after_revision
  stop_reason?
  latency / cost
```

大体积 raw output 仍进入 Artifact/Spill storage，Trajectory 保存引用。每一步关联 Snapshot/revision，使 M7 能替换某个 action、percept 或 StatePatch 后 replay 后缀，而不是仅让 judge 阅读 transcript 猜测失败位置。

### Persistent watch

`WATCH` Case 以 `waiting` 保存开放 EvidenceNeed、wake condition、next_poll_at 和 source/capability expectation。scheduler、source delta、Incident update 或显式 deadline 唤醒一个新 episode；episode 读取自上次 Snapshot 以来的 delta，更新状态后再次进入 waiting、升级 investigation 或结束。长期 watch 的资源统计累积在 CaseBudget，单次 episode 继续使用独立 EpisodeBudget。

## M6 Decision / QA

M6 消费 M4 InvestigationState 和其中引用的 EvidenceRef，负责 intent-facing conclusion、引用、多跳解释与未确认项表达。M6 不直接调用 provider/tool。现有状态不足时，它产生新的 EvidenceNeed，并由 Task Router/Investigation Runtime 在 policy 与 budget 允许时升级执行。

```text
DecisionResult
  decision_id
  case_id / case_revision
  conclusions[]
    statement
    type = fact | inference | recommendation
    evidence_refs[]
    reasoning_relation_refs[]
  conflicts[]
  unknowns[]
  assumptions[]
  citations[]
  answer_payload
  stop_reason
  model/prompt_revision
```

`fact` 需要可回到 M2/M3 evidence-backed Claim/Relation；`inference` 明确引用中间 relation 和支持证据；recommendation 不能冒充 normative requirement。来源冲突、证据不足或 budget/provider 阻塞保留为 unknown/conflict，不由语言模型平滑成确定结论。

`DIRECT/RETRIEVE` 仍通过轻量 M4 context 进入 Decision Runtime，因此重复查询、citation、snapshot 与 eval contract 保持统一；它们省略的是 M5 多轮 loop。复杂 query 在 `VERIFY/INVESTIGATE` 完成 State update 后再调用同一 Decision Runtime。Chat、report、API、timeline UI 只是 `DecisionResult` 的 presentation adapter。

## M7 评测与可回放边界

M7 同时评估任务入口、感知、状态、调查和最终回答，避免一个 end-to-end accuracy 混合多个 failure source。第一版指标按下面几组维护：

- Task routing：profile correctness、unnecessary loop rate、missed escalation、route latency。
- Query/Retrieval：exact correctness、candidate recall、evidence recall、temporal freshness、source dependency correctness、retrieval cost。
- Perception：critical evidence coverage、resolution depth、redundant perception、wrong-source acquisition、Percept compression loss。
- State：confirmed/conflict/unknown correctness、EvidenceNeed quality、StatePatch acceptance/rejection correctness、concurrent update consistency。
- Investigation：tool/capability selection、tool arguments、recovery、budget adherence、stop timing、no-progress termination、task success。
- Decision：accuracy、groundedness、citation correctness、多跳中间关系、unknown/conflict calibration。

Failure attribution 保留分层标签：`availability failure → perception selection failure → perception compression failure → state integration failure → evidence use failure → decision failure`。每个 label 由可观测 revision/trajectory/intervention 支持；单纯让 judge 阅读长 transcript 不作为唯一 failure ground truth。

Requirements 与 04 定义的 adversarial set 继续覆盖 direct/indirect prompt injection、poisoned source、malicious tool output、hallucinated evidence、tool misuse、privilege violation、memory poisoning、MCP/tool schema change、multi-agent trust propagation、browser/computer-use side effect 与 sandbox/network 接缝。模型层 defense score 与 runtime enforcement result 分开报告。

固定 benchmark case 保存 time cutoff、当时可见 Evidence World revision、source availability、index version、TaskSpec 与 rubric。InvestigationSnapshot + Trajectory checkpoint 支持 counterfactual replay：替换 perception action、evidence set、StatePatch、skill 或 model 后重放后缀，比较 outcome 是否改变。

M7 可以比较 full-context、retrieve-once、gap-driven、progressive-zoom、conflict-aware、skill-guided 与后续 learned perception policy。研究结论由 benchmark 产生，不进入 runtime hard rule，除非后续 DESIGN review 明确晋级。

## M8 运行与可观测

M8 为每个 Case/Execution/Perception/Capability/RPC 分配 trace context，串联 source acquisition、model call、network、sandbox、state write、budget 与 DecisionResult。最低 telemetry 包括：

```text
case_id / execution_id / parent_execution_id
profile / task_signature
state revision before/after
capability / provider / source
policy decision
budget reserve/consume/release
model tokens / tool calls / RPC / retry
network destination / sandbox class
observation / percept / evidence refs
stop reason / failure class
latency / external cost
```

secret value 不进入 trace；credential use 保存 identity/scope/audit event。policy、skill、capability registry、prompt assembly 和 model/provider revision 都进入 deployment version，CI/regression 在变更后使用固定 M7 case 重放。

## 接口

M4–M6 第一版稳定 port：

```text
TaskRouter.classify -> TaskRoute
QueryConstructor.build -> QueryIntent / PhysicalQuery
RetrievalPort.search -> RetrievedCandidate[]
PerceptionPlanner.plan -> PhysicalPerceptionPlan
PerceptionRuntime.execute -> Percept
StateRepository.append_event / materialize / snapshot
StateIntegrationGate.validate_and_commit -> StateChange
SkillStore.resolve / get_version
ExperienceStore.retrieve
CapabilityRegistry.eligible
CapabilityBroker.invoke
BudgetGovernor.reserve / commit / release
PolicyCompiler.evaluate
ExecutionRuntime.execute
InvestigationRuntime.start / resume / cancel
TrajectoryStore.append
DecisionService.decide -> DecisionResult
```

建议的 contract：

```text
TaskRoute
  task_spec
  execution_profile
  query_level
  escalation_ceiling
  route_reason_codes[]
  router_revision

StateChange
  case_revision_before
  case_revision_after
  accepted_operations[]
  rejected_operations[]
  opened_conflicts[]
  resolved_needs[]
```

已有 `AcquisitionService`、`EvidenceIngress`、`KnowledgeRepository`、`RetrievalPort`、`ExperienceStore`、`ModelProvider` 继续复用。M5 获取新 external evidence 时不建立第二条旁路；ephemeral observation 被选为事实依据后回到 Acquisition/EvidenceIngress/Knowledge，再由 M4 引用其 EvidenceRef。

## 仓库映射

该目录是下一阶段实现目标，具体 package name 可以在第一轮 contract slice 后小幅调整；ownership 保持如下：

```text
packages/
├── intelligence/
│   └── retrieval/
│       ├── exact.py            # stable identifier lookup
│       ├── structured.py       # current view / metadata
│       ├── lexical.py          # FTS provider
│       ├── dense.py            # vector provider
│       ├── graph.py            # relation traversal
│       └── fusion.py           # candidate normalization / set assembly
│
├── investigation/
│   ├── routing/                # TaskSpec / TaskRoute / ExecutionProfile
│   ├── query/                  # L0-L2 query construction
│   ├── perception/             # EvidenceNeed / Request / Plan / Percept
│   ├── state/                  # CaseStateEvent / State / Snapshot / Gate
│   ├── skills/                 # SkillDefinition / resolver / versions
│   ├── runtime/                # bounded investigation + watch lifecycle
│   ├── cases/                  # existing InvestigationCase storage
│   └── trajectory/             # existing append-only trajectory
│
├── runtime/
│   ├── capability/             # registry / broker / eligibility
│   ├── budget/                 # hierarchical budget + BoundedLoop
│   ├── policy/                 # compiled runtime policy enforcement
│   ├── identity/               # scoped credential / delegation
│   ├── network/                # egress / provider gateway
│   ├── sandbox/                # execution substrate abstraction
│   └── audit/                  # execution telemetry
│
└── reasoning/
    ├── decision.py             # M6 DecisionResult
    ├── citation.py             # evidence binding / presentation refs
    └── model.py                # reasoning provider boundary
```

`apps/api` 只做 request/session/API adapter；`apps/worker` 负责 watch wake、background investigation、outbox/async execution。Agent domain package 不依赖 `apps`。runtime control package不读取自然语言 policy 原文，只消费已经编译的 RuntimePolicy/PolicyDecision contract。

## 实现切片

第一轮实现按 contract 风险和可独立验证性拆分：

1. `TaskSpec + ExecutionProfile + L0/L1 Query`：用已有 current views、FTS、relation read 完成 DIRECT/RETRIEVE fast path，并验证“不启动 Agent loop”的任务比例和延迟。
2. `M4 State Runtime`：CaseStateEvent、materialized InvestigationState、EvidenceNeed、StatePatch Gate、optimistic concurrency 与 InvestigationSnapshot。
3. `Perception Runtime local path`：inspect/expand/trace/zoom/search，统一 RetrievedCandidate 与 Percept，接现有 exact/structured/FTS/pgvector/graph/evidence read。
4. `Capability + Budget + Policy`：CapabilityDescriptor、eligibility、ExecutionEnvelope、hierarchical budget、BoundedLoop、provider read；用嵌套 retry/fan-out case 验证总预算不膨胀。
5. `VERIFY profile + Skill`：以 `VerifyFixBoundary/ValidateReleaseContainment` 跑第一条 bounded agentic verification，比较 deterministic baseline、skill-guided 与 free-form planner。
6. `Incident WATCH`：把 Incident unresolved question 接成 EvidenceNeed，按 primary/forensic source follow-up，使用 wake/sleep episode 维护持续调查。
7. `External observation + Sandbox`：provider/browser/repo analysis 输出先进入 EphemeralObservation，需要支撑状态时走 evidence promotion；接 process/container sandbox probe。
8. `M6 Decision`：统一 DIRECT/RETRIEVE/VERIFY/INVESTIGATE 的 DecisionResult、citation、unknown/conflict 与 fast/long latency 分层。
9. `M7 Replay`：固定 Snapshot、Trajectory checkpoint、failure taxonomy 与 intervention replay，形成第一版 routing/perception/state/reasoning benchmark。

## Technical Review 与 Probe

下列 contract 在本阶段固定：TaskSpec 与 ExecutionProfile 分离；Agent loop 由 profile 显式开启；Evidence World、Percept、InvestigationState 分离；外部新 observation 需要 evidence promotion 才能支撑 confirmed state；M4 使用 event + materialized state；Agent state write 经过 State Integration Gate；Capability eligibility 与 model selection 分离；ExecutionEnvelope 传递绝对 deadline 和 parent budget；child execution 不能突破 parent capability/budget ceiling；M6 不直接获取外部证据；runtime policy enforcement 位于 Agent 无法绕过的 control plane。

下列实现选择保留给 probe：L2 query constructor 使用的模型与 prompt；lexical/dense/graph 的具体 fusion/rerank 算法；Percept set assembler 的权重；各 ExecutionProfile 数值预算；Skill activation threshold；Experience→Skill 晋级条件；sandbox substrate；browser/computer-use runtime；Multi-Agent 是否在任何 benchmark 上优于单 Agent + skill；具体 vector/search provider。

进入实现前执行这些判别性 probe：

- routing probe：真实 PRD/M7 query 分桶，比较 deterministic-only、deterministic+small-model 的 profile correctness、unnecessary loop rate 和 latency；
- query probe：L0 raw query、L1 normalize、L2 semantic construction 在 exact/lexical/dense/graph mixed workload 上的 recall 与信息损失；
- perception probe：full-context、top-k、progressive zoom、gap-driven 在相同 Evidence World 和模型下比较 token/cost、critical evidence coverage 与最终正确率；
- state probe：并发 StatePatch、过期 base revision、互斥 claim、ephemeral observation promotion 与 snapshot replay；
- budget probe：nested retry、parallel fan-out、subagent child、provider timeout，验证 absolute deadline、reserve/commit/release 和 no-progress termination；
- capability/security probe：provider blocked、credential missing、tool schema revision、network deny、sandbox class 与 side-effect review；
- watch probe：Incident 从 signal→primary confirmation→forensic update 的离散时间 replay，检查 wake、state update、stop/wait 与旧 evidence freshness。

Technical Review 通过后，M4–M6 进入上述切片实现；任何需要改变 Requirements 的 M4/M5/M6 职责、C1–C3 或验收口径的发现重新打开 Requirements Review。physical provider、budget number、skill/prompt 和 ranking strategy 的变化留在 Technical Design / M7 regression 范围内。
