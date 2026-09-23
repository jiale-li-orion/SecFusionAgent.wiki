# Requirements Flow Diagram（需求主链路图）

👉 **在线交互版：[jiale-li-orion.github.io/SecFusionAgent](https://jiale-li-orion.github.io/SecFusionAgent/)**（站点根路径直接就是本节交付的那份单文件 HTML）

本页是 [Requirements-SPEC-v0.1](Requirements-SPEC-v0.1) 的可视化视图，用于需求评审时对照**端到端主链路、需求 ID 与验收基线**。图由 `archify`（workflow / schema v2，contract `readable-v2`）按需求文本生成，不含任何技术架构或组件选型。

## 主链路

`多源持续监测 → 原始证据留存 → 情报富化与关联 → 不可信输入隔离 → Agent 自主调查 → 安全研判 → 问答与报告 → benchmark 评测`，并带一条 `regression 回灌` 反馈边（评测结果回流到 Agent 调查阶段）。

四个泳道对应需求域：`情报监测与证据`、`富化与安全边界`、`调查 · 研判 · 交付`、`Testing / Eval`。安全边界（R-INV-04）被画成主链路上的**闸门**而不是旁支：外部内容必须先被判定为「仅作证据」，才允许进入 Agent 调查。

## 节点与需求 ID 对照

| 节点 | 需求 ID | 说明 |
| --- | --- | --- |
| 多源持续监测 | FR-MON-01~05 | ≥7 类来源、增量采集、去重、失败恢复、≤6 小时时效 |
| 原始证据留存 | R-INV-02 | 原始内容与加工结果分离，保留来源与时间 |
| 情报富化与关联 | FR-ENR-01~03 | CVSS、PoC、修复、论文等多维富化与自动关联 |
| 不可信输入隔离 | R-INV-04 | 外部内容默认不可信，不得提升为指令或事实 |
| Agent 自主调查 | FR-AGT-01~06 | 任务拆解、工具调用、异常处理、有界生命周期 |
| 安全研判 | FR-ANA-01/02 | 影响范围、利用条件，研判与事实分层 |
| 问答与报告 | FR-QA-01~08 | 跨文档、多跳、≤5 秒交互响应 |
| benchmark 评测 | FR-EVAL-01~07 | 冻结 golden set、regression、故障注入 |

图下方三张卡分别对应：**§10 验收基线**（≥7 类来源、≤6 小时、富化 P/R ≥95%、问答 ≥95% 且交互 ≤5 秒）、**§6 证据与结论分层**（结论可定位来源、无来源模型输出不入事实层、原始内容与加工结果分离）、**§8/§9 Testing / Eval 与工程化**（冻结 benchmark 与 regression、故障注入验证恢复与有界终止、CI/CD 与告警自愈）。

## 文件

| 文件 | 用途 |
| --- | --- |
| `prd-flow/prd-requirements-flow.html` | 交付产物：自包含交互版（主题切换、缩放、搜索、聚焦、导出） |
| `prd-flow/prd-requirements-flow.workflow.json` | 规范源文件；改图改这里后重新交付 |
| `prd-flow/*.visual-check.*.png` | 渲染证据截图（1440×900 / 2048×1320，明暗双主题） |
| `prd-flow/prd-requirements-flow.visual-check.json` | 浏览器证据回执（含产物 SHA-256 绑定） |

线上交互版见页首链接（Pages 直接托管这份 HTML）；raw 链接只能看到源码（GitHub 以 `text/plain` 提供 `.html`），也可 clone 本 wiki 仓库后本地打开。

## 校验与证据

- 确定性交付：9/9 成品检查通过，composition `showcase` **0 error / 0 warning**；产物 SHA-256 `f5d3d42e7f79bcc72f2d8c1e51c0c264a74814ba756d9d278f40f634f978371a`（811227 B）。
- 浏览器证据：1440×900 / 1600×1000 / 1920×1080 / 2048×1320 × 明暗双主题，容纳与文字可读性全部通过，无诊断项。
- 感知复核：人工查看明暗主题渲染截图，无节点裁切与标签遮挡。

静态渲染截图（仅作渲染证据与静态备份，交互请用页首链接）：

![需求主链路图（浅色，2048×1320）](https://raw.githubusercontent.com/wiki/jiale-li-orion/SecFusionAgent/prd-flow/prd-requirements-flow.visual-check.2048x1320.light.png)

![需求主链路图（深色，2048×1320）](https://raw.githubusercontent.com/wiki/jiale-li-orion/SecFusionAgent/prd-flow/prd-requirements-flow.visual-check.2048x1320.dark.png)

## 重新生成

```bash
node bin/archify.mjs validate workflow prd-requirements-flow.workflow.json --quality showcase --json
node bin/archify.mjs deliver  workflow prd-requirements-flow.workflow.json prd-requirements-flow.html --quality showcase --json
```

## 关系与变更规则

本图是 SPEC 的**视图**，不产生新需求：图中所有需求 ID 均引用 [Requirements-SPEC-v0.1](Requirements-SPEC-v0.1)。需求变更先改 SPEC，再据此重新生成图；图与 SPEC 冲突时以 SPEC 为准。图不覆盖 §5.2「本版不冻结事项」与 §16「待需求评审问题」——这些仍未冻结，图中不做断言。
