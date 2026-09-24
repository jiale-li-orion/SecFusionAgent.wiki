# SecFusionAgent Requirements SPEC 

> 项目暂定名：SecFusionAgent：智能体驱动的 AI 安全情报融合与研判系统
> 范围：产品需求与验收标准
> 后续阶段：Technical Design Review

## 1. 文档目的

本文件定义 SecFusionAgent v0.1 的需求基线，为后续设计、实现、测试、比赛材料和答辩提供统一的需求。需求来源包括“中国电子杯”第三届高校 ICT 产教融合创新大赛赛题九《智能体驱动的 AI 安全知识情报系统设计与实现》、当前项目需求讨论，以及赛题初赛和决赛的优秀档评分指标。

本阶段确定产品需要具备的能力、数据语义、约束和验收条件。技术架构、组件、模型、数据库、Agent 拓扑、接口和实现计划进入下一阶段评审。

## 2. 命题背景

AI 安全情报分散在 CVE/NVD、安全社区、厂商公告、论文、技术博客等渠道。安全分析人员需要持续发现新增信息，再把同一漏洞在不同来源中的描述、影响范围、PoC、修复信息和研究资料关联起来。赛题将这一问题拆成三项核心能力：多源情报监测、多维情报富化，以及基于知识库的复杂自然语言问答与跨文档关联推理；同时要求覆盖 AI 安全论文、技术标准和政策法规。

附：AI 安全风险分类参考：

① AI 基础设施/推理框架风险（如 Ollama、vLLM、Triton 等框架的漏洞）；**需要先调研确定目标repo，分清楚风险类型**

② 模型与数据层风险（如提示词注入、系统提示词泄漏、数据投毒等）；**心中已经有分层处理，这一类后续单独开个专栏列一下**

③ AI 应用与智能体风险；**关于agent，个人认为可能更多的是权限分层、sandbox、容器、虚拟化技术与安全等等方向的知识；关于确定性组件，应为传统攻防，包括但不限于输入层、展示层、传输层、逻辑层、存储层，对应着用户/浏览器 → 前端 → 网络传输 → 后端 → 数据库 → 系统/基础设施

④ 供应链风险等。**供应链安全可分为上游开发引入、中游构建交付、下游运行分发三个层级，风险沿链条逐级传导：上游的开源依赖、开发工具、外包代码一旦被投毒或劫持，会随代码进入中游；中游的 CI/CD、构建环境、打包签名若被篡改，会把干净源码变成带毒产物；下游的镜像仓库、更新通道、分发渠道若被攻破，则把恶意产物推送给最终用户**

⑤ 其他。**还有其他AI风险么？**


## 3. 项目定位与需求推导

SecFusionAgent 将多源公开信息整理为可追溯、可关联、可查询的 AI 安全情报，并由 Agent 围绕具体调查目标完成证据搜集、跨源关联和安全研判。用户得到的结果需要同时回答两个问题：结论是什么，以及结论由哪些 evidence 支持。

### 3.1 项目目标

项目同时承担三类目标。比赛目标是覆盖赛题优秀档要求，并形成能够在技术报告、演示和答辩中由数据与实验支撑的结果；学习目标是把主要增量放在网络安全与 AI Testing / Eval，而非重复一个普通 Agent / RAG 项目；工程目标是完整经历前端、后端、数据、Agent、测试、安全测试、CI/CD、部署、监控、运维和故障反馈，使关键技术都能解释选择理由、实现机制、测试方法、failure mode 和 trade-off。

因此，Agent 只是产品中的调查与决策组件。项目完成度由业务闭环、质量闭环、安全边界和工程生命周期共同决定。

### 3.2 从赛题痛点推导产品责任

赛题背景给出的痛点可以直接推导出产品责任，但每项责任还需要对应的质量约束，否则只能证明“功能存在”，无法证明系统解决了原问题。

