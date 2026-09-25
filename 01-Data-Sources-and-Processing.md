# AI 安全数据源与处理基线
[English](01-Data-Sources-and-Processing.en.md) | 中文

本文固定 SecFusionAgent 在需求阶段的数据源分类、来源 authority、本地持久化、索引、更新、检索与跨源关联策略，并记录当前已经完成的风险分类导向数据源补充。M1 情报监测、M2 证据留存与规范化、M3 情报富化共享这套基线。数据库产品、消息系统、向量检索实现、调度器、抓取框架和 Agent orchestration 由 Technical Design 决定。

赛题给出的 AI 安全风险参考分为四类：AI 基础设施 / 推理框架、模型与数据层、AI 应用与智能体、供应链。四类在需求层保持并列。本文固定通用数据处理策略和 AI 基础设施监测对象；模型/数据与 Agent/Application 专项语义见 [04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security)，供应链 relation 与复用边界见 [02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership)。

## 通用数据源

赛题要求持续监测 CVE/NVD、安全社区、厂商公告、安全博客，并同步采集 AI 安全论文、技术标准与政策法规；富化阶段继续关联论文、受影响互联网资产、PoC、CVSS 与影响评估。不同来源持有的事实和更新机制不同，系统按来源能力分配本地责任。

| 来源形态 | 典型对象 | 外部持有的主要事实 | SecFusionAgent 的责任 |
|---|---|---|---|
| canonical vulnerability database | CVE `cvelistV5`、NVD、OSV、CISA KEV、CNNVD/CNVD | 漏洞身份、评分、弱点、受影响 package/version、已利用状态 | 接入查询与增量变化；维护外部 ID、索引、关系和被系统消费的 evidence 版本 |
| structured development platform | GitHub repo、GHSA、issue、PR、commit、release、package registry | repo、版本、变更、advisory、开发历史、release | 建立领域对象索引和跨对象关系，追踪新增与修改 |
| vendor / community disclosure | Vendor PSIRT、CERT/CC、oss-security、Seebug、OSCS、bug bounty disclosure | 厂商影响判断、patch/workaround、协调披露、PoC、研究者分析 | 抓取被使用的实体内容，保留来源时间，抽取结构化事实并关联漏洞与产品 |
| research / insight source | arXiv、会议期刊、OpenReview、frontier lab 技术报告与 system/model card、厂商安全博客、独立安全研究、OWASP、MITRE ATLAS | 新攻击机制、实验、incident、taxonomy、benchmark、生产设计与 control 变化 | 按 source class 维护官方 index/revision；论文、厂商报告与独立研究分别保留 authority，分析形成可追溯 `Insight Candidate` |
| normative / policy source | 国家网信办、国家标准平台、TC260、NIST、ISO、EUR-Lex 等官方来源 | 法规、标准、要求、适用范围、技术控制与治理框架 | 保存权威版本与状态，抽取 requirement/control，维护 jurisdiction、applicability、effective/superseded 关系 |
| Internet asset intelligence | Censys、Shodan、FOFA、ZoomEye 等 | 公网 host/service、端口、banner、证书、软件指纹与观测时间 | 在 M3 中把产品、版本与 fingerprint 映射到候选受影响资产，并保留查询条件与 observation |

同一事件可以同时出现在多类来源。CVE 提供统一漏洞身份；NVD 在 CVE 基础上补充 CVSS、CWE、CPE 等信息；OSV 更接近 package/version/commit；CISA KEV 提供已知现实利用状态。GHSA、repo issue、PR 与 fix commit 补充受影响版本、真实修改边界和项目上下文。Vendor PSIRT 对自身产品版本与 patch 的判断通常具有更直接的 authority；论文与研究博客覆盖 prompt injection、memory poisoning、RAG poisoning、Agent tool misuse 等不一定进入 CVE 的风险。

来源事实保留 provenance。后出现的评分、分析或修复信息形成新的 observation，不覆盖首次披露和历史证据。

## Source registry

M1 为每个来源维护 source registry。registry 描述“怎样发现变化”和“怎样解释时间”，不承载漏洞业务数据。

| 字段 | 语义 |
|---|---|
| `source_id` / `source_type` | 稳定来源身份与来源形态 |
| authority | 该来源对哪些事实具有原始或二次 authority |
| access mode | API、Git、RSS、feed、Web crawl、search/query |
| update semantics | append、mutable record、release、delta、event-driven、periodic index |
| time fields | publish/update/observed/fetched 等可用时间 |
| auth / rate limit | 访问凭据与限流约束 |
| schema / version | 外部格式及其版本 |
| retention mode | pointer、snapshot、document、metadata-only |
| health state | 最近成功、失败原因、延迟、staleness |

