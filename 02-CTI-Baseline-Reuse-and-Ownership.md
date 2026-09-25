# CTI 基线、复用与 Ownership
[English](02-CTI-Baseline-Reuse-and-Ownership.en.md) | 中文

本文记录 SecFusionAgent 进入 Technical Design 前需要固定的 CTI（Cyber Threat Intelligence，网络威胁情报）复用基线、传统 analyst workflow、规则体系和能力 ownership。本文承接 [01-Data-Sources-and-Processing](01-Data-Sources-and-Processing) 的数据处理 contract，不重复定义 source registry、evidence、object/relation 和 retrieval index；数据库产品、部署拓扑和具体框架选型留给 Technical Design。

目标是先采用成熟 CTI 标准、平台和规则能力，再把 LLM/Agent 放到传统流程中仍依赖人工语义判断的环节。SecFusionAgent 的实现价值来自 AI Security 场景下的数据组织、语义处理、调查和证据使用，不来自重写已有 CTI 基础设施。

## 现有 CTI workflow

成熟 CTI 平台已经把结构化 feed、文件导入、IOC 提取、对象规范化、相关性计算和情报共享做成通用能力。人工工作集中在新来源接入、非结构化内容理解、模糊实体对齐、关系确认、冲突处理和调查判断。

OpenCTI 的 automated import 支持 connector、stream、TAXII、RSS、CSV 等持续输入；文件导入覆盖 STIX、MISP、YARA、PDF、text、HTML、Markdown，文档解析结果可以先进入 draft/workbench，由 analyst 检查实体和关系后再进入正式知识库。MISP 提供 free-text、URL、CSV、STIX、邮件、附件和 feed 导入，并使用 parser/module 提取 observable。TheHive 在 case 中保存 observable、task 与调查上下文，analyst 可以调用 Cortex analyzer 做 enrichment，再选择哪些结果进入 case。

因此传统 workflow 可以归纳为以下职责：

| 阶段 | 现有自动化能力 | Analyst 主要工作 |
|---|---|---|
| source onboarding | connector、feed、TAXII、RSS、API | 找新来源，配置访问、mapping、可信度与周期 |
| collection | API/Git/RSS/file import | 处理异常来源、报告、邮件、URL 和缺失字段 |
| explicit extraction | regex、freetext parser、CSV/JSON mapper | 校验上下文，删除误识别，补语义字段 |
| normalization | schema mapper、deterministic ID、taxonomy | 处理 alias、产品/版本、同名对象和模糊 identity |
| correlation | IOC exact/fuzzy/CIDR、graph rule | 判断关系是否具有业务语义，处理误关联 |
| enrichment | external analyzer、connector、lookup | 选择 enrichment、解释结果、处理来源冲突 |
| TTP / attack-chain mapping | ATT&CK/knowledge base、部分 NLP | 从自然语言中识别隐式行为、条件和因果关系 |
| curation | warninglist、score、filter | 判断来源质量、置信度、发布与共享范围 |
| investigation | playbook、analyzer、case workflow | 决定下一步调查动作，把证据组织成结论 |

SecFusionAgent 的自动化重点落在右侧仍依赖语义理解的工作，不替换左侧已经稳定的 deterministic capability。

## 标准与平台复用

### STIX / TAXII

STIX 2.1 作为威胁情报对象与 relationship 的通用交换模型，TAXII 2.1 负责 collection 和情报交换。已有 `python-stix2`、`taxii2-client` 等成熟实现，SecFusionAgent 直接兼容这些标准，并在内部对象与 STIX 对象之间维护明确 mapping。

STIX Patterning 用于表示 indicator 对 observable 的匹配条件。已有 STIX pattern 能表达的检测语义继续使用标准语法，不建立项目专用 indicator DSL。

### OpenCTI

OpenCTI 提供 STIX knowledge graph、connector framework、file import、deduplication、inference、enrichment、workbench 和 external integration，可作为 CTI kernel 的参考实现和底座候选。其 Community Edition 使用 Apache 2.0，官方 connector repository 同样提供大量可复用 adapter。

