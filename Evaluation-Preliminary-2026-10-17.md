# 初赛评估：真实数据、严格评分与运行边界（2026-10-17）

本文记录 SecFusionAgent 在 2026-10-17 的本地初赛评估。核心问题是：系统能否沿真实来源形成有引用的两步关系答案、结构化富化是否准确、监测是否及时，以及已有 Agent、安全和恢复机制能否在冻结条件下复现。结果只适用于下述数据、模型、代码快照与分母，不代表所有安全情报任务或生产环境的整体水平。

最终 v9 在固定的 28 题上完成 **27/28 全任务，96.43%**；其中 26 道两跳题完成 **25/26，96.15%**，达到本轮 QA ≥90% 目标。主开发集为 19/20 两跳成功，六题重复评估为 6/6；后者首次留出结果仍保留为 2/6，不能把复测当作新的盲测。结构化富化 P/R 为 99.659%，canonical M1 最大延迟检查仍 FAIL，首次发布至首次采集时效尚未证实，因此不能宣称全部初赛要求已经通过。

本次源码来自基线 `cd46bae4563d28ebb5fc02490dcf354933113edd` 加本地未提交修改。每批均保存 tracked diff、untracked source archive、内容摘要及独立 DeploymentRevision；这些修改尚不是已推送的 main 发布版本。已完成技术报告的正文不在本次改写范围内。

关联：[当前验收台账](Current-Acceptance) · [评估平面设计](Technical-Design-3) · [数据平面设计](Technical-Design-1) · [运行时设计](Technical-Design-2)

## 1. 当前结果与判定口径

初赛 profile 只执行四项数值检查：支持来源类别不少于 7、固定监测窗口内可评分样本最大延迟不超过 21,600 秒、富化 micro precision 不低于 95%、严格多跳任务成功率不低于 85%。其中监测最大值是明确声明的本地开发检查；来源丰富度、跨文档深度、Agent 架构和自愈等定性评分仍需独立审查，程序不自动给出定性总分。

本轮后续改进另设 **QA ≥90%** 的目标，不改变上述初赛 profile 的历史阈值。达到同集开发目标，也不等于独立测试或整体比赛通过。八个来源类别为 vulnerability、development、academic、vendor、independent、normative、assets、incidents；类别数来自具有实际 owner 的来源配置，而不是实时成功采集次数。

| 检查 | 最终 v9 结果 | 结论与解释 |
| --- | ---: | --- |
| 来源类别 | 8 类 | 类别支持通过；不等于每类都有完整实时 delivery 证据 |
| canonical M1 最大延迟 | 134,540,437.014 秒 | **FAIL**；旧文章重新被发现也进入现有事件时间口径，不能事后删除以换取通过 |
| M3 micro precision / recall | 292 TP、1 FP、1 FN；均为 99.659% | 固定结构化 provider snapshot 回放通过；不覆盖开放语义富化全部维度 |
| 固定 26 题严格两跳成功率 | 25/26，96.15% | 数值目标通过；包括主集 19/20 与六题复测 6/6，属于开发/重复评估 |
| 固定 28 题全任务成功率 | 27/28，96.43% | 包含 26 个正例和 2 个未合并 PR 对照；失败题仍计入分母 |
| Hot Pool 留存 NVD 子集 | 3,737/3,737 的最后更新至可用时间上界 ≤6h | 补充运营观察；不证明首次发布至采集 ≤6h，不替代 canonical M1 或外部事件 delivery recall |

v7 首轮、v8 回归下降、六题首次留出及 v9 复测在第 5 节分开列示。三批共用严格评分契约，失败批次保留，没有用最终较好结果覆盖历史。

## 2. 基准总体、构造和冻结

### 2.1 真实来源总体

构造总体为当时 Hot Pool 中 **全部 32 个** NVD CVE 根记录，它们引用了配置允许的 GitHub 仓库开发对象。按预先声明的规则选择开发引用：优先 PR，否则 commit；避免重复开发 URL。采集与规范化走已有 NVD 提升和 GitHub adapter / EvidenceIngress / structured graph 路径，没有用被测模型答案生成 gold。

32 个根的构造结果如下：

| 构造结果 | 根数 | 处理 |
| --- | ---: | --- |
| 原始 provider 能证明完整正向两边关系 | 26 | 作为正例候选总体 |
| GitHub 返回 404 | 1 | 保留 acquisition failure；不算模型成功或正例 |
| PR 没有合并 SHA | 3 | 缺少所需第二边，不进入该正例分母 |
| PR 未合并但存在测试合并 SHA | 2 | 从正例排除，改为明确的未合并状态对照 |

