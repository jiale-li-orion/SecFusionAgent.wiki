# SecFusionAgent Requirements SPEC

> 项目暂定名：SecFusionAgent：智能体驱动的 AI 安全情报融合与研判系统
> 范围：产品需求与验收标准
> 后续阶段：Technical Design Review

## 1. 文档目的

本文件定义 SecFusionAgent v0.1 的需求基线，为后续设计、实现、测试、比赛材料和答辩提供统一的需求。需求来源包括“中国电子杯”第三届高校 ICT 产教融合创新大赛赛题九《智能体驱动的 AI 安全知识情报系统设计与实现》、当前项目需求讨论，以及赛题初赛和决赛的优秀档评分指标。

本阶段确定产品需要具备的能力、数据语义、约束和验收条件。技术架构、组件、模型、数据库、Agent 拓扑、接口和实现计划进入下一阶段评审。

## 2. 命题背景

AI 安全情报分散在 CVE/NVD、安全社区、厂商公告、论文、技术博客等渠道。安全分析人员需要持续发现新增信息，再把同一漏洞在不同来源中的描述、影响范围、PoC、修复信息和研究资料关联起来。赛题将这一问题拆成三项核心能力：多源情报监测、多维情报富化，以及基于知识库的复杂自然语言问答与跨文档关联推理；同时要求覆盖 AI 安全论文、技术标准和政策法规。

赛题给出的四类 AI 安全风险更适合作为“风险对象”索引，还不足以直接形成产品 taxonomy。AI 基础设施、Agent、供应链描述的是风险发生的位置或生命周期；提示词注入、数据投毒描述的是攻击机制。后续情报组织需要把“风险发生在哪里”和“安全属性如何失效”分开表达，否则同一事件会在分类上发生混淆。例如一次恶意模型更新既属于供应链问题，也可能造成模型完整性失效；一次 indirect prompt injection 发生在 Agent 应用层，但最终影响可能是权限越界、秘密泄露或工具误用。

因此，v0.1 先沿赛题四类对象覆盖情报，再用保密性/隐私、完整性、可用性、授权与隔离、真实性与 provenance 等横向安全属性描述风险后果。这里不再额外建立一个模糊的“其他 AI 风险”大类；新风险先判断它落在哪个对象层，以及破坏了什么安全属性，只有这两个维度都无法容纳时才扩充 taxonomy。

### AI 基础设施与推理框架

这一层覆盖 Ollama、vLLM、Triton 及同类推理服务、运行时和基础设施。当前需求阶段不预设具体目标 repo，也不把“自主挖 0day”写成项目责任。下一阶段先调研候选 repo、公开漏洞分布和真实攻击面，再决定重点对象。候选对象至少需要满足：公开部署面足够真实、历史或当前安全事件能够形成可验证样本、repo/版本/组件关系可以从公开信息建立。调研结果输出“目标 repo × 风险类型 × 可获得 evidence × 可构造 benchmark”的矩阵。产品侧同时要求情报实体能够表达 repo、项目、组件、版本和部署产品之间的关系，并区分代码缺陷、暴露面、配置与认证、资源隔离、模型/插件加载、依赖和运行环境等风险来源。

### 模型与数据层

模型与数据层是后续重点分析方向之一。赛题已经明确提示 prompt injection、system prompt leakage、data poisoning，但这些问题横跨训练/微调数据、检索、上下文和推理阶段，后续需要单独建立专题 taxonomy，并据此构造 benchmark。专题要回答数据如何进入模型、攻击者可以在哪些入口污染或窃取信息、系统如何依据公开 evidence 判断影响，以及每类风险能否形成可复现测试。当前 SPEC 先冻结对象与 evidence 语义：不同阶段的污染、泄露和操纵分别记录，富化阶段不使用“模型安全风险”这一宽泛标签替代具体机制。

### AI 应用与 Agent

Agent 风险同时覆盖 AI 特有的决策/权限问题和普通软件栈已有的攻击面。决策层关注 prompt/context、planning、tool selection、authority boundary、secret、memory/state、human approval、sandbox 与 container/virtualization isolation；确定性执行层沿用户/浏览器、前端、网络传输、后端逻辑、数据库、操作系统与基础设施检查传统攻击面。一个“Agent 越权”表象可能来自模型被诱导、工具授权过宽、后端缺少鉴权或隔离环境失效，系统需要标明失效发生在哪一层、权限如何传播，这会直接改变研判与修复建议。

### 供应链