OpenCTI connector 已覆盖 CVE、MISP 等来源。`cvelistV5` connector 的公开设计采用首次 clone CVE repo、后续按 Git 变更增量同步，再把 CVE record 映射为 STIX `Vulnerability`、`Software`、`Identity` 和相关 `Note`。这类能力直接进入复用候选，不在 SecFusionAgent 中重新实现一套等价 crawler。

OpenCTI 的 deterministic ID、deduplication 和 inference rule 同样作为 baseline。Technical Design 需要决定是直接以 OpenCTI CE 承担 CTI kernel，还是在自有数据层中复刻其标准语义并复用 connector；该选择通过 probe 决定。

### MISP

MISP 提供 IOC/event、feed、freetext parser、correlation、warninglist、taxonomy、galaxy 和 sharing。IOC exact match、CIDR、fuzzy hash、常见 false-positive 过滤等通用能力直接采用其成熟语义或外部服务。

MISP core 使用 AGPL-3.0。Technical Design 在代码复用时检查许可证边界；协议、格式、taxonomy、warninglist、feed 和外部 MISP instance 可以作为互操作对象。SecFusionAgent 不重写通用 IOC correlation engine。

### Detection rule ecosystem

现有规则格式按检测对象继续复用：STIX Pattern 面向 indicator/observable；Sigma 面向日志事件；YARA 面向文件、文本和二进制 pattern；Suricata/Snort 面向网络流量。需要生成或消费检测规则时，系统输出已有格式并使用现有 parser、validator 和 ruleset。

这些规则属于检测生态的公共接口。SecFusionAgent 可以基于情报生成、关联或解释规则，但不拥有规则语言本身。

## 规则基线

传统“规则匹配”包含多个层级，Technical Design 按层复用对应实现。

| 规则层 | 典型机制 | Ownership |
|---|---|---|
| 输入解析 | regex、freetext parser、CSV/JSON mapper | OpenCTI/MISP/现成 parser；项目补 AI-specific mapper |
| 规范化 | deterministic ID、字段标准化、schema mapping | STIX/OpenCTI/MISP 语义 |
| 去重 | canonical ID、object key、exact match | 平台规则优先，模糊 identity 交给语义层 |
| IOC correlation | exact、CIDR、fuzzy hash | MISP/OpenCTI 等成熟能力 |
| false-positive filtering | warninglist、allow/block list | 复用公开 warninglist 与项目配置 |
| graph inference | 固定关系规则、transitive/derived relation | OpenCTI inference baseline；AI-specific relation 另行定义 |
| detection | STIX Pattern、Sigma、YARA、Suricata/Snort | 各自标准和现成 ruleset |
| workflow routing | filter、watch、playbook condition | 平台能力或 Technical Design 中的 deterministic orchestration |

规则适合处理语法确定、身份确定和逻辑确定的问题。LLM 不承担 IP/hash 识别、确定性 ID 生成、版本比较、已知 schema mapping 等稳定规则已经覆盖的工作。

## LLM / Agent 自动化边界

LLM 进入现有 analyst workflow 的语义缺口。第一批候选能力包括：

| Analyst 工作 | LLM/Agent 目标 | 结果约束 |
|---|---|---|
| 非结构化报告阅读 | 抽取产品、版本、漏洞条件、impact、patch/workaround、TTP | 字段引用原始 evidence span |
| 模糊 entity resolution | 对齐 repo/product/package/version/alias | 确定性 ID 优先；模糊匹配保存候选与依据 |
| relationship discovery | 发现 issue、函数、PR、commit、release、dependency、downstream 关系 | relation 回链到 source object/evidence |
| taxonomy mapping | 映射 ATT&CK/CWE/CAPEC/AI-specific taxonomy | 优先匹配现有体系，新增类别需要显式定义 |
| source conflict analysis | 找出 affected version、severity、fix status 等冲突 | 保留各来源 observation，输出冲突及依据 |
| investigation planning | 判断当前缺失 evidence，选择下一来源或工具 | 工具权限和执行次数受 deterministic policy 限制 |
| evidence synthesis | 组织 attack chain、影响范围、修复状态和 unknown | 结论引用具体 evidence revision |

高不确定、高影响或来源冲突无法自动消解的结果进入 analyst exception path。人工审核从常规 data path 收缩到异常和高价值判断；审核结果继续作为 evidence/decision 进入系统，而不是脱离数据模型的临时修改。

