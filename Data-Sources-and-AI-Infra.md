# AI 安全数据源与 AI Infra 情报范围

本文固定需求阶段的数据源范围、来源职责、本地持久化边界、AI Infra 监测对象与供应链制品范围，为 M1 情报监测、M2 证据留存与规范化及 M3 情报富化提供输入。具体数据库、向量检索、调度器、爬虫框架和 Agent 实现属于 Technical Design；模型与数据层、AI 应用与 Agent 的风险 taxonomy 另行整理。

赛题要求系统持续监测 CVE/NVD、安全社区、厂商公告、安全博客等渠道，并同步采集 AI 安全论文、标准与政策；富化阶段继续关联论文、受影响互联网资产、PoC、CVSS 与影响评估。数据源因此同时承担漏洞发现、身份统一、事实补全、利用证据、技术解释和研究背景，不能以同一种采集与存储方式处理。

## 来源职责

同一安全事件会经过多个来源。研究者、项目维护者或厂商可能先公开问题；项目 advisory 与 patch 给出受影响版本和修复；CVE 提供统一身份；NVD、OSV、CNNVD/CNVD 等补充评分、弱点、平台和生态信息；CISA KEV、PoC、技术博客与论文继续提供利用状态、攻击机制和上下游影响。各来源持有不同事实，系统保留来源身份和时间，不把后出现的富化结果覆盖成原始披露。

数据源按外部结构和本地责任分为五类：

| 来源形态 | 典型对象 | 外部持有的事实 | SecFusionAgent 的本地责任 |
|---|---|---|---|
| canonical vulnerability database | CVE `cvelistV5`、NVD、OSV、CISA KEV、CNNVD/CNVD | 漏洞身份、评分、弱点、受影响 package/version、已利用状态 | 维护外部 ID、更新时间、关联索引与被系统实际消费的 evidence 版本 |
| structured platform | GitHub repo、GHSA、issue、PR、commit、release、package registry | 项目对象、版本、变更、advisory 与开发历史 | 维护 repo/object 索引、关系、变化记录及关联漏洞 |
| vendor/community disclosure | Vendor PSIRT、CERT/CC、oss-security、Seebug、OSCS | 厂商影响判断、patch/workaround、协调披露、PoC 与研究者分析 | 保存被引用原文、来源时间和抽取事实，建立与漏洞及产品的关系 |
| research / insight source | arXiv、会议期刊、OpenReview、Semantic Scholar、研究博客、OWASP、MITRE ATLAS | 新攻击机制、实验、taxonomy、benchmark 与分析 | 维护文档元信息、主题与实体关系；需要复核的论点保留原文 evidence |
| Internet asset intelligence | Censys、Shodan、FOFA、ZoomEye 等 | 公网 host/service、端口、banner、证书、软件指纹与观测时间 | 在 M3 中把漏洞的产品/版本/指纹映射到候选受影响资产，并保留查询条件和观测时间 |

CVE 与 NVD 分开接入。CVE Program 持有漏洞记录与统一标识，`cvelistV5` 适合持续发现新增和修改记录；NVD 在 CVE 基础上补充 CVSS、CWE、CPE 等 enrichment。OSV 更接近 package/version/commit 语义，适合开源依赖与版本关系；CISA KEV 提供已知在现实攻击中被利用的确定性信号。GHSA 与项目 repo 提供受影响版本、修复版本、PR/commit 和项目上下文，是 AI 开源基础设施的重要结构化来源。

厂商公告与社区材料承担 CVE 数据库中经常缺失的内容。Vendor PSIRT 对自身产品版本与 patch 的判断通常更接近原始事实；CERT/CC 适合多厂商协调披露；oss-security、Seebug、OSCS 与 bug bounty disclosure 提供 PoC、复现条件和开发者讨论。论文和研究博客覆盖 prompt injection、memory poisoning、RAG poisoning、Agent tool misuse 等不一定进入 CVE 的 AI-specific 风险。

## 获取与更新