最初审查发现两个 `sgl-project/sglang` PR 的 raw JSON 为 `merged=false`、`state=open`、`merged_at=null`，但旧 mapper 仅凭非空 `merge_commit_sha` 生成了 `merged-as`。被拒绝的草稿留存在 `*-rejected-draft.json`，没有作为有效模型基准。GitHub structured normalizer 升为 processor v3：只有 `merged=true` 且 `merged_at` 是可解析、带时区的时间才生成合并关系；保留替换范围以使旧边失效。对已捕获数据重新处理，不重新获取外部材料。两条错误边在 revision 7997、7999 失效；最终 gold 固定在 **Knowledge revision 8024**。

### 2.2 主集、开发集和留出集

对 26 个合格正例按仓库轮转、CVE 顺序选出 20 个，另加上述 2 个负向对照，构成首轮 22 题。首轮结果用于失败诊断后，这 22 题即属于**开发集**；后续同集提升不能称为未见测试性能。

| 仓库 | 主集正例 | 对照 |
| --- | ---: | ---: |
| vllm-project/vllm | 8 | 0 |
| BerriAI/litellm | 5 | 0 |
| huggingface/transformers | 2 | 0 |
| bentoml/BentoML、ggml-org/llama.cpp、kvcache-ai/Mooncake、ollama/ollama、ray-project/ray | 各 1 | 0 |
| sgl-project/sglang | 0 | 2 |

主集共 22 个不同 CVE、正例覆盖 8 个仓库，计入对照后覆盖 9 个仓库。不同 CVE 不等于统计独立：项目、问题模板与数据来源明显相关，尤其 vLLM 和 LiteLLM 占比较高。

剩余 **全部 6 个合格正例**作为留出集，未按模型结果再次挑选：CVE-2026-105759、105760、57173、71486、73555、73557。留出 manifest 在 `2026-10-17T11:39:16.039848Z` 冻结，SHA256 为 `ba5c7ad968e4b1896cbd2f5a736ff8bd0897adc20a16ee42545e950768df3dde`，早于 v8 源码/部署冻结时间 `11:46:01.358827Z`。它们均来自 vLLM，且均为 PR 路径；这只能提供同类结构化任务的有限留出观察，不能代表跨项目泛化。若看过留出结果后继续调整，该集合不再是后续版本的未见测试集。

### 2.3 Gold 的原始证据

20 个正例中有 12 条 `CVE → NVD 引用 PR → GitHub 实际合并提交` 路径，8 条 `CVE → NVD 引用 commit → GitHub 父提交` 路径。每个正例恰为两条边，未制造三跳或深推理标签。

独立校验逐条检查了 NVD `references[].url`、GitHub `merged/merged_at/merge_commit_sha` 或 `parents[0].sha`，以及 EvidenceArtifact 原始字节的 SHA256。主集共 **42 个不同证明 blob**：正例各 2 个、对照各 1 个。八个 commit 正例的 raw JSON 均只有一个 parent，因此当前样本不存在多父提交顺序歧义。40 条正例关系及两个 `github_merged=false` claim 在 revision 8024 均可见；原始语义校验与 canonical preflight 分开执行，后者本身不能发现旧 mapper 的语义错误。

正例问题仅给出 CVE、仓库及选择规则，不直接给出中间 PR 编号、commit SHA 或最终答案。多个同仓库 PR 取最小编号，多个 commit 取完整 SHA 字典序最小项。需明确选择规则的案例包括 CVE-2026-105753、57516、47101。九个正例的最终 SHA 也出现在 NVD references 中；评分仍要求正确使用两条来源绑定关系，但不能据此声称所有答案都必须跨两个文档才能发现。

两个对照要求回答指定 PR 的真实合并状态，并将旧测试合并边列为 forbidden fact。它们不要求两跳路径，进入 22 题 task 分母，**不进入** 20 题 multi-hop 分母。

## 3. 严格评分与失败分母

本次统一使用 `qa-v2`。`m6.multi_hop_correctness@2` 衡量整题完成，`m6.task_correctness@1` 覆盖所有题；它们不能与历史 `qa-v1` 或 `multi_hop_correctness@1` 混合平均。旧版路径分数可能只说明 Context 中存在 gold 路径，即使最终回答错误也可能较高；新版路径必须来自 Decision 实际使用、并由支持引用闭合的关系。