## Method baseline

SecFusionAgent 的 method 先继承传统 CTI baseline，再改进 analyst-heavy 的语义环节。内部评测可使用以下三个层级描述能力边界：

| 层级 | 组成 | 用途 |
|---|---|---|
| Rule / Platform baseline | connector/feed + STIX/MISP schema + parser/mapper + deterministic dedup/correlation/inference | 现有工程能力基线 |
| Analyst workflow | baseline + 人工 entity alignment、relation linking、TTP mapping、conflict review、investigation | 现有人工流程参照 |
| SecFusionAgent | baseline + LLM semantic processing + Agent investigation + exception routing | 产品方法 |

该分层用于理解 ownership 和评测设计，不要求与 OpenCTI/MISP 进行产品榜单式竞争。比赛评价仍以赛题要求的 source coverage、monitoring latency、enrichment precision/recall、QA quality、自动化和工程完整性为主；项目内部可以额外记录 analyst review 数量、exception rate、evidence correctness 和 investigation 增量，验证自动化是否真正减少人工工作。

## 四类风险的处理关系

四类风险共享 01 固定的 evidence、object、relation 与 retrieval kernel，但各自拥有不同的主要对象和关系图。分类描述风险发生在哪类对象或生命周期位置；底层数据能力负责把来源、对象、版本和证据连起来。某条情报可以同时进入多个 graph，ownership 由它正在表达的事实决定。

| 风险类 | 主要 anchor | 主要关系 | 典型来源与处理 |
|---|---|---|---|
| AI 基础设施 / 推理框架 | repo、component、release、runtime | issue、PR、commit、affected/fixed version、integration | GitHub/GHSA/CVE/PSIRT 为主，沿 repo graph 追踪实现与修复 |
| 模型与数据层 | model、dataset、checkpoint、training/inference behavior | derived-from、trained-on、poisoned-by、evaluated-by、leaks | 论文、博客、model/data hub、厂商报告为主，依赖 semantic extraction 与 evidence linking |
| AI 应用与智能体 | app、Agent、tool、MCP/skill、memory/state、permission | invokes、can-access、writes-state、delegates、trusts | repo/advisory 与研究材料并用，围绕执行权限、状态和工具关系组织 |
| 供应链 | package、artifact、image、dependency、build、distribution channel | depends-on、contains、built-from、published-as、distributed-as、deployed-with | CVE/OSV/GHSA、SBOM、lockfile、registry、container scan 等确定性数据优先 |

前三类沿现有数据处理方式继续推进。AI Infra 依赖 repo graph；模型与数据层依赖 document/model/dataset graph；AI 应用与智能体依赖 app/tool/state/permission graph。它们继续复用通用 source registry、managed content、semantic extraction 和 relation store。

供应链多出一类明确的传播判断：上游 vulnerability 先映射到 affected package/version，再沿 dependency、artifact、image 和 deployment 关系判断哪些下游对象真实包含该版本。CVE、OSV、GHSA、SBOM、lockfile、package registry 和 container scanner 已经能回答大量确定性问题，包括 affected version、direct/transitive dependency、artifact contents 和 fixed version。这些能力进入 baseline，由 graph traversal 完成影响传播。

供应链 relation 采用成熟语义并补充项目需要的对象关系：`depends-on` 表示依赖，`contains` 表示 release/artifact 实际包含组件，`built-from` 表示制品来源，`published-as` 与 `distributed-as` 表示交付形态，`deployed-with` 表示部署组合，`affected-by` 与 `fixed-in` 连接 vulnerability 和具体版本。只有存在可验证的版本或 artifact 传播边时，通用依赖漏洞才进入某个 AI 项目的供应链影响范围。

LLM/Agent 处理确定性供应链工具覆盖不到的边缘情况：声明依赖与真实 build artifact 不一致、optional backend 是否进入特定 release、组件被 vendoring 或 copy-paste 引入、upstream 已修复而 downstream 未升级、漏洞只在特定配置或 connector 启用时成立、跨 repo integration 缺少稳定 machine-readable relation。LLM 输出候选 relation 和依据，最终关系继续遵守 evidence linking 与 exception routing。