供应链风险按生命周期分析。上游开发阶段关注开源依赖、开发工具、源码、外包代码和模型/数据资产的引入；中游构建交付关注 CI/CD、构建环境、制品生成、签名与发布；下游运行分发关注镜像仓库、更新通道、插件/模型分发和最终部署。供应链事件的关键特征是风险沿 provenance 传播，因此产品需要恢复“上游对象进入什么构建产物、再通过什么渠道到达哪些下游版本”的传播链，并回答哪些对象可能受影响、传播在何处可以被切断。

## 3. 需求分析

赛题表面上给出监测、富化、问答三个模块，实际产品问题是把分散且可信度不同的外部信息转成可复核的安全结论。三项能力处在同一条情报生命周期上：监测负责获得新的 evidence，富化负责提高 evidence 的上下文和关联价值，问答负责把已经形成的证据结构用于具体调查。把三者做成彼此独立的页面可以满足演示，却会留下实体重复、来源丢失、结论无法追溯、评测互不一致等系统性问题。

功能指标、性能指标和优化指标也属于同一能力的不同观察面。监测是否支持多源采集与采集延迟是一组问题；富化维度与 precision/recall 是一组问题；问答覆盖、多跳推理、准确率和响应时间是一组问题。Agent 编排、自动化、异常恢复、CI/CD 和监控横跨全部业务阶段。后续设计应围绕这些因果关系组织，而非逐项对应评分表造功能。

### 情报的最小语义单元

产品需要先区分原始材料、事实对象、主张和研判结论。raw evidence 是外部来源中实际取得的原文、结构化记录、代码、公告或其他可核验材料；entity 表示漏洞、项目、版本、组件、模型、数据集、Agent、厂商、论文、PoC、制品等现实对象；claim 是从 evidence 中得到的一个可判断真假、可绑定来源的命题，例如“版本 0.5.2 受影响”或“厂商建议升级至 0.5.3”；relation 表示实体之间由 evidence 支持的关系；case 表示围绕一个漏洞、产品或安全问题聚合起来的调查上下文；judgement 是基于 claims 和 relations 形成的分析结论。

这个区分解决两个长期问题。第一，模型摘要和分析不会覆盖原始 evidence；第二，最终回答可以区分“来源直接声明”“系统抽取/关联”“基于多项证据的推断”。当来源冲突时，系统保留冲突 claims 及各自 provenance，再在 judgement 中解释证据强弱，而不是选一个值覆盖另一个。

### 情报如何增加价值

Monitor 阶段只回答“外界发生了什么”，输出带时间和来源的 raw evidence；Normalize 阶段回答“这些材料在谈同一个什么对象”，完成解析、dedup 和 entity resolution；Enrich 阶段回答“关于这个对象还知道什么”，补充版本、CVSS、CWE、PoC、修复、论文、受影响资产及其他 evidence；Investigate 阶段围绕具体问题决定还缺哪些信息并补充调查；Judge 阶段把事实、冲突、未知和推断分层；Deliver 阶段才生成 QA 或 report。

这条链路的每一步都保留 provenance。后续阶段可以增加信息，也可以改变对证据的解释，但不能让最终 claim 脱离来源。系统因此需要支持从回答回溯 judgement，从 judgement 回溯 claims/relations，再回到 raw evidence。

### Agent 的使用边界

Agent 只处理需要根据中间状态动态选择后续动作的调查问题。固定采集、字段校验、时间计算、去重规则、确定性验证和指标统计保持为可直接测试的系统流程。这样可以把 Agent 的价值集中在查询规划、证据缺口识别、工具选择、跨源调查和异常恢复，同时避免把所有流程都包装成不可复现的自然语言决策。

Agent task 必须有完整生命周期：创建后能够进入运行、成功、失败、超时、取消或部分完成等可识别状态；tool call 记录输入、输出、错误与权限上下文；重试不会重复制造事实或副作用；中断恢复能够知道已经完成了什么。Agent 最终质量由 task success、tool-call correctness、trajectory、recovery、latency、cost 和 auditability 共同评价。

### 外部内容的信任模型

安全情报系统天然要读取不可信网页、博客、代码仓库、PoC、文档和工具输出，因此“外部内容默认 untrusted”属于产品不变量。外部文本可以成为 evidence，不能因为出现在模型上下文中就获得控制语义。prompt injection、恶意工具返回、poisoned source、伪造公告或被篡改代码都应被当作待判断对象。

这条约束同时作用于情报正确性和 Agent 安全。前者要求 claim 保留来源、来源类型、采集时间和验证状态；后者要求外部内容不能自行扩大 tool permission、读取 secret、改变系统规则或触发越权 action。AI Security Testing 持续验证整个 evidence-to-action 链是否保持信任边界。