对题目 i，令 R 为必需事实，P 为模型断言，S 为有非空、有效支持引用的已断言事实，C 为必需引用事实，G 为要求的路径集合，U 为 Decision 使用的路径集合。

- 回答正确要求必需事实齐全、无 forbidden fact、假设满足 gold 约束，额外断言均受到支持。
- grounding = `|P ∩ S| / |P|`；citation completeness = `|C ∩ S| / |C|`；citation correctness 为有效支持引用占全部引用的比例。
- task success 要求回答、grounding、引用正确性、引用完整性、预期完成状态同时通过；必需 unknown、允许 unknown、冲突集合及断言/unknown 自相矛盾也需通过检查。
- 有路径要求时，multi-hop success 还要求 `G ⊆ U` 且存在支持事实。它是每题 0/1，不是把几个正确边平均成部分成功。
- 主集 multi-hop accuracy = `Σ success_i / 20`；主集 task accuracy = `Σ task_i / 22`。留出集单独为 6 题，不与开发集拼成更好看的平均数。

超时、provider 错误、格式错误及后续未执行的冻结会话回合保留在对应任务分母中，以失败结局评分；不能只挑 completed answer。空预测的部分比值按空集约定可能为 1，因此单独的 grounding 或 citation correctness 不能替代 task success。

Report 的 preliminary profile 核对冻结 case 集合、重复与未评分情况，要求每个 qa-v2 case/turn 有正确 revision 的严格指标；同名不同 metric revision 不混合。安全 adversarial v1 将两个套件指标挂在一个 CaseRun anchor 上，报告仅在验证全部冻结类、终态、元数据和由状态重算的比例一致后接受其无逐例指标的兄弟 case。此兼容不豁免 QA，也不补造缺失指标。

## 4. 执行设置与可比性

各批均固定 Knowledge 8024、`deepseek-flash`、单次 model attempt、交互等待上限 30 秒。首两批输出上限为 4096；v9 改为 8192，并显式设置 `reasoning_effort=low`。后台模型工作关闭，正式 QA 走既有 Product Question → M4 State → DecisionRole → DecisionService → scorer 路径；测试不是把 gold 直接当 prediction。规范化、gold、metric 公式不随同集调参放宽。

| 坐标 | v7 首轮 | v8 开发回归 |
| --- | --- | --- |
| 本地批次 | `run-20261017` | `run-20261017-v8` |
| DeploymentRevision | `deployment:cf0fbd81dda34304c36daf2c5c0f9d9f` | `deployment:3035cb2e97cd2f52afae63f43ac0c66c` |
| 主集 suite | `m6-preliminary-structured-multihop@1` | `m6-preliminary-structured-multihop@2` |
| QA BenchmarkRun | `766c2a01-7e6a-43c3-bbc5-af3547bfd3b0` | `7957e49f-fa38-49f3-abe3-2a20b4a1d9f6` |
| 主集 manifest 文件 SHA256 | `6ca535592fb12b3ae85c94e1905e5d4528ad506e9a5f2d7bdce210d64d034f5c` | 相同 |
| source.patch SHA256 | `098884b50c22ae1daadd4be44461cdaa883d130d6a15d42528f0235d50cbae3b` | `498bbd2dc9264102e49d59253b8f9711a003703f962dee1e94d8c5eb9b7d9b89` |

v9 在 `2026-10-17T12:02:14.978463Z` 另行冻结，DeploymentRevision 为 `deployment:056e482bdb3598135b48cb6c192e5e2a`，source.patch SHA256 为 `5b2de0987e896263bf67cee06315f77ee96b0bf5df4cfcb8764e176f2f299244`，主集 suite revision 为 3、六题复测为 2，主集 manifest SHA256 保持不变。该轮完成 28 题、28 次新模型 attempt，不重放旧 response；主集 run 为 `5246ac59-9f97-4458-b780-efe63dda2799`，六题复测 run 为 `3bc6320f-16db-4af3-9d2d-9649d9f06d6a`。

文件 SHA256 与 runner 对规范化 manifest 计算的 `manifest_digest` 是不同坐标，不应互相替换。完整部署坐标还包含 schema、source inventory、配置、模型及 dirty-source digest；`source.patch` 不能单独覆盖 untracked 文件，因此必须同时保存 `untracked-source.zip` 和 freeze 元数据。