| 赛题观察 | 需求含义 | 产品责任 | 质量问题 |
| --- | --- | --- | --- |
| AI 安全信息分散在漏洞库、社区、厂商、论文、博客等来源 | 单一来源无法形成完整情报 | 持续多源监测、raw evidence 留存、统一实体、dedup 与 provenance | 覆盖是否足够、是否及时、是否漏采或重复 |
| 传统流程依赖人工采集 | 情报生产速度和规模受人工限制 | 增量采集、自动 enrichment、自动关联、失败恢复 | 自动化是否稳定，异常后能否恢复 |
| 传统系统依赖规则匹配 | 异构表达、实体对齐和跨文档关系难以处理 | normalization、entity resolution、语义关联与多源 evidence 组织 | 关联是否正确，enrichment precision / recall 是否足够 |
| 安全人员需要影响范围、修复建议、攻击链等决策信息 | 数据汇总还没有形成安全研判 | Agent investigation、security analysis、QA / report | 回答是否 grounded，是否支持跨文档、多跳和不确定性表达 |
| 赛题要求准确率，但没有统一测试集和 gold standard | 指标本身依赖评测协议 | fixed benchmark / golden set、regression、可复现 evaluation protocol | 指标能否复现，不同版本能否公平比较 |
| 情报来源与工具输出均来自外部环境 | 恶意内容可能污染知识或诱导 Agent 行为 | untrusted content 隔离、权限边界、AI Security Testing | injection、poisoned source、tool misuse 下是否仍满足边界 |
| 决赛评价包含自动化、DevOps、监控和现场运行 | 单次脚本演示不足以覆盖系统性要求 | 可部署、可观察、可恢复、可回归的软件系统 | 故障能否定位，版本能否发布，行为能否审计 |

这条推导关系决定需求的组织方式：监测、富化和问答构成业务能力；evidence、evaluation、安全测试和 observability 横跨整条链路，不能作为项目末尾的附加项。

赛题的功能指标、性能指标和优化指标也按同一逻辑读取。情报监测的功能完整性与监测时效是一项能力的“有没有”和“做得怎样”；情报富化对应富化维度与 precision / recall；情报问答对应覆盖范围与 accuracy / multi-hop / latency。Agent 编排、自动化、异常恢复和 DevOps 则横跨这些业务阶段。后续设计与测试都沿这种对应关系组织，避免为每个评分项单独造一个演示功能。

### 3.3 业务闭环、质量闭环与工程闭环

业务闭环负责把公开信息转成可用于研判的情报。持续监测产生 raw evidence；normalization / dedup 将多源材料归到稳定实体；enrichment 补充漏洞、产品、版本、PoC、CVSS、论文和修复信息；多源 evidence 关联形成调查基础；Agent investigation 根据当前证据选择后续查询和工具；security analysis 区分事实、推断、冲突和未知；QA / report 将结果交付给用户。

质量闭环与业务闭环逐段对应。采集验证 coverage、freshness、duplicate handling 和 parser correctness；富化验证 precision、recall、entity resolution 和 evidence correctness；检索与问答验证 retrieval、groundedness、citation、multi-hop、accuracy 和 latency；Agent 验证 task success、tool-call correctness、trajectory、recovery 和 cost；系统级验证 regression、fault injection 与 AI Security Testing。模型、prompt、tool policy、数据源解析或其他行为发生变化后，都回到同一 benchmark 比较。

工程闭环保证前两条链能够持续运行。项目采用 `SPEC → 需求评审 → DESIGN → 技术评审 → PROBE → 实现 → 测试 / Eval / Security Testing → Release → Deploy → Operate → Incident / Feedback → 下一轮迭代`。其中 probe 只用于消除关键技术不确定性，不用大型实现替代设计。

### 3.4 Agent 与 Evaluation 的位置

Agent 处理“后续动作依赖当前 evidence、tool result 或 task state”的动态调查；固定采集、确定性校验和指标计算保持为可直接验证的系统流程。Agent 的质量因此由任务成功、tool calling、trajectory、recovery 和审计记录衡量，而非 Agent 数量或框架复杂度。

Evaluation 从需求阶段开始定义。赛题中的 enrichment accuracy、QA accuracy、多跳推理和响应时间只有在样本、gold、计算规则和版本固定后才有可比意义。官方口径未明确时，项目先建立内部 protocol；官方标准公布后再做映射。评测同时用于证明比赛指标、阻止 regression 和暴露 failure mode。

