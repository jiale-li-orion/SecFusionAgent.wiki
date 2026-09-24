# SecFusionAgent

**SecFusionAgent：智能体驱动的 AI 安全情报融合与研判系统**，是面向 AI 安全知识情报场景的智能体系统项目，对应“中国电子杯”第三届高校 ICT 产教融合创新大赛赛题九《智能体驱动的 AI 安全知识情报系统设计与实现》（奇安信科技集团股份有限公司）。

当前阶段：**DESIGN / 技术设计**。

Requirements 已冻结 information intake / knowledge plane 的输入语义：系统接收漏洞数据库、代码与开发平台、论文与技术报告、安全研究、法规标准和互联网资产情报，并统一组织为可追溯的 source、evidence、object、relation、claim 与 insight。01–04 分别固定通用数据 contract、传统 CTI 复用边界、normative knowledge，以及模型/数据与 Agent/Application 的专项风险语义。当前 DESIGN 将这些输入落成可执行的数据流、存储责任和组件接口，按 `M1/M2 → M3 → M4 → M5 → M6` 逐层推进。

Website：[jiale-li-orion.github.io/SecFusionAgent](https://jiale-li-orion.github.io/SecFusionAgent/)

## 文件索引

| 文件 | 内容 |
|---|---|
| [Requirements-SPEC](Requirements-SPEC) | 需求基线：拆解依据、模块分层（M1–M8、C1–C3）、评测口径与命题标准映射 |
| [01-Data-Sources-and-Processing](01-Data-Sources-and-Processing) | 数据源处理基线：来源 authority、持久化与索引策略，以及四类 AI 安全风险的数据源补充边界 |
| [02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership) | Technical Design 预备：现有 CTI workflow、规则复用、LLM 自动化边界与 SecFusionAgent ownership |
| [03-Normative-Knowledge-and-Policy](03-Normative-Knowledge-and-Policy) | 技术标准与政策法规：规范知识、适用性、control mapping、运行时 policy 与官方来源监测 |
| [04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security) | 模型、数据与 Agent 应用安全：风险 taxonomy、可追溯文献与厂商案例、前沿安全情报监测、Agent 安全控制面预备设计 |
| [Technical-Design](Technical-Design) | 技术设计：系统架构、数据模型，以及 M1/M2/M3 的采集、证据规范化、富化与关联处理路径 |
| [赛题九原文](赛题：网信产业应用赛道‐智能体驱动的-AI-安全知识情报系统设计与实现) | 赛题 PDF 的文字整理稿，章节编号与评分项照原文 |