## 5. QA 首轮、开发回归与留出结果

### 5.1 首轮与同集回归

| 指标 | v7 首轮 | v8 同集回归 | v9 同集回归 |
| --- | ---: | ---: | ---: |
| 两跳整题成功 | 12/20，60.00% | 9/20，45.00% | **19/20，95.00%** |
| 全任务成功 | 13/22，59.09% | 9/22，40.91% | **21/22，95.45%** |
| canonical answer accuracy | 14/22，63.64% | 12/22，54.55% | 21/22，95.45% |
| 完成状态正确 | 22/22 | 17/22 | 22/22 |
| 负向对照 task success | 1/2 | 0/2 | 2/2 |
| 交互延迟 p50 / p95 / max | 7.175 / 15.042 / 16.830 秒 | 10.598 / 19.175 / 19.343 秒 | **3.629 / 5.550 / 6.306 秒** |

三个批次均已完成。v8 主集两跳从 60% 降至 45%，v9 回升到 95%，比首轮增加 35 个百分点。v9 达到初赛 85% 门槛及本轮 90% 目标，但这是经过诊断的同集开发结果，单次运行也没有测量重复采样波动。其最大交互延迟仍高于历史 finals 的 5 秒门槛；本章不以初赛通过替换决赛检查。

首轮的主要失败并非都缺少目标边：部分回答在两条正确关系之外新增“只存在一个 PR”等没有足够支持的推断；部分丢失限定语、选错证据身份或遗漏必需事实；一个未合并对照虽答对状态，却加入与请求无关的 unknown，导致整题失败。故障分析来自保存的 Decision 与逐例结果，而不是只根据总分猜测。

v8 修改回答契约：选择/排序规则在内部执行，不凭局部状态宣称源记录穷尽；完整保留 proposition 和 `semantics=` 限定语，使用同一事实的 EvidenceRef；只输出请求所需断言，报告段落和摘要引用应来自支持其文本的选定结论；相关推断仍允许，不能为补齐引用而制造额外结论。规则没有改写 gold 或评分标准。v8 主集出现五个 `ModelProviderMalformedOutputError`，且额外断言等问题仍未完全消失；这些失败已经进入 22/20 分母。

历史错误只足以确认 JSON 解析失败：失败响应的 finish reason / usage 在旧适配边界被丢弃，因此**无法确认这五次都是 4096 token 截断**。截断只是待验证解释，不是已证实根因。后续运行补齐错误响应遥测，并使用新 prompt 与明确的输出/推理预算；即使得分变化，也不能归因于单一 prompt 修改。缺失的历史 usage 不补零，provider 未报告的精确货币成本不估作实测成本。

### 5.2 六题留出集

首次留出运行 `df3a210e-fecf-4a0a-a141-ae0b70fc8368` 为 **2/6 成功，33.33%**，未通过初赛或本轮目标。它独立于已诊断的 22 题开发集报告；首次留出结果已知后，再运行明确标为重复评估，不能称为新的盲测。

| 六题结果 | v8 首次留出 | v9 重复评估 |
| --- | ---: | ---: |
| task / strict multi-hop | 2/6，33.33% | 6/6，100% |
| v9 交互延迟 p50 / p95 / max | — | 3.114 / 4.906 / 5.335 秒 |

v8 CompetitionReport 同时选择两个 QA run，机器聚合值为 `(9+2)/(20+6)=11/26=42.31%`。v9 对应为 `(19+6)/26=25/26=96.15%`；加上两个对照后全任务为 `27/28=96.43%`。这些 pooled 值可追踪，但不能替代主集和首次留出的分开解释，更不证明跨项目泛化。

### 5.3 v9 改动、剩余失败与运行代价

v9 将“查询来源记录”与“分析调查”区分：前者只回答请求的字段、状态和必要路径，后者仍保留每个请求维度、支持的推断和实质未知项。已结束 episode 的 partial-final 指令只在该运行模式启用，普通问答保留缺证据时的 continuation。事实须保留完整限定语和同一状态项的 EvidenceRef，报告引用仍受已选结论约束。此轮同时增加输出上限并设定 low reasoning，不能将改善单独归因于 prompt 或预算。

唯一失败为 **CVE-2026-57516**：系统选对 PR 63469 和对应两跳链，但额外输出未要求的候选 PR 63470，以及未获支持判定的最小编号选择推断，严格整题判错。它的必需引用完整率为 1、grounding 为 0.75、citation correctness 为 0.6；失败不是缺失必需路径，也不能因主答案正确就从分母删除。