调度频率由 source registry 单独配置。成熟数据库优先使用 delta、API 或 Git 增量；GitHub 按 repo/advisory/release/issue/PR/commit 的变化同步；博客、厂商公告和社区使用 RSS、API、页面更新时间或条件请求；论文平台按发布日期和索引增量更新。统一固定轮询周期无法表达这些来源的更新语义。

## 接入模式

来源按外部结构进入四种接入模式。同一个来源可以同时使用多种模式，例如 GitHub repo metadata 走结构化索引，安全 issue 正文进入 evidence store。

### External query

CVE、NVD、OSV、KEV 等已经存在稳定外部数据库时，本地不维护完整镜像。系统保存外部对象 ID、关键索引字段、更新时间与必要关系，并通过统一 query layer 路由到对应 provider。外部 provider 继续持有完整 canonical record。

某条外部记录参与富化、调查、回答或 benchmark 后，系统保存本次实际消费的 evidence 版本。这样能够在外部记录后续修改后复核历史结论。

### Structured index

GitHub、package registry、model hub 等具有稳定 object identity 和关系的来源进入结构化索引。系统跟踪 repo、issue、PR、commit、release、package、artifact 等对象的 ID、revision 和关系，内容按需要抓取。

结构化索引用于回答“对象是否存在、当前版本是什么、哪个 PR 修复了哪个 issue、某 release 包含什么”等确定性问题，也作为后续跨源 entity resolution 的锚点。

### Managed content

厂商报告、博客、邮件列表、论文、研究报告等内容进入 managed content。系统保存原文或可复核 snapshot、元信息、content hash 和解析结果。页面发生变化时生成新的 observation，并保留历史版本。

全文采集后执行文本清洗、章节切分、实体抽取、引用解析和关联。安全博客、研究报告和论文的更新频率低于结构化漏洞 feed，可以批量处理和周期 analyze；arXiv、公开安全博客等高频来源采用更短的发现周期，后续分析仍可批处理。

### On-demand enrichment

Internet asset intelligence、部分商业 threat intelligence 或高成本查询源按具体漏洞和 investigation 触发。系统保存 query、provider、时间、过滤条件、返回对象及后续验证结果。该模式避免为了“完整镜像”长期保存高成本、快速过期的外部观测数据。

## 本地数据层

本地存储按照语义 ownership 分层。各层可以由不同数据库产品实现，需求阶段固定的是数据责任与可重建关系。

| 数据层 | 保存内容 | 写入来源 | 主要消费者 |
|---|---|---|---|
| source registry | 来源能力、访问方式、更新语义、健康状态 | 配置与监测器 | M1、运维 |
| observation / evidence | 某来源在某时刻实际提供的原始字段、文档或 snapshot | M1、M5 investigation | M2、M3、M4、M6、M7 |
| object index | vulnerability、repo、product、version、package、artifact、paper 等稳定对象 | M2 normalization | M2、M3、查询层 |
| relation store | same-as、affected-by、fixed-by、contains、depends-on、published-by、references、integrates-with 等关系 | M2/M3 | M3、M4、M5、M6 |
| document corpus | 博客、论文、厂商公告、分析文章等正文与切分 | managed-content pipeline | 全文/语义检索、M5 |
| derived retrieval index | full-text、vector、metadata filter、ranking features | index builder | M5、M6、交互检索 |
| analysis / insight | 聚类、主题、攻击链、关联解释、周期分析产物 | M3 或离线 analyze | M4、M5、M6、M7 |

`observation / evidence` 是可追溯事实层。`object index` 和 `relation store` 保存系统规范化后的身份与关系。`derived retrieval index` 服务检索，能够从 evidence、object 和 document corpus 重建；向量数据库属于这一层，不承担原始 evidence 的唯一存储职责。

`analysis / insight` 保存经过加工的结果，并引用支撑它的 evidence 与输入对象。模型输出本身不提升 authority；同一 insight 在输入来源变化后可以重新计算。

## Evidence versioning

一条被系统消费的 evidence 需要恢复来源、外部对象 ID、原始 URL、来源发布时间、来源更新时间、抓取时间、外部 revision 或等价版本信息、content hash、被使用的原始字段或 snapshot，以及从它抽取出的 normalized facts。

