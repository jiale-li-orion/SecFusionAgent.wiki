# SecFusionAgent

[English](Home.en.md) | 中文

**SecFusionAgent：智能体驱动的 AI 安全情报融合与研判系统**，是面向 AI 安全知识情报场景的智能体系统项目，对应“中国电子杯”第三届高校 ICT 产教融合创新大赛赛题九《智能体驱动的 AI 安全知识情报系统设计与实现》（奇安信科技集团股份有限公司）。

当前阶段：**M1–M3 DATA PLANE FIRST PASS IMPLEMENTED / INTEGRATION PROBE PENDING**。

Requirements 已冻结 M1–M8、C1–C3、风险边界与验收口径。Requirements-SPEC 规定系统需要回答的问题、模块职责与验收口径；01 建立统一的 source、evidence、object、relation 与 retrieval contract，使漏洞数据库、代码与开发平台、论文、厂商技术报告、安全研究、法规标准和互联网资产情报能够进入同一数据语义；02 确定传统 CTI 标准、规则和平台能力的复用范围，并划定 SecFusionAgent 自身承担的 AI Security 语义加工与调查 ownership；03 将法规、标准和治理框架组织为独立的 normative knowledge，使 requirement、control、applicability 与 runtime policy 能进入查询和执行约束；04 将模型/数据与 Agent/Application 的开放安全问题组织成可追溯 evidence、风险关系和持续更新的前沿 security insight；05 单独定义 Incident / News Watch 的 breaking signal、primary/forensic/authority source、事件聚类、timeline、promotion 和持续富化语义。当前 DESIGN 在这些语义基础上进一步定义 Hot/Warm/Durable 数据生命周期、`Observation`、`Object`、`Claim`、`Relation` 等可执行 contract、组件 ownership、M1/M2/M3 processing path，以及 Case/Trajectory/Experience 的调查经验演化。

## 当前状态与阶段计划

本轮 Technical Design Review 已重新对照 Requirements、01–05 与 `本地wiki` 完成，第一轮 Data Plane 代码也已经开始按该基线落地。当前已经实现 NVD Hot Bug working set、Hot→Durable Promotion、`Observation/EvidenceArtifact`、`Object/ExternalIdentifier/Claim/Relation/EvidenceLink`、OSV/GitHub Advisory/CISA KEV provider-backed enrichment、Incident signal clustering/promotion/timeline、arXiv managed document revision/chunk、GitHub target repo selective index、current projection，以及 Case/Trajectory/Experience 的 versioned storage seam。所有新增 provider read 都重新进入 acquisition/evidence boundary；canonical write 采用 knowledge revision + transactional outbox；同一来源的新 snapshot 会 supersede 自己的旧 current claim/relation，不同来源之间的冲突继续保留。当前本地质量门为 `ruff + mypy + pytest`，本轮 29 个测试通过。

当前 Data Plane 的下一步从“搭骨架”转为 **真实基础设施与真实来源 integration probe**。Docker registry 由本机环境另行配置；PostgreSQL/Redis/MinIO 的真实 migration、transaction/outbox、worker retry 和 artifact probe 尚未完成，因此当前测试通过代表 domain/transaction contract 的第一轮实现成立，不等价于部署闭环。Incident Watch 目前只有标准 RSS breaking source 适配器和 source-role/promotion contract，primary/forensic source 的真实 onboarding 仍按 05 文档继续 probe；Managed Content 已做到 arXiv PDF/revision/chunk，HTML projection、embedding 与 Hybrid Retrieval 留到 Retrieval 阶段；GitHub target repo 当前只持有 repo metadata/current claim，issue/PR/commit/release graph 后续继续扩展。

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
