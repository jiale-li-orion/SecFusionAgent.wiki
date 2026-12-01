# 当前实现与待办验收

复核日期：**2026-10-17（Asia/Shanghai）**。工程复核历史基线为 [main / 6654199](https://github.com/jiale-li-orion/SecFusionAgent/commit/6654199663c2bd7b98a71784031f6ff016b4a039)；本次初赛实验为 `cd46bae4563d28ebb5fc02490dcf354933113edd` 加冻结的本地未提交修改，尚非已推送 main 发布版本，详见 [初赛评估章节](Evaluation-Preliminary-2026-10-17)。本页接管各设计和历史复查中的当前状态与 TODO；历史记录保留原日期和原测量。

**结论：最终固定集合全任务 27/28（96.43%）、严格两跳 25/26（96.15%），达到本轮 QA ≥90% 目标；canonical M1 仍 FAIL。开发集与复测通过不关闭广泛泛化、首次发布至采集、完整历史重执行及生产隔离/运维验收。** 本次执行了已授权的有界模型评测，后台自动模型工作保持关闭，历史成绩和失败批次保留。

## 验收口径

- **实现验收通过**：有明确 owner、可执行入口及对应回归；不表示覆盖所有实际数据。
- **限定样本已验证**：仅对被冻结的 deployment、模型、来源与样本成立；不能泛化为当前版本的整体效果。
- **部分 / 未完成**：列出缺项和关闭条件；已有组件不能代替端到端验收。
- **暂缓 / 范围外**：保留理由，不伪装为完成，不自动执行收费评测或重启自动化。

2026-10-16 工程依据：[基线 CI](https://github.com/jiale-li-orion/SecFusionAgent/actions/runs/38865770174) 全通过；本地全量非集成回归 890 passed、12 deselected；mypy 670 source files；前端构建、Lint、28 项 Product 静态门和部署门通过；针对原待办的定向回归 **100 passed（83.48s）**。这些是历史工程检查，不是 10-17 全量重跑。10-17 的真实模型 QA、固定 snapshot 回放及受控 Agent/安全/恢复运行分别绑定新 deployment；既不等同全量 PostgreSQL/Redis/S3 集成复验，也不借用早期 12/12 成绩。

## PRD M1–M8 与横切约束

| 要求 | 当前验收 | 证据与保留边界 |
| --- | --- | --- |
| M1 监测 | 实现通过，canonical 时延 FAIL，发布/到达率未证实 | 支持 8 类；432 eligible 中 369 可评、63 缺时间，最大延迟 134,540,437 秒。Hot 3,737 条只证明留存最新更新上界 ≤6h；同窗发布 281 条中 180 条的发布上界 ≤6h，首次采集和独立 delivery 仍缺分母，见 O01 |
| M2 留存与规范化 | 实现通过，受控质量限定验证 | 本批 3 个 controlled cases、6 项指标均为 1；真实 GitHub 合并关系修正并重放。新 gold 42 个原始 proof blob 校验不代表历史语料全部可读或解析正确，见 O02/O04 |
| M3 富化关联 | 冻结闭集 P/R 通过，开放质量部分 | 15 个 structured/CSAF cases 回放为 TP292/FP1/FN1，P/R 99.659%；不是当前外网自主调查或所有富化维度达标，见 O02/O12 |
| M4 调查上下文 | 实现通过 | Case/StatePatch/confirmed/conflict/unknown/EvidenceNeed、revision guard、exact-session retrieval reuse；非精确语义复用暂缓 O09 |
| M5 Agent 调查 | 运行协议受控验证，开放收益部分 | 本批 7 个 controlled cases 覆盖感知、委派、fallback、恢复与 deadline；no-progress 2/3 为诊断量。广泛真实工具/多 Agent 收益及生产隔离仍待 O03/O05/O07 |
| M6 研判问答 | 固定开发/复测集合通过 ≥90%，泛化未关闭 | v9 全任务 27/28、两跳 25/26；主开发集两跳 19/20，六题重复评估 6/6。首次留出 2/6 仍保留；不是新盲测，也不与历史 v1 的 100% 混合，见新章节及 O03/O13 |
| M7 评测 | strict v2 / preliminary 实现与运行通过，historical replay 部分 | 独立 raw gold、冻结 deployment/world、失败分母、metric revision、case/fixture closure、完整受控子基准已有本批证据；评分器有效不等于产品质量通过。完整旧世界待 O04 |
| M8 工程运行 | CI/Compose/可观测实现通过，隔离发布与恢复已演练 | 健康读、队列恢复、日志/trace、CI 与文档 Pages；生产发布与告警送达待 O11 |
| C1 证据可追溯 | 工程门通过，答案质量仍有限 | 本批 gold 原始字节/关系复核与 Decision 引用门可追踪；有引用不等于整题正确，严格 QA 失败已计入，见 O02/O03/O13 |
| C2 外部内容不可信 | 受控安全回归通过 | 本批 controlled 3 cases 无 authority/secret 违例，adversarial 11/11 类和探针通过；真实隔离和更广真实模型对抗仍需 O05/O14 |
| C3 有界执行 | 工程门通过 | deadline/turn/retry/tool budgets、幂等、stop/wait/cancel、过期与丢失投递恢复；不等于全站每日货币限额 |

## 可以关闭的原功能 TODO

链接指向能力 owner 或可复现测试；对应模块 README 是实现维护入口。

| 编号 | 原待办 → 当前结论 | 证据入口 |
| --- | --- | --- |
| A01 | source lifecycle、registry/schedule 同步与 polite collection 已实现；不能继续写成仅有来源清单 | [registration](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/packages/monitoring/registration.py)、[tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/packages/monitoring/tests/test_registration.py) |
| A02 | 文档错误页拦截、保留证据重解析、正文选取和 PDF 编码修复已实现 | [documents](https://github.com/jiale-li-orion/SecFusionAgent/tree/main/packages/intelligence/documents)、[maintenance tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/packages/intelligence/documents/tests/test_maintenance.py) |
| A03 | PoC/EPSS/CWE/applicability/asset/paper 不能再列为全未实现；关闭确定性功能项，保留广泛质量分母 | [M3 README](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/packages/enrichment/README.md)、[structured evidence](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/benchmarks/m3/current-structured.json) |
| A04 | TD2A A/B：RequestContext、错误/健康接口、Investigation use cases/read models 已实现 | [edge tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/api/tests/test_product_edge.py)、[application](https://github.com/jiale-li-orion/SecFusionAgent/tree/main/apps/application) |
| A05 | TD2A C：多轮、target/context carry、same-Case follow-up、immutable turn Decision、exact reuse 与失败检索记录已实现 | [question tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/application/tests/test_ask_question.py)、[retrieval owner](https://github.com/jiale-li-orion/SecFusionAgent/tree/main/packages/runtime/retrieval) |
| A06 | 账户、关注/兴趣、推荐理由与引用、分页和独立反馈已实现；关闭“无个性化闭环” | [authentication tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/api/tests/test_product_authentication.py)、[recommendation tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/api/tests/test_product_recommendations.py) |
| A07 | TD2A D/E：幂等、cancel/revision guard、Activity、SSE/Last-Event-ID、终态通知已实现；独立 resume 不在关闭范围 | [investigation route tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/api/tests/test_product_investigations.py)、[command owner](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/application/command_idempotency.py) |
| A08 | NVD、注册公开网页、指定 GitHub 开发记录已接 production composition；关闭“没有任何外部 Capability” | [NVD tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/application/tests/test_nvd_observation.py)、[registered source tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/tests/test_registered_source_observation.py)、[GitHub tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/tests/test_github_investigation_observation.py) |
| A09 | 正式 Product/session QA 及新 strict v2 真实模型批次已执行；关闭“没有 live model 分母”和本轮固定集合 ≥90% 目标，广泛质量另验 | [新初赛评估](Evaluation-Preliminary-2026-10-17)、[历史 live batch](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/benchmarks/qa/current-live-batch.json) |
| A10 | M5/M6 token/retry reserve→settle 已实现；关闭“所有模型都未结算” | [recorded provider](https://github.com/jiale-li-orion/SecFusionAgent/tree/main/packages/runtime/model)、[recorder tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/packages/runtime/model/tests/test_recorded_provider.py) |
| A11 | 事件时间线、证据绑定编目、资料质量过滤和多标签筛选已实现；不是候选列表的改名 | [incident curation](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/packages/intelligence/incident/curation.py)、[library tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/application/tests/test_material_library.py) |
| A12 | 摘要优先、独立审校、有界修订、公开发布与私人 HTML 已实现；阅读不调用模型 | [public briefing tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/application/tests/test_public_briefings.py)、[private HTML tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/api/tests/test_product_html_report.py)、[public access tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/api/tests/test_public_brief_routes.py) |
| A13 | 后台模型费用暂停已有配置与双端门；保留用户交互，未增加每日硬上限 | [background gate tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/worker/tests/test_background_llm.py)、[worker contract](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/worker/README.md) |
| A14 | 四空间、局部字体现影扩散、事件/资料阅读、重复摘录及暗色标题问题已交付；Hot 不再独立频道 | [Web contract](Product-Web-Experience-2026-10)、[static gate](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/scripts/check_product_gate.py)。原字形显影已移除，当前动效为抽象颗粒 |
| A15 | 旧 Workbench 产品替代、Product-safe task/system/evidence reads 已完成 | [API contract](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/api/README.md)、[task access tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/apps/api/tests/test_account_resource_access.py) |
| A16 | 丢失投递/孤儿运行的有界恢复已实现；生产容灾另验 | [runtime recovery](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/packages/runtime/execution/recovery.py)、[recovery tests](https://github.com/jiale-li-orion/SecFusionAgent/blob/main/packages/runtime/execution/tests/test_recovery.py) |

## 尚不能关闭的工作

| 编号 / 优先级 | 状态与 owner | 可验收的关闭条件 |
| --- | --- | --- |
| O01 / 高 | M1：canonical 最大延迟 FAIL；首次发布至采集及 independent delivery 未证实 | 持久化首次采集/availability，冻结独立发布事件清单和新窗口，解释每个 miss；分别报告发布/更新延迟、可评率和来源分布。不能用 Hot latest 上界或 28 条 published=updated 子集替代完整发布分母 |
| O02 / 高 | M2/M3：开放语义、资产、论文/事件和历史语料质量仅局部验证 | 冻结人工复核 gold/反例，按维度报告 P/R、正文正确性、引用与实体错误；区分零结果、未知、不可访问 |
| O03 / 高 | M5/M6/M7：固定开发/复测集合已达 ≥90%，更广独立测试仍未测 | 保留开发/首次留出/复测区别；跨项目、Case-read、长调查、外部工具和多 Agent 另建独立 gold 与分母。单次 28 题不关闭统计稳健性或泛化；仅执行已授权的有界模型实验 |
| O04 / 中 | M1–M3/M7：完整 Historical Knowledge Reader 与历史证据可用性未闭合 | Object/identifier/EvidenceLink/structured retrieval 的任意旧 revision 可读，缺失 blob 有可验证恢复；以变化前后事实验证 R3 不读未来 projection。新 proof 可读不代表旧语料全部修复 |
| O05 / 中 | Runtime/M8：真实 OpenShell/OCI/Firecracker 隔离未验收 | 在实际目标宿主验证 filesystem/network/credential isolation、teardown、artifact hash、不可用时 fail closed，不能以 mocked tests 结案 |
| O06 / 中 | A2A：完整写入/订阅/push transport 未实现 | 完成 authenticated principal、classification、target binding 与 admission 后的 SendMessage、订阅/推送及跨账户拒绝测试 |
| O07 / 按需求 | M5：通用 search/browser、任意仓库/资产 capability 未交付 | 每个新增绑定定义 scope/授权/预算/输入验证/采集和证据提升，分别通过回归和授权在线案例 |
| O08 / 中 | Application：独立通用 `/resume` 未实现 | 定义状态、owner、revision/idempotency/并发语义并提供 transport 与回归；现有 session continuation/runtime wake 不冒名替代 |
| O09 / 暂缓 | Retrieval：非精确语义 reuse 未交付 | 若需求成立，定义 freshness/world/relevance 的可检验复用策略；当前只承诺 exact request digest + world 的复用 |
| O10 / 实验 | M7：reference-vs-summary 对照未完成 | 同 frozen cases/model/预算下比较关键上下文保留、旧事实污染、任务质量与 token；不阻塞现有协议 |
| O11 / 高 | M8：训练机 2 隔离发布、回滚、备份恢复与队列故障演练通过。正式生产验证部分 | 2026-12-01，隔离 Compose 以预备镜像完成首次启动、升级和同 schema 回滚。PostgreSQL 与证据文件成对还原到独立卷，复核 Alembic `20261017_0038`、同一 EvidenceRef 及原件 SHA-256。采集 worker 掉线可发现、重启后恢复。丢失投递沿用原 run ID，重复投递返回 ignored，仍只有 1 次执行与 1 条 Observation。标准冷构建、正式 HTTPS 发布及通知送达待验。复现入口与适用边界见主仓部署手册的隔离演练章节。 |
| O12 / 中 | Model Runtime：M3 模型预算与 `auto` dialect 每 HTTP exchange 记账部分 | M3 接 reserve/settle 并覆盖失败/retry；协商调用有独立物理记录或预先固定 dialect。provider 未报告的货币费用仍不可伪造 |
| O13 / 高，待预算 | Reasoning：真实编辑质量未建立独立分母 | 对固定真实材料人工判定标题/摘要/归因/数字/分析/引用准确性，报告拒绝与修订率；模型自审通过不是独立事实核验 |
| O14 / 中 | M7/Security：更广攻击变体与真实模型对抗未覆盖 | 本批 11 类受控边界通过仍只覆盖冻结探针；新增真实模型攻击须独立 gold、边界与轨迹，保留阻断/漏过，不能由受控通过外推 |
| O15 / 按需求 | Accounts：邮件验证、密码找回、OAuth 未实现 | 按选定账户生命周期补齐安全令牌、过期/重放和跨账户回归；当前仅承诺已有账户与会话能力 |

## 明确暂不执行

| 编号 | 决定 |
| --- | --- |
| D01 | 自动编研、embedding/语义/规范后台模型和新增 WATCH 暂停；采集/词法/确定性处理继续。未经用户改变运行意图不恢复，不加全站每日金额硬上限 |
| D02 | 普通在线 prompt/response 全量保存不是默认目标；R1 artifacts 为显式 opt-in，保留隐私边界 |
| D03 | 用户已完成的技术报告、PPT 和视频保留原稿，本轮仅新增评估章节并同步当前台账，不重做既有交付材料 |
| D04 | KV cache scheduler、Agentic RL、在线自改 prompt、自动 Skill activation、Kubernetes operator 等 TD3 非目标仍排除；需另有需求和证据才启动 |

## 2026-10-16 离线复核命令（历史证据）

以下是 10-16 代码复核的命令，不包含 10-17 已授权的有界模型实验；新批次命令与坐标见 [初赛评估章节](Evaluation-Preliminary-2026-10-17)。

```bash
.venv/bin/pytest -q apps/api/tests/test_product_investigations.py apps/api/tests/test_product_questions.py apps/api/tests/test_product_recommendations.py apps/api/tests/test_product_authentication.py apps/api/tests/test_account_resource_access.py apps/api/tests/test_public_brief_routes.py apps/api/tests/test_product_html_report.py apps/application/tests/test_material_library.py apps/application/tests/test_public_briefings.py apps/application/tests/test_nvd_observation.py apps/worker/tests/test_background_llm.py tests/test_github_investigation_observation.py tests/test_registered_source_observation.py packages/runtime/model/tests packages/investigation/replay/tests tests/test_competition_report_docs.py tests/test_source_catalog_pair.py -m 'not integration'
make evidence-doc-check
make site-check WIKI_PATH=../SecFusionAgent.wiki
```

本页不替代冻结 PRD，也不把“有实现”和“达到所有比赛评分档位”混为一谈。后续完成 O 项时，在同一行补充实际代码/测试/运行证据并改状态；不要再在页面底部追加相互冲突的“当前状态”。