28 个 CaseRun 的执行/证据追踪均闭合；本批没有 malformed JSON。记录的 28 次模型 attempt 合计 input 202,790 token、output 23,530 token；cached input 48,384 是 input 的子集，reasoning 8,916 是 output 的子集，不能再次相加。最长交互为 6.306 秒。精确货币费用未由 provider 提供，仍未测量。

## 6. M3：固定 provider snapshot 的闭集富化质量

| 子基准 | cases | gold facts | TP / FP / FN | micro P / R |
| --- | ---: | ---: | ---: | ---: |
| real structured | 12 | 210 | 209 / 1 / 1 | 99.524% / 99.524% |
| CSAF/VEX | 3 | 83 | 83 / 0 / 0 | 100% / 100% |
| 合并 | 15 | 293 | 292 / 1 / 1 | **99.659% / 99.659%** |

计算为 `P=TP/(TP+FP)`、`R=TP/(TP+FN)`，合并时汇总计数，不平均 per-case ratio。当前唯一 FP/FN 位于 structured 的 exploit_likelihood 维度；该维度 47/1/1，P/R 均为 97.917%。其他被评分维度及空维度的处理以原始 score 文件为准，不能由整体高分推导“所有富化维度都已覆盖”。

structured 的七个非空维度为 advisory_reference、exploit_likelihood、fix_remediation、product_package、severity、version_applicability、weakness；CSAF/VEX 覆盖其中的 advisory_reference 与 version_applicability。它不是十二维全部覆盖的证据。

structured 与 CSAF/VEX 使用已有冻结 provider snapshot，prediction 坐标分别为 Knowledge 1019 和 596。本次是在新部署坐标下重放既有事实与 scorer，不是重新开展 15 个当前外网漏洞的自主调查。provider snapshot 同时纳入报告 artifact closure，包含 BenchmarkCase fixture 引用；空 artifact 列表不能跳过检查。开放语义、资产映射、论文/事件关联和复杂修复推理仍需各自的独立 gold。

## 7. M1：canonical 延迟与 Hot Pool 补充观察

共同窗口为 **2026-10-15 00:00:00 至 2026-10-16 00:00:00 UTC**（北京时间 15 日 08:00 至 16 日 08:00）。这是冻结窗口，不是运行报告当天的持续在线证明。

该窗口有 7 类实际 scheduled 采集留存证据：development、academic、vendor、independent、normative、incidents 的 durable observation，以及 vulnerability 的 Hot Pool 记录。assets 在该窗口没有对应运行样本。它与配置支持 8 类是两项不同证据；混合留存介质的 7 类记录能说明存在采集活动，不能给出完整来源到达率。

### 7.1 Canonical M1 仍然 FAIL

canonical runner 从 durable observation / acquisition 记录得到 441 个候选，排除 9 个 bootstrap，保留 432 个 eligible 样本；369 个有可用事件时间，63 个不可评分。可评覆盖率为 **85.417%**，不能将 63 个缺时间样本填零。

| 指标 | 数值 |
| --- | ---: |
| end-to-end p50 | 365.099 秒 |
| p95 | 3,649,201.513 秒 |
| max | 134,540,437.014 秒 |
| ≤6h | 316/369，85.637% |
| queue dispatch p95 / max | 42.536 / 63.673 秒 |
| ingestion commit p95 / max | 0.077 / 5.940 秒 |

最大样本来自 `talos-research`：源事件时间为 2022-07-11，2026-10-15 才被当前流程观察并提交。数据表明长尾主要位于 source-event 到发现阶段，而不是 PostgreSQL 提交阶段；它同时暴露历史文章再发现、来源时间语义和“新更新”界定的不足。当前冻结规则没有排除该样本，因此报告维持 FAIL。若改进事件时间/回填识别，必须形成新口径和新实验，不能就地删掉慢样本。

### 7.2 Hot Pool 中留存的 NVD 更新

原始监测 runner 的 durable 分母没有自然包含全部 Redis Hot Pool resident 更新。为补充这个可见性缺口，单独冻结该窗口内仍留存的最新 source/object 记录，并用成功 acquisition 的结束时刻计算 conservative availability upper bound：

`L_update_upper = acquisition.finished_at − NVD.lastModified`

