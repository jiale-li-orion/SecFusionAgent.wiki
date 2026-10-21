# SecFusionAgent

[English](Home.en) | 中文

**智能体驱动的 AI 安全情报融合与研判系统。** 当前产品覆盖持续采集、证据留存、情报阅读、事件时间线、分类资料库、私人问答调查，以及显式发布的 HTML 研报。

## 当前状态 — 2026-10-21

代码仓库 `main` 截至 2026-10-19 为 `e75646e`。M1–M3 数据平面、M4–M6 调查研判、Task Runtime、评测基础设施和四入口 Product Web 已有可运行实现；当前验收按模块区分代码完成、受控运行和开放世界质量。2026-10-17 初赛评估及后续修复各有独立时间、来源与 deployment，不能直接当作当前生产在线成绩。

本地 Compose 暂停后台文档模型、自动编研和新增 WATCH 唤醒。采集、证据、词法索引、确定性富化以及用户发起的问答/调查保持可用。读取已有 HTML 研报不调用模型，也未新增每日金额上限。

[当前验收台账](Current-Acceptance) 是统一待办入口：已实现项目关闭原 TODO，剩余能力维持明确验收条件。[初赛评估（2026-10-17）](Evaluation-Preliminary-2026-10-17) 单独留存严格 QA、富化、监测的冻结样本、失败分母和复现坐标；完整历史世界回放、真实隔离、A2A 传输、生产恢复及开放质量仍待后续验证。09-27 实现复查与 10-08 决赛复查属于历史记录，不作为当前任务清单。

## 产品与维护入口

- [产品体验](Product-Web-Experience-2026-10)与[视觉系统](Product-Web-Visual-System)。
- [信息质量、摘要与公开/私人 HTML 研报](Information-Quality-and-Reports-2026-10)。
- [账户与个性化](Product-Accounts-and-Personalization)、[知识网络](Product-Knowledge-Network)。
- [代码与模块 README](https://github.com/jiale-li-orion/SecFusionAgent)、[公开工程文档站](https://jiale-li-orion.github.io/SecFusionAgent/)。

TD1 持有数据平面；TD2 持有调查与执行；TD2A 持有 Product Application/API；TD3 持有测量与评测。PRD 的 M1–M8、C1–C3 及验收要求不因本轮文档整理而降低。模块 README 说明当前实现，跨模块权威仍由 Wiki 设计持有。

## 文件索引

| 文件 | 内容 |
|---|---|
| [Requirements-SPEC](Requirements-SPEC) | 需求基线：拆解依据、模块分层（M1–M8、C1–C3）、评测口径与命题标准映射 |
| [01-Data-Sources-and-Processing](01-Data-Sources-and-Processing) | 数据源处理基线：来源权威归属、持久化与索引策略，以及四类 AI 安全风险的数据源补充边界 |
| [02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership) | 技术设计准备：现有 CTI 工作流、规则复用、LLM 自动化边界与 SecFusionAgent 归属划分 |
| [03-Normative-Knowledge-and-Policy](03-Normative-Knowledge-and-Policy) | 技术标准与政策法规：规范知识、适用性、控制项映射、运行时策略与官方来源监测 |
| [04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security) | 模型、数据与 Agent 应用安全：风险分类体系、可追溯文献与厂商案例、前沿安全情报监测、Agent 安全控制面预备设计 |
| [05-Incident-News-Intelligence](05-Incident-News-Intelligence) | Incident / News Watch：突发信号、primary / forensic 来源、事件聚类、时间线、晋升与后续富化数据源 |
| [Technical Design 1](Technical-Design-1) · [EN](Technical-Design-1.en) | 技术设计 1：Bug Stream / Incident Watch / Insight Corpus 的热 / 温 / 持久生命周期、技术栈、M1/M2/M3 处理路径、M3→M4 handoff，以及 Case / Trajectory / Experience 调查经验演化接缝 |
| [Technical Design 2](Technical-Design-2) · [EN](Technical-Design-2.en) | 技术设计 2：M4–M6 Task Routing、Perception、Investigation State、Skill、Capability / Budget / Sandbox Runtime、Decision / QA，以及 M7/M8 的 replay 与 telemetry 接缝 |
| [Technical Design 2A](Technical-Design-2A) | Application Backend / Product Interface：基于当前实现冻结 Product API、Use Case、DTO/Read Model、Workbench/Product/A2A 分轨、HTTP/SSE、错误、幂等、健康检查与前端状态 ownership |
| [Technical Design 3](Technical-Design-3) | Measurement / Model Execution / Evaluation：WorldSnapshot 与 historical read、PromptAssembly/ModelAttempt 持久化、模型 usage/budget 结算、BenchmarkSuite/Run、M6 QA 与 Agent/Security benchmark、DeploymentRevision、regression 和 competition report |
| [产品账户、会话与个性化](Product-Accounts-and-Personalization) | 注册/登录、账户隔离、关注推荐及真实会话恢复；2026-10-08 实现契约 |
| [初赛评估（2026-10-17）](Evaluation-Preliminary-2026-10-17) | 本地冻结数据与模型的 QA 27/28、两跳 25/26、M3 P/R 99.659% 与 M1 时延 FAIL；区分开发复测、首次留出及开放世界验收 |
| [决赛标准复查](Finals-Readiness-Review-2026-10-08) | 逐项对照赛题第七节 2.2；历史评测与当时 Product 交付复查 |
| [Implementation Review 2026-09-27](Implementation-Review-2026-09-27) | TD1/TD2→代码一致性复验、赛题评分目的性复验、历史接口与当时缺口 |
| [赛题九原文](赛题：网信产业应用赛道‐智能体驱动的-AI-安全知识情报系统设计与实现) | 赛题 PDF 的文字整理稿，章节编号与评分项照原文 |