来源的更新机制决定采集节奏。结构化数据库使用增量 API、delta、release feed 或 Git 同步；GitHub 使用 repo/advisory/release/issue/PR/commit 等对象的增量变化；厂商公告、社区和博客根据 RSS、API、页面更新时间或条件请求发现变化；论文平台按发布日期和索引更新。调度频率按 source 单独配置，监测指标记录来源发布时间、首次发现时间和进入系统的时间。

M1 的 source registry 需要记录 `source_id`、来源类别、authority、访问方式、更新语义、时间字段、认证与限流、schema/version、历史可达性和健康状态。具体 API key、重试参数与调度周期在 Technical Design 和 probe 中确定。

## 本地持久化

SecFusionAgent 不复制一套完整 CVE/NVD 数据库。外部已有稳定 canonical database 时，本地保存用于检索和关联的 ID、关键字段、更新时间与关系；某条外部记录进入富化、调查、回答或 benchmark 后，保存当时实际消费的 evidence 版本，使后续来源变化不会破坏结论复核。

一条被消费的外部 evidence 需要能够恢复以下信息：来源、外部对象 ID、原始 URL、来源发布时间、抓取时间、外部 revision 或等价版本信息、内容 hash、被使用的原始字段或快照，以及由它抽取出的 normalized facts。原文更新产生新的 observation，历史 observation 保留。

博客、论文、厂商公告等缺少稳定结构化数据库的来源承担更多本地持久化责任。系统保存其原始内容或可复核快照、元信息、抽取事实与实体关系。向量索引、全文索引和聚类结果属于派生数据，可以从原始 evidence 和 normalized facts 重建。

本地数据由三个语义层构成：evidence 保存来源实际说了什么；normalized object 保存漏洞、产品、版本、repo、artifact 等稳定对象和关系；retrieval index 为检索和模型输入服务。M2 持有 evidence 与同一性，M3 在 normalized object 上继续建立富化关系。

## AI Infra 监测对象

赛题把 Ollama、vLLM、Triton 等列为 AI 基础设施/推理框架风险。该类对象主要由公开代码仓库、release、advisory、issue、PR、commit、package 和 container 形成可枚举关系。GitHub repo 作为 anchor entity，安全情报围绕 repo 扩展到版本、制品、漏洞和上下游集成。

以下数据为 `2026-09-24` 的调研快照。Stars 表示社区规模信号，repo-native advisory 表示仓库自身公开的 GitHub Security Advisory 数量；后者不代表完整漏洞数量，SGLang、Triton、TensorRT-LLM、Ollama、Transformers 等项目还需要结合 CVE、GitHub Advisory Database、公开 issue 与厂商 PSIRT。

| Repo | Stars | 功能位置 | repo-native advisory | 当前重点风险面 | 监测级别 |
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

Hugging Face TGI 已进入 archive 状态，继续保留历史漏洞与下游关系，不进入当前 Core 监测集合。

## AI Infra 功能层

Repo 按安全边界分为六层。漏洞同时记录 CWE/攻击类型和所在功能层，避免把发生在不同边界的 RCE、DoS 或信息泄露压成同一个标签。

| 层 | 对象 | 主要边界 | 典型风险 |
|---|---|---|---|
| L0 model artifact / loading | Transformers、safetensors、GGUF、tokenizer、checkpoint、LoRA | 不可信模型制品进入 runtime | unsafe deserialization、remote code、path、恶意 config/model |
| L1 native runtime / parser | llama.cpp、TensorRT-LLM、CUDA kernel、custom op | 文件/张量进入 native memory 与计算 | OOB、heap overflow、integer overflow、RPC memory corruption |
| L2 inference / serving | vLLM、SGLang、Ollama、Triton | 网络请求进入 scheduler、loader、backend | resource exhaustion、SSRF、parser、debug/admin endpoint、multimodal、LoRA |
| L3 distributed serving / KV | Ray、LMCache、Mooncake、Dynamo、PD/KV connector | cache 与状态跨进程、节点、网络传输 | cache poisoning、cross-request isolation、timing side channel、unsafe serialization、transport integrity |
| L4 gateway / routing / auth | LiteLLM 与 inference gateway | 用户、provider、credential、tool/MCP 之间的控制面 | auth bypass、privilege escalation、SSRF、credential exposure、SQLi/SSTI、sandbox escape |
| L5 build / packaging / deployment | BentoML、KServe、Docker、Helm、NGC | source/config 进入制品和运行环境 | command/template injection、archive/path traversal、deserialization、RBAC/configuration |

