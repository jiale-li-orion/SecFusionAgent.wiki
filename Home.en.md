# SecFusionAgent

English | [中文](Home)

**Agent-driven AI security intelligence fusion and assessment.** The current product combines continuous evidence collection, intelligence reading, event timelines, a subject-filtered material library, private questions/investigations and explicitly published HTML briefings.

## Current state — 2026-10-21

The code repository's `main` branch was last verified at `e75646e` (2026-10-19). M1–M3, M4–M6, Task Runtime, the evaluation substrate and the four-space Product Web have working implementations. Acceptance distinguishes implemented code, bounded validation, and open-world quality. The 2026-10-17 preliminary evaluation has a separate frozen deployment and cannot be treated as a current production measurement.

Local Compose pauses unattended document-model stages, automatic editorial and new WATCH wakeups. Collection, evidence, lexical indexing, deterministic enrichment and user-requested QA/investigation remain available. Report reads use deterministic HTML rendering and do not call a model. No daily monetary cap is imposed.

Start with the [current acceptance register](Current-Acceptance) and the [preliminary evaluation (Chinese, 2026-10-17)](Evaluation-Preliminary-2026-10-17): it closes implemented TODOs and retains explicit requirements for historical-world replay, real isolation, full A2A transport, M3 model-budget settlement, production recovery and broader live-quality denominators. The 09-27 implementation review and 10-08 finals review are historical checkpoints, not the current task list.

## Product and implementation contracts

- [Product experience](Product-Web-Experience-2026-10) and [visual system](Product-Web-Visual-System).
- [Information quality, summaries and public/private HTML reports](Information-Quality-and-Reports-2026-10).
- [Accounts and personalization](Product-Accounts-and-Personalization); [knowledge networks](Product-Knowledge-Network).
- [Code and module guides](https://github.com/jiale-li-orion/SecFusionAgent) and [engineering portal](https://jiale-li-orion.github.io/SecFusionAgent/).

TD1 owns the data plane; TD2 owns investigation/execution; TD2A owns Product Application/API; TD3 owns measurement/evaluation. Requirements remain the authority for M1–M8 and C1–C3 acceptance. Module READMEs refine implementation, not cross-module ownership.

## File Index

| File | Content |
|---|---|
| [Requirements-SPEC](Requirements-SPEC.en) | Requirement baseline: decomposition rationale, module layering (M1–M8, C1–C3), evaluation criteria and mapping to the competition scoring criteria |
| [01-Data-Sources-and-Processing](01-Data-Sources-and-Processing.en) | Data source processing baseline: source authority, persistence and indexing strategy, and the data source extension boundary of the four AI security risk categories |
| [02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership.en) | Technical Design preparation: existing CTI workflow, rule reuse, LLM automation boundary and SecFusionAgent ownership |
| [03-Normative-Knowledge-and-Policy](03-Normative-Knowledge-and-Policy.en) | Technical standards and policies and regulations: normative knowledge, applicability, control mapping, runtime policy and official source monitoring |
| [04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security.en) | Model, data and Agent application security: risk taxonomy, traceable literature and vendor cases, frontier security intelligence monitoring, preparatory design of the Agent security control plane |
| [05-Incident-News-Intelligence](05-Incident-News-Intelligence.en) | Incident / News Watch: breaking signal, primary/forensic source, event clustering, timeline, promotion and subsequent enrichment data sources |
| [Technical Design 1](Technical-Design-1.en) | M1–M3 Data Plane, M3→M4 handoff, storage/runtime architecture and the Case/Trajectory/Experience seam |
| [Technical Design 2](Technical-Design-2.en) | M4–M6 Task Routing, Query Construction, Perception, Investigation State, Agent Runtime, Execution Control Plane and Decision/QA |
| [Topic 9 original text](赛题：网信产业应用赛道‐智能体驱动的-AI-安全知识情报系统设计与实现) | Plain-text transcript of the competition topic PDF, with chapter numbering and scoring items following the original |
| [Technical Design 2A](Technical-Design-2A) | Current Product Application/API contracts |
| [Technical Design 3](Technical-Design-3) | Measurement/evaluation contracts |
| [Current acceptance](Current-Acceptance) | Implemented scope, retained evidence and open criteria |
| [Preliminary evaluation, 2026-10-17 (Chinese)](Evaluation-Preliminary-2026-10-17) | Frozen QA and M3 metrics, canonical M1 delay failure, exact reproducibility scope |