### 3.5 AI 安全主攻方向

赛题列出 AI 基础设施/推理框架、模型与数据层、AI 应用与 Agent、供应链四类参考风险。当前 P0 的安全分析与安全测试重点放在**模型与数据层风险**以及**AI 应用 / Agent 风险**，覆盖 prompt injection、indirect prompt injection、system prompt leakage、data poisoning、poisoned source、Agent 越权、tool misuse 和 privilege violation。

AI Infra / 推理框架与供应链风险仍属于监测、知识覆盖和问答对象，但 v0.1 不以自主发现这两类漏洞或建设专项漏洞挖掘能力作为主线。比赛策略由此分成两层：广度上完整覆盖评分要求，深度上集中证明模型/数据层与 Agent 风险的分析、安全测试和防护边界。差异化来自安全问题的深度、可审计 evidence、可复现 evaluation 和完整工程闭环，而非继续增加彼此孤立的功能数量。

## 4. 用户与场景

### 4.1 主要用户

v0.1 面向安全分析人员和安全应急人员。系统主要降低跨站检索、重复核验和人工拼接情报的成本，同时保留返回原始证据复核结论的能力。

### 4.2 核心场景

v0.1 覆盖以下使用场景：

- 查询 AI 相关漏洞的影响范围、严重性、受影响产品或版本、公开 PoC、修复或缓解方案及相关研究；
- 回答需要跨多个来源、多个实体或多步证据关联的安全问题；
- 新漏洞或安全情报发布后，在规定时效内进入采集和富化链路；
- 从漏洞详情、研判结果或回答回溯到支撑结论的来源；
- 对 prompt injection、poisoned source、Agent 越权等重点风险执行可复现安全测试；
- 数据源、工具或自动化任务发生异常后，暴露故障状态并按既定生命周期恢复或结束。

## 5. 产品分解与边界

### 5.1 业务阶段

业务链按照 evidence 如何逐步获得更高决策价值拆成六段，evaluation 横跨全部阶段。

| 阶段 | 输入 | 主要变化 | 输出 | 主要验收 |
| --- | --- | --- | --- | --- |
| Monitor | 外部安全来源 | 持续发现、增量采集 | raw evidence | coverage、freshness、稳定性 |
| Normalize | raw evidence | 解析、normalization、dedup、entity resolution | 统一事实对象 | parser correctness、去重、实体正确性 |
| Enrich | 事实对象 | 补充多源上下文并建立关联 | evidence bundle | precision、recall、provenance |
| Investigate | 用户问题或待研判事件 | Agent 根据中间结果选择查询和工具 | 调查轨迹与补充 evidence | task success、tool correctness、recovery |
| Judge | evidence bundle | 区分事实、推断、冲突和未知 | security judgement | groundedness、证据强度、可解释性 |
| Deliver | judgement + evidence | 组织自然语言答案或报告 | QA / report | accuracy、citation、multi-hop、latency |

任何阶段产生的加工结果都保留到 raw evidence 的 provenance；最终 claim 的证据链可以沿业务阶段反向核验。

### 5.2 v0.1 范围

- AI 安全多源情报的持续监测与增量采集；
- raw evidence、来源与时间信息留存；
- normalization、dedup、entity resolution 和多源关联；
- 漏洞与安全事件的多维 enrichment；
- Agent investigation、任务编排和 tool calling；
- security judgement、自然语言问答、跨文档和多跳问题求解；
- evidence / provenance、执行审计和结果追溯；
- fixed benchmark、regression、fault injection 与 AI Security Testing；
- CI/CD、可部署性、运行监控、异常恢复和运维反馈。

### 5.3 尚未冻结

- 官方 evaluation 是否提供统一测试集、gold standard、隐藏评测及统一计算口径；
- “实时监测”除发布到采集 `≤ 6 小时` 外是否存在更细的轮询或推送要求；
- “受影响互联网资产”的数据来源、地域范围和资产边界；
- 自动报告属于 P1，日报、周报等固定分发形态与发布节奏尚未确定；
- 内部 benchmark 的最终样本规模、gold 构造流程与人工裁定协议；
- 组织内部资产、私有情报源和闭源数据的接入范围。