公开 advisory 已显示不同层具有明显差异。vLLM 当前 repo-native advisories 中，`CWE-400` 资源消耗、`CWE-770` 无限制资源分配、`CWE-20` 输入校验、`CWE-502` 不可信反序列化和 `CWE-918` SSRF 占据主要位置，风险集中在 request、media/model loader、scheduler、cache、backend 与 native runtime 的交界。llama.cpp 的公开记录则集中在 heap/OOB、整数溢出和 RPC memory safety。LiteLLM 暴露 auth、SSRF、credential、SQLi、SSTI、MCP 与 sandbox 问题；BentoML 集中在 build、Dockerfile、archive/path 与 deserialization。

高速迭代 inference repo 的研究重点放在 glue/control plane seam：OpenAI-compatible API 与 request parsing、model/media loader、serializer/deserializer、scheduler/cache、optional backend、distributed connector、native runtime 之间的转换，以及 config/archive/model repo 到 build/container/runtime 的交付路径。该观察描述当前公开漏洞的聚集位置，不把开发方式作为漏洞成因。

SGLang 的 profiling、server information、LoRA loading、weight update、debug/test 等高权限接口适合作为同类入口检查对象。公开材料中 `/start_profile` 有导致 server crash 的 bug，但现有 evidence 不足以把该问题单独定性为安全漏洞；同一服务周边已经出现过反序列化 RCE、secret exposure 和上传路径问题。监测时按 endpoint、认证条件、request-controlled path、serialization 与 privileged worker 的关系继续关联。

## Repo graph 与关联情报

AI Infra 情报以 repo 为 anchor，围绕五组关系维护：

| 关系 | 对象 |
|---|---|
| vulnerability | GHSA、CVE、公开 security issue、vendor PSIRT |
| implementation | affected file/function、issue、fix PR、fix commit、sibling path、fix bypass/regression |
| release | affected version、patched version、wheel/package、container digest |
| upstream | dependency、parser/runtime、model format、集成进来的 component |
| downstream | framework integration、connector、gateway、image、deployment project |

一条 CVE/GHSA 不结束关联。修复 PR 和 commit 用来确定真实修改边界；同一函数、serializer、auth decorator、URL parser、path handling 或 backend 的 sibling caller 用来发现同类问题；release 把代码修复映射到用户实际消费的 package/container；upstream/downstream 关系用于判断同一组件漏洞是否传播到其他 inference framework。

Mooncake、LMCache 一类项目需要按 integration 关系监测。一个 transport、serialization 或 KV integrity 问题可能同时进入 vLLM、SGLang、TensorRT-LLM 或其他 connector。系统记录“项目使用了某组件”和“受影响 release 实际包含某版本”两种关系，后者才支持影响判断。

## 供应链制品范围

供应链围绕目标 AI Infra repo 的真实交付物建立，不扩展成通用操作系统漏洞全集。当前纳入五类 artifact：

| Artifact | 分发通道 | 记录对象 |
|---|---|---|
| source / dependency | GitHub、submodule、lockfile | repo、commit、dependency/version、provenance |
| Python/native package | PyPI、wheel index、sdist | package name、version、hash、dependency、release |
| container | GHCR、Docker Hub、NVIDIA NGC | image/tag/digest、base image、SBOM、内含 dependency |
| model artifact | Hugging Face Hub、GGUF、safetensors、checkpoint、LoRA | repo/revision、format、hash、loader/runtime relation |
| deployment artifact | Helm chart、K8s manifest、KServe CRD | version、image reference、RBAC、network、volume、secret/runtime config |

