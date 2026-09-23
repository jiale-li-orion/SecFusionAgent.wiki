# SecFusionAgent

**SecFusionAgent：智能体驱动的 AI 安全情报融合与研判系统**，是面向 AI 安全知识情报场景的智能体系统项目，对应“中国电子杯”第三届高校 ICT 产教融合创新大赛赛题九《智能体驱动的 AI 安全知识情报系统设计与实现》（奇安信科技集团股份有限公司）。

当前阶段：**Requirements / 需求评审**。当前文档是待人工 review 的需求草案，尚未冻结。技术架构、组件选型、数据存储方案、模型选择、Agent 拓扑和实现计划均不在本阶段范围内。

## 需求主链路图

[![SecFusionAgent v0.1 需求主链路与验收基线](https://raw.githubusercontent.com/wiki/jiale-li-orion/SecFusionAgent/prd-flow/prd-requirements-flow.visual-check.2048x1320.light.png)](https://raw.githubusercontent.com/wiki/jiale-li-orion/SecFusionAgent/prd-flow/prd-requirements-flow.visual-check.2048x1320.light.png)

`持续监测 -> raw evidence -> normalization / dedup -> enrichment -> evidence 关联 -> Agent investigation -> security analysis / judgement -> QA / report -> evaluation`

每个节点带对应需求 ID，另有一条 `regression 回灌` 反馈边。点击图片看原尺寸，交互版（主题切换、缩放、搜索、导出）与需求 ID 对照表见 **[Requirements-Flow-Diagram](Requirements-Flow-Diagram)**。

## 当前需求基线

项目主流程：`持续监测 -> raw evidence -> normalization / dedup -> enrichment -> evidence 关联 -> Agent investigation -> security analysis / judgement -> QA / report -> evaluation`。

当前 v0.1 需求围绕以下可验收链路组织：

1. **持续情报监测**：自动发现并汇聚 AI 安全相关多源信息，覆盖不少于 7 类数据源，支持增量更新、去重、异常恢复与来源追溯。
2. **情报富化与关联**：围绕漏洞或安全事件补全论文、分析文章、受影响资产/产品、PoC、CVSS、修复与缓解信息等，并保留每项结论对应的原始证据。
3. **Agent 调查与深度问答**：Agent 能围绕用户问题自主拆解任务、调用可用能力、执行跨来源关联，并输出可追溯的事实型、跨源型和多跳型回答。
4. **Testing / Eval / Security Testing**：建立 fixed benchmark / golden set、regression、采集/富化/QA/Agent Eval、fault injection 与 AI Security Testing。
5. **工程与运维**：达到赛题优秀档目标，包括监测时效 ≤ 6 小时、富化 precision/recall 均 ≥ 95%、问答准确率 ≥ 95%、典型交互响应 ≤ 5 秒，并具备 CI/CD、可重复部署、日志监控、告警、异常恢复与自愈能力。

完整规范见：**[Requirements-SPEC-v0.1](Requirements-SPEC-v0.1)**。

## 文档状态

- `Requirements-SPEC-v0.1.md`：需求基线，进入需求评审。
- `Requirements-Flow-Diagram.md`：需求主链路图（archify workflow），对应 §3 端到端链路与 §10 验收基线。
- 技术设计：尚未开始。
- 实现：尚未开始。

后续技术设计必须引用已批准的需求 ID；需求变更先更新 SPEC，再进入设计与实现。

## 项目开发流程

`SPEC -> 需求评审 -> DESIGN -> 技术评审 -> PROBE -> 模块实现 -> 集成测试 / 系统评测 -> Release -> Deploy -> Operate -> Incident / Feedback -> 下一轮迭代`

原则：设计先行，实验简单。高风险技术不确定性通过最小 probe 验证；probe 不替代正式设计。

## Wiki 记录原则

Wiki 记录项目形成过程，而非只保存最终版本。后续重要决策按以下链路持续沉淀：

`问题 -> 候选方案 -> decision -> probe -> result -> implementation -> failure -> fix`

当前只进入需求评审；下一阶段 Technical Design Review 由人工确认后启动。