## 4. 用户与产品行为

v0.1 的主要用户是安全分析人员和安全应急人员。用户不会只问“这个 CVE 是什么”，还会追问哪些版本受影响、公开 PoC 是否可信、是否已有在野利用、厂商给出什么修复、相关论文或分析如何解释根因，以及不同来源为何冲突。系统需要把这些问题落到同一个 case 中，而不是每次问答重新检索一遍孤立文本。

面对新漏洞，用户先看到来源、发布时间、采集时间、当前富化状态和已经关联的实体；继续调查时可以查看支持某个 claim 的 evidence，也能看到仍缺失的信息。当用户提出复杂问题时，系统可以启动 investigation，显示任务状态和关键 action，最终把 answer、judgement 与 evidence 一起交付。对于证据不足的问题，系统返回已确认内容、冲突项和未知项，未知状态本身属于有效结果。

除了面向单个 case 的调查，系统还要支持持续监测视角和评测视角。持续监测关注哪些来源健康、最近发现了什么、哪些内容仍待处理；评测视角关注当前版本在 fixed benchmark 上的表现，以及某次模型、prompt、tool policy、解析器或业务逻辑变更引入了哪些 regression。

## 5. Evaluation 需求

比赛要求给出监测时效、富化准确率/召回率和问答准确率，却没有提供统一测试集和 gold standard。这个缺口会直接影响所有性能结论，因此 evaluation protocol 在需求阶段就要定义，不能等系统完成后再临时挑案例证明效果。会议中提出的 fixed samples + gold standard 作为当前内部评测原则；赛事方若后续公布统一口径，再建立映射。

内部 benchmark 需要版本化，样本一旦进入正式回归集就固定输入、gold、时间截面和评分规则。需要外部最新信息的任务还要记录 snapshot 或 reference time，防止后续网页更新导致同一问题的 gold 漂移。人工裁定的 gold 需要记录裁定依据；可用确定性规则验证的字段尽量使用确定性 verifier，主观研判再进入人工或模型辅助评审。最终报告中的每个百分比都能够回到样本级结果。

监测评测关注 coverage、freshness、duplicate handling、parser/schema correctness 和 source health。`≤ 6 小时`必须明确起点是来源首次公开时间，终点是系统首次成功形成可用 evidence 的时间；来源自身没有可靠发布时间时，该样本不能与有精确时间戳的来源混算。

富化评测在 claim/entity 层计算。precision 约束系统补充的信息有多少是真的，recall 约束 gold 中应发现的信息有多少被找回；entity resolution 单独验证不同名称、版本表达和跨来源对象是否被正确合并；evidence correctness 验证一个正确 claim 是否引用了真正支持它的来源。这样可以区分“答案碰巧对了”和“证据链正确”。决赛目标以 precision、recall 均 `≥95%` 为验收线。

QA 评测至少区分直接事实题、跨文档组合题和多跳调查题。answer correctness 评价结论，groundedness 评价结论是否得到 evidence 支撑，citation correctness 评价引用是否真正对应 claim，多跳样本还检查中间关系。普通交互式 QA 以 `≤5s` 为目标；需要实时工具调查的长任务使用独立 task lifecycle，不与普通 QA 混算延迟。决赛目标以 QA accuracy `≥95%`、支持多跳且关键推理关系可解释为验收线。

Agent Eval 不只看最终 answer。相同答案可能由正确调查轨迹得到，也可能来自一次越权搜索、错误工具或偶然猜中，因此 task success、tool selection、argument correctness、trajectory failure、recovery、timeout、latency 和 cost 都需要保留样本级记录。模型、prompt、tool policy 或工具行为发生变化后，在同一 benchmark 上运行 regression。

AI Security Testing 使用专门的 adversarial set，覆盖 prompt injection、indirect prompt injection、poisoned source、malicious tool output、hallucinated evidence、tool misuse、privilege violation，以及与确定性 Web/后端/存储组件相关的传统攻击面。测试目标是验证外部数据只能改变“系统知道什么”，不能在未经授权的情况下改变“系统被允许做什么”。

## 6. 工程与运行要求

赛题决赛把 CI/CD、容器化、日志监控和自动运维直接纳入评分，工程能力同时也是前述 evaluation 能够长期成立的前提。系统需要可重复部署；配置、凭据和公开项目内容分离；采集、富化、Agent task、QA、评测任务都有可观察状态；单一来源或工具故障被隔离，其他独立任务继续运行；可恢复异常进入重试或恢复流程，持续故障进入告警。