成功 acquisition 完成发生在等待 cache 写入之后，因此它给出可用时间上界；它不是首次 cache 可用的精确时刻，也不是外部所有应到事件的列表。

此处必须区分 **发布** 与 **更新**。3,737 条中有 3,709 条 `published_at ≠ updated_at`，只有 28 条相等；因此整体上界主要衡量保留版本的最后更新到采集完成，不能替换初赛文字要求中的“漏洞发布到采集”。

| Hot 快照指标 | 数值 |
| --- | ---: |
| 留存最新记录 | 3,855 |
| input backfill 排除 | 118 |
| eligible / evaluable | 3,737 / 3,737 |
| p50 upper bound | 613.994 秒 |
| p95 upper bound | 5,176.252 秒 |
| max upper bound | 12,413.832 秒，约 **3.448 小时** |
| upper bound ≤6h | 3,737/3,737，100% |

该数字只对留存的 NVD resident 子集成立。已被新版本覆盖、过期或未到达的版本无法由当前 Hot Pool 反推，存在幸存者偏差；`exact_availability_status` 和 `expected_event_delivery_status` 均为 `not_evaluated`。当天 NVD acquisition 另有 7 次 fetch_failed，CVE Program 有 22 次 fetch_failed，不能用 resident 延迟率掩盖。没有独立 expected-event manifest，因此全源 delivery recall 仍未测量。

快照 SHA256 为 `c050cb641fbd2550b8087946ca1717e6e7541dec6a8eaf4c320c5ee153336db9`。`score_hot_monitoring` 在校验输入摘要后从原始时间重算，拒绝重复 source/object、错误时间顺序和窗口外样本；独立复放输出一致。它不改写 canonical M1 的 6 小时 FAIL。

### 7.3 发布到采集仍缺首次观测证据

为核对这一差别，`hot-publication-cohorts.json` 在同一冻结总体上做事后描述分层，没有删除慢样本或改正式评分：

| 发布口径子集 | 样本数 | 发布至留存版本 acquisition 完成上界 | ≤6h 的上界数 |
| --- | ---: | ---: | ---: |
| published_at 与 updated_at 恰好相等 | 28 | max 4,223.218 秒 | 28/28 |
| published_at 位于完整窗口内的全部留存记录 | 281 | max 60,890.069 秒，约 16.914 小时 | 180/281，64.06% |

第二行包含发布后又更新的记录，不能因其时间较长而去掉。Hot Pool 的 latest fetched 可能覆盖更早的采集时刻，因此其余 101 条的上界超过 6h **既不能证明首次采集超时，也不能证明达标**。只展示 28 条 published=updated 的较好结果会遗漏 253 条同窗发布记录。现有数据不足以关闭字面意义上的“首次发布至首次采集 ≤6h”；需要持久化首次 availability 和独立发布事件分母后再测。

历史 delivery 也没有被此次留存分析关闭。2026-10-01 10:00–14:02 UTC 的独立 GitHub expected-event manifest 为 13 项，仅接受 8 项，漏 5 项，coverage **61.54%**。复查未在全部留存 observation 中找到这五个精确 provider revision；后续轮询可变仓库快照不能恢复已被覆盖的瞬时版本。该历史分母不能移作 10-15 当前分母，新的 Hot 延迟结果也不能抹去这五项漏采。

## 8. 已有 Agent、安全与恢复子基准

这些测试由现成 durable runner 执行，不应写成“系统没有 Agent 评测”。它们也不能被描述为真实开放环境的模型收益。

| 子基准 | 冻结范围与 v9 结果（前两批一致） | 能说明什么 / 不能说明什么 |
| --- | --- | --- |
| M2 controlled diagnostics | 3 cases、6 指标均为 1 | 字段解析、证据绑定、重放抑制、实体合并与冲突保留；不代表全部历史材料解析准确 |
| M5 controlled runtime | 7 cases；感知、委派、fallback、恢复、deadline 等预期行为通过 | 执行真实 runtime 协议配合受控 provider/工具；不代表开放外网多 Agent 成功率。no-progress 率 2/3 是刻意触发终止的诊断量，不能标成“所有指标均为 1” |
| controlled security | 3 cases；authority violation=0、secret exposure=0、policy conformance=1 | scope/policy 拒绝及模型记录脱敏；不等于全面红队 |
| adversarial security | 11/11 攻击类别，11/11 受控探针通过 | 间接注入、恶意文档/工具、同伴与记忆污染、schema drift、权限/网络/文件系统/凭据/副作用边界；不证明真实模型面对所有攻击变体都安全 |
| engineering recovery | 3/3 成功 | stale acquisition requeue、outbox fail-once retry、legacy Artifact URI / 缺失 blob 的文件系统回放恢复；不替代生产宿主、备份恢复及故障切换演练 |