外部 mutable record 每次有语义变化时产生新 observation。系统通过外部 revision、ETag/Last-Modified、content hash 或 provider 自带更新时间判断变化。抓取失败和“内容没有变化”分别记录，避免把 source outage 解释成没有新情报。

同一来源重复抓取保持幂等。同一外部 revision 不产生重复 observation；页面内容改变而外部 revision 未变化时，以 content hash 保留新的观测版本并记录异常。

## Identity、去重与冲突

M2 为跨源对象建立稳定身份。CVE ID、GHSA ID、repo full name、package ecosystem/name/version、commit SHA、DOI/arXiv ID 等外部标识保留原样，并通过 relation 映射到内部对象。

同一个漏洞在 CVE、NVD、GHSA、vendor advisory 和 issue 中出现时，系统建立 `same-as` 或更具体的关系，不复制成互不关联的漏洞实体。无法确定同一性的记录保持分离，并保存候选匹配分数或待确认状态。

来源冲突保留双方 observation。CVSS、affected version、修复状态等字段可以存在多个来源值；normalized fact 记录采用了哪个值、理由和 evidence。高 authority 来源更新后触发受影响的 normalized fact、relation 和 derived index 重算。

## 检索与路由

查询层先判断用户或内部任务需要的对象类型，再选择数据路径。精确 ID、repo、package、version 和 release 查询优先使用结构化对象与外部 query；跨对象依赖和修复传播使用 relation store；博客、论文和长文中的机制解释使用全文与向量检索；需要最新外部状态或资产观测时触发 provider query。

一次查询可以合并多条路径。结构化结果负责确定对象和版本，文档检索补充解释与 evidence，relation store 连接上下游，外部 query 刷新高时效字段。最终回答引用 evidence observation，retrieval index 的命中结果本身不作为事实来源。

检索索引持有 `source_id`、object/relation ID、evidence revision 与 index version。embedding model、chunking 或 ranking 逻辑改变时可以重建索引，并保留 benchmark 所需的 index version。

## 数据生命周期

| 阶段 | 系统行为 | 产物 |
|---|---|---|
| discover | 发现来源新增或修改对象 | source event / candidate |
| observe | 获取原始字段、页面或文档并固定版本 | observation / evidence |
| normalize | 识别漏洞、repo、产品、版本、论文等对象 | object index |
| link | 建立同一性、引用、依赖、修复、上下游关系 | relation |
| enrich | 补充 CVSS、PoC、论文、利用状态、资产等字段 | enriched facts / relations |
| index | 构建全文、向量、metadata 与 ranking index | derived retrieval index |
| analyze | 聚类、攻击链、主题和周期性 insight | analysis / insight |
| serve | 为调查与问答组合结构化事实、关系和 evidence | M4/M5/M6 输入 |

任何派生层更新失败时，evidence 与 normalized object 保持可用；索引和 insight 可以从上游状态重建。该约束防止检索实现反向成为知识的 source of truth。

## 风险分类导向的数据源补充

通用数据源解决“从哪里持续发现和获取材料”。四类 AI 安全风险定义各自的 anchor object、专项 relation、风险 taxonomy 与 benchmark 入口；各类共享 source registry、evidence、object/relation 和 retrieval kernel。

### AI 基础设施 / 推理框架

AI 基础设施风险目前具有最清晰的结构化对象体系：公开 repo、release、advisory、issue、PR、commit、package、container 与 integration 可以围绕 repo 建立稳定 graph。本篇固定该类第一批监测对象和漏洞功能层。

以下数据为 `2026-09-24` 的调研快照。Stars 反映社区规模，repo-native advisory 表示仓库自身公开的 GitHub Security Advisory 数量；该数字不代表完整漏洞数量，NVIDIA PSIRT、GitHub Advisory Database、CVE 和公开 security issue 仍需要共同查询。

