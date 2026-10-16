window.SOURCE_CATALOG = {
  columnLabels: ["来源", "负责事实", "处理路径", "接入方式"],
  countLabel: "项",
  statusLabels: {
    owned: "固定接入",
    partial: "部分覆盖",
    dynamic: "按事件解析"
  },
  categories: [
    {
      id: "vulnerability",
      no: "01",
      title: "漏洞数据库",
      summary: "围绕漏洞身份维护评分、弱点、受影响版本、修复与现实利用状态。外部数据库继续持有长期记录，本地维护高时效工作集和被实际消费的证据版本。",
      meta: [
        { label: "事实责任", value: "身份 / 评分 / 版本 / 利用状态" },
        { label: "更新特征", value: "增量 + 可修改记录" },
        { label: "主要留存", value: "热工作集 + 按需查询 + 证据晋升" }
      ],
      groups: [
        {
          title: "主要漏洞来源",
          note: "这些来源围绕同一漏洞身份提供不同字段，分别承担身份、评分、版本与现实利用等事实责任。",
          items: [
            { name: "CVE Program / cvelistV5", kind: "统一漏洞身份", role: "CVE ID、CNA 原始描述、引用与受影响信息；作为漏洞身份锚点。", path: "外部查询 / 增量", status: "owned", impl: "归属：cve-program-cvelist-v5" },
            { name: "NVD", kind: "漏洞富化", role: "CVSS、CWE、引用、发布时间与最后修改时间。", path: "高频监测", status: "owned", impl: "归属：nvd-cves-2" },
            { name: "OSV", kind: "软件包与版本", role: "package、affected versions、引用与修改时间，贴近软件包生态。", path: "按需查询", status: "owned", impl: "归属：osv-vulnerabilities" },
            { name: "CISA KEV", kind: "现实利用", role: "已知在野利用、加入时间、要求动作与勒索软件使用状态。", path: "按需查询", status: "owned", impl: "归属：cisa-kev" },
            { name: "FIRST EPSS", kind: "利用概率", role: "每日 EPSS probability、percentile 与 score date，用于漏洞利用风险排序。", path: "按需查询 / 日级快照", status: "owned", impl: "归属：first-epss" },
            { name: "Red Hat CSAF/VEX", kind: "厂商受影响状态", role: "CSAF/VEX 产品状态、not affected 理由与厂商修复判断。", path: "按需查询 / 证据冻结", status: "owned", impl: "归属：redhat-csaf-vex" },
            { name: "CNNVD", kind: "国内漏洞体系", role: "作为国内漏洞身份、分类和通报来源进入统一漏洞关联。", path: "外部查询", status: "owned", impl: "归属：cnnvd-vulnerabilities" },
            { name: "CNVD", kind: "国内漏洞体系", role: "作为国内漏洞共享、通报和 AI 行业漏洞信息来源进入统一漏洞关联。", path: "外部查询", status: "owned", impl: "归属：cnvd-vulnerabilities" }
          ]
        }
      ],
      decision: {
        title: "处理决定",
        text: "高频漏洞不在本地长期镜像全部历史。系统重点跟踪新增、修改和被实际使用的记录；进入调查、问答或长期关系的具体版本保存为长期证据。"
      }
    },
    {
      id: "development",
      no: "02",
      title: "代码与开发平台",
      summary: "围绕仓库、Advisory、Issue、PR、提交、发布和软件包建立稳定对象与关系。同一个 GitHub 数据提供方会拆成漏洞富化流和目标仓库索引流。",
      meta: [
        { label: "事实责任", value: "开发对象 / 修复边界 / 发布关系" },
        { label: "更新特征", value: "稳定对象身份 + 持续修改" },
        { label: "主要留存", value: "选择性结构化索引" }
      ],
      groups: [
        {
          title: "GitHub 来源流",
          note: "同一平台根据对象语义进入不同路径。",
          items: [
            { name: "REA · Reverse Engineer Anything", url: "https://github.com/morluto/rea", kind: "逆向工具能力与项目文档", role: "逆向工具能力与项目文档", path: "留存原文", status: "owned", impl: "归属: rea-project" },
            { name: "GitHub Global Advisories", kind: "漏洞富化流", role: "GHSA、软件包、受影响版本、严重度、CWE 与引用。", path: "按需查询", status: "owned", impl: "归属：github-global-advisories" },
            { name: "GitHub Target Repositories", kind: "开发对象流", role: "仓库身份、仓库状态、默认分支、归档状态，以及后续 Issue / PR / Commit / Release 图。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" }
          ]
        },
        {
          title: "核心监测仓库",
          note: "核心仓库持续跟踪仓库状态、Issue、PR、Commit 与 Release。 ",
          items: [
            { name: "vllm-project/vllm", kind: "推理引擎 / 服务", role: "资源耗尽、输入校验、反序列化、SSRF、缓存、多模态与分布式服务。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "sgl-project/sglang", kind: "LLM/VLM 服务框架", role: "API / 控制面、反序列化、认证、缓存、PD/KV 与 profiling。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "ggml-org/llama.cpp", kind: "原生推理运行时", role: "解析器、内存安全、GGUF、RPC 与模型加载。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "ollama/ollama", kind: "本地模型运行时", role: "模型拉取/创建、SSRF、模型产物与 API 暴露面。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "BerriAI/litellm", kind: "LLM 网关 / 代理", role: "认证、SSRF、凭据、MCP、SQL 注入、沙箱与命令执行。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "huggingface/transformers", kind: "模型加载 / 运行接口", role: "恶意模型与配置、远程代码、检查点与路径边界。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "triton-inference-server/server", kind: "生产模型服务", role: "后端 / 插件、模型仓库、网络 API 与原生运行时。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "NVIDIA/TensorRT-LLM", kind: "优化推理运行时", role: "原生运行时、容器、依赖与分布式服务。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" }
          ]
        },
        {
          title: "扩展监测仓库",
          note: "扩展仓库在相关漏洞或调查需要时纳入开发对象跟踪。",
          items: [
            { name: "ray-project/ray", kind: "分布式运行时", role: "反序列化、Dashboard / 认证与分布式控制面。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "bentoml/BentoML", kind: "打包 / 服务 / 部署", role: "构建、Dockerfile、归档、路径与反序列化。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "LMCache/LMCache", kind: "KV 缓存层", role: "缓存完整性、隔离、哈希与连接器。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "kvcache-ai/Mooncake", kind: "分布式 KV / 传输", role: "网络传输、KV 状态、RDMA / 解耦与依赖。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "ai-dynamo/dynamo", kind: "数据中心分布式推理", role: "路由、分布式执行、多模态与控制面。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "kserve/kserve", kind: "Kubernetes 推理控制面", role: "RBAC、准入、路由与部署配置。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" },
            { name: "safetensors/safetensors", kind: "模型产物格式", role: "解析器与模型格式边界。", path: "选择性索引", status: "owned", impl: "归属：github-target-repos" }
          ]
        }
      ],
      decision: {
        title: "处理决定",
        text: "开发对象保留稳定 ID、版本与关系，用于回答“哪个 PR 修复哪个 Issue、哪个发布包含哪个提交”等确定性问题；正文和高成本对象按需要获取。"
      }
    },
    {
      id: "academic",
      no: "03",
      title: "学术研究",
      summary: "用于获取攻击、防御、评测方法、实验结果与同行评审证据。低成本入口负责持续发现，大规模会议和期刊进入 学术搜索服务的按需搜索空间；候选论文最终回正式论文页、DOI 或作者项目确认版本与发表状态。",
      meta: [
        { label: "事实责任", value: "方法 / 实验 / 评测 / 同行评审证据" },
        { label: "发现方式", value: "低成本监测 + 调查时搜索 + 会议季整理" },
        { label: "主要留存", value: "实际使用的论文版本 + 检索索引" }
      ],
      groups: [
        {
          title: "持续发现",
          note: "常驻监测保持低成本，只承担高召回发现与版本跟踪。",
          items: [
            { name: "arXiv", url: "https://arxiv.org/", kind: "预印本发现", role: "按 cs.CR / cs.CL / cs.AI / cs.LG / cs.IR 与关键词簇发现新论文并跟踪版本。", path: "版本化语料", status: "owned", impl: "归属：arxiv-ai-security" }
          ]
        },
        {
          title: "学术搜索服务",
          note: "按调查问题搜索论文候选；这层负责召回，不直接承担同行评审状态或实验结论的事实权威。",
          items: [
            { name: "Crossref", url: "https://www.crossref.org/documentation/retrieve-metadata/rest-api/", kind: "结构化学术搜索", role: "按题目、DOI、出版物和年份检索候选工作，用于 DOI 与正式发表信息解析。", path: "搜索发现", status: "owned", impl: "归属：crossref-search" },
            { name: "OpenAlex", url: "https://docs.openalex.org/", kind: "结构化学术搜索", role: "按主题、作者、会议/期刊、引用与开放获取元数据扩展候选论文。", path: "搜索发现", status: "owned", impl: "归属：openalex-search" },
            { name: "OpenReview", url: "https://openreview.net/", kind: "投稿与评审搜索", role: "适合解析投稿条目、评审状态、录用和终稿；作为可选搜索提供方接入。", path: "搜索发现", status: "owned", impl: "归属：openreview-search" },
            { name: "Semantic Scholar", url: "https://www.semanticscholar.org/product/api", kind: "论文与引用搜索", role: "用于候选论文、引用网络和相关工作扩展。", path: "搜索发现", status: "owned", impl: "归属：semantic-scholar-search" }
          ]
        },
        {
          title: "正式版本确认",
          note: "Agent 命中论文后回到正式来源确认标题、作者、录用状态、版本与 DOI；会议来源按调查与会议季需要查询。",
          items: [
            { name: "USENIX Security proceedings", kind: "正式会议页", role: "安全研究的正式发表版本与作者/会议信息。", path: "正式版本确认", status: "dynamic", impl: "解析器：publication_resolver" },
            { name: "IEEE S&P / ACM CCS / NDSS", kind: "正式会议页", role: "安全会议论文的正式发表状态与版本确认。", path: "正式版本确认", status: "dynamic", impl: "解析器：publication_resolver" },
            { name: "ACL Anthology", kind: "正式论文入口", role: "NLP / LLM 安全论文的正式版本、作者、会议与永久链接。", path: "正式版本确认", status: "dynamic", impl: "解析器：publication_resolver" },
            { name: "ICLR / ICML / NeurIPS 等正式会议页", kind: "正式会议页", role: "模型安全、Agent、评测与数据研究的录用状态和正式论文入口。", path: "正式版本确认", status: "dynamic", impl: "解析器：publication_resolver" }
          ]
        },
        {
          title: "会议季分类与导读",
          note: "用于把数千篇接收论文压缩成主题导航。分类和摘要属于二次材料，论文事实仍回正式来源确认。",
          items: [
            { name: "ICLR2026-Guide-CN", url: "https://github.com/JenniferZhao0531/ICLR2026-Guide-CN", kind: "全量会议分类", role: "对 ICLR 2026 全部接收论文建立多级分类和中文导读，适合会议季高召回导航。", path: "发现 / 分类导航", status: "dynamic", impl: "解析器：curated_publication_resolver" },
            { name: "ICML / ICLR 2026 Agent Papers", url: "https://github.com/jiaxianyan/icml-iclr-2026-agent-papers", kind: "专题论文整理", role: "从会议接收列表中筛选 Agent 相关论文，并维护主题桶与论文索引。", path: "发现 / 分类导航", status: "dynamic", impl: "解析器：curated_publication_resolver" }
          ]
        }
      ],
      decision: {
        title: "处理决定",
        text: "学术来源先用于低成本发现，再回正式论文页、DOI 或会议页面确认版本与发表状态；进入调查、问答或评测的论文保存为长期语料与证据。"
      }
    },
    {
      id: "vendor",
      no: "04",
      title: "厂商技术材料与项目公告",
      summary: "这类材料通常最早给出产品影响、补丁、缓解措施、生产故障和系统能力边界。一手属性保留到证据层，跨产品有效性继续依赖外部复现。",
      meta: [
        { label: "事实责任", value: "产品影响 / 修复 / 系统能力 / 一手事故说明" },
        { label: "更新特征", value: "官方索引、博客、卡片与事故更新" },
        { label: "主要留存", value: "受管文档 + 版本化证据" }
      ],
      groups: [
        {
          title: "前沿实验室",
          note: "持续监测前沿实验室的官方研究、安全页面和系统卡，优先使用一手来源。",
          items: [
            { name: "Hugging Face Security", url: "https://huggingface.co/blog", kind: "平台安全与事件复盘", role: "平台安全与事件复盘", path: "留存原文", status: "owned", impl: "归属: huggingface-security" },
            { name: "OpenAI Research / Security / System Cards", kind: "前沿实验室", role: "前沿能力、Prompt Injection、智能体控制与模型/系统评测。", path: "版本化语料", status: "owned", impl: "归属：openai-deployment-safety + openai-research + openai-safety" },
            { name: "Anthropic Research / News / System Cards", kind: "前沿实验室", role: "智能体自主性、Prompt Injection、监督、系统卡与部署约束。", path: "版本化语料", status: "owned", impl: "归属：anthropic-system-cards + anthropic-research + anthropic-news" },
            { name: "Google DeepMind Responsibility & Safety", kind: "前沿实验室", role: "前沿能力、责任与安全研究。", path: "版本化语料", status: "owned", impl: "归属：deepmind-safety" },
            { name: "Meta AI safety/security", kind: "前沿实验室", role: "模型与系统安全研究。", path: "版本化语料", status: "owned", impl: "归属：meta-ai-safety" },
            { name: "ByteDance Seed Publications / Tech Blog / Model Cards", kind: "中国前沿实验室", role: "Agent、Coding、GUI、模型/数据、长时程评测和技术报告。", path: "版本化语料", status: "owned", impl: "归属：bytedance-seed-research" }
          ]
        },
        {
          title: "平台与基础设施厂商",
          note: "重点关注智能体框架、MCP、身份、沙箱、网络与运行时控制。",
          items: [
            { name: "Microsoft Security Blog · AI and agents", kind: "平台安全", role: "Agent framework CVE、身份、MCP、运行时与安全设计。", path: "版本化语料", status: "owned", impl: "归属：microsoft-security-ai" },
            { name: "NVIDIA Technical Blog · Security for AI / AI Red Team", kind: "AI 基础设施", role: "AI 红队、运行时安全、隔离与平台控制。", path: "版本化语料", status: "owned", impl: "归属：nvidia-ai-security" },
            { name: "AWS Security Bulletins", kind: "云平台公告", role: "安全公告、平台影响与修复信息。", path: "版本化语料", status: "owned", impl: "归属：aws-security-bulletins" },
            { name: "Vendor PSIRT / Security Bulletin", kind: "厂商一手来源族", role: "自身产品版本、补丁、Workaround 与影响判断。", path: "版本化语料", status: "dynamic", impl: "解析器：vendor_primary_source_resolver" }
          ]
        }
      ],
      decision: {
        title: "处理决定",
        text: "厂商文章、系统卡和事故报告保存一手属性；技术结论与实验结果可以进入洞察候选，产品宣传保留为厂商陈述，不自动晋升。事故材料同时可以作为安全事件监测的一手来源。"
      }
    },
    {
      id: "independent",
      no: "05",
      title: "独立安全研究与安全社区",
      summary: "补充厂商之外的复现、PoC、攻击路径、遥测和跨产品研究。它们对厂商结论形成外部验证，也经常先于正式论文暴露新攻击面。",
      meta: [
        { label: "事实责任", value: "独立复现 / PoC / 攻击路径 / 遥测" },
        { label: "更新特征", value: "披露、跟进、厂商响应与修复更新" },
        { label: "主要留存", value: "受管文档；事件材料可进入事件流" }
      ],
      groups: [
        {
          title: "独立安全研究",
          note: "独立研究来源补充厂商之外的复现、攻击路径和事件分析。",
          items: [
            { name: "Transluce Research", url: "https://transluce.org/research", kind: "Agent行为与越界研究", role: "Agent行为与越界研究", path: "留存原文", status: "owned", impl: "归属: transluce-research" },
            { name: "METR Research", url: "https://metr.org/blog/", kind: "独立模型评估与事件调查", role: "独立模型评估与事件调查", path: "留存原文", status: "owned", impl: "归属: metr-research" },
            { name: "CrowdStrike Intelligence", url: "https://www.crowdstrike.com/en-us/blog/", kind: "攻击调查与Agent滥用", role: "攻击调查与Agent滥用", path: "留存原文", status: "owned", impl: "归属: crowdstrike-research" },
            { name: "Trail of Bits", kind: "独立研究", role: "智能体、工具、软件供应链和系统安全研究。", path: "版本化语料", status: "owned", impl: "归属：trailofbits-research" },
            { name: "Wiz Research", kind: "云与 AI 基础设施研究", role: "MCP、Prompt Injection、AI 基础设施漏洞利用与跨产品研究。", path: "版本化语料", status: "owned", impl: "归属：wiz-research" },
            { name: "HiddenLayer Research", kind: "AI / ML 安全研究", role: "模型、ML 系统与 AI 安全漏洞研究。", path: "版本化语料", status: "owned", impl: "归属：hiddenlayer-security-advisories + hiddenlayer-reports" },
            { name: "Palo Alto Unit 42", kind: "威胁研究 / 事件响应", role: "现实攻击、事件响应、供应链与 AI/身份研究。", path: "版本化语料", status: "owned", impl: "归属：unit42-research" },
            { name: "Cisco Talos", kind: "威胁研究", role: "漏洞利用、恶意软件、攻击活动与事件研究。", path: "版本化语料", status: "owned", impl: "归属：talos-research" }
          ]
        },
        {
          title: "社区、协调披露与分类体系",
          note: "社区披露用于补充真实漏洞与修复背景；OWASP / MITRE 等分类体系只承担术语与技术映射。",
          items: [
            { name: "CERT/CC", kind: "协调披露 / 权威响应", role: "多厂商漏洞、协调披露、修复建议与安全告警。", path: "版本化语料", status: "owned", impl: "归属：certcc-vulnerability-notes" },
            { name: "oss-security", kind: "开放源码安全社区", role: "研究者、维护者与发行版安全人员的漏洞、补丁和披露讨论。", path: "版本化语料", status: "owned", impl: "归属：oss-security" },
            { name: "Seebug", kind: "漏洞 / PoC 社区", role: "PoC、中文技术分析与社区漏洞材料。", path: "版本化语料", status: "owned", impl: "归属：seebug-vuldb" },
            { name: "OSCS", kind: "供应链安全社区", role: "软件包、供应链与投毒情报。", path: "版本化语料", status: "partial", impl: "归属：oscs-community · 部分覆盖" },
            { name: "Bug bounty disclosure", kind: "研究者披露", role: "真实利用条件、厂商沟通与修复背景。", path: "版本化语料", status: "dynamic", impl: "解析器：public_disclosure_resolver" },
            { name: "OWASP GenAI / Agentic", kind: "操作分类体系", role: "Technique、failure mode 与 control vocabulary 映射。", path: "版本化语料", status: "owned", impl: "归属：owasp-genai" },
            { name: "MITRE ATLAS", kind: "操作分类体系", role: "AI 攻击技术、战术与控制词汇映射。", path: "版本化语料", status: "owned", impl: "归属：mitre-atlas" }
          ]
        }
      ],
      decision: {
        title: "处理决定",
        text: "独立研究可以验证或反驳厂商 Claim；OWASP / MITRE ATLAS 只提供分类词汇，不直接证明攻击可行性或防御有效性。披露时间线和厂商响应分别保留。"
      }
    },
    {
      id: "normative",
      no: "06",
      title: "法规、标准与治理框架",
      summary: "规范知识维护权威版本、司法辖区、约束状态、适用条件与版本关系。官方原文是证据，Requirement 与 Control 是规范化对象。",
      meta: [
        { label: "事实责任", value: "法规状态 / 条款 / 要求 / 控制项 / 适用性" },
        { label: "更新特征", value: "低频权威发布 + 状态变化" },
        { label: "主要留存", value: "长期版本 + 条款级规范知识" }
      ],
      groups: [
        {
          title: "首批来源注册表",
          note: "规范知识优先使用官方发布与正式版本页面。",
          items: [
            { name: "中国政府网 / 国家网信办", kind: "中国法规", role: "法规、办法与正式解释。", path: "版本化语料", status: "owned", impl: "归属：cac-ai-regulations" },
            { name: "全国标准信息公共服务平台 / TC260", kind: "中国标准", role: "国家标准状态、标准计划与技术文件。", path: "版本化语料", status: "owned", impl: "归属：china-ai-standards" },
            { name: "NIST / AIRC", kind: "美国治理框架", role: "AI RMF、生成式 AI 风险补充与配套操作指南的版本更新。", path: "版本化语料", status: "owned", impl: "归属：nist-ai-rmf + nist-genai-profile" },
            { name: "ISO/IEC JTC 1/SC 42 / ISO Catalogue", kind: "国际标准", role: "AI 标准的发布、版本与撤销状态。", path: "版本化语料", status: "owned", impl: "归属：iso-ai-standards" },
            { name: "EUR-Lex / European Commission AI Office", kind: "欧盟法规", role: "EU AI Act 正文、实施时间与官方指南。", path: "版本化语料", status: "owned", impl: "归属：eu-ai-act" }
          ]
        },
        {
          title: "中国大陆重点规范",
          items: [
            { name: "《生成式人工智能服务管理暂行办法》", kind: "法规", role: "现行生成式 AI 管理要求。", path: "版本化语料", status: "owned", impl: "归属：cac-ai-regulations" },
            { name: "《人工智能生成合成内容标识办法》", kind: "法规", role: "生成合成内容标识要求。", path: "版本化语料", status: "owned", impl: "归属：cac-ai-regulations" },
            { name: "GB 45438-2025", kind: "国家标准", role: "中国大陆重点跟踪的现行标准。", path: "版本化语料", status: "owned", impl: "归属：china-ai-standards" },
            { name: "GB/T 45654-2025", kind: "国家推荐标准", role: "中国大陆重点跟踪的现行标准。", path: "版本化语料", status: "owned", impl: "归属：china-ai-standards" },
            { name: "GB/T 45652-2025", kind: "国家推荐标准", role: "中国大陆重点跟踪的现行标准。", path: "版本化语料", status: "owned", impl: "归属：china-ai-standards" },
            { name: "GB/T 45674-2025", kind: "国家推荐标准", role: "中国大陆重点跟踪的现行标准。", path: "版本化语料", status: "owned", impl: "归属：china-ai-standards" },
            { name: "《国家人工智能产业综合标准化体系建设指南（2024版）》", kind: "标准化指南", role: "国家 AI 标准化体系建设框架。", path: "版本化语料", status: "owned", impl: "归属：china-ai-standards" }
          ]
        },
        {
          title: "国际重点规范",
          items: [
            { name: "NIST AI RMF / Generative AI Profile", kind: "风险管理框架", role: "AI 风险管理与生成式 AI 风险补充。", path: "版本化语料", status: "owned", impl: "归属：nist-ai-rmf + nist-genai-profile" },
            { name: "ISO/IEC 42001", kind: "AI 管理体系", role: "AI 管理体系标准。", path: "版本化语料", status: "owned", impl: "归属：iso-ai-standards" },
            { name: "ISO/IEC 23894", kind: "AI 风险管理", role: "AI 风险管理指南。", path: "版本化语料", status: "owned", impl: "归属：iso-ai-standards" },
            { name: "ISO/IEC 42005", kind: "AI 影响评估", role: "AI 系统影响评估相关标准。", path: "版本化语料", status: "owned", impl: "归属：iso-ai-standards" },
            { name: "ISO/IEC 5259 系列", kind: "数据质量", role: "机器学习分析与 AI 的数据质量系列标准。", path: "版本化语料", status: "owned", impl: "归属：iso-ai-standards" },
            { name: "ISO/IEC TR 24028", kind: "可信 AI", role: "AI 可信度相关技术报告。", path: "版本化语料", status: "owned", impl: "归属：iso-ai-standards" },
            { name: "EU AI Act / GPAI obligations", kind: "欧盟法规", role: "AI Act 与通用人工智能模型义务。", path: "版本化语料", status: "owned", impl: "归属：eu-ai-act" }
          ]
        }
      ],
      decision: {
        title: "处理决定",
        text: "规范知识按 published / effective / amended / superseded / withdrawn / draft→final 等状态增量更新。受授权限制的标准保存合法可访问内容和官方元数据；运行时策略只消费经过来源追溯、适用性判断和策略编译后的约束。"
      }
    },
    {
      id: "assets",
      no: "07",
      title: "互联网资产情报",
      summary: "用于把产品、版本与公网指纹映射到候选受影响资产。观测绑定查询时间，结果变化快、查询成本高，因此由具体漏洞或调查任务触发。",
      meta: [
        { label: "事实责任", value: "公网主机 / 服务 / 证书 / 软件指纹 / 观测时间" },
        { label: "更新特征", value: "高时效、查询型观测" },
        { label: "主要留存", value: "按需短时观测" }
      ],
      groups: [
        {
          title: "已固定的数据提供方类型",
          note: "四类数据提供方用于按需资产查询，结果始终保留查询条件与观测时间。",
          items: [
            { name: "Censys", kind: "互联网资产搜索", role: "公网主机、服务、证书与软件指纹观测。", path: "按需查询", status: "owned", impl: "归属：censys-assets" },
            { name: "Shodan", kind: "互联网资产搜索", role: "公网服务、Banner、端口与软件指纹观测。", path: "按需查询", status: "owned", impl: "归属：shodan-assets" },
            { name: "FOFA", kind: "互联网资产搜索", role: "公网资产、产品指纹与地域过滤。", path: "按需查询", status: "owned", impl: "归属：fofa-assets" },
            { name: "ZoomEye", kind: "互联网资产搜索", role: "公网资产、服务与软件指纹观测。", path: "按需查询", status: "owned", impl: "归属：zoomeye-assets" }
          ]
        }
      ],
      decision: {
        title: "处理决定",
        text: "资产查询围绕具体漏洞、产品和版本触发，保存查询条件、数据提供方、观测时间和返回对象。资产结果时效短且查询成本高，采用按需观测与时间化留存。"
      }
    },
    {
      id: "incidents",
      no: "08",
      title: "事件与新闻信号",
      summary: "用于发现正在发生并持续演化的安全事件。发现信号、遥测、一手确认、取证分析、权威通告与背景参考分别承担发现、现实观测、确认、取证和背景职责。",
      meta: [
        { label: "事实责任", value: "现实事件发现 / 时间线 / 确认 / 取证" },
        { label: "更新特征", value: "高时效、持续追加、证据逐步完整" },
        { label: "主要留存", value: "短 TTL 信号 → 晋升后长期事件" }
      ],
      groups: [
        {
          title: "Web3 快讯与时间线",
          items: [
            { name: "BlockBeats 快讯", kind: "发现信号 / 背景参考", role: "中文 Web3 高频快讯、链上侦探和项目公告转述。", path: "事件信号", status: "owned", impl: "归属：blockbeats-newsflash" },
            { name: "Foresight News Timeline", kind: "发现信号 / 背景参考", role: "同一安全事件持续追加节点，适合时间线跟进。", path: "事件信号", status: "owned", impl: "归属：foresight-timeline" },
            { name: "The Block Exploits", kind: "发现信号 / 背景参考", role: "全球 Web3 攻击事件、协议/交易所事件和后续资金动态。", path: "事件信号", status: "owned", impl: "归属：theblock-exploits" }
          ]
        },
        {
          title: "链上与独立信号",
          items: [
            { name: "Lookonchain", kind: "遥测 / 发现信号", role: "攻击者地址、资金兑换与跨链转移。", path: "事件信号 / 按需查询", status: "owned", impl: "归属：lookonchain-x" },
            { name: "PeckShieldAlert", kind: "遥测 / 取证信号", role: "漏洞利用告警、损失估算、资金路径和月度统计。", path: "事件信号 / 按需查询", status: "owned", impl: "归属：peckshieldalert-x" },
            { name: "ZachXBT", kind: "发现信号 / 独立研究", role: "独立调查、地址关联、诈骗和攻击者线索。", path: "事件信号", status: "owned", impl: "归属：zachxbt-x" }
          ]
        },
        {
          title: "Web3 取证与事件库",
          items: [
            { name: "CertiK Incident Analysis", kind: "取证分析", role: "漏洞机制、攻击路径、损失与事件复盘。", path: "版本化语料", status: "owned", impl: "归属：certik-incident-analysis" },
            { name: "CertiK Security Dashboard", kind: "背景参考 / 取证", role: "事件统计、损失和重大事件抽样。", path: "选择性索引", status: "owned", impl: "归属：certik-security-dashboard" },
            { name: "SlowMist Hacked / SlowMist", kind: "取证 / 背景参考", role: "Web3 攻击事件库、应急响应和资金追踪。", path: "选择性索引 / 版本化语料", status: "owned", impl: "归属：slowmist-hacked + slowmist-reports" },
            { name: "SlowMist Reports", kind: "取证 / 背景参考", role: "半年/年度事件统计、攻击类型和损失趋势。", path: "版本化语料", status: "owned", impl: "归属：slowmist-reports" },
            { name: "Cyvers", kind: "取证 / 遥测", role: "实时 Web3 安全监测与资金流分析。", path: "事件信号", status: "partial", impl: "归属：cyvers-reports · 部分覆盖" },
            { name: "Chainalysis", kind: "取证 / 背景参考", role: "资金追踪、犯罪模式与跨事件关联。", path: "版本化语料", status: "owned", impl: "归属：chainalysis-research" }
          ]
        },
        {
          title: "通用网络安全快讯",
          items: [
            { name: "BleepingComputer", kind: "发现信号 / 背景参考", role: "数据泄露、勒索软件、零日、供应链与厂商事件。", path: "事件信号", status: "owned", impl: "归属：bleepingcomputer-news" },
            { name: "SecurityWeek", kind: "发现信号 / 背景参考", role: "数据泄露、勒索软件、ICS/OT、供应链与企业安全事故。", path: "事件信号", status: "owned", impl: "归属：securityweek-news" }
          ]
        },
        {
          title: "威胁情报与事件响应研究",
          items: [
            { name: "Google Threat Intelligence / Mandiant", kind: "取证 / 威胁情报", role: "事件调查、攻击活动、TTP、供应链与 AI 安全现实攻击。", path: "版本化语料", status: "owned", impl: "归属：mandiant-threat-intelligence" },
            { name: "Palo Alto Unit 42", kind: "取证 / 威胁情报", role: "高影响威胁、事件响应、在野利用和供应链调查。", path: "版本化语料", status: "owned", impl: "归属：unit42-research" },
            { name: "Cisco Talos", kind: "取证 / 威胁情报", role: "威胁研究、攻击活动、恶意软件和漏洞利用。", path: "版本化语料", status: "owned", impl: "归属：talos-research" }
          ]
        },
        {
          title: "一手确认与权威来源",
          items: [
            { name: "受影响项目 / 厂商 Security Blog / Status Page / Incident Report", kind: "一手确认", role: "影响范围、处置、恢复与官方时间线。", path: "版本化语料", status: "dynamic", impl: "解析器：incident_primary_source_resolver" },
            { name: "GitHub Advisory / Issue / Release / Commit", kind: "一手确认 / 结构化对象", role: "修复、受影响版本、补丁与公开技术响应。", path: "开发对象跟进", status: "dynamic", impl: "解析器：github_incident_followup_resolver" },
            { name: "CISA Cybersecurity Alerts & Advisories", kind: "权威通告", role: "高影响威胁、已知利用、IOC/TTP 与缓解措施。", path: "版本化语料", status: "owned", impl: "归属：cisa-cybersecurity-advisories" },
            { name: "CERT/CC 与国家/行业 CERT", kind: "权威通告", role: "协调披露、安全告警、应急与缓解措施。", path: "版本化语料", status: "partial", impl: "归属：certcc-vulnerability-notes · 部分覆盖" }
          ]
        }
      ],
      decision: {
        title: "处理决定",
        text: "短 TTL SignalItem 先按强锚点聚类为 IncidentCandidate；项目方/权威确认、独立来源互证、交易/IOC/补丁等直接证据，或持续调查需求触发晋升。晋升后的时间线和支撑材料进入长期事件状态，复盘再连接 Insight 与 Experience。"
      }
    }
  ]
};