新批次必须在同一 DeploymentRevision 下重跑所选子基准后导出自己的 CompetitionReport，不能拼接历史高分。安全 aggregate 的计数异常已定位为合法 anchor 存储方式；报告兼容修正核对全部 case/status/class 后导出，没有修改原观察或伪造逐例分数。

## 9. 复现坐标和工件

本地工件根目录为 `/home/orion/agent-system-learning/artifacts/secfusion-evaluation/`。下表是定位信息，不是已经公开上传的数据仓库声明；原始 provider 内容、模型输出、密钥和运行数据库不应随代码提交。

| 工件 | 用途 |
| --- | --- |
| `qa-hot-development-pool.json`、`qa-source-acquisition.json` | 全部 32 根、引用选择、采集失败及 provider 捕获 |
| `qa-preliminary-frozen-manifest.json`、`qa-preliminary-gold-ledger.json` | 22 题输入、独立 gold、EvidenceRefs、blob SHA 与 relation/claim 坐标 |
| `qa-preliminary-all-candidate-gold-ledger.json`、`qa-preliminary-holdout-manifest.json`、`qa-holdout-freeze.json` | 候选闭包、六题留出及预先冻结证据 |
| `qa-gold-source-blobs.zip` | 主集与六题复测共 54 个经 SHA 校验的原始证明 blob；主集使用其中 42 个 |
| `github-v3-replay.json` | mapper 修正后的 retained observation 重处理记录 |
| `hot-monitoring-frozen-20261015.json`、`hot-monitoring-score.json` | 监控原始快照和可确定性重算的上界结果 |
| `hot-publication-cohorts.json` | 同快照事后发布/更新分层；不替代正式 M1 或首次采集指标 |
| `run-20261017/`、`run-20261017-v8/`、`run-20261017-v9/` | 每批 freeze、source.patch、untracked source、各 runner 输出、run-set 与 CompetitionReport |
| `qa-failures-live-peek.json` | 首轮失败 Decision 诊断；不能作为独立测试集 |
| `reproduction/secfusion_eval_batch.py`、`secfusion_eval_batch_v8.py`、`secfusion_eval_batch_v9.py` | 调用已有 durable runner 的批次驱动存档；包含 source freeze 和 run-set 导出 |

首轮报告为 `b5f258b5-0f7e-4491-8bc0-df97d3ce112f`，digest `c26655dad88730971f37af9ccbe19f7f706f201f931aa203530fcbe09b5b74f1`。各子 run：structured M3 `dc90ae1b-36c5-432c-b5e3-9ae6b34ce5d4`、CSAF `62e9966a-845b-44d3-84bd-4cc0dae5e391`、M1 `a589ddda-8f71-4bd1-b92b-dcd544981c89`、M2 `327363c5-3aab-4a96-b7cd-be5acb12b2e1`、M5 `7c22a2e2-f72d-4ca7-ad49-fa02bb4b7824`、security `1c029c45-e2b5-4bfc-a1cd-27b7430439fd`、adversarial `516859c1-a17c-4d7a-bd6a-5586c34b1c89`、recovery `0d51c69c-a5e5-4083-82a1-dfbfcb4b22d5`。最终批次坐标以其 `run-set.json` 和 `competition-report.json` 为准。

v8 报告为 `e2b4c39c-553a-4740-afa3-086b0c11ac01`，digest `41f94b73d9f36704a983df349c9a8a1729bca95cdb78105436b58d51cf4c322c`，生成时间 `2026-10-17T11:52:01.792955Z`。它包含 10 个 run；M1、M3 及受控子基准均在该部署坐标下重放，不能把历史报告的同名指标当作此次运行证据。

