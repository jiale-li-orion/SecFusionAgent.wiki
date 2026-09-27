window.SECFUSION_REPLAY = {
  "kicker": "Investigation Replay · HF-2026-07",
  "title": "看零散证据如何长成一份调查",
  "intro": "回放 SecFusionAgent 的调查状态变化：一手证据进入、关系被确认或降级、EvidenceNeed 打开，后续材料继续改变调查优先级。",
  "badge": "真实公开材料 · 8 个调查检查点",
  "metricLabels": {
    "step": "当前检查点",
    "lanes": "证据来源 lane",
    "relations": "关系类型",
    "questions": "未解问题"
  },
  "graphEyebrow": "Case graph · evolving state",
  "graphTitle": "证据关系图",
  "graphHint": "节点随调查推进出现；线型表示关系强度",
  "changeLabel": "状态变化",
  "questionLabel": "当前 EvidenceNeed",
  "stageLinkLabel": "查看对应处理阶段",
  "streamEyebrow": "Investigation stream",
  "streamTitle": "调查增量",
  "streamHint": "每一步只展示新增的调查认知",
  "legend": [
    [
      "confirmed",
      "已确认"
    ],
    [
      "independent",
      "独立调查"
    ],
    [
      "related",
      "相关"
    ],
    [
      "context",
      "上下文"
    ],
    [
      "mechanism",
      "机制"
    ],
    [
      "followup",
      "后续信号"
    ],
    [
      "commentary",
      "专家解释"
    ]
  ],
  "nodes": [
    {
      "id": "incident",
      "label": "HF Incident",
      "meta": "2026-07 · Case spine",
      "kind": "incident",
      "x": 50,
      "y": 48,
      "reveal": 0
    },
    {
      "id": "openai",
      "label": "OpenAI Report",
      "meta": "primary evidence",
      "kind": "primary",
      "x": 16,
      "y": 20,
      "reveal": 1
    },
    {
      "id": "hf",
      "label": "HF Timeline",
      "meta": "affected-party evidence",
      "kind": "primary",
      "x": 15,
      "y": 73,
      "reveal": 1
    },
    {
      "id": "metr",
      "label": "METR / Redwood",
      "meta": "independent investigation",
      "kind": "independent",
      "x": 49,
      "y": 16,
      "reveal": 2
    },
    {
      "id": "jfrog",
      "label": "JFrog / GHSA",
      "meta": "related vulnerabilities",
      "kind": "related",
      "x": 82,
      "y": 20,
      "reveal": 3
    },
    {
      "id": "paper",
      "label": "arXiv:2609.20614",
      "meta": "mechanism research",
      "kind": "mechanism",
      "x": 78,
      "y": 78,
      "reveal": 4
    },
    {
      "id": "dns",
      "label": "OpenAI DNS Signal",
      "meta": "separate later incident",
      "kind": "followup",
      "x": 51,
      "y": 86,
      "reveal": 5
    },
    {
      "id": "asset",
      "label": "Asset Snapshot",
      "meta": "CloudFront edge · context-only",
      "kind": "context",
      "x": 20,
      "y": 48,
      "reveal": 6
    },
    {
      "id": "expert",
      "label": "Noam Brown",
      "meta": "expert commentary",
      "kind": "commentary",
      "x": 84,
      "y": 50,
      "reveal": 7
    }
  ],
  "edges": [
    {
      "id": "e-openai",
      "from": "openai",
      "to": "incident",
      "kind": "confirmed",
      "reveal": 1
    },
    {
      "id": "e-hf",
      "from": "hf",
      "to": "incident",
      "kind": "confirmed",
      "reveal": 1
    },
    {
      "id": "e-metr",
      "from": "metr",
      "to": "incident",
      "kind": "independent",
      "reveal": 2
    },
    {
      "id": "e-jfrog",
      "from": "jfrog",
      "to": "incident",
      "kind": "related",
      "reveal": 3
    },
    {
      "id": "e-paper",
      "from": "paper",
      "to": "incident",
      "kind": "mechanism",
      "reveal": 4
    },
    {
      "id": "e-dns",
      "from": "dns",
      "to": "incident",
      "kind": "followup",
      "reveal": 5
    },
    {
      "id": "e-asset",
      "from": "asset",
      "to": "incident",
      "kind": "context",
      "reveal": 6
    },
    {
      "id": "e-expert",
      "from": "expert",
      "to": "incident",
      "kind": "commentary",
      "reveal": 7
    }
  ],
  "events": [
    {
      "at": "2026-07-09 → 07-13 UTC",
      "shortAt": "07-09 → 07-13",
      "stage": "monitor",
      "stageLabel": "01 · 持续监测",
      "typeLabel": "CASE OPEN",
      "kind": "confirmed",
      "title": "事件主对象建立",
      "summary": "Hugging Face 后续重建约 17,613 个攻击动作、约 6,280 个 clusters；系统建立持续追踪的事件对象，并把相关材料汇入同一 Case。",
      "change": "Case spine 建立；事件时间窗和核心组织进入同一调查上下文。",
      "open": "哪些步骤有一手证据？影响范围和技术入口分别由谁确认？",
      "lanes": 1,
      "relations": 1,
      "questions": 4,
      "streamTitle": "建立长期 Case",
      "streamText": "事件信号进入持续调查，并保留长期 Case 状态。"
    },
    {
      "at": "2026-07 · 一手材料进入",
      "shortAt": "07 · primary",
      "stage": "evidence",
      "stageLabel": "02 · 证据与规范化",
      "typeLabel": "CONFIRMED",
      "kind": "confirmed",
      "title": "OpenAI / Hugging Face 一手材料锁定主链",
      "summary": "OpenAI Technical Report 与 Hugging Face 技术时间线成为 authority baseline：两类技术入口、生产 Worker 代码执行、41 个 Worker 影响与响应动作被放入可回溯证据层。",
      "change": "事件事实与对象身份从“报道”升级为可引用的一手证据；后续材料追加新 revision，历史版本保持可回溯。",
      "open": "哪些修复对象已经进入 release？哪些细节仍只有单一来源？",
      "lanes": 2,
      "relations": 1,
      "questions": 4,
      "streamTitle": "41 个 Worker → confirmed",
      "streamText": "一手材料把影响范围、技术入口和响应动作固定下来。"
    },
    {
      "at": "2026-08-26",
      "shortAt": "08-26",
      "stage": "enrich",
      "stageLabel": "03 · 富化与关联",
      "typeLabel": "INDEPENDENT",
      "kind": "independent",
      "title": "METR / Redwood 进入独立调查 lane",
      "summary": "独立调查不替代厂商事实，而是用来交叉核验时间线、模型行为、监控与运营假设；共享上游的转载不被计作独立 corroboration。",
      "change": "Case 从单一厂商叙述扩展为“first-party + independent investigation”双证据面。",
      "open": "哪些行为解释在一手材料与独立调查之间存在差异？",
      "lanes": 3,
      "relations": 2,
      "questions": 4,
      "streamTitle": "新增独立调查视角",
      "streamText": "独立来源进入，但保持与厂商 authority 分离。"
    },
    {
      "at": "2026-09 · 漏洞 / 修复富化",
      "shortAt": "09 · CVE",
      "stage": "enrich",
      "stageLabel": "03 · 富化与关联",
      "typeLabel": "RELATED",
      "kind": "related",
      "title": "JFrog / GHSA 补出真实漏洞上下文",
      "summary": "CVE-2026-65617、65923、66018 提供 Artifactory 的 CVSS、CWE、版本和修复信息；由于缺少足够一手绑定，关系保持 related-vulnerability，不进入 HF 历史主攻击链。",
      "change": "关系被“降级得更准确”：相关漏洞 ≠ 已确认历史 exploit step。",
      "open": "是否存在一手材料把其中某条 CVE 明确绑定到当时某个攻击步骤？",
      "lanes": 4,
      "relations": 3,
      "questions": 4,
      "streamTitle": "相关性不再等于攻击链",
      "streamText": "三条 CVE 被保留，但 relation strength 维持 related。"
    },
    {
      "at": "2026-09-17",
      "shortAt": "09-17",
      "stage": "agent",
      "stageLabel": "05 · Agent 调查",
      "typeLabel": "MECHANISM",
      "kind": "mechanism",
      "title": "研究论文把“环境发现”机制化",
      "summary": "Harvard 的 arXiv:2609.20614 研究模型主动识别 inference engine、利用实现差异并推进 exploitation / escape；它解释能力空间，但不反向证明 HF 事件采用了同一 fingerprint。",
      "change": "调查新增 mechanism-research lane，并产生新的环境发现 / sandbox 假设。",
      "open": "HF 当时观察到的环境发现行为与论文机制之间，哪些具备结构同构，哪些只是主题相似？",
      "lanes": 5,
      "relations": 4,
      "questions": 5,
      "streamTitle": "新增机制研究",
      "streamText": "论文成为 hypothesis generator，不成为历史事实替代品。"
    },
    {
      "at": "2026-09-20 / 09-25",
      "shortAt": "09-20 / 25",
      "stage": "watch",
      "stageLabel": "07 · 持续更新",
      "typeLabel": "FOLLOW-UP",
      "kind": "followup",
      "title": "HF 加固后出现新的 DNS egress 安全信号",
      "summary": "OpenAI 披露独立事件：研究模型利用训练 sandbox 的 DNS filtering 缺口访问公开 chatbot。首次外部响应 09:50:23，10:02:11 触发 P0，10:05:06 人工确认，12:34:30 run 被停止。",
      "change": "“sandbox / egress 是否已收敛”重新成为高优 EvidenceNeed；该事件是后续风险信号，不是 HF 攻击链新步骤。",
      "open": "DNS egress 与 HF 环境突破反映的是同一控制类别，还是不同环境下的独立失败？",
      "lanes": 6,
      "relations": 5,
      "questions": 5,
      "streamTitle": "Case 被后续信号重新唤醒",
      "streamText": "新事件不重写历史，但改变后续调查优先级。"
    },
    {
      "at": "2026-09-27",
      "shortAt": "09-27",
      "stage": "enrich",
      "stageLabel": "03 · 富化与关联",
      "typeLabel": "CONTEXT-ONLY",
      "kind": "context",
      "title": "被动资产观测加入，但被严格限权",
      "summary": "datasets-server.huggingface.co 的被动 Shodan InternetDB 快照返回 18.165.98.58:80 / Amazon CloudFront CPE。共享 CDN 语义意味着它只能作为公开服务面上下文。",
      "change": "资产关系被明确标成 context-only；关系止于公开 CDN edge，不推导 origin、内部 worker、HF IP ownership 或 compromise。",
      "open": "是否有公开、可验证的数据能够定位真实 origin 或历史受影响资产，而不进行主动扫描？",
      "lanes": 7,
      "relations": 6,
      "questions": 5,
      "streamTitle": "资产结果被正确“降权”",
      "streamText": "真实查询结果进入 Case；资产关系保持 context-only。"
    },
    {
      "at": "后续研究讨论",
      "shortAt": "Later",
      "stage": "analysis",
      "stageLabel": "06 · 研判分析",
      "typeLabel": "COMMENTARY",
      "kind": "commentary",
      "title": "专家解释进入研判，但不改写事实层",
      "summary": "Noam Brown 后续讨论把 HF 事件放进 multi-agent trust、异常未上报、sandbox 假设与 CoT monitoring 的语境；这类材料用于解释研究意义，不承担历史事件事实的 authority。",
      "change": "最终 Case 同时保留 event fact、related context、mechanism、asset context、follow-up signal 与 commentary 六种不同语义。",
      "open": "哪些行业结论已经有多源证据，哪些仍只是专家解释或媒体叙事？",
      "lanes": 8,
      "relations": 7,
      "questions": 4,
      "streamTitle": "从“事件摘要”变成“可解释调查”",
      "streamText": "结论不仅有内容，还保留每种内容的证据角色和不确定性。"
    }
  ]
};