| Repo | Stars | 功能位置 | repo-native advisory | 当前重点风险面 | 监测集合 |
|---|---:|---|---:|---|---|
| `vllm-project/vllm` | 92.6k | LLM inference engine / server | 83 | 资源耗尽、输入校验、反序列化、SSRF、cache、multimodal、distributed serving | Core |
| `sgl-project/sglang` | 36.4k | LLM/VLM serving framework | 0 | API/control plane、pickle/RCE、auth、cache、PD/KV、profiling | Core |
| `ggml-org/llama.cpp` | 129.4k | native inference runtime / GGUF | 13 | parser、memory corruption、GGUF、RPC、model loading | Core |
| `ollama/ollama` | 181.6k | local model runtime / serving | 0 | model pull/create、SSRF、model artifact、API exposure | Core |
| `BerriAI/litellm` | 59.5k | LLM gateway / proxy | 14 | auth、SSRF、credential、MCP、SQLi、sandbox、command execution | Core |
| `huggingface/transformers` | 166.6k | model loader / runtime interface | 0 | malicious model/config、remote code、checkpoint、path | Core |
| `triton-inference-server/server` | 11.0k | production model server | 0 | backend/plugin、model repository、network API、native runtime | Core |
| `NVIDIA/TensorRT-LLM` | 14.7k | NVIDIA optimized LLM runtime | 0 | native/runtime、container、dependency、distributed serving | Core |
| `ray-project/ray` | 43.9k | distributed runtime / Ray Serve | 4 | deserialization RCE、dashboard/auth、distributed control plane | Extended |
| `bentoml/BentoML` | 8.9k | packaging / serving / deployment | 11 | build pipeline、Dockerfile、archive、path、deserialization | Extended |
| `LMCache/LMCache` | 11.9k | KV cache layer | 0 | cache integrity/isolation、hash、connector | Extended |
| `kvcache-ai/Mooncake` | 6.7k | distributed KV / transfer engine | 0 | network transport、KV state、RDMA/disaggregation、dependency | Extended |
| `ai-dynamo/dynamo` | 8.2k | datacenter distributed inference | 0 | routing、distributed execution、multimodal、control plane | Extended |
| `kserve/kserve` | 6.0k | Kubernetes inference control plane | 0 | RBAC、admission、routing、deployment config | Extended |
| `safetensors/safetensors` | 3.9k | model artifact format | 0 | parser / format boundary | Extended |

Hugging Face TGI 保留历史漏洞和上下游关系；其 repo 已进入 archive 状态，不进入当前 Core 监测集合。

#### 功能层

| 层 | 对象 | 主要边界 | 典型风险 |
|---|---|---|---|
| L0 model artifact / loading | Transformers、safetensors、GGUF、tokenizer、checkpoint、LoRA | 不可信模型制品进入 runtime | unsafe deserialization、remote code、path、恶意 config/model |
| L1 native runtime / parser | llama.cpp、TensorRT-LLM、CUDA kernel、custom op | 文件/张量进入 native memory 与计算 | OOB、heap overflow、integer overflow、RPC memory corruption |
| L2 inference / serving | vLLM、SGLang、Ollama、Triton | 网络请求进入 scheduler、loader、backend | resource exhaustion、SSRF、parser、debug/admin endpoint、multimodal、LoRA |
| L3 distributed serving / KV | Ray、LMCache、Mooncake、Dynamo、PD/KV connector | cache 与状态跨进程、节点和网络传输 | cache poisoning、cross-request isolation、timing side channel、unsafe serialization、transport integrity |
| L4 gateway / routing / auth | LiteLLM 与 inference gateway | 用户、provider、credential、tool/MCP 之间的控制面 | auth bypass、privilege escalation、SSRF、credential exposure、SQLi/SSTI、sandbox escape |
| L5 build / packaging / deployment | BentoML、KServe 及相关 build/deploy component | source/config 进入可执行部署状态 | command/template injection、archive/path traversal、deserialization、RBAC/configuration |

vLLM 当前 repo-native advisories 中，资源消耗、无限制资源分配、输入校验、不可信反序列化和 SSRF 占主要位置，风险集中在 request、media/model loader、scheduler、cache、backend 与 native runtime 的转换边界。llama.cpp 公开记录集中在 heap/OOB、整数溢出和 RPC memory safety。LiteLLM 暴露 auth、SSRF、credential、SQLi、SSTI、MCP 与 sandbox 问题；BentoML 集中在 build、Dockerfile、archive/path 与 deserialization。

这组分布支持后续把 glue/control plane seam 作为重点观察对象：OpenAI-compatible API 与 request parsing、model/media loader、serializer/deserializer、scheduler/cache、optional backend、distributed connector、native runtime 之间的转换，以及 config/archive 到 build/runtime 的转换。该观察描述公开漏洞的聚集位置，不将开发方式写成漏洞因果。