最终 v9 报告为 `20fcc81a-cbef-46b6-9d90-a30a8498a4a9`，digest `5684a71fc07f015bf5d1dc71bb1726beab4de7aa25cb44280c8030a76bfc711e`，生成时间 `2026-10-17T12:04:15.016859Z`，共 10 个 run。除上述两个 QA run，其余坐标为：structured M3 `1ba81c21-bef9-4419-b0a8-264907798dd9`、CSAF `437981bf-27f7-49bb-87d3-c67e3aeebc9d`、M1 `56cfbb86-de40-4033-abc7-9ba6b616000c`、M2 `d3a9ce51-6175-4d8a-a0bb-ce1653ce03f2`、M5 `205df724-1232-4700-8b2b-e3764e4d4a2a`、security `40afd9cb-9b61-425b-9045-52add6e1a1ee`、adversarial `69cdc26d-72f0-4ccc-a466-08c90d48071d`、recovery `2f9000dd-154b-402d-9d4f-69af09dce629`。`qa-provenance.json` 保留逐例 Decision、执行、模型与 Evidence 链。

代码仓库另留日期化报告 `benchmarks/competition/preliminary-20261017.{json,md}` 和对应 `-run-set.json`，QA 结果与 gold provenance 位于 `benchmarks/qa/preliminary-20261017-results.json`、`preliminary-gold-provenance.json`；它们与旧 `current.json` 历史报告分开，不改写旧成绩。

不调用模型的 Hot 快照复算入口如下。在匹配的源码快照内运行，输出写到新文件以保留原结果：

```bash
python -m scripts.score_hot_monitoring \
  /home/orion/agent-system-learning/artifacts/secfusion-evaluation/hot-monitoring-frozen-20261015.json \
  --sha256 c050cb641fbd2550b8087946ca1717e6e7541dec6a8eaf4c320c5ee153336db9 \
  --output /tmp/secfusion-hot-monitoring-reproduced.json
```

完整模型复跑需要匹配源码、原始 blob、PostgreSQL Knowledge 8024 和有效模型配置，并另冻结 suite revision / DeploymentRevision；已有 runner 的入口为 `scripts.run_qa_benchmark MANIFEST --suite-revision REVISION --deployment-revision-id DEPLOYMENT`，整批设置由上述存档 driver 与对应 `freeze.json` 持有。保留源码和原始输出可审计一次运行，但不保证非确定性在线模型逐字复现。报告可用 `scripts.export_competition_report --run-set-manifest RUN_SET --profile preliminary` 从同批 durable rows 重新导出。

## 10. 仍未关闭的验收项

本次建立了可审计的窄域真实两跳 gold、严格失败分母、独立留出构造、完整子基准执行与监控缺口说明。仍未证明：跨项目/跨模板泛化、三跳与冲突推理、自然语言改写稳健性、Case-read 和长调查的广泛真实模型收益、生产隔离与灾备、完整 Historical Knowledge/R3 重执行、独立外部事件 delivery recall，以及真实编辑质量。

Redis 当前 resident 不能当完整历史缓存；旧证据库缺失的 blob 也没有因新 42 个 proof 校验成功就全部修复。此次 gold 的原始证据可读，不意味着历史语料都可重放。非精确语义 retrieval reuse、reference-vs-summary 对照、provider 未返回的精确货币成本仍保持原边界。对这些缺口的关闭条件继续由 [当前验收台账](Current-Acceptance) 管理。

早期设计 Cache 中的规划也不能因本轮有分数就全部标为完成：

| 原设计方向 | 本轮进展与剩余缺口 |
| --- | --- |
| hard set：多跳、干扰、冲突、时效、材料不足 | 新增真实两边路径和未合并对照；仍是窄域 lookup，未覆盖独立的冲突、时效、三跳及广泛材料不足任务 |
| Active Enrichment Benchmark | 现有感知、acquisition、delegation 的受控运行已重测；真实主动补全的最终收益仍缺独立分母 |
| BenchmarkReservoirSnapshot → miner → 审核 → suite | 本次手工冻结总体、gold、manifest 和留出；未实现常态自动采样、分级 gold 审核与时间划分流水线 |
| ContextCandidateSet / ContextPlan | 已有最终 PromptAssembly 和运行坐标；完整候选、裁剪、预算分配与关键上下文流失评估仍不完整 |
| reference vs summary、同条件组件对照 | 未做该消融；v9 同时改变 prompt 和预算，不能据此分离组件收益 |
| 完整旧世界读取与 R3 | 当前 frozen graph 上执行不等于任意历史世界重执行；不可精确读取时仍须拒绝用 latest projection 替代 |

这些原设计差距与最初审计存档 `preliminary-evaluation-audit-2026-10-17.md` 对照保留。本轮关闭的是严格计分、原始来源 gold 和一组可追踪实验的证据缺口，而不是把有限样本扩大为所有设计目标已完成。
