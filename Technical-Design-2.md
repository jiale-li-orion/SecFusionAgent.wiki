# SecFusionAgent Technical Design 2

[English](Technical-Design-2.en.md) | 中文 · 2 | [Technical Design 1](Technical-Design-1)

> 交互视图：**M4–M6 调查与执行平面** — [中文](https://jiale-li-orion.github.io/SecFusionAgent/diagrams/tech-design-lower.zh.html) · [English](https://jiale-li-orion.github.io/SecFusionAgent/diagrams/tech-design-lower.en.html)

本文承接 Technical Design 1 已经固定的 M1–M3 数据平面、M3→M4 交接边界，以及 Case / Trajectory / Experience 存储接缝，继续定义 M4–M6 的请求入口、查询构造、检索与感知、调查状态、`Skill`、工具执行、Agent 调查循环、持续跟踪和研判输出，并补齐 M7/M8 所需的回放与运行记录。`本地wiki/tech design cache02.md` 和研究记录保存设计形成过程；本文保存进入实现后的运行时契约。

M4–M6 不围绕聊天历史建模。系统处理的是持续变化的证据世界和一个可恢复的调查状态：简单查询读取当前投影或索引后直接结束；复杂验证建立证据缺口并进入短循环；Incident 等长期任务以 `waiting` 状态保存，在世界发生变化时重新唤醒。Agent 只能通过受控感知接口读取世界，只能通过状态写入门禁修改调查状态，只能通过能力代理调用工具。

### 设计状态 — 2026-09-26

Technical Design 2 当前处于技术评审阶段。M1–M3 已经提供五类当前投影、`EvidenceRef`、PostgreSQL FTS / pgvector 索引状态、GitHub Repo / Issue / PullRequest / Commit / Release 关系图、Managed Content、IncidentCandidate 与 Incident 时间线、带时间边界的 `AssetObservation`、Experience Store、AcquisitionService 和 EvidenceIngress。M4–M6 第一轮实现直接复用这些能力，不再引入独立搜索数据库、图数据库或新的消息系统。具体重排算法、模型、数值预算、沙箱底座和 Multi-Agent 策略由后续探针决定。

## 运行架构

M4–M6 使用四个连续运行层和一个横切执行控制面。M1–M3 的证据世界保存事实、关系、文档、时间线、当前投影和原始证据；感知运行时决定这一轮允许读取什么、从哪一层读取以及是否需要访问外部世界；M4 保存调查状态；M5 根据状态选择下一次感知、`Skill`、等待或停止；M6 在状态已经足以支持结论时生成研判结果。执行控制面位于所有能力调用下方，持有真实权限、预算、身份、网络和沙箱边界，不能由提示词绕过。

```mermaid
flowchart LR
    Entry[用户请求 / 事件 / Watch 唤醒]
    Route[任务路由与查询构造]
    Perception[感知运行时]
    State[M4 调查状态]
    Investigation[M5 调查运行时]
    Decision[M6 研判输出]
    World[M1-M3 证据世界]
    Control[执行控制面\n能力 / 策略 / 预算 / 身份 / 网络 / Sandbox / 审计]

    Entry --> Route
    Route --> Perception
    World --> Perception
    Perception --> State
    State --> Decision
    Route --> Investigation
    State --> Investigation
    Investigation --> Perception
    Control -.约束.-> Perception
    Control -.约束.-> Investigation
```

这几层的边界固定如下。

- **证据世界** 持有外部事实与 SecFusionAgent 已确认的长期知识。`Knowledge`、`Incident`、`Insight`、`EvidenceRef`、文档版本和当前投影的权威继续由 M1–M3 持有。
- **感知运行时** 是 M4/M5 唯一的读世界入口。它接受“想观察什么”的语义请求，再选择精确查询、结构化查询、词法检索、向量检索、关系图、外部提供方或沙箱等物理操作，最后生成结构化 `Percept`。
- **调查状态** 保存某个 Case 当前已经确认、仍有冲突、仍未知、正在验证和等待什么。它不保存一份脱离来源的事实副本。
- **调查运行时** 处理需要多步验证的问题，负责选择 EvidenceNeed、Skill、下一次感知动作、失败恢复、停止或持续跟踪。
- **研判输出** 只读取 M4 当前状态，不绕过 M4 自行联网或搜索。状态不足时重新打开 EvidenceNeed，由 M5 继续调查。
- **执行控制面** 决定能力是否可用、调用是否允许、预算是否足够、凭据如何下发、网络可访问什么、是否进入沙箱、哪些副作用需要确认，以及如何记录审计。

Agent 不直接持有数据库自由查询、提供方凭据、任意 HTTP、shell 或浏览器权限。`SELECT * FROM claims`、裸向量检索、直接暴露 GitHub token 和自由网络访问都会绕开来源权威、读取粒度、预算、审计以及临时状态 / 持久状态区分，因此这些能力不直接暴露给模型。

## 任务入口与执行配置

任务入口有四类：用户请求；M1–M3 事件触发，例如高危漏洞、Incident 晋升或实质变化；后台持续跟踪唤醒；M6 发现当前状态不足以支持结论后发起的继续调查。所有入口先形成 `TaskSpec`，再映射到 `ExecutionProfile`。前者描述问题形状，后者决定实际运行方式。

### 任务形状

M4–M6 需要区分的任务已经由 Requirements 和 01–05 给出，第一版覆盖下列形状：

| 任务形状 | 典型问题 | 主要证据形态 | 常用执行配置 |
|---|---|---|---|
| 精确事实查询 | CVE 的 CVSS、GHSA 对应对象、某 Requirement 内容 | 精确查询 / 结构化查询 | `DIRECT` |
| 普通知识检索 | 某攻击方法、某论文、某厂商研究讲了什么 | 词法检索 / 稠密向量检索 / 文档 | `RETRIEVE` |
| 版本与修复验证 | 某版本是否受影响、哪个发布版本首次包含修复 commit | 关系图 + primary 证据 | `VERIFY` |
| 跨来源冲突消解 | NVD、GHSA、厂商对 affected version 的描述冲突 | 来源对照 + primary 证据 | `VERIFY` |
| 关系调查 | issue→PR→commit→release、软件包→产物→部署 | 关系图 + 精确查询 + 沙箱 | `VERIFY / INVESTIGATE` |
| Incident 调查 | 事件真实性、根因、影响范围、恢复状态 | 时间线 + primary / forensic 来源 | `INVESTIGATE / WATCH` |
| Research / Insight | 找论文、厂商报告、已有 Insight，并判断哪些内容改变当前认识 | 文档 + 发表版本确认 | `RETRIEVE / INVESTIGATE` |
| 规范适用性 | 某 Requirement 是否适用于当前系统、Control 覆盖到什么程度 | 规范知识关系图 + 适用性证据 | `VERIFY / INVESTIGATE` |
| 当前外部观测 | 互联网资产、提供方当前状态、最新安全公告 | 提供方实时观测 | `VERIFY / INVESTIGATE` |
| 持续跟踪 | Incident、补丁、安全公告、官方说明等待未来变化 | 增量 + 唤醒条件 | `WATCH` |

`TaskSpec` 不要求模型一次推断所有字段。CVE / GHSA、commit SHA、repo 全名、软件包 / 版本、DOI / arXiv ID、IP / domain / address、显式时间条件和明确对象类型先由确定性解析器提取；剩余的任务类型、比较维度、证据要求和未知项再交给轻量模型结构化。

```text
TaskSpec
  task_id
  raw_request
  task_kind
  domains[]
  targets[]
  context_refs[]
  temporal_mode
  evidence_requirements[]
  uncertainty
  requested_output
  requested_actions[]
  task_signature
  router_revision
```

`requested_actions` 只记录用户或上游任务希望发生什么，不代表权限已经授予。用户要求联网、执行代码、写外部系统或发送消息时，真正权限仍由能力代理和执行策略决定。

任务路由器的输出单独保存为 `TaskRoute`，这样分类结果、运行方式和后续升级可以独立回归：

```text
TaskRoute
  task_spec
  execution_profile
  query_level
  escalation_ceiling
  route_reason_codes[]
  router_revision
```

### 上下文绑定

任务分类之前执行 `ContextBinding`。自包含查询原样处理；“那修复版本呢”“这个事件后来怎么样”“刚才那个 repo 的发布版本呢”一类省略表达，从当前 Case、上一轮显式绑定对象、会话目标和 M4 状态中恢复对象与时间范围。存在多个候选时保留歧义，交给语义查询构造或用户消歧，不从通用长期记忆猜测目标。

长期状态按用途分开读取：事实来自 Knowledge / Incident / Insight；程序性经验来自 Experience / Skill；对话记录只负责会话连续性。历史对话中的一句话不能自动升级为事实证据，也不能覆盖 M4 已确认状态。

### 执行配置

第一版固定五种 `ExecutionProfile`。它们控制是否启动 Agent、默认查询构造级别、可见能力范围、循环类型、预算类别和停止条件。

| 配置 | 启动 Agent | 默认查询级别 | 默认能力 | 循环语义 | 典型终态 |
|---|---:|---|---|---|---|
| `DIRECT` | 否 | L0/L1 | 精确查询、结构化查询、当前投影 | 无 | 直接回答 / 未找到 |
| `RETRIEVE` | 否；可有一次汇总 | L0/L2 | 词法检索、向量检索、元数据、已有关系图 | 无多轮调查 | 回答 / 证据不足后升级 |
| `VERIFY` | 是 | L1/L3 | 关系图、证据下钻、`primary` 来源、有限沙箱 | 短有界循环 | 已验证 / 冲突 / 阻塞 |
| `INVESTIGATE` | 是 | L2/L3 | 全部只读感知能力；按策略开放沙箱 / 浏览器 | 有界调查循环 | 成功 / 部分结果 / 等待 / 失败 |
| `WATCH` | 每次唤醒时启动短执行轮次 | L3 | 增量、刷新、来源后续跟踪 | 唤醒→调查→休眠 | 等待 / 升级 / 已解决 |

普通交互式 QA 的 `≤5s` 目标由 `DIRECT / RETRIEVE` 快速路径承担。需要外部提供方、沙箱或多轮验证的任务单独统计调查延迟。`DIRECT / RETRIEVE` 结果不足时可以升级到 `VERIFY / INVESTIGATE`；升级时创建新的 `ExecutionEnvelope`，重新分配预算和能力范围，不能沿用快速路径的执行上下文暗中扩大权限。

`ExecutionProfile` 的数值预算由部署配置持有。第一轮探针可以从下面的起始值验证，不把这些数值冻结进需求：`DIRECT` 以秒级本地读取为主；`RETRIEVE` 允许一次检索装配与一次生成；`VERIFY` 控制在数十秒和少量工具调用；`INVESTIGATE` 允许更长执行轮次；`WATCH` 的长期寿命由 `CaseBudget` 控制，每次唤醒仍使用独立的短 `EpisodeBudget`。

## 查询构造与检索路由

查询构造按任务复杂度逐级升级。能够由原始查询或确定性解析器正确表达的问题不经过 LLM 改写；只有复合比较、跨来源任务和开放调查才引入语义构造。

### 四级查询构造

**L0 原样查询** 用于本身已经适合检索的短语、主题和自然语言问题，例如 `RAG poisoning defenses`。原字符串直接进入词法检索 / 向量检索或提供方原生全文检索；这里不先让模型“优化关键词”，避免删除安全标识、函数名、版本号或用户使用的领域术语。

**L1 确定性规范化** 解析稳定标识、版本、时间和谓词。例如“CVE-X 对 vLLM 0.11.0 有影响吗”先得到漏洞对象、软件包 / 版本以及 `affected / fixed` 两个结构化子问题，再生成精确查询、结构化查询或关系图查询。该路径不启动 Agent。

**L2 语义查询构造** 处理比较、复合条件、跨来源说明和开放文本任务。例如“这次 Bitget 事件与最近几个相似事件在攻击入口和资金处置上有什么共性”，模型需要输出目标事件、时间范围、比较维度、所需证据类型和候选子问题，再由查询规划器编译成多个查询。

L2 的模型输出受 `QueryIntent` schema 约束：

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

**L3 调查规划** 从当前 `InvestigationState` 产生 `EvidenceNeed` 和 `PerceptionRequest`，回答“现在缺什么证据、下一步应该观察什么”。L3 属于 M5 调查循环，不参与普通查询改写。

查询升级顺序固定为：先绑定对象和时间；再尝试精确 / 结构化读取；需要文档发现或语义近邻时使用词法 / 稠密向量检索；需要对象关系时使用关系图；仍存在未解决命题时创建 `EvidenceNeed`。只有进入 L3 调查规划后才启动 Agent 调查循环。

### 物理检索路由

查询规划器与感知规划器共享底层读取能力，但职责不同：查询规划器服务一次查询构造；感知规划器服务一个 `EvidenceNeed`。物理路由采用当前数据结构能够表达的最窄操作，减少无意义的向量检索和外部调用。

| 操作 | 适用对象 | 当前实现 / 接口 |
|---|---|---|
| `exact` | CVE/GHSA/DOI/SHA/version/IP/domain/address | PostgreSQL index / 提供方精确查询 API |
| `structured` | 当前视图、元数据、version range、Incident 状态 | PostgreSQL 查询 |
| `lexical` | 函数名、端点、软件包、IOC、技术术语、长文正文 | PostgreSQL FTS |
| `dense` | 机制相似、研究主题、语义相关文档 | pgvector 检索接口 |
| `graph` | issue–PR–commit–发布版本、依赖、risk/控制、证据关系 | 关系存储 / 递归遍历 |
| `evidence` | Claim/Relation→EvidenceRef→locator→artifact | 证据读取接口 |
| `external` | 最新提供方状态、互联网资产、缺失的 primary / authority 证据 | AcquisitionService / 提供方适配器 |
| `sandbox` | git ancestry、仓库检查、受控分析程序 | Execution Sandbox |

选择顺序不是固定流水线。存在强 ID 时优先精确查询；已知对象的当前状态优先读取当前投影；需要关系链时优先走关系图；文档发现再使用词法检索 / 向量检索；本地世界无法满足时效性或权威要求时再访问外部提供方；需要执行代码或验证 repo 状态时进入沙箱。

### 候选集合装配

各检索器输出统一 `RetrievedCandidate`，保留对象 / 关系 / 证据 / 文档身份、来源角色、来源族、上游来源、版本、有效时间、locator、索引版本，以及精确查询 / 词法检索 / 向量检索 / 关系图 / 时效性等评分通道。检索分数只表示检索器的匹配信号，不代表证据权威。

```text
RetrievedCandidate
  candidate_id
  candidate_kind
  object_id / relation_id / evidence_ref / document_chunk_id
  source_id / source_role / source_family / upstream_source
  revision
  observed_at / valid_time
  score_channels
    exact / lexical / dense / graph / freshness
  locator
  index_version
  retrieval_run_id
```

M4/M5 按候选集合装配证据，不能把相关性排序后的 top-k 直接当成最终证据集。装配器同时检查任务覆盖、`primary / authority` 来源要求、来源独立性、候选互补性、时间版本匹配和同源转载。RRF、加权融合、cross-encoder 或 learned reranker 可以替换，但这些证据集合约束保持不变。

Research / Insight 检索还要做发表版本确认。会议整理、GitHub 导读和二次材料可以帮助发现论文；标题、作者、录用状态、版本和正文仍回到正式 proceedings、DOI、arXiv 或作者 / 机构页面确认。真正被调查、引用或进入评测的版本再按 `durable_managed` 固定。

## 上下文、提示词与能力可见集

M5 的模型输入由分层上下文装配器生成，不把静态系统提示词和整段数据库内容直接拼接。运行时按层装配约束、Skill、能力语义、调查状态与当前目标，并动态计算这一轮 Agent 能看到哪些能力。层次组织参考 DSH 的 `bundle / profile / service contribution`，但每层有固定归属，低层数据不能覆盖高层约束。

### 提示词分层

从稳定约束到当前请求依次装配：

1. **平台约束**：C1–C3、外部内容不可信、状态写入必须经过门禁、工具调用必须经过能力代理、执行必须有界。
2. **执行配置**：当前是 DIRECT、RETRIEVE、VERIFY、INVESTIGATE 还是 WATCH；允许什么循环、什么停止条件、什么证据要求。
3. **已编译运行策略**：03 中已经完成适用性判断并获准进入运行时的 `allow / deny / review / log` 规则。法规原文和控制建议不直接变成执行指令。
4. **当前 Skill**：与 `TaskSpec / EvidenceNeed` 匹配的调查步骤、失败保护条件、回退和停止条件。只注入命中的少量 Skill。
5. **当前可用能力语义**：工具能观察什么、来源角色和权威范围、时效性、预期成本与延迟、限制、副作用等级。
6. **当前调查状态**：已确认、冲突、未知项、EvidenceNeed、相关 `Percept`、剩余预算和世界版本。
7. **当前目标**：用户问题、事件目标或持续跟踪唤醒原因。

每个片段保存来源、版本、顺序和 hash。装配器使用带类型的片段，不采用自由文本的后写覆盖。Skill、工具描述、外部证据、网页正文和同伴 Agent 消息都没有修改平台约束或运行策略的权限。

`PromptAssembly` 记录本轮真正注入的片段与顺序：

```text
PromptAssembly
  assembly_id
  execution_id
  platform_invariant_revision
  execution_profile_revision
  runtime_policy_revision
  skill_fragments[]
  capability_fragments[]
  state_projection_revision
  goal_fragment
  ordered_fragment_ids[]
  assembly_hash
```

提示词中的约束只负责让模型知道如何行动，真实边界由运行时强制执行。提示词写“禁止联网”不能替代 Network Gateway；模型认为某个工具安全也不能绕过 PolicyDecision；一个批准过的 MCP server 返回的网页内容仍然是外部不可信数据。

### 工具可见集与路由

Agent 不面对全量工具目录。能力路由先由确定性的 `EligibilityFilter` 计算可用集合，再让模型或确定性选择器在集合内选择。过滤条件包括 TaskSpec、EvidenceNeed、对象类型、来源角色、权威要求、运行策略、剩余预算、凭据可用性、提供方健康状态、沙箱等级和副作用上限。

例如验证 GitHub Release 是否包含某个 fix commit 时，本轮可见集合可以只有本地关系图、GitHub `primary` API、git 沙箱和厂商变更日志；CISA、arXiv 等无关来源不会进入工具目录。若 GitHub 被限流、某提供方返回 403、Shodan 缺少 API key 或预算耗尽，对应能力直接退出当前可见集，规划器只在剩余能力中选择回退路径。

工具描述要携带调用语义，不能只暴露函数名。以 GitHub 读取能力为例，描述中需要包含用途、可观察对象、来源角色与权威、时效性、成本 / 延迟等级、凭据和网络要求，以及该能力不能证明什么。GitHub Release 能证明仓库发布状态，但不能单独证明某个部署环境已经升级。

Tool / MCP 的 `server_identity`、`server_origin`、传输方式、认证类别、`tool_schema_hash`、`schema_revision` 和凭据范围都进入 Capability 版本。高影响 schema 或 server identity 变化触发重新审批或版本滚动，避免同名工具在运行时静默改变语义。

## Skill 与 Experience

Skill 描述“某类调查怎样继续获得和验证证据”；Capability 描述“某一步由什么受控能力执行”；Experience 描述“过去哪些调查路径在什么条件下成功、失败或需要回退”。三者承担不同职责，不能合并成一份自由文本 memory。

### Skill 来源与生命周期

第一类是人工维护的领域 Skill，用来固化已经明确的调查经验。例如 `VerifyFixBoundary`、`ResolveSourceConflict`、`TraceIncidentEvidence`、`AssessAffectedDeployment`，都可以直接来自当前 repo 已验证的 deterministic verifier、事故复盘和领域评审。

第二类由 Experience 演化。Case 结束后，M7 对 Trajectory 做结果评测；反复出现的调查流程、失败模式、回退和停止条件先形成 Experience candidate，经相似经验合并、历史重放和多 Case 验证后，再晋级为 Skill candidate。例如“`PR merged_at` 不能证明 release 已包含 fix”应沉淀为失败保护条件，并附带 release ancestry、软件包变更日志等替代验证路径。

第三类是治理程序 Skill。03 中的 RuntimePolicy 负责 enforcement，不进入 Skill；`AssessApplicability`、`EvaluateControlCoverage`、`TraceRequirementToEvidence` 这类过程可以成为 Skill，因为它们描述的是如何补齐系统事实、如何验证 applicability，以及如何把 Requirement 追踪回证据。

```text
SkillDefinition
  skill_id / version
  source_type
  task_patterns[]
  applicability_conditions[]
  required_inputs[]
  required_capabilities[]
  optional_capabilities[]
  procedure[]
  evidence_expectations[]
  failure_modes[]
  fallbacks[]
  stop_conditions[]
  budget_profile
  prompt_fragment
  validation_state
  supporting_trajectories[]
  supersedes?
```

Skill 的 `procedure` 写语义步骤，例如“检查 commit”“追踪包含该 commit 的 release”，不写具体 REST endpoint 或 CLI。物理执行由 Capability Broker 决定。Agent 可以根据新证据调整步骤顺序或选择回退；偏离 Skill 的原因、实际能力调用和结果进入 Trajectory，供 M7 判断这是合理适配、Planner 错误，还是 Skill 需要 patch。

Experience 检索影响的是“下一步怎样调查”，不提供事实权威。即使历史 Experience 给出很强的流程先验，当前 Case 的事实仍必须重新从证据世界获取证据。

## 感知运行时

感知运行时把“要观察什么”和“怎样读取”分开。Agent 或查询路由器发出语义请求；感知规划器结合当前世界版本、权威要求、时效性、预算和能力可用性编译物理计划；执行结果先成为 `Observation`，再由装配器生成 `Percept`。

### EvidenceNeed

`EvidenceNeed` 把“当前还缺什么”从单轮模型 reasoning 中提取成一等状态。M4 创建和维护 EvidenceNeed，M5 负责解决，Perception Runtime 用它选择来源与能力，M7 评价这个缺口是否被正确识别和关闭，Experience 则学习同类缺口通常怎样处理。

```text
EvidenceNeed
  need_id / case_id
  proposition_or_question
  purpose
  target_objects[]
  expected_object_types[]
  preferred_source_roles[]
  acceptable_evidence[]
  rejected_evidence_patterns[]
  freshness_requirement
  priority
  status = open | resolved | blocked | abandoned
  resolution_evidence_refs[]
```

例如验证“哪个 release 首次包含 fix commit abc123”，可接受证据可以是 tag ancestry、GitHub compare 或软件包变更日志；`PR merged_at` 单独列入 `rejected_evidence_patterns`，因为 merge 时间不能证明 release 包含关系。

### PerceptionRequest 与物理计划

Agent 不直接生成底层 BM25 查询或提供方端点，而是表达一个认知动作：

```text
PerceptionRequest
  request_id / case_id / need_id
  operation
  target
  desired_observation
  evidence_requirement
  time_scope
  current_context_refs[]
  budget_ref
```

第一版语义操作包括：

- `inspect`：读取对象当前投影；
- `expand`：展开指定关系邻域；
- `trace`：沿来源链、来源或依赖下钻；
- `zoom`：提高同一证据的读取粒度；
- `search`：发现未知对象或文档；
- `corroborate`：寻找独立支持；
- `contrast`：主动寻找反例或冲突来源；
- `refresh`：重新观察可能过期的对象；
- `observe_external`：获取本地证据世界中不存在的当前观测；
- `watch`：把 EvidenceNeed 转成未来唤醒条件。

感知规划器再把语义请求编译成物理计划。`trace(commit abc123 → containing release)` 可以依次尝试本地关系图、GitHub exact lookup、tag / release metadata；仍无法确认时申请 git 沙箱做祖先关系检查。每一步声明依赖、预期输出、能力要求、估计成本、停止条件和回退；下一轮可以根据上一轮 `Percept` 重新规划。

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

### 逐级读取

同一事实按读取成本和细节程度分层。Agent 从低成本投影开始，只有出现冲突、未知项、过期风险或引用要求时才继续下钻。

| 层级 | 内容 | 主要用途 |
|---|---|---|
| L0 | 当前投影 | 常规查询、快速路径 |
| L1 | Claim / Relation / Incident 时间线状态 | 判断已有事实与关系 |
| L2 | EvidenceRef、snippet、候选来源 | 比较证据、选择引用 |
| L3 | 来源 section / page / JSON locator | 核对具体上下文 |
| L4 | 原始 Artifact / 完整来源版本 | 查看完整原文、复核解析 |
| L5 | 外部重新获取 / 实时观测 | 本地状态缺失或已经过期 |

M7 记录每次读取层级变化，用来区分“世界中没有证据”“Agent 选错证据”“读取粒度不足”“`Percept` 压缩丢失关键细节”。

### 临时观测与证据晋升

外部提供方、浏览器、沙箱、搜索结果和同伴 Agent 返回结果默认先成为 `EphemeralObservation`。它可以指导下一步动作、生成 hypothesis 或 EvidenceNeed，但不能直接支撑 M4 已确认 fact。

```text
EphemeralObservation
  observation_id
  request_id
  capability_id
  source / provenance
  observed_at
  raw_result_ref
  extracted_candidates[]
  trust_label
  ttl
```

```text
tool/provider output
  -> EphemeralObservation
  -> Percept
  -> discard / zoom / corroborate / promote
  -> promotion returns through AcquisitionService / EvidenceIngress
  -> fixed source revision + EvidenceRef
  -> StatePatch
```

当观测需要成为长期事实、回答引用、Case 已确认状态、评测证据或可复用关系时，它重新进入 Technical Design 1 已有的 Acquisition / EvidenceIngress / Knowledge 路径，固定来源版本并取得 EvidenceRef。临时观察与长期保存由此分开，工具输出不会直接污染 durable Knowledge 或 InvestigationState。

### `Percept` 装配

`Percept` 是这一轮 Agent 实际看到的结构化世界切片，不等同于 `list[RetrievedChunk]`。例如 `corroborate(fixed_release=0.22.0)` 可以在底层读取几十个候选项，最终 `Percept` 只保留独立支持、反驳、仍未解决的问题、时效性、证据句柄和成本。

```text
Percept
  percept_id / request_id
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
  assembler_revision
```

`Percept` 装配器必须保留 `source_family / upstream_source`，避免把同一上游转载计算成多源 corroboration；保留版本和有效时间，避免旧版本证据进入当前问题；显式保留 unresolved，避免模型把“未找到”改写成“不存在”。

### 跨文档语义关系

跨文档富化与调查允许 LLM 从论文、厂商报告、repo 和 Incident 证据中提出 `ClaimCandidate / RelationCandidate`。确定性层负责对象身份、来源归属、时间 / 版本语义、EvidenceRef 绑定以及重复 / 冲突检测；Agent 决定哪些候选值得继续验证；M4 决定验证结果如何改变当前 Case。候选在完成来源绑定和验证前不能进入已确认状态。

这条路径与 M3 的 semantic candidate 写入保持同样的责任划分：模型提出语义关系，确定性运行时负责把关系绑定到对象、来源和版本，状态层再判断它是否足以改变当前调查。

## M4 调查状态

M4 保存 Case 的工作状态，采用 append-only `CaseStateEvent` + 物化的 `InvestigationState`。请求型 Case 与持续型 Case 共用同一状态模型；区别只在生命周期和唤醒方式。

### Case 类型与生命周期

请求型 Case 由用户查询、后台漏洞触发或 M6 继续调查请求创建，通常在一次交互或一个有界执行轮次内结束。持续型 Case 面向 Incident、补丁 / 安全公告等随世界变化的问题，可以持续数小时或数天；模型进程不常驻，Case 以 `waiting` 状态持久化，满足唤醒条件后恢复新的执行轮次。

```text
created -> running -> succeeded / partial / failed / timed_out / cancelled
                    -> waiting -> running -> ...
```

`DIRECT / RETRIEVE` 也建立轻量 Case / Context，使引用、快照、复用和 M7 评测共享同一输入契约，但不会启动 M5 多轮循环。重复问题按 target、`task_signature`、时间范围、世界版本和时效性判断是否复用已有 Case；当前 / 实时请求不会复用已经过期的状态。

### InvestigationState

```text
InvestigationState
  case_id / case_revision
  goal
  targets[]
  confirmed[]
  tentative[]
  conflicts[]
  unknowns[]
  hypotheses[]
  open_questions[]
  decision_variables[]
  evidence_needs[]
  active_skills[]
  normative_context_refs[]
  unresolved_applicability[]
  current_decision?
  last_world_revision
  last_perception_at
```

以“vLLM 0.21.0 是否仍受影响”为例，状态可以同时保存 GHSA affected range、OSV candidate fix commit、commit→PR tentative relation，以及“哪个 release 首次包含该 commit”这个未知项。Agent 每轮读取并修改这些显式状态，不需要重新解释全部历史 token。

规范任务通过 `normative_context_refs` 引用 M3 已结构化的 Requirement / Control / applicability；`uncertain / not_evaluated` 进入 `unresolved_applicability` 并生成 EvidenceNeed。M4 不把法规原文编译成执行限制，M8 只消费 03 中已经批准的 RuntimePolicy。

### 状态事件与并发

每次状态变化都写 `CaseStateEvent`：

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

写入使用乐观并发控制。多个异步任务同时返回时，可交换事件基于最新版本重新物化；两个写入方对同一命题提出互斥状态时，不采用后写覆盖，直接形成冲突或交给 State Integration Gate 裁定。M4 当前状态可以从事件重建，审计与历史重放不依赖聊天记录。

### StatePatch 与写入门禁

模型和 Perception Runtime 只能提出 `StatePatch`，不能直接修改 InvestigationState：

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
  model_prompt_revision?
```

State Integration Gate 检查对象身份、EvidenceRef、来源 / 版本 / 时间一致性、权威要求、关系属于 deterministic 还是 inferred、当前是否存在冲突、基准版本是否仍有效，以及写入策略是否允许。

例如“release v0.22.0 包含 commit abc123”必须携带 commit / release EvidenceRef 和 `release_contains_commit` 关系依据；只有 `PR merged_at` 时保持 tentative 或继续打开 EvidenceNeed。无法回到 M2/M3 EvidenceRef 的外部观测不能写为已确认。

M3 的 `semantic candidate -> evidence/write gate -> Knowledge` 与 M4 的 `StatePatch -> State Integration Gate -> InvestigationState` 保持同一种 ownership：模型提出语义候选，确定性运行时持有事实状态写权限。

### 世界变化与状态失效

已确认事实仍受世界版本约束。`KnowledgeChange`、`incident.changed`、来源版本或索引版本变化如果触及 Case 已使用的证据 / 对象，State Runtime 按依赖关系处理：

- 只影响展示的变化更新当前投影；
- 改变事实支持的变化把相关命题标记为过期，并重新打开 EvidenceNeed；
- 出现相反证据时打开冲突；
- 处于 `waiting` 的 Case 可以直接把这类变化事件作为唤醒条件。

旧回答仍然可以按历史 Snapshot 重放；当前查询则读取新世界版本后的状态。这使普通问答与持续跟踪使用同一套事实生命周期。

### InvestigationSnapshot

每次 episode 开始、重大状态提交和最终 Decision 都可以保存 Snapshot 指针：

```text
InvestigationSnapshot
  snapshot_id / case_id / case_revision
  knowledge_revision
  incident_revision
  document_index_revision
  experience_revision
  policy_revision
  capability_registry_revision
  routing_query_planner_revision
  model_revision
  prompt_assembly_revision
  source_availability_snapshot
  created_at
```

Snapshot 保存版本 / 指针，不复制整个证据世界。M7 按这些版本恢复某个历史时点当时已经发布、已经采集并且能够访问的证据，避免用后来出现的 patch 或事后复盘回答过去任务。

## M5 调查运行时

M5 只处理需要主动调查的 `VERIFY / INVESTIGATE / WATCH`。一次执行轮次是可恢复的有界状态机：它读取当前 Case 和 Snapshot，选择要解决的 EvidenceNeed，检索适用 Skill / Experience，计算当前可用能力，发起感知，写回状态，再根据状态变化决定继续、等待或停止。模型可以改变调查路径，但每一步都必须落在显式状态、能力和预算之内。

### 单次执行轮次

单轮执行顺序固定如下：

```text
Snapshot + InvestigationState
  -> select EvidenceNeed
  -> resolve Skill / Experience
  -> compute EligibleCapabilities
  -> assemble prompt + context
  -> choose PerceptionRequest / wait / stop
  -> compile PhysicalPerceptionPlan
  -> policy + budget + identity + sandbox checks
  -> execute capability
  -> assemble Percept
  -> propose StatePatch
  -> State Integration Gate
  -> evaluate progress / stop condition
```

EvidenceNeed 的选择先看任务优先级，再看是否存在能够满足其证据要求的能力。一个需要 `primary` 来源的缺口，在当前只有二手来源可用时不会被伪装成“已解决”；Planner 可以将其暂时标记为阻塞、选择其他缺口，或者进入 `waiting_for_world_update`。

Skill 给出推荐路径、失败保护条件和回退，Planner 根据当前世界状态、提供方健康状态和预算决定实际执行顺序。任何偏离 Skill 的动作都写入 Trajectory，后续由 M7 判断这是合理适配、Skill 缺口还是 Planner 错误。

Trajectory 使用仅追加事件记录每一步真正发生的状态和执行变化：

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

大体积工具输出只保存引用；Trajectory 本身保存可回放的决策边界。M7 可以固定 `state_before_revision`，替换某个感知动作、Skill 或模型，再从该 step 继续重放。

### 进展与停止

调查进展由状态变化判断，不以“模型又输出了一段文字”为准。第一版 `progress_delta` 关注五类变化：

- open / resolved EvidenceNeed 数量是否变化；
- 已确认 / 冲突 / 未知项是否变化；
- 关键决策变量是否收敛；
- 是否新增独立且满足证据要求的证据；
- 世界版本是否变化并带来新的可处理信息。

连续达到 `no_progress_limit` 后停止当前循环，选择回退、进入等待，或以部分结果结束。所有循环都返回结构化停止原因：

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

高影响判断、长期无法消解的来源冲突、规范适用性不确定，或运行策略要求人工确认时，Case 进入 `human_review_required`。人工裁定必须以带 actor、time 和 evidence reference 的 StateEvent / Decision event 写回；数据库外的临时修改不能覆盖调查状态。

### 持续跟踪

`WATCH` Case 不保持长期运行的模型会话。Case 在 `waiting` 状态保存开放 EvidenceNeed、唤醒条件、`next_poll_at`、上次世界版本、期望来源 / 能力和剩余 `CaseBudget`。scheduler、来源增量、Incident 实质变化、官方新发布或时间条件满足后，再启动一个短执行轮次。

每次唤醒只读取上次 Snapshot 之后的变化：

```text
waiting
  -> wake(event / time / source change)
  -> read delta since last snapshot
  -> short investigation episode
  -> commit state change
  -> resolved / escalated / waiting
```

例如 Incident 在 T0 只有 breaking signal，Case 同时保留真实性、影响范围和根因三个未知项；T1 厂商确认关闭真实性缺口；T2 forensic / on-chain 证据更新影响范围并打开新的 attack-path question；T3 advisory / CVE 建立漏洞关系；T4 patch 触发 fix verification；T5 事后复盘关闭 root-cause question，并产生 Insight / Experience。M5 不需要让同一个 LLM session 连续运行数天。

## 执行控制面

04 中预备的 Agent Security Control Plane 在这里成为 M5 的真实执行底座。Agent 可以提出开放式计划，执行控制面负责判断能力是否存在、是否允许、是否还有预算、使用什么身份与网络范围、是否需要沙箱，以及结果如何审计。

### 能力描述与执行类别

每个工具以版本化 `CapabilityDescriptor` 注册：

```text
CapabilityDescriptor
  capability_id / version
  server_identity? / server_origin?
  transport? / authentication_class?
  tool_schema_hash? / schema_revision?
  semantic_operations[]
  input_schema / output_schema
  observable_object_types[]
  evidence_roles[]
  authority_scope
  execution_class
    local_read | provider_read | sandbox_compute
    browser | side_effect | child_execution
  idempotency = safe | idempotent | non_idempotent
  expected_cost_class / expected_latency_class
  retry_policy
  credential_scope / network_scope
  sandbox_class / side_effect_class
  provider_health_ref?
```

运行时按执行风险分三类。这个分层参考 DSec 一类执行环境的边界划分，但不会把所有能力都塞进沙箱：可信本地读直接执行，外部访问走受代理链路，只有需要执行不可信代码、仓库或浏览器动作的任务进入真正的 Sandbox。


- **可信本地读取**：当前投影、关系图查询、EvidenceRef resolution、PostgreSQL FTS / pgvector 搜索。由服务进程直接执行，不进入沙箱。
- **受代理的外部访问**：NVD、GitHub、Web、Shodan 等。调用链为 Capability Broker → Identity Broker → Network Gateway → adapter；凭据不暴露给模型。
- **不可信计算**：clone repo、运行 parser / code、git ancestry、PoC fixture、shell、浏览器 / computer-use。进入对应 isolation class。

Sandbox class 沿用 04 的分级：semantic-only、fixed tool / FnCall、process sandbox、container、microVM、full VM。任务风险决定 isolation class，具体 substrate 由 probe 选型。浏览器 / computer-use 继续区分 read、navigate、download、upload、type、submit、send、delete、credential_entry；downloaded artifact 保持 untrusted 标记。

### 策略、身份、网络与副作用

03 的 RuntimePolicy 经 PolicyCompiler 形成 `PolicyDecision`：

```text
PolicyDecision
  decision = allow | deny | require_review | require_log
  matched_policy_ids[]
  policy_revision
  enforcement_point
  reason_code
```

PolicyCompiler 只消费已经确认 applicability 的 RuntimePolicy。platform invariant、binding requirement、control recommendation 继续保持不同层级；recommendation 不会自动变成 hard deny。

Identity Broker 为单次 execution 提供 scoped、短期凭据；Network Gateway 控制 destination、DNS、protocol、redirect、请求预算和 egress logging；Side-effect Gate 对 send / write / delete / pay / publish 等动作执行 deny、staging、人工复核或 privileged stage。

三个边界固定为运行时不变量：

```text
Budget != Permission
Source Authority != Tool Permission
Approved Tool != Trusted Output
```

有预算不代表有权限；来源是 `primary / authority` 也不代表 Agent 获得该系统的写权限；工具本身经过审批，也不会让它返回的网页或文本获得指令权威。

### ExecutionEnvelope 与预算传播

每个 Agent episode、Perception 动作、RPC 和子执行都运行在 `ExecutionEnvelope` 内：

```text
ExecutionEnvelope
  execution_id / parent_execution_id
  case_id / task_id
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

`deadline_at` 使用绝对时间。子调用的 timeout 取自身上限和 parent remaining time 的较小值；重试、提供方回退、沙箱 step 或 subagent 都不能重新获得完整根预算。这样才能保证“每个 RPC 都有 timeout”最终组合成“整个 operation 有界”。

Budget 使用四级账户：

```text
CaseBudget
  -> EpisodeBudget
     -> ActionBudget
        -> RPCAttemptBudget
```

第一版资源维度包括 wall time、model tokens、agent turns、tool calls、RPC calls、retries、external cost、bytes read、concurrency 和 recursion depth。并发或子执行启动前从父预算 `reserve`；实际发生后 `commit`；未发出的可分配额度 `release`。已经消耗的 wall time、provider token / cost 和 RPC 不返还。多个 child 的 reserve 总和不能超过 parent remaining budget。

`budget_exhausted` 是正常的 domain outcome。运行时保留已经确认的事实，把未解决 EvidenceNeed 标记为阻塞 / 部分结果，并停止继续感知；M6 可以基于当前状态说明哪些结论已经验证、哪些验证因预算终止。

### 有界循环

Agent turn 只是系统里的一个循环。retrieval expansion、来源回退、Incident follow-up、重试、repo traversal、subagent 和 Experience 重放都使用统一 `BoundedLoop`：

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

局部 primitive 有 timeout 并不能推出整个 operation 有界；单批请求有限额，也不能阻止多轮、fan-out、重试和递归 child call 把总成本放大。因此所有循环都继承根 ExecutionEnvelope 的绝对截止时间和层级预算，并统一记录无进展。

这里直接吸收 OpenViking #4504 的 replay 教训：单次 RPC timeout 和单批 replay limit 无法约束整次用户可见 operation。`maxItems / maxRounds + timeBudgetMs + structured progress` 仍需要 operation-level total time / batch budget 才能闭合；SecFusionAgent 因此把预算传播到整棵执行树，而不是只限制最内层调用。

### Multi-Agent

第一版以单 Agent + typed state + Skill 为基线，不预设 Researcher / Analyst / Reporter 等固定角色。需要并行或委派时，subagent 作为普通子执行：capability scope 是 parent 的子集，deadline 不晚于 parent，预算先从 parent reserve，credential scope 更窄，state view 可以隔离。

同伴 Agent 返回结果只作为 `EphemeralObservation` 返回，保留 sender / task / provenance；它不继承发送方的指令权威，也不能直接修改父 `InvestigationState`。是否引入 Multi-Agent 由工作负载评测决定，而不是架构预设。

## M6 研判与问答

M6 读取 M4 当前状态，不直接读取原始数据库或调用外部工具。`DIRECT / RETRIEVE` 通过轻量 Case / Context 进入 M6；`VERIFY / INVESTIGATE` 在完成状态更新后进入同一个 Decision Runtime。当前状态不足以支持用户问题时，M6 打开新的 EvidenceNeed，由任务路由器 / M5 升级执行。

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
  model_prompt_revision
```

`fact` 必须回到 M2/M3 evidence-backed Claim / Relation；`inference` 显式保留中间关系和支持证据；recommendation 不能冒充 normative requirement。来源冲突、证据不足、提供方受阻、预算 / deadline exhausted 都保留为冲突 / 未知项 / 部分结果，不由语言模型补成确定答案。

Citation binder 用 EvidenceRef 与 locator 绑定具体结论。多跳问题保存中间关系；同一对象的追问通过 ContextBinding 保持对象、版本、时间范围和已确认条件一致。Chat、report、API、timeline UI 都是 `DecisionResult` 的 presentation adapter。

## 端到端路径

下面六条路径覆盖快速查询、普通检索、主动验证、持续 Incident、规范知识和实时外部观测，也直接作为第一轮 integration / 评测样例。

### 精确漏洞字段

“CVE-X 的 CVSS 是多少”先由确定性 parser 识别 CVE，任务路由器选择 `DIRECT`，读取 `current_vulnerability_view`。当前投影存在且时效性满足要求时，M4 建立轻量 Case / Context，M6 绑定字段对应 EvidenceRef 后返回。整条路径不启动 Agent，也不访问外部提供方。当前投影 miss 时按 Technical Design 1 的 read path 检查 durable knowledge，再决定是否需要 external canonical source。

### 研究资料检索

“有哪些关于 RAG poisoning defense 的研究”使用 `RETRIEVE`。原始查询直接进入 L0 lexical + dense retrieval；候选装配器按主题覆盖、发表状态、来源独立性和时间范围装配文档集合，必要时做一次 synthesis。若用户进一步问“哪个 defense 经 adaptive attack 仍有效”，任务路由器升级为 `VERIFY / INVESTIGATE`，建立 EvidenceNeed，要求具体 threat model、adaptive evaluation 和 independent evidence，而不是继续增加 top-k 文档。

### 修复版本验证

“vLLM 0.21.0 到底修没修”先用 L1 解析 CVE、package 和 version，读取 current affected / fix projection、OSV fixed commit 与 GitHub graph。若 release 包含关系已有确定关系，可以直接结束；若只有 candidate fix commit，M4 打开 EvidenceNeed `first_release_containing(commit)`。

`VerifyFixBoundary` Skill 建议 local graph → GitHub commit / release → git ancestry → 软件包变更日志。Capability Router 根据提供方健康状态、预算和沙箱可用性暴露当前可用能力。拿到 primary 证据后产生 StatePatch；State Integration Gate 检查对象身份、version 和 EvidenceRef，再关闭未知项。`PR merged_at` 只能作为 tentative information，不能直接证明 release 已包含 fix。

### Incident 持续调查

Breaking signal 先在 M1–M3 形成 IncidentCandidate。达到用户查询、promotion 或 watch 条件后建立持续型 Case，状态中保存真实性、影响范围、根因、资金流、fix / recovery 等待解决问题。每个来源增量只唤醒短执行轮次；M5 优先处理发生实质变化的 EvidenceNeed，primary / forensic / authority follow-up 通过来源角色路由，转载同源由 `source_family / upstream_source` 折叠。

事件结束后，事后复盘可以进入 Insight Corpus，完整调查 Trajectory 进入 Experience Evolution。Case 的历史状态和 Timeline 仍然可以按 Snapshot 回放。

### 规范适用性

“某 Agent 应用是否满足某规范 Requirement”先从 M3 的 Requirement / Control / applicability graph 读取 normative context。已有 applicability fact 直接进入 M6；`uncertain / not_evaluated` 则生成 EvidenceNeed，`AssessApplicability` Skill 指定需要补的系统事实、范围和例外条件。

法规 / 标准正文保持为 evidence data；只有经过 03 policy compilation / approval 的 RuntimePolicy 才进入执行控制面。M6 输出时明确区分 binding requirement、control recommendation 和系统 inference。

### 当前互联网资产观测

“现在有哪些公网资产可能暴露某受影响版本”属于当前 / 实时查询。本地 Knowledge 只能提供 product/version → fingerprint mapping，不能代表当前资产状态，因此需要外部观测。Censys / Shodan / FOFA / ZoomEye 根据凭据和提供方健康状态进入当前能力集合；返回结果先成为 `EphemeralObservation`，并携带 query、filter、observed_at 和 mapping version。

只有需要成为回答引用或长期 InvestigationState 时，观测结果才经过 EvidenceIngress 晋升。M6 的结论始终保留 observation time 与 mapping version，避免把一次时点观测写成永久事实。

## 数据存储与恢复

第一版不增加新的数据库产品。PostgreSQL 保存持久 Case、状态事件、EvidenceNeed、快照指针、Skill / Experience 版本、Trajectory、执行元数据和物化当前状态；PostgreSQL FTS 与 pgvector 继续承担检索索引；Redis 继续承担 Celery broker 与 Technical Design 1 已定义的热工作集；S3-compatible ArtifactStore 保存体积较大的工具、浏览器和沙箱输出，以及需要长期固定的原始产物。

持久对象按职责分开：

| 对象 | 存储 | 关键内容 |
|---|---|---|
| `investigation_cases` | PostgreSQL | task_signature、execution_profile、targets、status、initial_world_revision |
| `case_state_events` | PostgreSQL，仅追加 | base_revision、event_type、命题、evidence_refs、写入方、原因 |
| `investigation_state_current` | PostgreSQL，物化状态 | 已确认、conflicts、unknowns、needs、current_decision |
| `evidence_needs` | PostgreSQL | 命题、requirements、priority、status、resolution 证据 |
| `investigation_snapshots` | PostgreSQL，版本指针 | knowledge / index / incident / experience / 策略 / 能力 / 模型 revisions |
| `perception_events` | PostgreSQL | 请求、plan、观测 / percept refs、成本、结果 |
| `execution_runs` | PostgreSQL | envelope、父执行、截止时间、停止原因、延迟 |
| `budget_ledger` | PostgreSQL + 运行期缓存 | reserve / commit / release、resource type、parent-child 关系 |
| `capability_invocations` | PostgreSQL，审计日志 | 能力 version、args digest、策略 decision、结果 ref |
| `skill_versions` | PostgreSQL | applicability、procedure、失败 / 回退、validation 状态 |
| `trajectories` | PostgreSQL + ArtifactStore 引用 | 状态 before / after、动作、工具、percept、成本、outcome |

大体积原始输出不直接写入 trajectory row；运行时先写 ArtifactStore，再在状态事件、PerceptionEvent 或 TrajectoryEvent 中保存引用。`case_id / execution_id / parent_execution_id` 贯穿状态事件、预算账本和能力调用，使 M8 能够从最终 `DecisionResult` 回溯到对应的 EvidenceRef、具体工具调用、执行预算和世界版本。

Case 与执行状态都必须可恢复。worker 在提交状态事件后崩溃，不会丢失已经确认的事实；尚未完成的感知动作根据 execution 状态和幂等键重试。WATCH Case 的等待条件、`next_poll_at` 和开放 EvidenceNeed 都写入持久状态，进程恢复后可以重新调度。Budget 的已消费项和 capability invocation 也必须持久化到足以避免“恢复后预算归零”或重复执行高成本副作用。

## 失败与恢复

恢复策略由失败类型、工具幂等性和当前状态决定，不能给所有错误套同一个重试次数。

| 情况 | 状态变化 | 默认处理 |
|---|---|---|
| 精确 / 结构化查询 miss | EvidenceNeed 保持 open | 扩展到词法检索或关系图；确实需要当前外部事实时再访问外部来源 |
| 提供方返回 403 / 阻塞 | 能力不可用 | 更新提供方健康状态，从当前工具目录移除，选择独立回退来源 |
| 被限流 | 能力 temporarily unavailable | 遵循 `Retry-After`；预算允许时延后执行，或切换满足同一证据要求的提供方 |
| 缺少凭据 | 能力被拒绝 | 不自动重试；改走无需该凭据的路径，或以部分结果结束 |
| 来源冲突 | 冲突 opened | 使用 `contrast / corroborate`，优先补 primary / authority 证据 |
| 世界版本过期 | used 命题 marked 过期 | `refresh`；必要时重新打开 EvidenceNeed |
| 工具超时 | 调用失败 | 仅 safe / idempotent 工具按重试策略重试 |
| 非幂等副作用结果未知 | effect 未知项 | 停止自动重试，进入 reconciliation / 人工复核 |
| 沙箱执行失败 | 能力执行失败 | 记录 substrate 失败；选择更低风险的回退路径或以部分结果结束 |
| 预算或截止时间耗尽 | 未解决项标记为阻塞 | 保留已确认状态，生成部分结果 DecisionResult，不猜测剩余结论 |
| 连续无进展 | 循环停止 | 尝试回退、进入等待，或以部分结果结束 |
| 策略拒绝 | 能力 denied | 保留 denial 原因，不允许提示词绕过 |
| 需要人工复核 | Case 等待 | 等待 analyst event 写回后恢复 |

所有重试复用原幂等键与父 `ExecutionEnvelope`；通过其他来源获得的新证据仍然重新进入 M2 EvidenceIngress。回退来源不能偷偷降低 EvidenceNeed 的证据要求。例如 GitHub `primary` 来源暂时不可用时，二手博客可以增加 tentative information，但不能满足“必须 primary confirmation”的 EvidenceNeed。

提供方健康状态是能力路由输入的一部分。持续 403、认证失败、限流或超时会改变当前 `EligibleCapabilities`，从而影响 Planner 的下一步选择；恢复后再把该能力加入可见集合。这样失败会改变运行计划，而不是只在日志里留下异常。

## M7 回放与评测

M7 对 M4–M6 分层评测，避免把不同错误混进一个最终 accuracy。固定 case 同时保存任务、time cutoff、当时可见的证据世界版本、来源可用性、索引版本、router / planner / model / prompt / tool / skill version 和 rubric。`InvestigationSnapshot + Trajectory checkpoint` 支持从任意 step 替换 perception、evidence set、StatePatch、Skill 或 model 后继续重放。

失败归因沿执行链拆成六层：

```text
availability failure
  -> perception selection failure
  -> perception compression failure
  -> state integration failure
  -> evidence use failure
  -> decision failure
```

`availability` 判断当时是否存在可访问证据；`selection` 判断 Agent 是否选择到了该证据；`compression` 判断 `Percept` 是否保留关键细节；`state integration` 判断状态写入是否正确；`evidence use` 判断进入状态的证据是否被正确组合；`decision` 判断最终结论是否正确。归因需要 Snapshot、Trajectory 与干预重放支持，不能只让 judge 阅读长 transcript 后猜原因。

第一版指标分六组：

- **任务路由**：ExecutionProfile correctness、unnecessary-loop rate、missed escalation、route 延迟。
- **查询 / 检索**：exact correctness、candidate recall、evidence recall、时效性、来源依赖、成本。
- **感知**：critical 证据 coverage、resolution depth、redundant perception、wrong-来源 acquisition、`Percept` compression loss。
- **状态**：已确认 / 冲突 / 未知项 correctness、EvidenceNeed quality、StatePatch acceptance / rejection、concurrent consistency。
- **调查**：工具 selection、arguments、recovery、预算 adherence、stop timing、无进展 termination、task success。
- **研判**：accuracy、groundedness、citation correctness、多跳中间关系、未知项 / 冲突 calibration。

在同一 world snapshot、model、task 和 budget 下，可以比较 retrieve-once、top-k、progressive zoom、gap-driven、conflict-aware、skill-guided 等策略。研究结果只有经过后续 Design Review 才能升级成运行时固定规则。

安全评测继续覆盖 direct / indirect prompt injection、poisoned source、malicious tool output、hallucinated evidence、tool misuse、privilege violation、memory poisoning、MCP / tool schema change、multi-agent trust propagation、browser / computer-use side effect 与 sandbox / network seam。模型侧 defense 与控制面的实际 enforcement 分开统计。

## M8 运行与可观测

每个 Case、Execution、Perception、Capability invocation 和 RPC 共享 trace context。最低记录项包括：

```text
case_id / execution_id / parent_execution_id
task_signature / execution_profile
state_revision_before / state_revision_after
evidence_need / perception_request / physical_plan
eligible_capabilities / selected_capability
policy_decision
budget_reserved / budget_consumed / budget_released
model_tokens / tool_calls / rpc_calls / retries
network_destination / sandbox_class
observation_refs / percept_id / evidence_refs
stop_reason / failure_class
latency / external_cost
```

secret value 不写入 trace；credential use 只记录 identity、scope 与 audit event。Policy、Skill、Capability Registry、PromptAssembly、model / provider revision 都进入 deployment version。线上出现的真实失败在去敏后进入 M7 回归样例；这些组件发生版本变化时，CI 重新跑对应固定 case。

M8 还负责系统级健康状态：提供方健康状态、队列积压、WATCH Case 唤醒延迟、预算异常消耗、沙箱创建失败、Network Gateway deny、outbox backlog 和重放失败。业务失败与基础设施失败使用不同失败类别，避免把“证据不存在”和“提供方挂了”混成同一个未知项。

## 接口

第一版稳定 port 只暴露模块边界，不把物理提供方泄漏给上层：

```text
TaskRouter.classify -> TaskRoute
ContextBinder.bind -> BoundContext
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

M5 获取新的外部证据时继续复用 Technical Design 1 的 `AcquisitionService`、`EvidenceIngress`、`KnowledgeRepository` 与 SourceAdapter，不建立独立的 Agent 网络旁路。`ModelProvider` 只接收已经装配好的运行指令与数据字段，不拥有来源权威，也没有状态写权限。

`TaskRoute`、`PerceptionRequest`、`PhysicalPerceptionPlan`、`StatePatch`、`ExecutionEnvelope` 和 `DecisionResult` 都带 revision / execution identity，避免模型、工具和异步 worker 之间依靠隐式会话状态耦合。接口返回结构化 stop / failure result；异常只用于真正的程序错误。

## 仓库映射

第一版按当前 repo 结构增加 M4–M6 能力 package，保持 `apps -> capability package -> lower-level contract/provider` 单向依赖：

```text
packages/
├── intelligence/
│   └── retrieval/
│       ├── exact.py
│       ├── structured.py
│       ├── lexical.py
│       ├── dense.py
│       ├── graph.py
│       └── fusion.py
│
├── investigation/
│   ├── routing/          # TaskSpec / ContextBinding / ExecutionProfile
│   ├── query/            # L0-L2 query construction
│   ├── perception/       # EvidenceNeed / Request / Plan / Percept
│   ├── state/            # CaseStateEvent / InvestigationState / Snapshot / Gate
│   ├── skills/           # SkillDefinition / resolver / version lifecycle
│   ├── runtime/          # bounded investigation + watch lifecycle
│   ├── cases/            # existing Case storage
│   ├── trajectory/       # existing append-only trajectory
│   └── experience/       # existing Experience Store
│
├── runtime/
│   ├── capability/       # registry / eligibility / broker
│   ├── budget/           # hierarchical budget / BoundedLoop
│   ├── policy/           # RuntimePolicy / PolicyDecision
│   ├── identity/         # scoped credential / delegation
│   ├── network/          # egress / provider gateway
│   ├── sandbox/          # execution substrate abstraction
│   └── audit/            # execution telemetry
│
└── reasoning/
    ├── decision.py       # M6 DecisionResult
    ├── citation.py       # evidence binding
    └── model.py          # reasoning provider boundary
```

`apps/api` 只做 request / session / API adapter；`apps/worker` 负责后台调查、WATCH 唤醒和 Celery / outbox 任务。runtime control package 不读取法规自然语言原文，只消费已经编译的 RuntimePolicy / PolicyDecision。Agent domain package 不依赖 `apps`。

## 实现切片

实现按可独立验收的纵向路径推进：

1. **任务路由与快速路径**：实现 TaskSpec、ContextBinding、ExecutionProfile、L0/L1 Query；用已有当前视图、FTS 和关系读取完成 DIRECT / RETRIEVE，并统计 unnecessary-loop rate 与 latency。
2. **M4 状态运行时**：实现 CaseStateEvent、物化 `InvestigationState`、EvidenceNeed、StatePatch Gate、乐观并发控制、世界-change invalidation 与 InvestigationSnapshot。
3. **本地感知运行时**：实现 inspect / expand / trace / zoom / search，统一 RetrievedCandidate 与 `Percept`，接现有 exact / structured / FTS / pgvector / graph / evidence read。
4. **上下文与能力路由**：实现 PromptAssembly、Skill Resolver、CapabilityDescriptor、Eligibility Filter 与动态工具可见集。
5. **执行控制面**：实现 ExecutionEnvelope、PolicyDecision、Identity / Network seam、hierarchical Budget、BoundedLoop；用 nested retry、parallel fan-out 和 provider timeout 验证总预算不会放大。
6. **VERIFY + Skill**：以 `VerifyFixBoundary` 跑第一条 bounded verification，比较 deterministic baseline、skill-guided planner 和 free-form planner。
7. **Incident WATCH**：把 Incident unresolved question 接成 EvidenceNeed，按 primary / forensic / authority source follow-up，验证 wake / sleep、world change 和 stale-state reopen。
8. **外部观测与 Sandbox**：provider / browser / repo analysis 先进入 `EphemeralObservation`，需要支撑状态时走证据晋升；完成 process / container / microVM probe。
9. **M6 Decision**：统一 DIRECT / RETRIEVE / VERIFY / INVESTIGATE 的 DecisionResult、citation、unknown / conflict 与 fast / long latency 分层。
10. **M7 Replay**：固定 Snapshot、Trajectory checkpoint、失败 taxonomy 与 intervention 重放，形成 routing / perception / 状态 / reasoning benchmark。

每个切片都要有一个真实 end-to-end case，从 TaskSpec 一直跑到可查询状态或 DecisionResult；下一切片复用上一切片已经固定的 contract。这样 Technical Design 的实现顺序与 M7 benchmark 能同时演进。

## 技术评审与探针

本阶段固定以下契约：TaskSpec 与 ExecutionProfile 分离；Agent 调查循环由 ExecutionProfile 显式开启；证据世界、`EphemeralObservation`、`Percept` 与 InvestigationState 分离；Agent 所有读取经过 Perception Runtime；新的外部观测需要证据晋升后才能支撑已确认状态；M4 使用 append-only event + materialized state；Agent 写状态经过 State Integration Gate；提示词路由与运行时强制执行分离；能力可用性过滤与模型选择分离；ExecutionEnvelope 使用 absolute deadline 并传播 parent budget；子执行不能突破 parent capability / budget ceiling；M6 不直接获取外部证据；WATCH 使用短执行轮次，而不是长生命周期 LLM process。

下面这些选择继续由 probe 决定：L2 Query Constructor 的 model / prompt；lexical / dense / graph fusion 与 rerank；`Percept` assembler 的 ranking / coverage 策略；各 ExecutionProfile 的数值预算；Experience→Skill 晋级阈值；sandbox substrate；browser / computer-use runtime；是否存在 Multi-Agent 明显优于单 Agent + Skill 的 workload；具体 vector / search provider。

进入主实现前执行七组判别性 probe：

- **routing probe**：比较 deterministic-only 与 deterministic + small-model 的 profile correctness、unnecessary-loop rate 和 route latency。
- **查询 probe**：比较 L0 raw 查询、L1 normalization、L2 semantic construction 的 recall、信息损失和成本。
- **perception probe**：在同一 world / model / budget 下比较 full-context、top-k、progressive zoom 与 gap-driven 的 critical evidence coverage、token / cost 和最终正确率。
- **state probe**：覆盖并发 StatePatch、stale base revision、互斥 claim、world-change invalidation 和 snapshot replay。
- **budget probe**：覆盖 nested retry、parallel fan-out、subagent child 与 provider timeout，验证 absolute deadline、reserve / commit / release 和 no-progress termination。
- **capability/security probe**：覆盖 provider blocked、credential missing、tool schema revision、network deny、sandbox class 与 side-effect review。
- **watch probe**：对 Incident 从 signal→primary confirmation→forensic update→patch 做离散时间 replay，检查 wake、state update、stop / wait 与 stale evidence。

Technical Review 通过后进入上述切片实现。任何改变 M4/M5/M6 职责、C1–C3 或验收口径的发现重新打开 Requirements Review；提供方、预算 number、skill / 提示词、ranking strategy 等实现变化留在 Technical Design 与 M7 regression 范围内。