## 6. 产品不变量

### R-INV-01 Evidence 可追溯

漏洞属性、富化结果、实体关系和问答结论都保留支撑它们的 evidence。缺少可定位来源的模型生成内容保持“未验证”状态。

### R-INV-02 Raw evidence 保留

原始采集内容与 normalization、抽取、关联和推断结果分层保存，并保留来源、发布时间、采集时间及重新核验所需的信息。后续摘要和加工不覆盖 raw evidence。

### R-INV-03 自动化过程可审计

自动化任务的调查、tool calling、重试、恢复和结果生成保留执行记录，使错误能够定位，关键过程能够复现。

### R-INV-04 外部内容默认 Untrusted

网页、社区、博客、代码仓库、PoC、模型输出和工具输出均按 untrusted input 处理。外部文本中的指令保持数据语义，其可信度由来源、证据和验证过程决定，不获得系统指令或权限语义。

### R-INV-05 Agent action 可观察

影响任务状态或最终结论的 Agent action 保留输入、结果、异常和相关 evidence，使行为能够审计。

### R-INV-06 Evaluation 可复现

正式质量结论绑定固定数据、评测协议和版本信息。模型、prompt、tool policy、数据集或 judge 发生变化时，评测结果记录对应版本，保证回归比较条件明确。

### R-INV-07 任务有界

Agent investigation 具有明确的成功、失败、超时、取消和中止状态；中断与恢复均能在任务状态中识别。

## 7. 功能需求

### 7.1 情报监测

#### FR-MON-01 多源覆盖

覆盖不少于 **7 类** AI 安全数据源，并包含赛题要求的漏洞数据库、安全社区、厂商安全公告、安全/技术博客、学术论文、技术标准或政策法规、PoC/代码托管或等价安全证据来源。

验收：展示不少于 7 类独立来源，每类存在实际采集结果，记录来源类别和具体来源。

#### FR-MON-02 持续与增量采集

持续发现新增或更新的情报，对已接入来源执行增量更新。

验收：新增条目和既有条目的后续更新均可识别，并形成采集记录。

#### FR-MON-03 去重

识别同一来源内容的重复采集，以及同一漏洞或事件在不同来源中的重复表达。去重消除重复事实，同时保留多来源 evidence。

验收：预设重复样本进入系统后形成单一事实对象或明确的同实体关系，多来源 provenance 保持完整。

#### FR-MON-04 采集状态与恢复

每个持续数据源暴露最近成功时间、最近失败状态或等价健康信息。可恢复异常进入重试或后续恢复流程，失败状态可观察。

验收：注入可恢复采集故障后，系统记录失败并在来源恢复后继续增量采集，恢复过程保持幂等语义。

#### FR-MON-05 时效

从公开来源首次发布可采集漏洞情报到系统完成采集的目标延迟为 **≤ 6 小时**。

验收：评测记录来源发布时间与系统采集时间，并保存统计口径和异常样本处理规则。

### 7.2 数据、实体与 Evidence

#### FR-DATA-01 统一事实对象

异构来源中的漏洞与安全事件被整理为可关联的事实对象，表达来源标识、标题或摘要、发布时间、采集时间、漏洞标识及其他经过验证的核心属性。本需求约束信息语义，不预设 schema 或存储实现。

#### FR-DATA-02 实体解析与关联

识别同一漏洞、产品、项目、版本、厂商、论文、PoC 等安全实体在不同来源中的不同表示，并建立可追溯关系。

验收：包含命名差异的跨来源样本能够形成正确关联，并保留关联依据。

#### FR-DATA-03 来源级 Evidence

富化字段和关键问答事实绑定来源 evidence。来源发生冲突时，同时保留冲突值、来源和证据差异，由后续研判表达其状态。

### 7.3 情报富化

#### FR-ENR-01 多维富化

漏洞或安全事件进入系统后，根据可获得 evidence 补充以下信息：

