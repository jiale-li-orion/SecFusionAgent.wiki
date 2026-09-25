# SecFusionAgent

[English](Home.en.md) | 中文

**SecFusionAgent：智能体驱动的 AI 安全情报融合与研判系统**，是面向 AI 安全知识情报场景的智能体系统项目，对应“中国电子杯”第三届高校 ICT 产教融合创新大赛赛题九《智能体驱动的 AI 安全知识情报系统设计与实现》（奇安信科技集团股份有限公司）。

当前阶段：**M1–M3 数据平面首轮实现完成 / 集成探针待执行**。

技术要求已冻结 M1–M8、C1–C3、风险边界与验收口径。Requirements-SPEC 规定系统需要回答的问题、模块职责与验收口径；01 建立统一的来源、证据、对象、关系与 retrieval 契约，使漏洞数据库、代码与开发平台、论文、厂商技术报告、安全研究、法规标准和互联网资产情报能够进入同一数据语义；02 确定传统 CTI 标准、规则和平台能力的复用范围，并划定 SecFusionAgent 自身承担的 AI 安全语义加工与调查归属；03 将法规、标准和治理框架组织为独立的规范知识，使 requirement、control、applicability 与 runtime policy 能进入查询和执行约束；04 将模型/数据与 Agent/应用层的开放安全问题组织成可追溯证据、风险关系和持续更新的前沿安全洞察；05 单独定义 Incident / News Watch 的突发信号、primary / forensic / authority 来源、事件聚类、时间线、晋升和持续富化语义。当前技术设计在这些语义基础上进一步定义热 / 温 / 持久三层数据生命周期、`Observation`、`Object`、`Claim`、`Relation` 等可执行契约、组件归属、M1/M2/M3 处理路径，以及 Case / Trajectory / Experience 的调查经验演化。

## 当前状态与阶段计划

本轮技术设计评审已重新对照要求基线、01–05 与 `本地wiki` 完成，第一轮数据平面代码也已经开始按该基线落地。当前已经实现 NVD 热漏洞工作集、热到持久晋升、`Observation/EvidenceArtifact`、`Object/ExternalIdentifier/Claim/Relation/EvidenceLink`、OSV / GitHub Advisory / CISA KEV 由提供方支撑的富化、Incident 信号聚类 / 晋升 / 时间线、arXiv 受管文档版本与切块、GitHub 目标仓库选择性索引、当前投影，以及 Case / Trajectory / Experience 的带版本存储接缝。所有新增的来源读取都重新进入采集与证据边界；权威写入采用知识版本加事务性发件箱；同一来源的新快照会取代它自己的旧当前主张与关系，不同来源之间的冲突继续保留。当前本地质量门为 `ruff + mypy + pytest`，本轮 29 个测试通过。

当前数据平面的下一步从“搭骨架”转为 **真实基础设施与真实来源的集成探针**。Docker 仓库镜像由本机环境另行配置；PostgreSQL / Redis / MinIO 的真实迁移、事务与发件箱、工作进程重试和产物探针尚未完成，因此当前测试通过代表领域与事务契约的第一轮实现成立，不等价于部署闭环。Incident Watch 目前只有标准 RSS 突发来源适配器和来源角色 / 晋升契约，primary / forensic 来源的真实接入仍按 05 文档继续探针；受管内容已做到 arXiv PDF、版本与切块，HTML 投影、embedding 与 Hybrid Retrieval 留到 retrieval 阶段；GitHub 目标仓库当前只持有仓库元数据与当前主张，issue / PR / commit / release 图谱后续继续扩展。

下一阶段技术设计转向 **M4–M6 调查 / Retrieval / 推理平面**。该阶段再定义自然语言查询到 `QueryModel / RetrievalPlan` 的构造，精确标识、元数据、稀疏词法、稠密向量、图遍历与外部提供方查询的路由和融合，重排与证据装配，M4 已确认 / 冲突 / unknown context 的一致性与并发写入，M5 investigation planning、Experience retrieval 与 Agent 安全控制面，以及 M6 有据推理、引用、多跳解释和普通问答与长时调查的路由。M7 在这一阶段补齐 retrieval / trajectory / answer 评测集，M8 补齐可观测性、capability 与 identity、sandbox、network 与 policy 执行约束。

Website：[jiale-li-orion.github.io/SecFusionAgent](https://jiale-li-orion.github.io/SecFusionAgent/)

## 文件索引

| 文件 | 内容 |
|---|---|
| [Requirements-SPEC](Requirements-SPEC) | 需求基线：拆解依据、模块分层（M1–M8、C1–C3）、评测口径与命题标准映射 |
| [01-Data-Sources-and-Processing](01-Data-Sources-and-Processing) | 数据源处理基线：来源权威归属、持久化与索引策略，以及四类 AI 安全风险的数据源补充边界 |
| [02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership) | 技术设计准备：现有 CTI 工作流、规则复用、LLM 自动化边界与 SecFusionAgent 归属划分 |
| [03-Normative-Knowledge-and-Policy](03-Normative-Knowledge-and-Policy) | 技术标准与政策法规：规范知识、适用性、控制项映射、运行时策略与官方来源监测 |
| [04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security) | 模型、数据与 Agent 应用安全：风险分类体系、可追溯文献与厂商案例、前沿安全情报监测、Agent 安全控制面预备设计 |
| [05-Incident-News-Intelligence](05-Incident-News-Intelligence) | Incident / News Watch：突发信号、primary / forensic 来源、事件聚类、时间线、晋升与后续富化数据源 |
| [Technical-Design](Technical-Design) | 技术设计：Bug Stream / Incident Watch / Insight Corpus 的热 / 温 / 持久生命周期、技术栈、M1/M2/M3 处理路径，以及 Case / Trajectory / Experience 调查经验演化 |
| [赛题九原文](赛题：网信产业应用赛道‐智能体驱动的-AI-安全知识情报系统设计与实现) | 赛题 PDF 的文字整理稿，章节编号与评分项照原文 |