通用依赖漏洞在进入目标 repo 的正式 release artifact 后建立供应链影响关系。操作系统或语言生态中的任意 CVE 不自动映射成目标项目漏洞；wheel、container、deployment artifact 或 lockfile 中存在对应 dependency/version，才形成可验证的传播边。NVIDIA Triton、TensorRT-LLM、Dynamo 等项目还需要关联 NVIDIA Product Security/PSIRT，因为其安全公告不以 repo-native GHSA 为主要发布路径。

## 受影响互联网资产

赛题把“受影响互联网资产”列为 M3 富化维度。这里的资产指公网可观测的 host、service、Web application 或其他暴露端点。已知漏洞先解析受影响 product/version 与可识别 fingerprint，再使用 Censys、Shodan、FOFA、ZoomEye 等资产测绘来源查找候选实例；结果继续记录观测时间、IP/domain、port、service、software/version、ASN/organization、region 与匹配依据。

资产测绘结果是时间相关的 observation。banner 缺失、版本隐藏、服务升级和 fingerprint 误判都会影响确定性，因此富化结果区分 candidate affected asset 与经额外证据确认的 affected asset。地域统计属于 observation 的一个维度，具体平台、查询语法、地域范围和验证方法在后续调研与 probe 中确定。

## Research 与 insight source

AI 安全研究源继续覆盖安全会议与 ML/NLP/SE venue。安全主线包括 IEEE S&P、USENIX Security、ACM CCS、NDSS、IEEE SaTML、RAID、PoPETs；模型与 Agent 安全同时跟踪 NeurIPS、ICML、ICLR、ACL、EMNLP、NAACL；软件系统与供应链相关工作继续跟踪 ICSE、FSE、ASE、TSE、TOSEM。arXiv、OpenReview 和 Semantic Scholar 用于更早发现和跨 venue 索引。

研究博客重点关注能够产生一手漏洞或 AI security analysis 的团队和厂商，包括 Wiz Research、HiddenLayer、Microsoft Security/MSRC、NVIDIA Product Security/Research、Hugging Face Security、OpenAI/Anthropic security research、奇安信相关社区，以及国内 Seebug、FreeBuf 等分析平台。该类来源在 M1 中负责发现，在 M3 中提供 mechanism、attack chain、taxonomy 与 benchmark 关系。

## 需求阶段结论

M1 的数据源覆盖按来源职责计算，避免用多个同质漏洞数据库凑类别。当前范围已经覆盖 canonical vulnerability database、structured development platform、vendor/community disclosure、research/insight source 和 Internet asset intelligence，能够支撑赛题要求的多源持续发现与后续富化。

M2 本地保存被系统实际消费的 evidence、版本与 provenance，并维护漏洞、repo、产品、版本和 artifact 的稳定身份。外部 canonical database 保持其事实 authority；本地数据库承担跨源索引、时间快照、normalized object 和关系。

AI Infra 的 Core repo 固定为 `vLLM`、`SGLang`、`llama.cpp`、`Ollama`、`LiteLLM`、`Transformers`、`Triton Inference Server`、`TensorRT-LLM`；Extended repo 固定为 `Ray`、`BentoML`、`LMCache`、`Mooncake`、`Dynamo`、`KServe`、`safetensors`。每个 repo 持续关联 metadata、release、advisory/CVE、issue、PR、commit、package、container、dependency 和 integration。

供应链覆盖 source/dependency、package、container、model artifact 与 deployment artifact。依赖漏洞通过正式 release artifact 建立传播关系。模型与数据层、AI 应用与 Agent 的语义风险分类及 benchmark 样本比例进入后续专题；M3 的受影响互联网资产先保留产品/版本/指纹到候选公网实例的基本映射，具体数据源与查询验证另行 probe。