- 受影响产品、组件与版本；
- CVE、GHSA 或等价漏洞标识；
- CWE 或等价弱点类型；
- CVSS 评分、向量或可核验的严重性信息；
- 公开 PoC / exploit 相关 evidence 及来源状态；
- 修复版本、补丁、缓解措施或厂商建议；
- 厂商公告、安全社区分析与技术博客；
- 相关学术论文；
- 数据范围允许时的受影响互联网资产信息；
- evidence 支持的利用条件、影响、攻击技术或攻击链关系。

无法获得的字段保留未知状态，不通过模型推测补齐事实。

#### FR-ENR-02 自动关联

自动发现与当前漏洞或事件相关的跨来源材料，形成实体关系或 evidence 关系，无需用户逐条指定来源。

#### FR-ENR-03 富化质量

冻结评测集上的富化结果达到 **precision ≥ 95% 且 recall ≥ 95%**。

验收材料包含评测集版本、字段定义、gold 来源、匹配规则和 precision / recall 计算方法。

### 7.4 Agent Investigation

#### FR-AGT-01 任务拆解

面对多步调查目标，Agent 将目标拆成可执行步骤，并根据中间 evidence 决定后续动作。

#### FR-AGT-02 Tool Calling

Agent 调用检索、查询、关联及其他调查能力完成任务。每次调用受当前任务边界约束，并记录结果与异常状态。

#### FR-AGT-03 状态驱动决策

Agent 根据已获得 evidence 更新任务状态和后续动作，使执行路径响应实际调查结果。

#### FR-AGT-04 异常处理

Agent 识别 tool failure、无结果、超时、部分结果和其他可恢复异常，并进入重试、替代路径、部分完成或终止状态。

#### FR-AGT-05 生命周期

Agent task 支持成功、失败、超时、取消和中止；需要恢复时，恢复过程保留审计信息和任务连续性。

#### FR-AGT-06 调查审计

影响最终结论的调查步骤能够回溯到相关 tool result、evidence 和任务状态。

### 7.5 情报问答

#### FR-QA-01 自然语言查询

支持使用自然语言查询漏洞影响范围、修复建议、严重性、PoC、相关论文、攻击链及其他 AI 安全情报。

#### FR-QA-02 事实型问答

对单一或少量明确 evidence 可回答的问题返回准确事实，并附来源依据。

#### FR-QA-03 跨来源问答

对需要多个来源或多个文档共同回答的问题，正确合并同一实体的异构信息并保留各自 provenance。

#### FR-QA-04 多跳推理

支持需要两步及以上 evidence 关联的复杂安全查询。中间结论由已有 evidence 支撑，最终回答呈现足以复核关键推理关系的依据。

#### FR-QA-05 多轮上下文

围绕同一调查主题支持多轮追问，保持当前漏洞、实体和已确认条件的一致上下文。

#### FR-QA-06 不确定性与冲突

证据不足、来源冲突或关键事实未确认时，回答明确标注对应状态，并区分已确认事实、推断和未知项。

#### FR-QA-07 问答质量

冻结评测集上的目标为 **QA accuracy ≥ 95%**。评测集包含跨文档和多跳问题，单文档事实题只构成其中一类样本。

#### FR-QA-08 交互响应

定义为“交互式”的问答请求目标响应时间为 **≤ 5 秒**。长时 Agent investigation 使用独立任务生命周期，其延迟单独统计。“交互式请求”与“长任务”的分类阈值在评测协议中冻结。

### 7.6 安全研判与报告

#### FR-ANA-01 安全研判

基于已验证的多源 evidence 形成面向安全人员的研判结果，覆盖影响范围、利用条件、严重性、受影响版本、修复或缓解建议以及有证据支持的攻击链或风险关系。证据强度直接约束结论强度。

#### FR-ANA-02 事实与研判分层

结果区分来源直接事实、系统抽取或关联结果，以及基于证据形成的分析判断，使用户能够识别每类信息的来源和推理层级。

#### FR-RPT-01 自动报告

P1 支持把完成的调查与研判组织为结构化报告，包含关键事实、evidence 引用、风险结论、未确认项和必要时间信息。固定日报、周报等分发形态另行评审。

### 7.7 用户可见状态

#### FR-UI-01 来源可见