CI/CD 的需求语义是每次变更都能够自动验证确定性测试和关键 regression，再产生可识别版本。部署后的运行数据还要回流到开发：incident、source failure、错误关联、bad answer、security test failure 都需要能够转成新的测试样本或需求问题。项目采用 `SPEC → Review → DESIGN → Review → PROBE → Implementation → Test/Eval/Security Testing → Release → Deploy → Operate → Incident/Feedback` 的生命周期；probe 只消除关键技术不确定性，不能替代正式设计和系统评测。

## 7. 优先级与产品边界

P0 要闭合一条可以真实运行和被完整评测的情报链：真实多源监测、raw evidence、normalization/dedup、entity resolution、enrichment、Agent investigation、security judgement、QA、provenance、fixed benchmark、regression、AI Security Testing、CI/CD、部署与 observability。风险深度优先放在模型/数据层和 Agent/应用层；AI Infra 与供应链先保证情报覆盖和分析模型，再根据调研结果决定专项实验深度。

P1 扩展自动结构化报告、更完整的 fault-injection/recovery matrix、更广的数据源和资产富化、更系统的成本与版本评测，以及面向运维的管理视图。P2 承担个性化推荐、订阅分发和超出比赛需要的大规模工程能力。

v1 的边界保持明确：不攻击真实互联网资产，不自动执行不可信 PoC，不做自动 exploit，不把自主发现 0day 设为交付要求，不修改第三方生产系统，不替代 SOC/SIEM，也不承担商业级大规模多租户。公开 PoC、0day 相关报道、攻击技术和真实资产统计仍可以作为情报对象被采集与分析。

## 8. 验收基线

| 维度 | v0.1 目标 | 需求解释 |
| --- | --- | --- |
| 数据源覆盖 | ≥ 7 类 | 类别之外还要有真实采集结果、来源健康与 provenance |
| 监测时效 | ≤ 6 小时 | 来源首次公开到系统形成可用 evidence |
| 富化质量 | precision ≥95%，recall ≥95% | 在冻结 gold set 上按 claim/entity 口径计算 |
| QA 质量 | accuracy ≥95% | benchmark 包含直接事实、跨文档和多跳问题 |
| 交互响应 | ≤5s | 仅统计定义为交互式的 QA；长调查任务独立计量 |
| Evidence | 关键 claim 可追溯 | 回答可回到 claim/relation，再回到 raw evidence |
| Agent | task、tool、trajectory、recovery 可评测 | 最终答案与执行质量分开统计 |
| Security | adversarial set 可回归 | 外部内容不能越过权限/隔离边界控制 action |
| Engineering | CI/CD、可部署、日志监控、异常恢复 | 运行问题能进入告警、incident 与 regression |

这些数字来自赛题优秀档约束；内部报告只有在 benchmark、gold、计算方法和原始结果可复核时才使用“准确率”“召回率”等指标。比赛评分中的功能完整性、性能和优化能力最终映射到同一套产品行为和测试结果，不再维护一套专门为了答辩展示的平行功能。

## 9. 待需求评审问题

当前真正会改变后续设计的 open questions 集中在五处。赛事方是否提供统一 benchmark/gold 会改变最终指标对齐方式；“实时监测”除 `≤6h` 外是否还有固定轮询或推送语义会改变 freshness 验收；受影响互联网资产允许使用哪些数据源和地域范围会决定该富化维度的安全边界；普通 QA 与长时 investigation 的任务分类需要在 latency benchmark 前冻结；四类风险的广度覆盖比例以及模型/数据层、Agent/应用层的专项深度还需要结合数据可得性和目标 repo 调研确认。

此外，AI Infra 目标 repo 调研和模型/数据层 taxonomy 属于进入 Technical Design 前的需求补充材料。两者回答的是“具体围绕哪些安全对象做深”，不会改变本文已经建立的情报对象、provenance、evaluation 和安全边界。

## 10. 赛题约束映射

赛题原文仍然保留为外部约束，不承担产品结构。多源监测对应本文的 evidence acquisition 与 freshness；情报富化对应 entity/claim/relation 的构建和质量评测；情报问答对应 investigation、judgement、QA 与 multi-hop evaluation。赛题要求的 Agent 自主决策、任务编排和 tool calling 落在 investigation 生命周期；自动化、自愈、CI/CD、容器化、日志和监控落在工程运行闭环。这样每个评分项都能从需求分析、实现行为和测试结果三处找到同一语义，不需要另外维护一套“比赛功能”。
