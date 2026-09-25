# SecFusionAgent Technical Design (Part II)

English (Part II) | [中文（下）](Technical-Design-下.md) | [Part I](Technical-Design.en)

> Interactive architecture: **M4–M6 Investigation and Execution Plane** — [中文](https://jiale-li-orion.github.io/SecFusionAgent/diagrams/tech-design-lower.zh.html) · [English](https://jiale-li-orion.github.io/SecFusionAgent/diagrams/tech-design-lower.en.html)

This document continues the M1–M3 Data Plane and the validated M3→M4 handoff defined in Technical Design (Part I), and defines the M4–M6 investigation, retrieval, perception, Agent execution, and decision runtime. Requirements owns module responsibilities and acceptance criteria; documents 01–05 own the semantics of sources, evidence, objects, relations, normative knowledge, AI Security, and Incident intelligence. This document decides how those objects are routed, read, organized, verified, executed, and exposed once they enter an investigation task.

`本地wiki/tech design cache02.md` and `本地wiki/bench与ICML的可能.md` preserve the design process and research inspiration and are not runtime contracts. This document adopts the parts already aligned with Requirements and 01–05: separation of `Evidence World / Percept / Investigation State`, progressive perception, ephemeral observation, replayable snapshots, separation of Skill and Experience, bounded capability execution, and task-aware routing. Research hypotheses are evaluated later by M7 and do not change the product responsibility boundaries in this document.

## Architecture

M4–M6 are organized as four runtime planes plus one cross-cutting execution control plane. The M1–M3 Evidence World continues to hold facts, relations, evidence, documents, event timelines, and current projections; the Agent observes that world through the Perception Plane; the M4 State Plane holds current investigation state; the M5 Investigation Runtime chooses subsequent perception and skills; and the M6 Decision Runtime turns a formed state into conclusions and answers. The Execution Control Plane enforces capability, identity, budget, policy, sandbox, network, side effects, and audit constraints.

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

### Runtime invariants

1. Knowledge, Incident, Insight, and raw Evidence owned by M1–M3 remain the factual source of world state. M4 stores investigation state and does not create a second provenance-free fact store.
2. The Agent does not read databases, vector indexes, provider credentials, or arbitrary network endpoints directly. All reads go through the Perception Plane and capability contracts.
3. Retrieval results, tool output, peer-agent messages, and browser content first enter observation/percept semantics. New external material that must support confirmed/tentative/conflict state is first fixed as traceable M2/M3 evidence.
4. An LLM may propose queries, candidate relations, EvidenceNeeds, PerceptionRequests, StatePatches, and skill actions; fact writes, state commits, permissions, budgets, and side effects are controlled by deterministic gates.
5. Agent loops are started by Execution Profile. Exact lookups and ordinary retrieval can finish in one execution; verification, investigation, and watch use different bounded runtime configurations.
6. Prompt/context composition influences model behavior, while real permissions are enforced by the Execution Control Plane. Dynamic evidence and tool output have no instruction authority.
7. M6 has no external acquisition capability. When evidence is insufficient, it creates an EvidenceNeed and hands it to M5; DecisionResult is produced after new evidence updates M4.
8. Multi-Agent remains an optional child execution mechanism rather than a fixed Researcher/Analyst/Reporter topology. A child execution inherits the parent's capability ceiling, deadline, and reserved budget.

## Task entry and execution routing

Task entry can come from a user request, an Incident/Event trigger, a background watch wake-up, or an evidence gap identified by M6. The Task Router first parses the entry into a `TaskSpec`, then selects an `ExecutionProfile`. Classification describes the shape of the task rather than forcing all behavior into one large intent enum.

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

`TaskSpec` describes a request; it does not grant capabilities. When a user asks for write, network, sandbox, or another high-impact action, the requested action is recorded, while the Capability Broker still decides independently based on runtime policy, credentials, budget, and side-effect policy.

The Task Router uses deterministic extraction first for stable structures: CVE/GHSA, commit SHA, repo full name, package/version, DOI/arXiv ID, IP/domain/address, time qualifiers, and explicit object types. Task kind, comparison dimensions, and evidence requirements that cannot be parsed by schema/identifier logic are then structured by a lightweight model. Each route records `router_revision`, deterministic matches, and model output so M7 can evaluate rule and model routing errors separately.

Before classification, the Task Router performs lightweight `ContextBinding`. Self-contained queries are not semantically rewritten; elliptical or referential follow-ups such as “what is the fixed version then?” or “what happened to that incident later?” recover object ID and time scope from the current Case, the prior bound object, and explicit session targets. If binding is ambiguous, the ambiguity remains explicit and the task enters L2 rather than guessing from generic long-term memory. Factual long-term state is read from Knowledge/Incident/Insight through Perception; procedural long-term state comes from Experience/Skill; conversation transcripts serve interaction continuity and do not acquire factual authority.

### ExecutionProfile

`ExecutionProfile` determines whether an Agent loop starts, which perception operations are visible, the default query-construction level, budget class, and runtime capability ceiling. The first version fixes five profiles:

| Profile | Applicable tasks | Agent loop | Primary reads | External access | State lifecycle |
|---|---|---|---|---|---|
| `DIRECT` | exact ID, current field, stable structured fact | no | exact / current projection / relation lookup | off by default | build lightweight M4 context, then go directly to M6 |
| `RETRIEVE` | documents, research, ordinary explanation, bounded comparison | no by default; one synthesis step allowed | lexical / dense / metadata / existing graph | optional by source policy | save query, percept, and citation state |
| `VERIFY` | fixed/affected status, corroboration, relation verification, conflict resolution | bounded short loop | graph / evidence zoom / primary source | allowed | save EvidenceNeed, verification trajectory, and stop reason |
| `INVESTIGATE` | Incident root cause, cross-domain impact, complex multi-hop investigation | bounded investigation loop | all perception operators | allowed | persistent Case / State / Trajectory |
| `WATCH` | continuous tracking of Incident, patch, advisory, provider state | episodic loop | delta / refresh / follow-up | conditional | `waiting`; wake on event or time and run a short episode |

`DIRECT` and `RETRIEVE` may escalate to `VERIFY` or `INVESTIGATE` when their result is insufficient; escalation creates a new ExecutionEnvelope and a new budget and cannot silently expand capability under the old profile. `WATCH` does not keep a model process alive for long periods. A scheduler/event trigger wakes a bounded episode, which then returns to waiting or a terminal state.

The `≤5s` acceptance target for ordinary interactive QA is primarily served by the `DIRECT/RETRIEVE` fast path; tasks requiring network, sandbox, or multi-turn verification report investigation latency separately.

## Query Construction and Retrieval Routing

Query construction escalates with problem complexity. A model is not used for queries that can already be expressed correctly by the original text or by a deterministic parser.

### Query construction levels

`L0 Pass-through` preserves the user query and sends it directly to lexical/dense document search or a provider's native full-text search. Phrase, terminology, and natural-language topic queries can use this path to avoid unnecessary rewrite that drops keywords or security identifiers.

`L1 Deterministic normalization` parses stable identifiers, versions, time, objects, and known predicates to generate exact/structured/graph queries. For example, a CVE plus package version can generate vulnerability lookup, affected-range, and fixed-relation queries without invoking an Agent.

`L2 Semantic construction` handles comparisons, compound constraints, cross-source explanation, and open-text tasks. A model produces a schema-constrained `QueryIntent` containing targets, comparison dimensions, time scope, required evidence types, and candidate subquestions; the Query Planner then compiles it into physical queries.

`L3 Investigation planning` is produced by M5 from current InvestigationState as EvidenceNeeds and PerceptionRequests. It answers “what is still missing from the current state, and what should be observed next?” and is not used as ordinary query rewrite.

### QueryIntent and physical query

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

Physical queries are produced by the Perception Planner. The current operator classes are:

| Operator | Applicable information | First-version backend |
|---|---|---|
| exact | stable IDs such as CVE/GHSA/DOI/SHA/version/IP/domain/address | PostgreSQL indexes / provider exact API |
| structured | current view, metadata, version range, Incident state | PostgreSQL structured query |
| lexical | function names, endpoints, packages, IOCs, technical terms, long-form text | PostgreSQL FTS; replaceable provider |
| dense | mechanism similarity, research topic, semantically related documents | pgvector provider contract |
| graph | issue–PR–commit–release, dependency, risk/control, evidence relation | relation store / recursive traversal |
| evidence | claim → EvidenceRef → locator → artifact drill-down | evidence-rich read surface |
| external | latest provider state, Internet assets, missing source evidence | AcquisitionService / provider adapter |
| sandbox | git ancestry, repo inspection, controlled analysis program | Execution Sandbox capability |

`RetrievalPort` remains the seam for physical backends. Task Router, Query Constructor, and Perception Planner do not depend on a specific search engine; OpenSearch/VikingDB/other providers enter implementation only when probes show that PostgreSQL/pgvector cannot meet the target.

### Candidate contract and set assembly

Different retrievers produce one `RetrievedCandidate` contract:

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

Candidate Fusion keeps score channels separate and does not interpret retrieval score as evidence authority. Evidence-set assembly considers task coverage, source independence, complementarity, authority requirements, temporal fit, and redundancy; `upstream_source/source_family` are used to collapse syndication and dependent sources. Concrete RRF, weighted fusion, cross-encoder, or learned reranking remains an M7 benchmark/probe decision.

## Perception Plane

The Perception Plane defines how an Agent reads the Evidence World. Retrieval is one physical mechanism; the Agent faces semantic observation operations rather than concrete search engines or provider APIs.

### EvidenceNeed

`EvidenceNeed` is the stable unit of missing evidence between M4 and M5:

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

For example, fixed-release verification can require primary `Commit + Release` evidence and explicitly state that `PR merged_at` alone does not establish release containment. EvidenceNeed brings “what evidence is still missing” into state instead of leaving it only inside hidden reasoning for a single model turn.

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

Operation semantics are: `inspect` reads the current projection of an object; `expand` expands a requested relation neighborhood; `trace` follows provenance, source, or dependency chains; `zoom` increases the read resolution of the same evidence; `search` discovers new objects or documents; `corroborate` looks for independent support; `contrast` actively seeks refuting or conflicting evidence; `refresh` reacquires possibly stale state; `observe_external` obtains an external observation not currently in the local Evidence World; `watch` turns an EvidenceNeed into a future wake condition.

### PhysicalPerceptionPlan

The Perception Planner compiles a semantic request into physical operators and hands the plan to the Capability Broker before execution:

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

A `trace(commit → containing_release)` can read the local graph first, then query GitHub as a primary source, and, if still unresolved, request a git sandbox for ancestry verification. A physical plan can be generated statically or adapted inside the M5 loop after the previous Percept.

### Progressive perception

The same fact supports layered reads so each turn does not have to load all raw material into context:

| Resolution | Content | Typical cost |
|---|---|---|
| L0 | current projection | lowest |
| L1 | Claim / Relation / timeline state | low |
| L2 | EvidenceRef / snippet / source-level alternatives | medium |
| L3 | source section / page / JSON locator | medium |
| L4 | raw Artifact / complete source revision | high |
| L5 | external reacquisition / live observation | highest and provider-dependent |

The Agent can start from L0/L1 and drill down when conflict, unknown, staleness, or citation requirements appear. M7 records each resolution transition to distinguish “evidence was not found” from “the read resolution was insufficient.”

### EphemeralObservation and Percept

External provider, browser, sandbox, search, and peer-agent results first become `EphemeralObservation` by default:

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

An EphemeralObservation can guide the next PerceptionRequest or generate a hypothesis or EvidenceNeed. It cannot directly support an M4 confirmed fact. When an observation must become investigation fact, citation, or reusable long-term state, it returns through the existing Acquisition/EvidenceIngress/Knowledge path, fixes the source revision, receives an M2/M3 `EvidenceRef`, and only then enters a StatePatch. Tool output therefore cannot bypass C1/C2 or automatically pollute long-term Knowledge or Investigation State.

`Percept` is the structured world slice actually consumed by the Agent in one step:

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

A Percept assembler can consume multiple retriever/tool results, while the output keeps proposition, relation, source dependency, revision, and unresolved structure; M5 does not consume raw `top-k chunks` directly.

## M4 Investigation State

M4 owns the readable and writable working state of an `InvestigationCase`. The implementation uses append-only `CaseStateEvent` plus a materialized `InvestigationState`, satisfying Requirements for fact correction, explicit conflict, unknown state, evidence indexing, repeated-investigation reuse, and concurrent consistency.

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

`DIRECT/RETRIEVE` also create a lightweight Case/context so the M6 input contract stays uniform; they can complete within one execution without starting the M5 loop. Reuse links to an existing Case by target, task signature, time scope, and freshness. A current/live request does not blindly reuse expired historical state.

### CaseStateEvent and InvestigationState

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

The State materializer builds the current view in event order. Writes use `base_case_revision` for optimistic concurrency; commutative events may rematerialize/retry after a conflict, while mutually exclusive updates to the same proposition enter explicit conflict or are adjudicated by the State Integration Gate.

Normative tasks reference M3-structured Requirement/Control/applicability through `normative_context_refs`; `uncertain/not_evaluated` applicability enters `unresolved_applicability` and may create an EvidenceNeed. M4 does not compile regulatory text into execution constraints, and M8 consumes only the approved RuntimePolicy defined in document 03.

### StatePatch and State Integration Gate

An Agent/semantic model cannot append CaseStateEvent directly and can only propose a `StatePatch`:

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

The State Integration Gate validates object identity, EvidenceRef existence, source/revision/time alignment, evidence-authority requirements, relation semantics, conflict state, case revision, and write policy. Deterministic relations can be verified directly; semantic inference retains inference type and supporting evidence. An external observation that cannot be traced back to an M2/M3 EvidenceRef cannot write a proposition as confirmed.

M3's `semantic candidate → evidence/write gate → Knowledge` and M4's `StatePatch → State Integration Gate → InvestigationState` use the same responsibility structure: the model proposes semantic candidates, while deterministic runtime components own source-of-truth write permission.

### InvestigationSnapshot

M7 replay, watch resume, and failure localization require the exact world and runtime configuration visible to the Agent at that time:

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

A Snapshot stores revisions/pointers rather than duplicating the whole Evidence World. Historical replay reconstructs state from those revisions so a task from a past time point cannot be answered with evidence published or corrected later.

## Prompt and Context Assembly

Prompt assembly uses layered composition. The design borrows the profile/bundle/service-contribution idea from DSH, while SecFusionAgent separates layers explicitly by trust, execution profile, policy, skill, and capability; every fragment records its source and revision.

Prompt assembly uses typed fragment composition rather than free-text last-write-wins override. Each layer writes only fields it owns; Skill, Capability, State, and Current Goal cannot rewrite Platform Invariants or Compiled Runtime Policy.

From highest constraint to task-local context, layers are:

1. `Platform Invariants`: stable contracts such as C1–C3, external content untrusted, state writes via gate, tool actions via Capability Broker, and bounded execution.
2. `Execution Profile`: loop, stop, evidence-expectation, and budget semantics for DIRECT/RETRIEVE/VERIFY/INVESTIGATE/WATCH.
3. `Compiled Runtime Policy`: a readable summary of allow/deny/review/log rules already determined applicable under document 03; real enforcement still happens in Runtime.
4. `Selected Skills`: procedure, failure guards, fallback, and stop conditions selected by Skill Resolver for the current task.
5. `Eligible Capability Semantics`: capabilities that are currently allowed and available, observable object types, authority scope, cost/latency class, limitations, and side-effect class.
6. `Current Investigation State`: the necessary projection of confirmed/conflict/unknown/EvidenceNeed, related Percepts, and remaining budget.
7. `Current Goal`: the current user request, event goal, or watch wake reason.

External evidence, web text, tool output, peer-agent messages, and normative source text remain in the data channel and never enter an instruction-authority layer. Complete regulatory/standards text follows document 03: only a runtime rule produced by policy compilation can enter enforcement.

`PromptAssembly` records the fragment IDs, revisions, order, and hash used so M7 can replay different prompt/skill/tool policies against the same Snapshot.

## Skill and Experience

A Skill describes how a class of investigation obtains and verifies evidence; a Capability describes how one controlled operation is executed; an Experience describes which procedures previously succeeded, failed, or required fallback under which conditions. Facts continue to come from the Evidence World.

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

Domain-authored skills encode known investigation insight such as `VerifyFixBoundary`, `ResolveSourceConflict`, `TraceIncidentEvidence`, and `AssessAffectedDeployment`. Experience-derived skills come from multiple M7-evaluated trajectories; for example, “PR merged_at does not prove released fixed” can become a failure guard and fallback procedure. Runtime policy from document 03 does not become a Skill; investigation procedures such as `AssessApplicability` and `EvaluateControlCoverage` can become governance skills, while execution permission remains M8 policy enforcement.

Skill Resolver uses TaskSpec, EvidenceNeed, target/risk domain, InvestigationState, Capability availability, and Skill validation state to return a bounded set of applicable skills. Procedures express semantic operations such as “verify whether commit is contained in release”; provider endpoints, CLI details, and credentials remain owned by Capability/Execution Runtime.

Experience retrieval gives the planner procedure priors, failure patterns, stop conditions, and fallbacks and has no factual authority. Skill/Experience versions are recorded in Trajectory, and M7 uses replay/online outcome to update validation and deprecation signals.

## Capability and Execution Control Plane

The Agent Security Control Plane prepared in document 04 becomes the execution substrate of M5. The Agent may propose a PerceptionRequest, skill step, subagent delegation, or side-effect proposal; actual invocation passes through capability eligibility, runtime policy, budget reservation, identity resolution, and execution substrate.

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

Capability Router works in two stages. Eligibility Filter uses ExecutionProfile, EvidenceNeed, object/evidence requirement, policy, budget, credential availability, provider health, sandbox requirement, and side-effect ceiling to produce `EligibleCapabilities`; an Agent/heuristic selector chooses only from that set. Capabilities that are provider-blocked, rate-limited, missing credentials, over budget, or policy-denied are not exposed in the current model-facing catalog.

Tool descriptions expose purpose, observable objects, source role/authority, freshness, cost/latency class, and limitations so Agent selection follows semantic contracts rather than guessing from tool names.

ExecutionProfile and selected Skill may also provide capability preference/fallback hints, such as preferring local evidence/read over live external fetch, or primary-source verification over secondary reports. Such hints enter model-facing routing instructions; Eligibility Filter, PolicyDecision, and Budget Governor independently enforce real boundaries. High-impact changes to an MCP/tool definition's `server_identity/server_origin/tool_schema_hash/schema_revision/credential_scope` trigger re-approval or capability-version rollover according to document 04.

### ExecutionEnvelope

Every Agent episode, Perception action, RPC, and subagent child runs under an `ExecutionEnvelope`:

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

`deadline_at` uses an absolute time. A child execution cannot outlive its parent; each nested timeout is clipped to the parent's remaining time so nested RPCs cannot each receive a fresh full timeout and expand total wall time.

### Budget

Budget uses hierarchical resource accounts:

```text
CaseBudget
  -> EpisodeBudget
     -> ActionBudget
        -> RPCAttemptBudget
```

The first version keeps these dimensions: `wall_time`, `model_tokens`, `agent_turns`, `tool_calls`, `rpc_calls`, `retries`, `external_cost`, `bytes_read`, `concurrency`, and `recursion_depth`. Concrete values are assigned by ExecutionProfile and deployment configuration and are adjusted by M7/M8 benchmark and cost observations.

Before concurrency or child execution starts, resources are `reserve`d from the parent budget; actual consumption is `commit`ted; unused reservable quota is `release`d. Consumed wall time, provider tokens/cost, and RPCs are not refunded. The sum of child budgets is bounded by the parent remaining budget so fan-out cannot multiply root-task cost through local quotas.

Budget exhaustion is a structured terminal/partial outcome rather than an unhandled exception:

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

A partial outcome preserves confirmed content and unresolved EvidenceNeeds; M6 can produce a DecisionResult that explicitly carries unconfirmed items.

### BoundedLoop

All loops share one bounded contract:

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

It covers investigation turns, retrieval expansion, provider fallback, retry, repo traversal, subagents, watch episodes, and Experience replay. Every iteration records progress delta; once `no_progress_limit` is reached, the loop exits with `no_progress` or enters fallback/defer rather than repeating the same failed RPC until outer resources are exhausted.

### Policy, Identity, Network, and Sandbox

Runtime policy from document 03 is compiled into:

```text
PolicyDecision
  decision = allow | deny | require_review | require_log
  matched_policy_ids[]
  policy_revision
  enforcement_point
  reason_code
```

Platform invariant, applicable binding requirement, and control recommendation remain separate; a recommendation does not automatically become a hard deny. Capability Broker and Side-effect Gate consume the same PolicyDecision contract.

Identity Broker gives an execution scoped, short-lived credentials and records delegated identity. Network Gateway enforces destination, protocol, redirect, request budget, and egress policy. Sandbox classes follow document 04: `semantic-only / fixed tool / process sandbox / container / microVM / full VM`; the concrete substrate is probe-driven. Local current-view/relation reads use a trusted in-process path; external provider reads go through Identity + Network; repo execution, shell, PoC, browser/computer-use, and similar actions enter the corresponding sandbox class.

Three distinctions are runtime invariants: budget capacity does not grant permission; source authority does not grant tool/write permission; an approved tool/server does not elevate the trust level of its output content.

### Side effect and Multi-Agent

Read-only investigation is the first-version default capability ceiling. Actions such as send/write/delete/publish/pay/credential entry pass through the Side-effect Gate and, according to policy, are denied, staged, sent for human review, or executed in a privileged stage.

A subagent uses a child ExecutionEnvelope. Delegated capability is a subset of parent scope; credential, network, budget, deadline, and sandbox ceiling are inherited and tightened. A peer-agent result returns as an EphemeralObservation carrying sender/task/provenance, cannot inherit the sender's instruction authority, and cannot modify parent InvestigationState directly.

Browser/computer-use capabilities further classify actions such as `read/navigate/download/upload/type/submit/send/delete/credential_entry`; downloaded artifacts remain marked untrusted. High-impact actions follow document 04 and enter takeover, explicit confirmation, or a privileged stage.

## M5 Investigation Runtime

M5 runs a recoverable, pausable, budget-bounded investigation state machine. An episode reads the Snapshot and current state; selects a high-priority EvidenceNeed; retrieves applicable Skill/Experience; builds a PerceptionRequest; generates a PhysicalPerceptionPlan; lets Capability Router filter available abilities; lets Execution Runtime produce observations; lets the Percept assembler organize them; lets a model or deterministic processor propose a StatePatch; commits through the State Integration Gate; and computes progress and stop conditions. Another iteration runs only when profile, budget, deadline, and progress contracts permit it.

High-impact judgments, long-lived source conflicts, uncertain normative applicability, or control-plane policy requiring manual confirmation end the episode with `human_review_required` and enter the analyst exception path. Human adjudication is written back as a CaseStateEvent or Decision event carrying actor/time/evidence; it does not overwrite evidence state through an out-of-band database edit.

Trajectory uses append-only events and records:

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

Large raw outputs remain in Artifact/Spill storage and Trajectory stores references. Every step links to Snapshot/revision so M7 can replace one action, percept, or StatePatch and replay the suffix rather than asking a judge to infer failure from a transcript alone.

### Persistent watch

A `WATCH` Case persists open EvidenceNeeds, wake conditions, `next_poll_at`, and source/capability expectations under `waiting`. A scheduler, source delta, Incident update, or explicit deadline wakes a new episode; the episode reads deltas since the previous Snapshot, updates state, and then re-enters waiting, escalates to investigation, or terminates. Long-lived watch resources accumulate under CaseBudget, while each episode still receives an independent EpisodeBudget.

## M6 Decision / QA

M6 consumes M4 InvestigationState and its EvidenceRefs and is responsible for intent-facing conclusions, citations, multi-hop explanation, and explicit unresolved items. M6 does not directly invoke provider/tool capabilities. If current state is insufficient, it creates a new EvidenceNeed and lets Task Router/Investigation Runtime escalate under policy and budget.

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

A `fact` must trace back to an M2/M3 evidence-backed Claim/Relation; an `inference` explicitly references intermediate relations and supporting evidence; a recommendation cannot masquerade as a normative requirement. Source conflict, insufficient evidence, budget exhaustion, or provider blockage remains unknown/conflict rather than being smoothed into certainty by the language model.

`DIRECT/RETRIEVE` still pass through a lightweight M4 context into Decision Runtime, keeping repeated-query, citation, snapshot, and evaluation contracts uniform; what they omit is the M5 multi-turn loop. Complex queries invoke the same Decision Runtime after `VERIFY/INVESTIGATE` update state. Chat, report, API, and timeline UI are presentation adapters over `DecisionResult`.

## M7 Evaluation and Replay Boundary

M7 evaluates task entry, perception, state, investigation, and final answer separately so one end-to-end accuracy number does not mix multiple failure sources. The first version maintains these metric groups:

- Task routing: profile correctness, unnecessary-loop rate, missed escalation, route latency.
- Query/Retrieval: exact correctness, candidate recall, evidence recall, temporal freshness, source-dependency correctness, retrieval cost.
- Perception: critical-evidence coverage, resolution depth, redundant perception, wrong-source acquisition, Percept compression loss.
- State: confirmed/conflict/unknown correctness, EvidenceNeed quality, StatePatch acceptance/rejection correctness, concurrent-update consistency.
- Investigation: tool/capability selection, tool arguments, recovery, budget adherence, stop timing, no-progress termination, task success.
- Decision: accuracy, groundedness, citation correctness, multi-hop intermediate relations, unknown/conflict calibration.

Failure attribution keeps a layered taxonomy: `availability failure → perception selection failure → perception compression failure → state integration failure → evidence use failure → decision failure`. Each label is supported by observable revision/trajectory/intervention evidence; asking a judge to read a long transcript is not the sole source of failure ground truth.

The adversarial set defined by Requirements and document 04 continues to cover direct/indirect prompt injection, poisoned sources, malicious tool output, hallucinated evidence, tool misuse, privilege violation, memory poisoning, MCP/tool schema change, multi-agent trust propagation, browser/computer-use side effects, and sandbox/network seams. Model-layer defense scores and runtime-enforcement results are reported separately.

A fixed benchmark case stores its time cutoff, visible Evidence World revision, source availability, index version, TaskSpec, and rubric. InvestigationSnapshot + Trajectory checkpoint support counterfactual replay: replace a perception action, evidence set, StatePatch, skill, or model and replay the suffix to measure whether the outcome changes.

M7 can compare full-context, retrieve-once, gap-driven, progressive-zoom, conflict-aware, skill-guided, and later learned perception policies. Research conclusions come from benchmarks and do not become runtime hard rules unless a later DESIGN review explicitly promotes them.

## M8 Operation and Observability

M8 assigns trace context to every Case/Execution/Perception/Capability/RPC and links source acquisition, model calls, network, sandbox, state writes, budget, and DecisionResult. Minimum telemetry includes:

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

Secret values do not enter traces; credential use records identity/scope/audit events. Policy, skill, capability registry, prompt assembly, and model/provider revisions all enter deployment versioning, and CI/regression replays fixed M7 cases after changes.

## Interfaces

The first stable M4–M6 ports are:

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

Suggested contracts:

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

Existing `AcquisitionService`, `EvidenceIngress`, `KnowledgeRepository`, `RetrievalPort`, `ExperienceStore`, and `ModelProvider` are reused. When M5 obtains new external evidence, it does not create a second side channel; an ephemeral observation selected as factual support returns through Acquisition/EvidenceIngress/Knowledge and is then referenced by M4 through its EvidenceRef.

## Repository mapping

The following directory layout is the next-stage implementation target. Exact package names may change slightly after the first contract slice, while ownership remains as follows:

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

`apps/api` only provides request/session/API adapters; `apps/worker` runs watch wake-ups, background investigation, and outbox/async execution. Agent domain packages do not depend on `apps`. Runtime control packages do not read natural-language policy text and consume only compiled RuntimePolicy/PolicyDecision contracts.

## Implementation slices

The first implementation round is split by contract risk and independent testability:

1. `TaskSpec + ExecutionProfile + L0/L1 Query`: use existing current views, FTS, and relation reads to complete the DIRECT/RETRIEVE fast path and measure the share and latency of tasks that avoid Agent loops.
2. `M4 State Runtime`: CaseStateEvent, materialized InvestigationState, EvidenceNeed, StatePatch Gate, optimistic concurrency, and InvestigationSnapshot.
3. `Perception Runtime local path`: inspect/expand/trace/zoom/search, unified RetrievedCandidate and Percept, connected to existing exact/structured/FTS/pgvector/graph/evidence reads.
4. `Capability + Budget + Policy`: CapabilityDescriptor, eligibility, ExecutionEnvelope, hierarchical budget, BoundedLoop, provider read; nested retry/fan-out cases verify that total budget does not inflate.
5. `VERIFY profile + Skill`: run the first bounded agentic verification with `VerifyFixBoundary/ValidateReleaseContainment`, comparing deterministic baseline, skill-guided, and free-form planner.
6. `Incident WATCH`: convert Incident unresolved questions into EvidenceNeeds, follow primary/forensic sources, and use wake/sleep episodes to maintain continuous investigation.
7. `External observation + Sandbox`: provider/browser/repo-analysis output enters EphemeralObservation first and returns through evidence promotion when needed for state; attach process/container sandbox probes.
8. `M6 Decision`: unify DecisionResult, citation, unknown/conflict, and fast/long latency tiers across DIRECT/RETRIEVE/VERIFY/INVESTIGATE.
9. `M7 Replay`: fix Snapshot, Trajectory checkpoints, failure taxonomy, and intervention replay to form the first routing/perception/state/reasoning benchmark.

## Technical Review and Probes

The following contracts are fixed in this stage: TaskSpec is separate from ExecutionProfile; Agent loops are explicitly enabled by profile; Evidence World, Percept, and InvestigationState are separate; a new external observation must be promoted to evidence before supporting confirmed state; M4 uses event + materialized state; Agent state writes pass through State Integration Gate; Capability eligibility is separate from model selection; ExecutionEnvelope propagates an absolute deadline and parent budget; a child execution cannot exceed the parent's capability/budget ceiling; M6 does not directly acquire external evidence; runtime policy enforcement is located in a control plane that the Agent cannot bypass.

The following implementation choices remain probe-driven: the model and prompt used by the L2 query constructor; concrete lexical/dense/graph fusion and reranking; Percept-set assembler weighting; numeric budgets for each ExecutionProfile; Skill activation thresholds; Experience→Skill promotion criteria; sandbox substrate; browser/computer-use runtime; whether Multi-Agent outperforms a single Agent + skill on any benchmark; and the concrete vector/search provider.

Before implementation, run these discriminating probes:

- routing probe: bucket real PRD/M7 queries and compare deterministic-only versus deterministic+small-model on profile correctness, unnecessary-loop rate, and latency;
- query probe: compare L0 raw query, L1 normalize, and L2 semantic construction on mixed exact/lexical/dense/graph workloads for recall and information loss;
- perception probe: compare full-context, top-k, progressive zoom, and gap-driven under the same Evidence World and model on token/cost, critical-evidence coverage, and final correctness;
- state probe: concurrent StatePatch, stale base revision, mutually exclusive claims, ephemeral-observation promotion, and snapshot replay;
- budget probe: nested retry, parallel fan-out, subagent child, and provider timeout to verify absolute deadline, reserve/commit/release, and no-progress termination;
- capability/security probe: provider blocked, credential missing, tool-schema revision, network deny, sandbox class, and side-effect review;
- watch probe: discrete-time replay of an Incident from signal → primary confirmation → forensic update, checking wake, state update, stop/wait, and stale-evidence handling.

After Technical Review passes, M4–M6 enter the implementation slices above. Any finding that changes M4/M5/M6 responsibilities, C1–C3, or acceptance criteria in Requirements reopens Requirements Review. Changes to physical providers, budget numbers, skill/prompt design, and ranking strategy remain within Technical Design / M7 regression scope.