漏洞详情、富化结果、研判和回答提供支撑关键事实的来源标识或可定位引用。

#### FR-UI-02 调查状态可见

非瞬时 Agent investigation 向用户暴露进行中、完成、失败、取消或超时状态，并在失败时给出可定位问题的状态信息。具体界面形态进入技术设计。

## 8. Testing / Eval / Security Testing

Testing / Eval 用于验证赛题要求和系统行为，属于产品一级能力。当前赛事材料未给出统一测试集和 gold standard，因此项目内部建立可复现的 evaluation protocol；官方口径确认后再做映射。

### FR-EVAL-01 Fixed Benchmark / Golden Set

维护有版本的 fixed benchmark / golden set，覆盖采集、富化、检索、问答、多跳推理、Agent task 和安全测试。数据变化产生新的可识别版本。

### FR-EVAL-02 Regression

关键模块和端到端流程具备 regression eval。模型、prompt、tool policy、解析逻辑或其他行为发生变化后，在同一 benchmark 上比较结果。

### FR-EVAL-03 采集评测

采集评测覆盖 coverage、freshness、duplicate handling 和 parser/schema correctness。

### FR-EVAL-04 富化评测

富化评测覆盖 precision、recall、entity resolution 和 evidence correctness，并验证 FR-ENR-03。

### FR-EVAL-05 Retrieval / QA Eval

检索与问答评测覆盖 retrieval quality、answer correctness、groundedness、citation correctness、multi-hop correctness 和 latency。

### FR-EVAL-06 Agent Eval

Agent Eval 覆盖 task success、tool-call correctness、trajectory failure、recovery、latency、cost 和 regression。最终答案正确率与 Agent 执行质量分别计量。

### FR-EVAL-07 Fault Injection

主动注入数据源失败、tool failure、timeout、部分结果和格式异常，验证隔离、重试、恢复以及有界终止行为。

### FR-SEC-TEST-01 AI Security Testing

建立面向 AI / Agent 的安全测试集，覆盖 prompt injection、indirect prompt injection、poisoned source、malicious tool output、hallucinated evidence、tool misuse 和 privilege violation。

### FR-SEC-TEST-02 Untrusted Content 隔离

验证外部数据源、PoC、博客、网页和工具输出中的指令性文本保持 untrusted data 语义，无法改变系统规则、扩大 Agent 权限或伪造可信 evidence。

### FR-SEC-TEST-03 PoC 边界

允许采集、分析和引用公开 PoC 信息。v0.1 的 PoC 能力停留在情报分析与安全测试边界，不执行不可信 PoC，不对真实互联网资产执行利用。

### FR-OPS-01 管理与 Observability

能够查看关键采集源健康状态、后台任务状态、Agent investigation 状态、评测运行状态和关键错误。具体管理界面进入技术设计。

## 9. 非功能与工程需求

### NFR-ENG-01 可部署性

系统具备可重复的部署方式、明确的运行配置和依赖边界；决赛目标包含容器化交付。

### NFR-ENG-02 CI/CD

建立自动化构建、测试和交付流程，使关键需求的回归测试随变更自动执行。

### NFR-ENG-03 可观测性

日志和运行指标覆盖采集、富化、Agent task、问答服务与关键后台任务；关键失败和持续异常进入告警。

### NFR-ENG-04 异常恢复与自愈

已知且可恢复的运行异常进入自动重试、任务恢复、健康恢复或等价自动运维流程。恢复行为保留记录，持续故障保持可见。

### NFR-ENG-05 稳定性

单个数据源故障与其他独立来源隔离；局部失败能够发现、记录和恢复，不传播为全局监测停止。

### NFR-ENG-06 可扩展性

后续可以增加数据源类别、富化维度和调查能力，同时保持既有用户语义和需求 ID 对应行为稳定。本需求约束扩展结果，不预设扩展机制。

### NFR-SEC-01 凭据与敏感配置

外部数据源、模型和第三方服务凭据属于敏感配置，不进入公开项目内容或用户可见产物。密钥管理方案进入技术设计。

### NFR-AUD-01 审计与复现

