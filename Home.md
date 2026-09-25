# SecFusionAgent

**SecFusionAgent：智能体驱动的 AI 安全情报融合与研判系统**，是面向 AI 安全知识情报场景的智能体系统项目，对应“中国电子杯”第三届高校 ICT 产教融合创新大赛赛题九《智能体驱动的 AI 安全知识情报系统设计与实现》（奇安信科技集团股份有限公司）。

当前阶段：**DESIGN REVIEW COMPLETE / PROBE READY（M1–M3 Data Plane）**。

Requirements 已冻结 M1–M8、C1–C3、风险边界与验收口径。Requirements-SPEC 规定系统需要回答的问题、模块职责与验收口径；01 建立统一的 source、evidence、object、relation 与 retrieval contract，使漏洞数据库、代码与开发平台、论文、厂商技术报告、安全研究、法规标准和互联网资产情报能够进入同一数据语义；02 确定传统 CTI 标准、规则和平台能力的复用范围，并划定 SecFusionAgent 自身承担的 AI Security 语义加工与调查 ownership；03 将法规、标准和治理框架组织为独立的 normative knowledge，使 requirement、control、applicability 与 runtime policy 能进入查询和执行约束；04 将模型/数据与 Agent/Application 的开放安全问题组织成可追溯 evidence、风险关系和持续更新的前沿 security insight；05 单独定义 Incident / News Watch 的 breaking signal、primary/forensic/authority source、事件聚类、timeline、promotion 和持续富化语义。当前 DESIGN 在这些语义基础上进一步定义 Hot/Warm/Durable 数据生命周期、`Observation`、`Object`、`Claim`、`Relation` 等可执行 contract、组件 ownership、M1/M2/M3 processing path，以及 Case/Trajectory/Experience 的调查经验演化。

## 当前状态与阶段计划

本轮 Technical Design Review 已重新对照 Requirements、01–05 与 `本地wiki` 完成。当前 information intake / data plane 没有继续阻塞实现的结构性缺口：Bug Stream 使用 external canonical cold store + Redis hot working set + promotion；Incident Watch 使用 SignalItem / IncidentCandidate / durable timeline；Insight Corpus 与 Normative Knowledge 使用 managed durable pipeline；PostgreSQL 持有 SecFusionAgent 的长期 knowledge/current projection，MinIO/S3 持有需要长期固定的 raw artifact，derived retrieval index 保持可重建；M1/M2/M3 的 acquisition、identity/correlation、normalization、enrichment、promotion、backpressure、outbox、failure/replay 与 package ownership 已形成实现基线。

当前 DESIGN 的下一步是 **PROBE + 第一轮 vertical slice 实现**：先验证 Hot Bug lifecycle、GitHub structured source、Incident Watch、Managed Content、PostgreSQL knowledge/retrieval、on-demand asset 与 Experience evolution，再按 `Foundation → Hot Bug → Promotion/Canonical Knowledge → Enrichment → Incident Watch → Managed Content/Retrieval → Current Projection → Source Expansion → Experience` 推进。Probe 改变 provider、性能参数或部署组件时回写 Technical Design；若结果需要改变 M1–M8、C1–C3 或验收口径，则重新进入 Requirements Review。

下一阶段 Technical Design 转向 **M4–M6 Investigation / Retrieval / Reasoning Plane**。该阶段再定义自然语言 query 到 `QueryModel / RetrievalPlan` 的构造，exact ID、metadata、sparse lexical、dense vector、graph traversal 与 external provider query 的路由和融合，rerank / evidence assembly，M4 confirmed/conflict/unknown context 的一致性与并发写入，M5 investigation planning、Experience retrieval 与 Agent Security Control Plane，以及 M6 grounded reasoning、citation、多跳解释和普通 QA / long investigation 路由。M7 在这一阶段补齐 retrieval/trajectory/answer benchmark，M8 补齐 observability、capability/identity/sandbox/network/policy enforcement。

Website：[jiale-li-orion.github.io/SecFusionAgent](https://jiale-li-orion.github.io/SecFusionAgent/)

## 文件索引

| 文件 | 内容 |
|---|---|
| [Requirements-SPEC](Requirements-SPEC) | 需求基线：拆解依据、模块分层（M1–M8、C1–C3）、评测口径与命题标准映射 |
| [01-Data-Sources-and-Processing](01-Data-Sources-and-Processing) | 数据源处理基线：来源 authority、持久化与索引策略，以及四类 AI 安全风险的数据源补充边界 |
| [02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership) | Technical Design 预备：现有 CTI workflow、规则复用、LLM 自动化边界与 SecFusionAgent ownership |
| [03-Normative-Knowledge-and-Policy](03-Normative-Knowledge-and-Policy) | 技术标准与政策法规：规范知识、适用性、control mapping、运行时 policy 与官方来源监测 |
| [04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security) | 模型、数据与 Agent 应用安全：风险 taxonomy、可追溯文献与厂商案例、前沿安全情报监测、Agent 安全控制面预备设计 |
| [05-Incident-News-Intelligence](05-Incident-News-Intelligence) | Incident / News Watch：breaking signal、primary/forensic source、事件聚类、timeline、promotion 与后续富化数据源 |
| [Technical-Design](Technical-Design) | 技术设计：Bug Stream / Incident Watch / Insight Corpus 的 Hot/Warm/Durable 生命周期、技术栈、M1/M2/M3 处理路径，以及 Case/Trajectory/Experience 调查经验演化 |
| [赛题九原文](赛题：网信产业应用赛道‐智能体驱动的-AI-安全知识情报系统设计与实现) | 赛题 PDF 的文字整理稿，章节编号与评分项照原文 |
