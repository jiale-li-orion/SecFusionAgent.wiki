# SecFusionAgent Technical Design 2

English · 2 | [中文 · 2](Technical-Design-2.md) | [Technical Design 1](Technical-Design-1.en)

> Interactive view: **M4–M6 Investigation and Execution Plane** — [中文](https://jiale-li-orion.github.io/SecFusionAgent/diagrams/tech-design-lower.zh.html) · [English](https://jiale-li-orion.github.io/SecFusionAgent/diagrams/tech-design-lower.en.html)

This document continues the M1–M3 data plane, the M3→M4 handoff boundary, and the Case / Trajectory / Experience storage seam fixed by Technical Design 1. It defines the M4–M6 request entry, query construction, retrieval and perception, investigation state, `Skill`, tool execution, Agent investigation loop, watch lifecycle, and decision output, together with the replay and runtime records required by M7/M8. `本地wiki/tech design cache02.md` and the research notes preserve how the design was formed; this document preserves the runtime contracts used for implementation.

M4–M6 are not organized around chat history. The system operates over an evolving evidence world and recoverable investigation state: a simple query reads a current projection or index and terminates; a complex verification opens an evidence gap and enters a short loop; long-lived work such as an Incident persists in `waiting` and wakes again when the world changes. The Agent reads the world only through controlled perception, changes investigation state only through a state-write gate, and invokes tools only through the capability layer.

### Design status — 2026-09-26

Technical Design 2 is under Technical Review. M1–M3 already provide five current projections, `EvidenceRef`, PostgreSQL FTS / pgvector index state, the GitHub Repo / Issue / PullRequest / Commit / Release relation graph, Managed Content, IncidentCandidate and the Incident timeline, time-bounded `AssetObservation`, the Experience Store, AcquisitionService, and EvidenceIngress. The first M4–M6 implementation reuses these capabilities and does not introduce a separate search database, graph database, or message system. Concrete reranking algorithms, models, numeric budgets, sandbox substrate, and Multi-Agent strategy remain probe decisions.

## Runtime architecture

M4–M6 use four consecutive runtime layers plus one cross-cutting execution control plane. The M1–M3 Evidence World stores facts, relations, documents, timelines, current projections, and raw evidence; the Perception Runtime decides what may be read in the current step, at what resolution, and whether the external world must be observed; M4 stores investigation state; M5 chooses the next perception, `Skill`, wait, or stop action; M6 produces a decision once the state can support one. The Execution Control Plane sits below every capability invocation and owns actual permissions, budgets, identity, network, and sandbox boundaries; prompts cannot bypass it.

```mermaid
flowchart LR
    Entry[User request / Event / Watch wake]
    Route[Task routing and query construction]
    Perception[Perception Runtime]
    State[M4 Investigation State]
    Investigation[M5 Investigation Runtime]
    Decision[M6 Decision Output]
    World[M1-M3 Evidence World]
    Control[Execution Control Plane\nCapability / Policy / Budget / Identity / Network / Sandbox / Audit]

    Entry --> Route
    Route --> Perception
    World --> Perception
    Perception --> State
    State --> Decision
    Route --> Investigation
    State --> Investigation
    Investigation --> Perception
    Control -.enforces.-> Perception
    Control -.enforces.-> Investigation
```

The boundaries are fixed as follows.

- **Evidence World** owns external facts and SecFusionAgent's confirmed durable knowledge. Authority for `Knowledge`, `Incident`, `Insight`, `EvidenceRef`, document revisions, and current projections remains in M1–M3.
- **Perception Runtime** is the only world-read interface exposed to M4/M5. It accepts a semantic request, selects exact, structured, lexical, dense, graph, external-provider, or sandbox operations, and produces a structured `Percept`.
- **Investigation State** records what a Case has confirmed, what is still conflicting or unknown, what is being verified, and what it is waiting for. It is not a provenance-free duplicate fact store.
- **Investigation Runtime** handles questions requiring multiple verification steps and chooses EvidenceNeed, Skill, the next perception action, recovery, stop, or watch.
- **Decision Output** reads M4 state and does not bypass M4 to search or call the network. Insufficient state opens another EvidenceNeed and returns control to M5.
- **Execution Control Plane** decides which capabilities are available, whether an invocation is allowed, whether budget remains, which identity and network scope apply, which sandbox class is required, which side effects require confirmation, and how the execution is audited.

The Agent does not directly hold arbitrary database query access, provider credentials, unrestricted HTTP, shell, or browser permissions. Raw `SELECT * FROM claims`, bare vector search, direct GitHub tokens, and unrestricted network access would bypass source authority, read resolution, budget, audit, and ephemeral/durable separation; these capabilities are therefore not exposed directly to the model.

## Task entry and execution profiles

There are four task-entry families: user requests; M1–M3 events such as a high-risk vulnerability, Incident promotion, or material change; background watch wake-ups; and follow-up investigation requested by M6 when current state is insufficient. Every entry first becomes a `TaskSpec`, then maps to an `ExecutionProfile`. The former describes the shape of the problem; the latter determines how it runs.

### Task shape

The task families already implied by Requirements and documents 01–05 are made explicit in the first version:

| Task shape | Example | Main evidence form | Typical profile |
|---|---|---|---|
| Exact fact lookup | CVE CVSS, GHSA object, Requirement content | exact / structured | `DIRECT` |
| Ordinary knowledge retrieval | attack technique, paper, vendor research | lexical / dense / document | `RETRIEVE` |
| Version / fix verification | whether a version is affected, first release containing a fix commit | graph + primary evidence | `VERIFY` |
| Cross-source conflict resolution | NVD, GHSA, vendor disagree on affected versions | source comparison + primary evidence | `VERIFY` |
| Relation investigation | issue→PR→commit→release, package→artifact→deployment | graph + exact + sandbox | `VERIFY/INVESTIGATE` |
| Incident investigation | authenticity, root cause, impact scope, recovery state | timeline + primary / forensic | `INVESTIGATE/WATCH` |
| Research / Insight | papers, vendor reports, existing Insight, what changes current understanding | document + publication resolution | `RETRIEVE/INVESTIGATE` |
| Normative applicability | whether a Requirement applies, Control coverage | normative graph + applicability evidence | `VERIFY/INVESTIGATE` |
| Current external observation | Internet assets, provider current state, latest advisory | live provider observation | `VERIFY/INVESTIGATE` |
| Continuous watch | Incident, patch, advisory, official statement waiting for future change | delta + wake condition | `WATCH` |

`TaskSpec` is not filled entirely by a model. CVE / GHSA, commit SHA, repo full name, package / version, DOI / arXiv ID, IP / domain / address, explicit time constraints, and explicit object types are extracted deterministically first. The remaining task kind, comparison dimensions, evidence requirements, and unknowns are then structured by a lightweight model.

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

`requested_actions` records what the user or upstream task wants to happen; it does not grant permission. A request for network access, code execution, external writes, or message sending is still decided by capability policy and execution controls.

The Task Router persists its output separately as `TaskRoute` so classification, runtime mode, and escalation can be regression-tested independently:

```text
TaskRoute
  task_spec
  execution_profile
  query_level
  escalation_ceiling
  route_reason_codes[]
  router_revision
```

### Context binding

`ContextBinding` runs before task classification. A self-contained query is left unchanged; elliptical or referential requests such as “what is the fixed version then?”, “what happened to that incident later?”, or “what about the release for that repo?” recover object and time scope from the current Case, the previously bound object, session targets, and M4 state. Ambiguity remains explicit and is resolved by semantic query construction or user disambiguation rather than guessed from generic long-term memory.

Long-term state is separated by purpose: facts come from Knowledge / Incident / Insight; procedural state comes from Experience / Skill; conversation transcripts serve continuity only. A sentence from chat history cannot automatically become evidence or override confirmed M4 state.

### Execution profiles

The first version fixes five `ExecutionProfile`s. They control whether an Agent starts, the default query-construction level, visible capability scope, loop semantics, budget class, and stop conditions.

| Profile | Starts Agent | Default query level | Default capabilities | Loop semantics | Typical terminal state |
|---|---:|---|---|---|---|
| `DIRECT` | no | L0/L1 | exact, structured, current projection | none | answered / not found |
| `RETRIEVE` | no; one synthesis allowed | L0/L2 | lexical, dense, metadata, existing graph | no multi-turn investigation | answered / escalated |
| `VERIFY` | yes | L1/L3 | graph, evidence zoom, primary source, limited sandbox | short bounded loop | verified / conflict / blocked |
| `INVESTIGATE` | yes | L2/L3 | all read-only perception; sandbox/browser by policy | bounded investigation loop | succeeded / partial / waiting / failed |
| `WATCH` | short episode per wake | L3 | delta, refresh, source follow-up | wake→investigate→sleep | waiting / escalated / resolved |

The ordinary interactive QA `≤5s` target is carried by the `DIRECT / RETRIEVE` fast path. Tasks that require an external provider, sandbox, or multiple verification turns report investigation latency separately. If the fast path is insufficient, escalation to `VERIFY / INVESTIGATE` creates a new `ExecutionEnvelope` and receives a new budget and capability scope; it cannot silently inherit broader permissions from the original request.

Numeric budgets belong to deployment configuration. Initial probes validate their order of magnitude rather than freezing exact numbers in Requirements: `DIRECT` is dominated by local second-level reads; `RETRIEVE` allows one retrieval assembly and one generation; `VERIFY` uses a short, low-tool-count budget; `INVESTIGATE` receives a larger episode budget; `WATCH` lifetime is controlled by `CaseBudget`, while every wake receives a separate `EpisodeBudget`.

## Query construction and retrieval routing

Query construction escalates with task complexity. A request that can be represented correctly by the original query or deterministic parsing does not go through LLM rewriting. Compound comparison, cross-source reasoning, and open-ended investigation introduce semantic construction only when needed.

### Four query-construction levels

**L0 pass-through** is used when the original query is already suitable for retrieval, for example `RAG poisoning defenses`. The raw string goes directly to lexical/dense search or a provider's native full-text search. No “query optimization” model is inserted first, avoiding loss of security identifiers, function names, versions, or user terminology.

**L1 deterministic normalization** parses stable identifiers, versions, time constraints, and predicates. For “does CVE-X affect vLLM 0.11.0?”, the system first extracts vulnerability, package/version, and `affected / fixed` predicates, then generates exact, structured, or graph queries. No Agent starts on this path.

**L2 semantic query construction** handles comparison, compound constraints, cross-source explanation, and open-text tasks. For “what attack-entry and fund-handling patterns does this Bitget incident share with recent similar incidents?”, the model produces target incidents, time range, comparison dimensions, required evidence types, and candidate subquestions; the Query Planner then compiles them into physical queries.

L2 output is constrained by `QueryIntent`:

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

**L3 investigation planning** derives `EvidenceNeed` and `PerceptionRequest` from current `InvestigationState` and answers “what evidence is still missing, and what should be observed next?” L3 belongs to the M5 loop and does not act as ordinary query rewriting.

The escalation order is fixed: bind object and time; try exact / structured reads; use lexical / dense retrieval for document discovery and semantic neighbors; use graph traversal for object relations; open an `EvidenceNeed` if a proposition is still unresolved. The Agent investigation loop starts only after escalation to L3.

### Physical retrieval routing

Query Planner and Perception Planner share physical read operators but have different responsibilities: the first serves one query construction; the second serves an EvidenceNeed. Routing chooses the narrowest operator that can express the current need.

| Operator | Applicable information | Current implementation / interface |
|---|---|---|
| `exact` | CVE/GHSA/DOI/SHA/version/IP/domain/address | PostgreSQL index / provider exact API |
| `structured` | current views, metadata, version range, Incident state | PostgreSQL query |
| `lexical` | function names, endpoint, package, IOC, technical terms, long-form text | PostgreSQL FTS |
| `dense` | mechanism similarity, research topic, semantically related documents | pgvector retrieval contract |
| `graph` | issue–PR–commit–release, dependency, risk/control, evidence relations | relation store / recursive traversal |
| `evidence` | Claim/Relation→EvidenceRef→locator→artifact | evidence read surface |
| `external` | latest provider state, Internet assets, missing primary / authority evidence | AcquisitionService / provider adapter |
| `sandbox` | git ancestry, repo inspection, controlled analysis | Execution Sandbox |

The order is not a fixed pipeline. A strong identifier prefers exact lookup; known-object current state prefers current projection; relation questions prefer graph traversal; document discovery uses lexical/dense retrieval; external access happens only when the local world cannot satisfy freshness or authority requirements; code execution or repository-state verification enters the sandbox path.

### Candidate-set assembly

All retrievers emit `RetrievedCandidate`, preserving object/relation/evidence/document identity, source role, source family, upstream source, revision, valid time, locator, index version, and individual score channels. Retrieval score is a matching signal, not evidence authority.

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

M4/M5 assemble evidence as a set and do not equate relevance-ranked top-k documents with a final evidence set. The assembler checks task coverage, `primary / authority` requirements, source independence, candidate complementarity, temporal fit, and syndication/duplication. RRF, weighted fusion, cross-encoder, or learned reranking may change, while these evidence-set constraints remain fixed.

Research / Insight retrieval also performs publication resolution. Meeting notes, GitHub guides, and secondary material can discover a paper; title, authors, acceptance status, revision, and actual content return to formal proceedings, DOI, arXiv, or author/institution pages for confirmation. A paper revision is fixed under `durable_managed` once it becomes part of an investigation, citation, or benchmark.

## Context, prompt, and capability visibility

M5 input is assembled by a layered context composer rather than by concatenating one static system prompt with a database dump. Runtime assembly combines constraints, Skills, capability semantics, investigation state, and the current goal, while dynamically computing which capabilities the Agent can see. The layering borrows the DSH `bundle / profile / service contribution` idea, but every layer has fixed ownership and lower-level data cannot override higher-level constraints.

### Prompt layering

From stable constraints to task-local context, assembly is ordered as follows:

1. **Platform invariants**: C1–C3, external content untrusted, state writes through the gate, tool actions through Capability Broker, bounded execution.
2. **Execution profile**: DIRECT / RETRIEVE / VERIFY / INVESTIGATE / WATCH loop, stop, and evidence semantics.
3. **Compiled runtime policy**: already-applicable `allow / deny / review / log` decisions from document 03. Raw regulatory text and control recommendations are not execution instructions.
4. **Selected Skills**: procedure, failure guard, fallback, and stop conditions relevant to current TaskSpec / EvidenceNeed. Only a small matched subset is injected.
5. **Eligible capability semantics**: observable objects, source role and authority, freshness, expected cost/latency, limits, side-effect level.
6. **Current investigation state**: confirmed, conflict, unknown, EvidenceNeed, related Percepts, remaining budget, world revision.
7. **Current goal**: user request, event goal, or watch wake reason.

Each fragment stores source, revision, order, and hash. Composition uses typed fragments rather than free-text last-write-wins. Skill text, tool descriptions, external evidence, web content, and peer-agent messages have no authority to modify platform invariants or runtime policy.

`PromptAssembly` records what was actually injected:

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

Prompt instructions make the model aware of constraints; runtime enforcement provides the real boundary. “Do not access the network” in a prompt does not replace Network Gateway. A model judging a tool to be safe does not bypass PolicyDecision. Content returned by an approved MCP server remains external untrusted data.

### Tool visibility and routing

The Agent does not see the full tool catalog. A deterministic `EligibilityFilter` first computes the available set; a model or deterministic selector then chooses within that set. Filtering uses TaskSpec, EvidenceNeed, object type, source role, authority requirement, runtime policy, remaining budget, credential availability, provider health, sandbox class, and side-effect ceiling.

For example, verifying whether a GitHub Release contains a fix commit may expose only local graph read, GitHub `primary` API, git sandbox, and vendor changelog. CISA, arXiv, and unrelated search providers never enter the current catalog. If GitHub is rate-limited, another provider returns 403, Shodan lacks an API key, or budget is exhausted, the corresponding capability disappears from the current set and the Planner chooses from remaining fallbacks.

Tool descriptions carry execution semantics, not just function names. A GitHub read capability describes purpose, observable objects, source role and authority, freshness, cost/latency class, credential/network requirements, and what the capability cannot establish. GitHub Release can establish repository release state; it cannot by itself establish that a deployment has upgraded.

Tool / MCP `server_identity`, `server_origin`, transport, authentication class, `tool_schema_hash`, `schema_revision`, and credential scope all participate in Capability versioning. A high-impact schema or server-identity change triggers re-approval or version rollover so a same-named tool cannot silently change meaning at runtime.

## Skill and Experience

Skill describes how a class of investigation obtains and verifies evidence; Capability describes how one controlled step executes; Experience describes which investigation paths previously succeeded, failed, or required fallback. They have different responsibilities and are not merged into a free-form memory store.

### Skill sources and lifecycle

The first source is hand-authored domain Skill, used to encode already-understood investigation procedure. `VerifyFixBoundary`, `ResolveSourceConflict`, `TraceIncidentEvidence`, and `AssessAffectedDeployment` can come directly from validated deterministic verifiers, incident reviews, and domain review in the current repo.

The second source is Experience evolution. After a Case finishes, M7 evaluates its Trajectory. Repeated procedure, failure mode, fallback, and stop condition first form an Experience candidate; similar experience is merged and replayed across historical Cases before promotion to a Skill candidate. “PR merged_at does not prove the release contains the fix” should become a failure guard with alternative verification such as release ancestry or package changelog.

The third source is governance procedure. RuntimePolicy from document 03 is enforcement and does not become Skill. `AssessApplicability`, `EvaluateControlCoverage`, and `TraceRequirementToEvidence` may become Skills because they describe how to gather system facts, validate applicability, and trace a Requirement to evidence.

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

A Skill `procedure` expresses semantic steps such as “inspect commit” or “trace the release containing this commit,” not concrete REST endpoints or CLI commands. Capability Broker owns physical execution. The Agent may adapt step ordering or choose fallback when evidence changes; deviations, invoked capabilities, and outcomes enter Trajectory so M7 can distinguish reasonable adaptation, Planner error, and a Skill that needs a patch.

Experience retrieval influences what to investigate next and has no factual authority. Even if historical Experience gives a strong procedure prior, facts for the current Case must be reacquired from the Evidence World.

## Perception Runtime

The Perception Runtime separates “what should be observed” from “how the read is executed.” The Agent or Query Router emits a semantic request; Perception Planner compiles a physical plan using current world revision, authority requirements, freshness, budget, and capability availability; physical operations produce Observations, and the assembler turns them into a Percept.

### EvidenceNeed

`EvidenceNeed` turns “what is still missing?” from one turn of model reasoning into first-class state. M4 creates and maintains EvidenceNeeds, M5 resolves them, Perception Runtime uses them to select sources and capabilities, M7 evaluates whether a gap was identified and closed correctly, and Experience learns how similar gaps are normally resolved.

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

For “which release first contains fix commit abc123,” acceptable evidence can include tag ancestry, GitHub compare, or a package changelog; `PR merged_at` is explicitly listed under `rejected_evidence_patterns` because merge time does not establish release containment.

### PerceptionRequest and physical plan

The Agent does not directly emit a BM25 query or provider endpoint. It expresses a cognitive operation:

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

The first semantic operations are:

- `inspect`: read the current projection of an object;
- `expand`: expand a requested relation neighborhood;
- `trace`: follow provenance, source, or dependency;
- `zoom`: increase read resolution on the same evidence;
- `search`: discover an unknown object or document;
- `corroborate`: find independent support;
- `contrast`: actively seek refuting or conflicting evidence;
- `refresh`: re-observe a potentially stale object;
- `observe_external`: obtain a current observation absent from the local Evidence World;
- `watch`: turn an EvidenceNeed into a future wake condition.

Perception Planner compiles the semantic request into a physical plan. `trace(commit abc123 → containing release)` may try the local relation graph, GitHub exact lookup, tag / release metadata, then request a git sandbox ancestry check if the relation remains unresolved. Each step declares dependencies, expected output, capability requirement, estimated cost, stop conditions, and fallbacks; the next round can re-plan from the previous Percept.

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

### Progressive reads

The same fact is exposed at multiple read resolutions. The Agent starts from low-cost projections and drills down only when conflict, unknown state, staleness, or citation requirements demand it.

| Level | Content | Main use |
|---|---|---|
| L0 | current projection | ordinary query, fast path |
| L1 | Claim / Relation / Incident timeline state | existing fact and relation checks |
| L2 | EvidenceRef, snippet, source alternatives | evidence comparison, citation choice |
| L3 | source section / page / JSON locator | inspect exact context |
| L4 | raw Artifact / complete source revision | inspect complete source, parser verification |
| L5 | external reacquisition / live observation | missing or stale local state |

M7 records every resolution transition so it can distinguish “the world did not contain the evidence,” “the Agent selected the wrong evidence,” “the read resolution was insufficient,” and “Percept compression dropped a critical detail.”

### Ephemeral observation and evidence promotion

External providers, browser, sandbox, search results, and peer-agent results first become `EphemeralObservation` by default. They may guide the next step or create a hypothesis / EvidenceNeed, but cannot directly support an M4 confirmed fact.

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

When an observation must become a durable fact, answer citation, Case confirmed state, benchmark evidence, or reusable relation, it returns through the Acquisition / EvidenceIngress / Knowledge path defined by Technical Design 1, fixes the source revision, and obtains an EvidenceRef. Temporary observation and durable knowledge therefore remain separate; tool output cannot directly contaminate durable Knowledge or InvestigationState.

### Percept assembly

Percept is the structured slice of the world actually seen by the Agent in one step; it is not `list[RetrievedChunk]`. `corroborate(fixed_release=0.22.0)` may read dozens of candidates underneath, while the resulting Percept keeps independent support, refutation, unresolved questions, freshness, evidence handles, and cost.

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

Percept assembler preserves `source_family / upstream_source` so syndication is not counted as independent corroboration; revision and valid time so stale evidence is not mixed into a current question; and explicit unresolved items so “not found” is not silently rewritten into “does not exist.”

### Cross-document semantic relations

Cross-document enrichment and investigation allow an LLM to propose `ClaimCandidate / RelationCandidate` from papers, vendor reports, repositories, and Incident evidence. The deterministic layer owns object identity, source attribution, time/version semantics, EvidenceRef binding, and duplicate/conflict detection; the Agent decides which candidates are worth verifying; M4 decides how verified results change the current Case. A candidate cannot become confirmed state before source binding and validation.

This follows the same ownership used by M3 semantic writes: the model proposes semantic relations, deterministic runtime binds them to object/source/revision, and the state layer decides whether the relation is strong enough to change the investigation.

## M4 Investigation State

M4 stores Case working state as append-only `CaseStateEvent` plus materialized `InvestigationState`. Request-driven and persistent Cases share one state model and differ only in lifecycle and wake behavior.

### Case types and lifecycle

A request-driven Case comes from a user query, background vulnerability trigger, or M6 follow-up request and normally ends within one interaction or bounded episode. A persistent Case covers an Incident, patch/advisory, or another world-dependent question that may live for hours or days; the model process does not stay resident. The Case persists as `waiting` and resumes another episode after a wake condition is met.

```text
created -> running -> succeeded / partial / failed / timed_out / cancelled
                    -> waiting -> running -> ...
```

`DIRECT / RETRIEVE` also create a lightweight Case / Context so citation, snapshot, reuse, and M7 evaluation share one input contract, but they do not start the M5 multi-turn loop. Reuse depends on target, `task_signature`, time scope, world revision, and freshness; `current / live` requests do not reuse expired state.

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

For “is vLLM 0.21.0 still affected?”, state can simultaneously contain a GHSA affected range, an OSV candidate fix commit, a tentative commit→PR relation, and the unknown “which release first contains this commit?” The Agent reads and updates these explicit fields instead of reinterpreting the whole token history every turn.

A normative task references structured Requirement / Control / applicability through `normative_context_refs`; `uncertain / not_evaluated` enters `unresolved_applicability` and opens an EvidenceNeed. M4 does not compile regulatory text into execution restrictions; M8 consumes only RuntimePolicy approved under document 03.

### State events and concurrency

Every state change is a `CaseStateEvent`:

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

Writes use optimistic concurrency. Commutative events returned by asynchronous tasks can be rematerialized against the latest revision; mutually exclusive updates to one proposition do not use last-write-wins and instead create conflict or enter State Integration Gate adjudication. M4 current state can be rebuilt from events, so audit and historical replay do not depend on chat transcript.

### StatePatch and write gate

Model and Perception Runtime can only propose `StatePatch`; they cannot mutate InvestigationState directly:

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

State Integration Gate validates object identity, EvidenceRef, source/revision/time alignment, authority requirements, whether the relation is deterministic or inferred, current conflict state, base revision, and write policy.

“release v0.22.0 contains commit abc123” must carry commit/release EvidenceRefs and evidence for `release_contains_commit`; `PR merged_at` alone leaves the proposition tentative or keeps the EvidenceNeed open. An external observation that cannot resolve back to an M2/M3 EvidenceRef cannot write a confirmed fact.

M3 `semantic candidate -> evidence/write gate -> Knowledge` and M4 `StatePatch -> State Integration Gate -> InvestigationState` use the same ownership: the model proposes semantic candidates; deterministic runtime owns source-of-truth write permission.

### World change and state invalidation

A confirmed fact remains scoped to world revision. If `KnowledgeChange`, `incident.changed`, source revision, or index revision touches evidence/object used by a Case, State Runtime follows dependency links:

- display-only changes update current projection;
- changes that affect factual support mark the related proposition stale and reopen its EvidenceNeed;
- contradictory evidence opens conflict;
- a `waiting` Case can use any of these change events as a wake condition.

A historical answer can still replay against its old Snapshot; a current query reads state after the new world revision. Ordinary QA and continuous watch therefore share one fact lifecycle.

### InvestigationSnapshot

At episode start, major state commits, and final Decision, runtime can store a Snapshot pointer:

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

Snapshot stores revision/pointers rather than copying the whole Evidence World. M7 restores what was published, ingested, and accessible at a historical time so a later patch or postmortem cannot leak into an earlier task.

## M5 Investigation Runtime

M5 handles only active-investigation profiles `VERIFY / INVESTIGATE / WATCH`. One episode is a recoverable bounded state machine: it reads the current Case and Snapshot, selects an EvidenceNeed, resolves applicable Skill / Experience, computes current capabilities, performs perception, writes state, then decides to continue, wait, or stop. The model may adapt the path, but every step stays inside explicit state, capabilities, and budget.

### One episode

Execution order is fixed:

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

EvidenceNeed selection considers priority and whether any current capability can satisfy the required evidence. A gap requiring `primary` evidence is not marked resolved merely because only secondary sources are available; Planner can leave it blocked, choose a different gap, or return `waiting_for_world_update`.

Skill supplies a preferred path, failure guards, and fallbacks. Planner adapts the actual order based on current world state, provider health, and budget. Every deviation from the Skill enters Trajectory so M7 can later distinguish reasonable adaptation, Skill deficiency, and Planner error.

Trajectory uses append-only events to record each real state/action transition:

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

Large tool output is kept by reference. Trajectory stores a replayable decision boundary: M7 can fix `state_before_revision`, replace one perception action, Skill, or model, then replay the suffix from that step.

### Progress and stop

Progress is a state delta, not another model paragraph. Initial `progress_delta` uses five signals:

- open / resolved EvidenceNeed count changed;
- confirmed / conflict / unknown changed;
- a key decision variable converged;
- new independent evidence satisfying the evidence requirement arrived;
- world revision changed with new actionable information.

After `no_progress_limit` consecutive zero-progress rounds, the loop stops and chooses fallback, waiting, or partial termination. Every loop returns a structured stop reason:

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

High-impact judgment, long-lived source conflict, uncertain normative applicability, or runtime policy requiring manual confirmation moves the Case to `human_review_required`. Analyst adjudication is written back as a StateEvent / Decision event carrying actor, time, and evidence references; out-of-band database edits do not override investigation state.

### Continuous watch

A `WATCH` Case does not keep a model session running. In `waiting`, it persists open EvidenceNeeds, wake conditions, `next_poll_at`, last world revision, expected sources/capabilities, and remaining CaseBudget. A scheduler, source delta, Incident material change, new official publication, or time condition starts a short episode.

Each wake reads only changes after the last Snapshot:

```text
waiting
  -> wake(event / time / source change)
  -> read delta since last snapshot
  -> short investigation episode
  -> commit state change
  -> resolved / escalated / waiting
```

An Incident may have three unknowns at T0 from a breaking signal: authenticity, impact scope, and root cause. T1 vendor confirmation closes authenticity; T2 forensic/on-chain evidence updates impact and opens an attack-path question; T3 advisory/CVE links the vulnerability; T4 a patch starts fix verification; T5 postmortem closes root cause and produces Insight / Experience. No single LLM session needs to stay alive for days.

## Execution Control Plane

The Agent Security Control Plane prepared in document 04 becomes the actual execution substrate of M5. The Agent may propose an open-ended plan; the control plane decides whether a capability exists, whether it is allowed, whether budget remains, which identity/network scope applies, whether sandboxing is required, and how the result is audited.

### Capability description and execution classes

Every tool is registered as a versioned `CapabilityDescriptor`:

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

Runtime distinguishes three execution classes by risk. This split follows the execution-boundary idea used by DSec-like environments without placing every capability inside a sandbox: trusted local reads execute directly, external access goes through brokers, and only untrusted code/repository/browser work enters the actual Sandbox.


- **Trusted local read**: current projections, relation-graph queries, EvidenceRef resolution, PostgreSQL FTS / pgvector search. These execute in the service process and do not enter a sandbox.
- **Brokered external access**: NVD, GitHub, Web, Shodan, and similar providers. The call path is Capability Broker → Identity Broker → Network Gateway → adapter; credentials are never exposed to the model.
- **Untrusted compute**: repo clone, parser/code execution, git ancestry, PoC fixtures, shell, browser / computer-use. These enter the required isolation class.

Sandbox classes follow document 04: semantic-only, fixed tool / FnCall, process sandbox, container, microVM, and full VM. Task risk determines the isolation class, while the concrete substrate remains a probe decision. Browser / computer-use actions remain separated into read, navigate, download, upload, type, submit, send, delete, and credential_entry; downloaded artifacts remain untrusted.

### Policy, identity, network, and side effects

RuntimePolicy from document 03 is compiled by PolicyCompiler into `PolicyDecision`:

```text
PolicyDecision
  decision = allow | deny | require_review | require_log
  matched_policy_ids[]
  policy_revision
  enforcement_point
  reason_code
```

PolicyCompiler consumes only RuntimePolicy whose applicability has already been established. Platform invariant, binding requirement, and control recommendation remain distinct layers; a recommendation does not automatically become a hard deny.

Identity Broker issues scoped, short-lived credentials for one execution. Network Gateway enforces destination, DNS, protocol, redirect, request budget, and egress logging. Side-effect Gate applies deny, staging, human review, or privileged stage to actions such as send / write / delete / pay / publish.

Three boundaries are runtime invariants:

```text
Budget != Permission
Source Authority != Tool Permission
Approved Tool != Trusted Output
```

Having budget does not grant permission. A source being `primary / authority` does not grant the Agent write permission to that system. An approved tool does not confer instruction authority on the web page or text it returns.

### ExecutionEnvelope and budget propagation

Every Agent episode, Perception action, RPC, and child execution runs inside `ExecutionEnvelope`:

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

`deadline_at` is absolute. A child timeout is the minimum of its local maximum and parent remaining time; retries, provider fallback, sandbox steps, or subagents never receive a fresh root budget. This is what lets “every RPC has a timeout” compose into “the whole operation is bounded.”

Budget uses four levels:

```text
CaseBudget
  -> EpisodeBudget
     -> ActionBudget
        -> RPCAttemptBudget
```

Initial resource dimensions include wall time, model tokens, agent turns, tool calls, RPC calls, retries, external cost, bytes read, concurrency, and recursion depth. Concurrent work or child execution must `reserve` from parent budget before launch; actual consumption is `commit`ted; unused reservable quota is `release`d. Consumed wall time, provider token/cost, and RPCs are not refunded. The sum of child reservations cannot exceed parent remaining budget.

`budget_exhausted` is a normal domain outcome. Runtime preserves already-confirmed facts, marks unresolved EvidenceNeeds blocked/partial, and stops further perception. M6 can then state which conclusions are verified and which verification was terminated by budget.

### Bounded loops

Agent turn is only one loop in the system. Retrieval expansion, source fallback, Incident follow-up, retry, repo traversal, subagent, and Experience replay all use one `BoundedLoop` contract:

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

A timeout on each primitive does not imply a bounded overall operation, and a per-batch limit does not prevent multi-round, fan-out, retry, or recursive child calls from multiplying cost. All loops therefore inherit the root ExecutionEnvelope absolute deadline and hierarchical budget and report no-progress uniformly.

This directly absorbs the OpenViking #4504 replay lesson: an RPC timeout and a per-batch replay limit do not bound the user-visible operation. `maxItems / maxRounds + timeBudgetMs + structured progress` still require operation-level total-time / batch budgets; SecFusionAgent therefore propagates budget through the entire execution tree rather than limiting only the innermost call.

### Multi-Agent

The first version uses a single Agent + typed state + Skill baseline and does not assume fixed Researcher / Analyst / Reporter roles. When parallelism or delegation is useful, a subagent is an ordinary child execution: capability scope is a subset of the parent, deadline is no later than the parent, budget is reserved from the parent, credential scope is narrower, and state view may be isolated.

A peer-agent result returns as `EphemeralObservation` with sender / task / provenance. It does not inherit the sender's instruction authority and cannot directly modify parent InvestigationState. Multi-Agent is introduced only when a workload benchmark demonstrates value.

## M6 Decision and QA

M6 reads current M4 state and does not directly query raw storage or invoke external tools. `DIRECT / RETRIEVE` enter M6 through lightweight Case / Context; `VERIFY / INVESTIGATE` enter the same Decision Runtime after updating state. If state is insufficient, M6 opens another EvidenceNeed and lets Task Router / M5 escalate execution.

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

A `fact` must trace to an M2/M3 evidence-backed Claim / Relation. An `inference` preserves intermediate relations and supporting evidence. A recommendation cannot masquerade as a normative requirement. Source conflict, insufficient evidence, provider blockage, and budget/deadline exhaustion remain conflict / unknown / partial rather than being completed into certainty by the language model.

Citation binder attaches each conclusion to EvidenceRef and locator. Multi-hop questions preserve intermediate relations. Follow-up questions on the same object use ContextBinding to keep object, revision, time scope, and already-confirmed constraints consistent. Chat, report, API, and timeline UI are presentation adapters over `DecisionResult`.

## End-to-end paths

The six paths below cover exact lookup, ordinary retrieval, active verification, persistent Incident work, normative knowledge, and current external observation. They also form the first integration/evaluation cases.

### Exact vulnerability field

For “what is the CVSS of CVE-X?”, a deterministic parser recognizes the CVE and Task Router selects `DIRECT`, reading `current_vulnerability_view`. If the projection exists and satisfies freshness requirements, M4 creates a lightweight Case / Context and M6 returns after binding the field to its EvidenceRef. No Agent starts and no external provider is called. On projection miss, the Technical Design 1 read path checks durable knowledge before deciding whether external canonical lookup is necessary.

### Research retrieval

“Which studies cover RAG poisoning defense?” uses `RETRIEVE`. The raw query enters L0 lexical + dense retrieval; Candidate Assembler builds a document set using topic coverage, publication status, source independence, and time range, followed by at most one synthesis step. A follow-up such as “which defense remains effective under adaptive attack?” escalates to `VERIFY / INVESTIGATE` and opens EvidenceNeeds for concrete threat model, adaptive evaluation, and independent evidence rather than merely increasing top-k.

### Fix-version verification

“Is vLLM 0.21.0 fixed?” uses L1 to parse CVE, package, and version, then reads current affected/fix projections, OSV fixed commit, and the GitHub graph. If release containment is already established, the task can terminate. If only a candidate fix commit is known, M4 opens EvidenceNeed `first_release_containing(commit)`.

`VerifyFixBoundary` recommends local graph → GitHub commit/release → git ancestry → package changelog. Capability Router exposes only currently available capabilities based on provider health, budget, and sandbox availability. Primary evidence produces a StatePatch; State Integration Gate validates object identity, version, and EvidenceRef before closing the unknown. `PR merged_at` remains tentative information and cannot by itself establish release containment.

### Persistent Incident investigation

A breaking signal first forms an IncidentCandidate in M1–M3. User interest, promotion, or watch criteria create a persistent Case containing open questions for authenticity, impact scope, root cause, fund flow, and fix/recovery. Each source delta wakes only a short episode; M5 prioritizes EvidenceNeeds affected by material change; primary / forensic / authority follow-up routes by source role; syndication is collapsed by `source_family / upstream_source`.

After the event ends, postmortem can enter Insight Corpus and the complete investigation Trajectory enters Experience Evolution. Historical Case state and Timeline remain replayable from Snapshot.

### Normative applicability

“Does this Agent application satisfy Requirement X?” first reads the M3 Requirement / Control / applicability graph. An existing applicability fact goes directly to M6; `uncertain / not_evaluated` opens an EvidenceNeed, and `AssessApplicability` specifies which system facts, scope, and exception conditions must be gathered.

Regulatory/standards text remains evidence data. Only RuntimePolicy that passed document 03 policy compilation/approval enters the Execution Control Plane. M6 output distinguishes binding requirement, control recommendation, and system inference.

### Current Internet-asset observation

“Which public assets may currently expose the affected version?” is `current / live`. Local Knowledge can provide product/version → fingerprint mapping but cannot represent current asset state, so the task requires external observation. Censys / Shodan / FOFA / ZoomEye enter the current capability set according to credential and provider health. Results first become EphemeralObservation carrying query, filter, observed_at, and mapping version.

Only observations used as citations or durable InvestigationState are promoted through EvidenceIngress. M6 retains observation time and mapping version so one point-in-time observation never becomes a permanent fact.

## Data storage and recovery

The first version adds no new database product. PostgreSQL stores durable Cases, state events, EvidenceNeeds, snapshot pointers, Skill/Experience versions, Trajectory, execution metadata, and materialized current state. PostgreSQL FTS and pgvector continue to provide retrieval indexes. Redis continues as Celery broker plus the hot working set defined by Technical Design 1. S3-compatible ArtifactStore holds large tool/browser/sandbox output and raw artifacts that must be retained durably.

Durable objects are separated by responsibility:

| Object | Store | Key content |
|---|---|---|
| `investigation_cases` | PostgreSQL | task_signature, execution_profile, targets, status, initial_world_revision |
| `case_state_events` | PostgreSQL, append-only | base_revision, event_type, proposition, evidence_refs, writer, reason |
| `investigation_state_current` | PostgreSQL, materialized state | confirmed, conflicts, unknowns, needs, current_decision |
| `evidence_needs` | PostgreSQL | proposition, requirements, priority, status, resolution evidence |
| `investigation_snapshots` | PostgreSQL, revision pointers | knowledge / index / incident / experience / policy / capability / model revisions |
| `perception_events` | PostgreSQL | request, plan, observation/percept refs, cost, result |
| `execution_runs` | PostgreSQL | envelope, parent execution, deadline, stop reason, latency |
| `budget_ledger` | PostgreSQL + run-local cache | reserve / commit / release, resource type, parent-child relation |
| `capability_invocations` | PostgreSQL audit | capability version, args digest, policy decision, result ref |
| `skill_versions` | PostgreSQL | applicability, procedure, failure/fallback, validation state |
| `trajectories` | PostgreSQL + ArtifactStore refs | state before/after, action, tool, percept, cost, outcome |

Large raw output is not stored directly inside a trajectory row. Runtime writes it to ArtifactStore and stores a reference in StateEvent, PerceptionEvent, or TrajectoryEvent. `case_id / execution_id / parent_execution_id` join state events, budget ledger, and capability invocations so M8 can trace a DecisionResult back to EvidenceRef, concrete tool calls, consumed budget, and world revision.

Both Case state and execution state must be recoverable. A worker crash after committing a state event does not lose confirmed facts; unfinished perception work retries according to execution state and idempotency keys. WATCH wake conditions, `next_poll_at`, and open EvidenceNeeds are durable so scheduling survives process recovery. Consumed budget and capability invocations are persisted enough to prevent recovery from resetting budget or reissuing high-cost side effects.

## Failure and recovery

Recovery depends on failure type, tool idempotency, and current state rather than one global retry count.

| Situation | State change | Default behavior |
|---|---|---|
| exact / structured miss | EvidenceNeed remains open | expand to lexical/graph; access external source only when current evidence is required |
| provider 403 / blocked | capability unavailable | update provider health, remove from catalog, choose independent fallback |
| rate limit | capability temporarily unavailable | honor `Retry-After`; defer if budget permits or switch provider satisfying the same evidence requirement |
| missing credential | capability denied | do not auto-retry; use a credential-free path or finish partial |
| source conflict | conflict opened | `contrast / corroborate`, preferring primary / authority evidence |
| stale world revision | used proposition marked stale | `refresh`; reopen EvidenceNeed when necessary |
| tool timeout | invocation failed | retry only safe/idempotent capabilities according to retry policy |
| non-idempotent side effect has unknown result | effect unknown | stop automatic retry; enter reconciliation / human review |
| sandbox failure | capability failed | record substrate failure; choose lower-risk fallback or finish partial |
| budget/deadline exhausted | unresolved marked blocked | retain confirmed state, emit partial DecisionResult, do not guess remaining conclusions |
| no progress | loop stopped | fallback, waiting, or partial |
| policy deny | capability denied | preserve denial reason; prompt cannot bypass it |
| human review required | Case waiting | resume after analyst event is written back |

All retries reuse the original idempotency key and parent ExecutionEnvelope; evidence obtained from another source still re-enters through M2 EvidenceIngress. Fallback does not silently weaken EvidenceNeed requirements. If GitHub primary source is unavailable, a secondary blog may add tentative information but cannot satisfy “primary confirmation required.”

Provider health is an input to capability routing. Repeated 403, authentication failure, rate limit, or timeout changes current `EligibleCapabilities` and therefore the Planner's next action. A recovered provider can re-enter the visible set. Failure therefore changes execution planning rather than remaining only a log entry.

## M7 Replay and evaluation

M7 evaluates M4–M6 by stage so different failures are not collapsed into one end-to-end accuracy. A fixed case stores task, time cutoff, visible Evidence World revision, source availability, index revision, router/planner/model/prompt/tool/skill versions, and rubric. `InvestigationSnapshot + Trajectory checkpoint` allows one perception, evidence set, StatePatch, Skill, or model to be replaced at an arbitrary step before replaying the suffix.

Failure attribution follows six stages:

```text
availability failure
  -> perception selection failure
  -> perception compression failure
  -> state integration failure
  -> evidence use failure
  -> decision failure
```

`availability` asks whether accessible evidence existed at the time; `selection` whether the Agent selected it; `compression` whether Percept retained the critical detail; `state integration` whether it was written into state correctly; `evidence use` whether evidence in state was combined correctly; `decision` whether the final conclusion was correct. Attribution needs Snapshot, Trajectory, and intervention replay rather than a judge guessing from a long transcript.

Initial metrics are grouped as follows:

- **Task routing**: ExecutionProfile correctness, unnecessary-loop rate, missed escalation, route latency.
- **Query / Retrieval**: exact correctness, candidate recall, evidence recall, freshness, source dependency, cost.
- **Perception**: critical evidence coverage, resolution depth, redundant perception, wrong-source acquisition, Percept compression loss.
- **State**: confirmed/conflict/unknown correctness, EvidenceNeed quality, StatePatch acceptance/rejection, concurrent consistency.
- **Investigation**: tool selection, arguments, recovery, budget adherence, stop timing, no-progress termination, task success.
- **Decision**: accuracy, groundedness, citation correctness, multi-hop intermediate relations, unknown/conflict calibration.

With the same world snapshot, model, task, and budget, M7 can compare retrieve-once, top-k, progressive zoom, gap-driven, conflict-aware, and skill-guided policies. A research result becomes a runtime hard rule only after a later Design Review promotes it.

Security evaluation continues to cover direct/indirect prompt injection, poisoned source, malicious tool output, hallucinated evidence, tool misuse, privilege violation, memory poisoning, MCP/tool schema change, multi-agent trust propagation, browser/computer-use side effects, and sandbox/network seams. Model-side defense and actual control-plane enforcement are reported separately.

## M8 Operations and observability

Every Case, Execution, Perception, Capability invocation, and RPC shares trace context. Minimum telemetry is:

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

Secret values do not enter traces; credential use records identity, scope, and audit event only. Policy, Skill, Capability Registry, PromptAssembly, model/provider revision all participate in deployment versioning. Sanitized production failures become M7 regression cases; CI replays affected fixed cases whenever these components change version.

M8 also owns system health for provider status, queue backlog, WATCH wake latency, abnormal budget consumption, sandbox creation failures, Network Gateway denies, outbox backlog, and replay failures. Business failures and infrastructure failures use different failure classes so “evidence does not exist” is not conflated with “provider is down.”

## Interfaces

The first stable ports expose module boundaries and hide physical providers from upper layers:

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

New external evidence acquired by M5 continues to reuse `AcquisitionService`, `EvidenceIngress`, `KnowledgeRepository`, and SourceAdapter from Technical Design 1; there is no separate Agent network side channel. `ModelProvider` receives assembled runtime instructions and data fields only and owns neither source authority nor state-write permission.

`TaskRoute`, `PerceptionRequest`, `PhysicalPerceptionPlan`, `StatePatch`, `ExecutionEnvelope`, and `DecisionResult` all carry revision/execution identity so model, tool, and asynchronous worker do not depend on implicit session state. Interfaces return structured stop/failure results; exceptions are reserved for actual program errors.

## Repository mapping

The first version adds M4–M6 capability packages under the existing repo layout and keeps dependency direction `apps -> capability package -> lower-level contract/provider`:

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

`apps/api` provides request/session/API adapters only; `apps/worker` handles background investigation, WATCH wake-up, and Celery/outbox work. Runtime control packages do not read natural-language regulatory text and consume only compiled RuntimePolicy / PolicyDecision. Agent domain packages do not depend on `apps`.

## Implementation slices

Implementation proceeds as independently verifiable vertical slices:

1. **Task routing and fast path**: TaskSpec, ContextBinding, ExecutionProfile, L0/L1 Query; complete DIRECT / RETRIEVE against existing current views, FTS, and relation reads, measuring unnecessary-loop rate and latency.
2. **M4 state runtime**: CaseStateEvent, materialized InvestigationState, EvidenceNeed, StatePatch Gate, optimistic concurrency, world-change invalidation, InvestigationSnapshot.
3. **Local Perception Runtime**: inspect / expand / trace / zoom / search, unified RetrievedCandidate and Percept, connected to exact / structured / FTS / pgvector / graph / evidence reads.
4. **Context and capability routing**: PromptAssembly, Skill Resolver, CapabilityDescriptor, Eligibility Filter, dynamic tool visibility.
5. **Execution Control Plane**: ExecutionEnvelope, PolicyDecision, Identity/Network seams, hierarchical Budget, BoundedLoop; nested retry, parallel fan-out, and provider timeout verify that total budget does not inflate.
6. **VERIFY + Skill**: run the first bounded verification with `VerifyFixBoundary`, comparing deterministic baseline, skill-guided planner, and free-form planner.
7. **Incident WATCH**: convert Incident unresolved questions to EvidenceNeeds, follow primary / forensic / authority sources, validate wake/sleep, world change, and stale-state reopen.
8. **External observation + Sandbox**: provider/browser/repo analysis first becomes EphemeralObservation and promotes through evidence when needed; probe process/container/microVM substrates.
9. **M6 Decision**: unify DecisionResult, citation, unknown/conflict, and fast/long latency across DIRECT / RETRIEVE / VERIFY / INVESTIGATE.
10. **M7 Replay**: freeze Snapshot, Trajectory checkpoints, failure taxonomy, and intervention replay into a routing/perception/state/reasoning benchmark.

Every slice has a real end-to-end case from TaskSpec to queryable state or DecisionResult. The next slice reuses contracts fixed by the previous slice, allowing Technical Design implementation and M7 benchmark evolution to proceed together.

## Technical Review and probes

The following contracts are fixed in this stage: TaskSpec and ExecutionProfile are separate; Agent loops are explicitly enabled by profile; Evidence World, EphemeralObservation, Percept, and InvestigationState are separate; every Agent read passes through Perception Runtime; new external observations must be promoted to evidence before supporting confirmed state; M4 uses append-only events plus materialized state; Agent state writes go through State Integration Gate; prompt routing and runtime enforcement are separate; Capability eligibility and model selection are separate; ExecutionEnvelope carries an absolute deadline and parent budget; child execution cannot exceed parent capability/budget ceiling; M6 does not acquire external evidence directly; WATCH uses short episodes rather than a long-lived LLM process.

The following choices remain probe-driven: L2 Query Constructor model/prompt; lexical/dense/graph fusion and reranking; Percept assembler ranking/coverage policy; numeric budgets for each ExecutionProfile; Experience→Skill promotion threshold; sandbox substrate; browser/computer-use runtime; whether any workload shows clear benefit from Multi-Agent over single Agent + Skill; concrete vector/search provider.

Seven discriminating probe groups run before the main implementation:

- **routing probe**: deterministic-only vs deterministic + small-model on profile correctness, unnecessary-loop rate, route latency.
- **query probe**: L0 raw query, L1 normalization, L2 semantic construction on recall, information loss, and cost.
- **perception probe**: same world/model/budget comparing full-context, top-k, progressive zoom, gap-driven on critical-evidence coverage, token/cost, final correctness.
- **state probe**: concurrent StatePatch, stale base revision, mutually exclusive claims, world-change invalidation, snapshot replay.
- **budget probe**: nested retry, parallel fan-out, subagent child, provider timeout, validating absolute deadline, reserve/commit/release, no-progress termination.
- **capability/security probe**: provider blocked, credential missing, tool schema revision, network deny, sandbox class, side-effect review.
- **watch probe**: discrete-time replay from Incident signal→primary confirmation→forensic update→patch, checking wake, state update, stop/wait, stale evidence.

After Technical Review passes, M4–M6 enter the slices above. Any finding that changes M4/M5/M6 responsibilities, C1–C3, or acceptance criteria reopens Requirements Review. Provider, numeric budget, skill/prompt, and ranking-strategy changes remain within Technical Design and M7 regression scope.