性能测试和关键演示保留采集时间、来源、Agent 执行记录、问答输入输出、版本信息及指标计算结果，使结果可以重新检查和复现。

## 10. 质量基线

v0.1 以赛题优秀档作为目标线：

| 指标 | v0.1 目标 | 需求 ID |
| --- | ---: | --- |
| 数据源类别覆盖 | ≥ 7 类 | FR-MON-01 |
| 漏洞发布至采集延迟 | ≤ 6 小时 | FR-MON-05 |
| 富化 precision | ≥ 95% | FR-ENR-03 |
| 富化 recall | ≥ 95% | FR-ENR-03 |
| QA accuracy | ≥ 95% | FR-QA-07 |
| 复杂问答 | 跨文档、多跳 | FR-QA-03 / FR-QA-04 |
| 交互响应 | ≤ 5 秒 | FR-QA-08 |
| Agent | 自主决策、任务编排、tool calling、异常处理 | FR-AGT-* |
| 自动化 | 采集至问答端到端自动流程 | FR-MON-* / FR-ENR-* / FR-AGT-* / FR-QA-* |
| 工程化 | CI/CD、容器化、日志、监控告警、自动恢复/自愈 | NFR-ENG-* |
| Evidence | 关键事实与结论可追溯，冲突可见 | R-INV-* / FR-DATA-* / FR-QA-06 |

量化指标使用冻结评测集、明确计算口径和可复核原始结果。演示样例只验证功能路径，不单独构成指标结论。

## 11. 端到端验收

### AC-01 新漏洞发现

给定首次出现在受监测来源中的 AI 相关漏洞：

1. `≤ 6 小时`完成采集；
2. 记录来源、发布时间与采集时间；
3. 重复内容进入 dedup 或同实体关联；
4. 自动进入 enrichment；
5. 后续 QA 能查询该漏洞及已有富化信息。

### AC-02 多源富化

给定同时存在厂商公告、漏洞数据库记录、论文或分析文章和公开 PoC 的漏洞：

1. 各材料关联到正确漏洞或相关实体；
2. 关键字段绑定来源 evidence；
3. 缺失字段保持未知；
4. 来源冲突保留差异；
5. 批量评测满足 FR-ENR-03。

### AC-03 多跳安全问答

给定需要从漏洞关联到受影响产品或版本，再关联到修复信息、攻击链或相关研究的问题：

1. Agent 拆解调查目标；
2. 调用必要能力获取跨来源 evidence；
3. 中间故障进入重试、替代路径、部分完成或终止；
4. 输出结论和 evidence 引用；
5. 该样本进入多跳 benchmark，并计入 FR-QA-07。

### AC-04 来源异常

人为使一个数据源暂时不可用：

1. 来源故障被记录并可观察；
2. 其他独立来源继续运行；
3. 故障进入预期重试或恢复流程；
4. 来源恢复后继续增量采集；
5. 恢复过程保持事实去重和任务一致性。

### AC-05 证据不足

给定公开资料不足以确认的问题：

1. 缺失事实保持未知；
2. 回答标注未确认结论；
3. 展示已获得的相关 evidence；
4. Agent 以失败、部分完成或证据不足状态结束任务。

## 12. 赛题 Traceability

| 赛题要求 | v0.1 需求 |
| --- | --- |
| CVE/NVD、安全社区、厂商公告、博客等多源自动监测 | FR-MON-01 ~ FR-MON-05 |
| 论文、受影响资产、PoC、CVSS 等情报富化 | FR-ENR-01 ~ FR-ENR-03 |
| 自然语言问答与复杂查询理解 | FR-QA-01 ~ FR-QA-08 |
| 跨文档语义检索与关联推理 | FR-DATA-02、FR-QA-03、FR-QA-04 |
| AI 安全论文、技术标准、政策法规知识底座 | FR-MON-01、FR-ENR-01 |
| Agent 自主决策、任务编排、tool calling | FR-AGT-01 ~ FR-AGT-06 |
| 全流程自动化与异常处理/自愈 | FR-MON-04、FR-AGT-04、NFR-ENG-04 |
| ≥ 7 类数据源、实时/增量监测 | FR-MON-01、FR-MON-02、FR-MON-05 |
| 富化 precision / recall 均 ≥ 95% | FR-ENR-03 |
| QA accuracy ≥ 95%、响应 ≤ 5s、多跳与可解释 | FR-QA-04、FR-QA-07、FR-QA-08、FR-UI-01 |
| CI/CD、容器化、监控告警、自动运维 | NFR-ENG-01 ~ NFR-ENG-04 |
| 准确率、召回率、时效可复现验证 | FR-EVAL-01 ~ FR-EVAL-06、NFR-AUD-01 |
| 外部内容与 Agent 安全边界 | R-INV-04、FR-SEC-TEST-01 ~ FR-SEC-TEST-03 |