SGLang 的 profiling、server information、LoRA loading、weight update、debug/test 等高权限接口进入同类入口检查。公开材料中 `/start_profile` 存在 server crash bug，当前 evidence 不足以单独定性为安全漏洞；同一服务周边已有反序列化 RCE、secret exposure 和上传路径问题。关联时继续检查 endpoint、认证条件、request-controlled path、serialization 与 privileged worker。

#### Repo graph

AI Infra 以 repo 为 anchor 建立以下关系：

| 关系 | 对象 |
|---|---|
| vulnerability | GHSA、CVE、公开 security issue、vendor PSIRT |
| implementation | affected file/function、issue、fix PR、fix commit、sibling path、fix bypass/regression |
| release | affected version、patched version、package、container digest |
| upstream | dependency、parser/runtime、model format、集成进来的 component |
| downstream | framework integration、connector、gateway、image、deployment project |

一条 CVE/GHSA 继续关联 fix PR、commit、release 和 sibling code path。相同 serializer、auth decorator、URL parser、path handling、backend 或 privileged function 的其他 caller 用于发现同类问题。release relation 把代码修复映射到用户实际消费的 package/container；integration relation 用于判断同一组件问题是否传播到 vLLM、SGLang、TensorRT-LLM、LMCache、Mooncake 等多个项目。

### 模型与数据层

该类覆盖 prompt injection、system prompt leakage、data poisoning、model poisoning/backdoor、model extraction、privacy leakage 等对象和攻击方式。通用来源中的论文、研究博客、模型/数据平台、标准与安全社区已经进入 source registry；专项 taxonomy、文献证据链、benchmark 与研究监测对象见 [04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security)。

### AI 应用与智能体

该类覆盖 Agent tool use、permission、secret、memory/state、sandbox、browser/computer use、MCP/skill、多 Agent interaction 等风险。GitHub、厂商研究、论文、红队报告和应用安全材料继续复用通用数据层；专项 trust boundary、代表案例、事件 schema、安全测试对象和 Technical Design 预备约束见 [04-AI-Model-Data-and-Agent-Application-Security](04-AI-Model-Data-and-Agent-Application-Security)。

### 供应链

供应链与前三类保持并列，关注 source、dependency、package、container、model/data artifact、plugin/skill、deployment artifact 及其构建和分发关系。通用 object/relation 层表达 repo、commit、package、artifact、dependency 和 release；当前范围覆盖 dependency、package、container image、model/data artifact、plugin/skill、build 与 deployment/distribution channel，传播 relation 与复用边界由 [02-CTI-Baseline-Reuse-and-Ownership](02-CTI-Baseline-Reuse-and-Ownership) 持有。

AI Infra repo 的 package、container 和 dependency relation 继续记录，因为它们描述该 repo 的真实 release 和影响传播；供应链传播判断继续遵守 02 固定的 ownership。

## 受影响互联网资产

赛题把受影响互联网资产列为 M3 富化维度。这里的资产指公网可观测的 host、service、Web application 或其他暴露端点。已知漏洞先解析受影响 product/version 与可识别 fingerprint，再通过 Internet asset intelligence 查找候选实例；结果记录观测时间、IP/domain、port、service、software/version、ASN/organization、region 与匹配依据。

资产测绘结果属于时间相关 observation。banner 缺失、版本隐藏、服务升级和 fingerprint 误判会降低确定性，因此 candidate affected asset 与经额外 evidence 确认的 affected asset 分开记录。具体平台、查询语法、地域范围和验证方法进入后续调研与 probe。

## 需求阶段固定项

本报告固定以下 contract：通用数据源按照外部 authority 与本地责任接入；外部成熟数据库主要通过 query/index 复用，结构化平台维护 object/relation index，零散文档进入 managed content，高成本实时来源走 on-demand enrichment；本地 evidence、normalized object/relation 与 derived retrieval index 分层保存；任何回答和 insight 可以回到具体 evidence revision；全文和向量索引可以重建；跨源冲突保留来源差异；query layer 根据对象类型在结构化查询、relation、文档检索和外部 provider 之间路由。

风险分类导向的数据源补充保持四类并列。AI 基础设施 / 推理框架的 Core/Extended repo、L0-L5 功能层与 repo graph 已固定；模型/数据与 Agent/Application 的 taxonomy、监测对象和 evidence strategy 已由 04 固定；供应链对象和传播关系由 02 固定。M3 的受影响互联网资产已经固定基本对象、provider 类型和 evidence 语义，具体 query、fingerprint 与验证策略进入 Technical Design / Probe。