四类 graph 可以交叉，但事实 ownership 保持稳定。一个 vLLM 自身的 parser 漏洞属于 AI 基础设施；该漏洞通过某 wheel、container 或下游依赖传播到其他产品时，传播事实属于供应链。一份恶意 checkpoint 触发 loader RCE 时，模型制品的安全属性属于模型/数据层，loader 的软件缺陷可以同时关联 AI Infra，制品从 Hub 到部署环境的传播链仍由供应链持有。这样可以复用同一 evidence 和 relation，不把四类风险压成同一 taxonomy。

## SecFusionAgent Ownership

SecFusionAgent 拥有 AI Security specialization。通用 CTI 基础能力优先复用，项目代码和数据模型集中承载以下责任：

| 领域 | SecFusionAgent ownership |
|---|---|
| source selection | AI Security source registry、目标 repo/platform、研究源与更新策略 |
| AI-specific object model | AI Infra、模型/数据、Agent、供应链对象及其关系扩展 |
| semantic extraction | 博客、论文、PSIRT、issue 等非结构化材料的字段和机制抽取 |
| semantic entity resolution | repo/product/package/model/version 等跨来源模糊对齐 |
| evidence linking | claim、fact、relation、conclusion 回链到具体 observation/revision |
| AI-specific relation discovery | repo graph、model/artifact、Agent tool/permission、供应链传播等关系 |
| conflict / unknown management | 来源冲突、证据缺口和 unknown 的显式状态 |
| investigation | 根据缺失 evidence 选择 source/tool，写回可复用事实与关系 |
| QA / explanation | 基于 evidence 和关系生成可引用回答，区分 fact、inference 与 unknown |
| benchmark | AI Security 样本、人工裁定依据、回归与 adversarial case |

以下能力归成熟标准与生态：STIX/TAXII 交换、通用 CVE/NVD ingestion、通用 IOC parser/correlation、确定性 dedup、公开 taxonomy/ATT&CK、Sigma/YARA/Suricata 规则语法与 validator。Technical Design 对每项能力先查可复用实现，存在成熟实现时记录集成方式；自研需要说明现有实现缺失的具体 contract。

## Technical Design 预备决策

进入 Technical Design 前需要通过小型 probe 决定 CTI kernel 的承载方式。候选路线包括：

1. 以 OpenCTI Community Edition 作为 CTI kernel，SecFusionAgent 在其 connector、knowledge graph 和 API 上增加 AI-specific processing、Agent 和前端。
2. 使用自有轻量数据层，但兼容 STIX/TAXII，复用 OpenCTI connectors、MISP/OpenCTI 外部服务和现成 parser；内部只实现项目确有 ownership 的对象与关系。

probe 需要比较 source connector 复用成本、AI-specific schema 扩展、evidence versioning、relation 查询、Agent write-back、benchmark isolation、部署复杂度和许可证边界。选择结果进入 DESIGN，并替换本文中的“底座候选”状态。

无论最终使用哪条路线，reuse-first policy 保持不变：先定位标准、成熟平台和现成规则，再确定 SecFusionAgent 需要增加的 AI Security 语义与自动化能力。

## 参考实现与文档

- OpenCTI automated import: https://docs.opencti.io/latest/usage/import/getting-started/
- OpenCTI file import / analyst workbench: https://docs.opencti.io/latest/usage/import-files/
- OpenCTI deduplication: https://docs.opencti.io/latest/usage/deduplication/
- OpenCTI connectors: https://github.com/OpenCTI-Platform/connectors
- OpenCTI license: https://github.com/OpenCTI-Platform/opencti/blob/master/LICENSE
- MISP license matrix: https://www.misp-project.org/license/
- TheHive / Cortex analyzer workflow: https://docs.strangebee.com/thehive/user-guides/analyst-corner/cases/observables/run-analyzers-on-an-observable/
- OASIS STIX 2.1 / TAXII 2.1: https://www.oasis-open.org/standards/
- Sigma rules: https://sigmahq.io/docs/basics/rules.html
- YARA rules: https://yara.readthedocs.io/en/latest/writingrules.html
- Suricata rules: https://docs.suricata.io/en/latest/rules/intro.html