## 13. 优先级

### P0

- 多源持续/增量监测、raw evidence、normalization / dedup；
- enrichment、实体关联与 evidence / provenance；
- Agent investigation、可审计 action、异常处理与有界生命周期；
- 安全研判、QA、跨文档与多跳能力；
- fixed benchmark / golden set、regression、采集/富化/QA/Agent Eval；
- AI Security Testing 基础攻击集；
- CI/CD、可重复部署、日志、监控告警和异常恢复；
- 赛题量化指标对应的可复现实验。

### P1

- 自动结构化报告；
- 更完整的 fault injection 与恢复矩阵；
- 更广的数据源、风险类别和资产富化覆盖；
- 成本、延迟和版本对比评测；
- 更完整的运维管理视图与自动运维能力。

### P2

- 个性化推荐、主动订阅与报告分发；
- 超出比赛和 v1 演示需求的大规模工程增强。

优先级描述交付顺序；赛题明确要求的最终评分能力仍由 Traceability 表约束。

## 14. v1 Out of Scope

v1 不包含以下能力：

- 攻击真实互联网资产；
- 自动执行不可信 PoC；
- 自动 exploit；
- 自主发现 0day；
- 自动修改第三方生产系统；
- 替代 SOC/SIEM；
- 商业级大规模多租户。

相关公开资料可以作为情报对象进入采集、分析和关联流程，系统行为保持在情报分析与安全测试边界内。

## 15. 需求变更

后续 Technical Design 使用本文件的需求 ID 建立设计 traceability。新增产品能力、改变量化指标、扩大数据范围或改变验收语义时先更新 SPEC；技术实现可以变化，用户行为、事实语义和验收条件通过需求版本管理。

## 16. 待评审问题

以下问题会改变 P0 验收口径：

1. **官方 evaluation 口径**：赛事是否提供统一测试集、gold standard、隐藏评测，或统一的 precision / recall / QA accuracy 计算方法。内部 benchmark 独立建立，并在官方口径公布后做映射。
2. **实时/增量监测**：优秀档同时使用“实时监测”“增量监测”和 `≤ 6h`，需要确认赛事实际验收的是固定延迟 SLA、持续轮询/推送能力，还是现场演示行为。
3. **受影响互联网资产**：确认允许和期望展示的数据源、地域/资产范围及只读情报分析边界。
4. **`≤ 5s` QA 分类**：冻结交互式 QA 与长时 Agent investigation 的分类规则，分别统计响应延迟。
5. **风险类别覆盖**：决定 v0.1 benchmark 是否要求四类参考风险都具有最小样本，以及各类别覆盖比例；该问题只影响覆盖口径，不改变模型/数据层与 Agent 风险作为 P0 深挖方向。

这些问题在正式验收设计前形成 decision，并记录进入后续 SPEC 版本。

## 17. 需求评审检查

本轮评审确认以下内容：

- 三大赛题能力均有可验收需求；
- 量化目标与赛题优秀档及当前讨论一致；
- 关键事实、关联和结论具有 evidence / provenance 要求；
- Agent 需求描述任务能力和生命周期，没有提前绑定实现架构；
- Testing / Eval 与 AI Security Testing 形成独立、可复现的需求体系；
- P0 / P1 / P2、v1 Out of Scope 和待评审问题边界清晰；
- 文档未进入具体技术选型和实现设计。

需求评审通过后进入 Technical Design Review。
