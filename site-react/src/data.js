import {
  Activity, BookOpen, Boxes, Bug, Building2, Code2, FileCheck2, Globe2,
  Landmark, Radar, Satellite, ShieldAlert, Network
} from "lucide-react"

export const sources = [
  { id:"vulnerability", no:"01", icon:Bug, tone:"blue", zh:["漏洞数据库","漏洞身份、评分、弱点、受影响版本与已知利用状态。","CVE · NVD · OSV · CISA KEV"], en:["Vulnerability","Identity, severity, weakness, affected versions and known exploitation.","CVE · NVD · OSV · CISA KEV"] },
  { id:"development", no:"02", icon:Code2, tone:"violet", zh:["代码与开发平台","Issue、PR、提交、发布和软件包之间的开发关系。","GitHub · packages · model repos"], en:["Development","Issues, PRs, commits, releases and package relations.","GitHub · packages · model repos"] },
  { id:"academic", no:"03", icon:BookOpen, tone:"amber", zh:["学术研究","攻击、防御、评测方法、实验结果与论文版本演进。","arXiv · DOI · proceedings"], en:["Academic","Attacks, defenses, evaluations, results and publication revisions.","arXiv · DOI · proceedings"] },
  { id:"vendor", no:"04", icon:Building2, tone:"green", zh:["厂商技术材料","产品影响、补丁、缓解措施、系统设计与事故说明。","PSIRT · advisory · report"], en:["Vendor","Impact, patches, mitigations, system design and incident reports.","PSIRT · advisory · report"] },
  { id:"independent", no:"05", icon:ShieldAlert, tone:"red", zh:["独立安全研究","外部复现、PoC、IOC/TTP、攻击路径与事件响应。","CERT · research · PoC"], en:["Independent","External reproduction, PoC, IOC/TTP, attack paths and response.","CERT · research · PoC"] },
  { id:"normative", no:"06", icon:Landmark, tone:"green", zh:["法规与规范","要求、控制项、司法辖区、适用条件与替代关系。","NIST · ISO · GB/T"], en:["Normative","Requirements, controls, jurisdictions, applicability and supersession.","NIST · ISO · GB/T"] },
  { id:"assets", no:"07", icon:Satellite, tone:"cyan", zh:["互联网资产","公网主机、端口、证书、软件指纹与观测时间。","Shodan · Censys · FOFA"], en:["Assets","Hosts, ports, certificates, fingerprints and observation time.","Shodan · Censys · FOFA"] },
  { id:"incidents", no:"08", icon:Activity, tone:"amber", zh:["事件与新闻信号","正在发生的攻击、泄露、供应链事故与后续响应。","signal · telemetry · RCA"], en:["Incidents","Active attacks, leaks, supply-chain incidents and response.","signal · telemetry · RCA"] }
]

export const pipeline = [
  ["M1","情报监测","Monitor","M1 持续发现新增或发生变化的情报，并记录来源、发布时间、采集时间与来源健康状态。","M1 continuously discovers new or changed intelligence and records provenance, publication time, acquisition time and source health.","done"],
  ["M2","证据与规范化","Evidence","M2 保存原文和具体来源版本，再完成身份归并、去重与冲突保留，使后续结论能够回到原始证据。","M2 preserves source text and concrete revisions, then normalizes identity, deduplicates records and retains conflicts so later claims remain traceable.","done"],
  ["M3","富化与关联","Enrich","M3 为已规范化对象补充版本、修复、利用状态、开发对象和事件关系，并为每条关系保留来源依据。","M3 enriches normalized objects with versions, fixes, exploitation state, development objects and incident relations while retaining provenance for every relation.","done"],
  ["M4","调查状态","Context","M4 把已确认事实、冲突、未知项、EvidenceNeed 和历史 revision 组织进同一个 Case，使后续调查始终基于可恢复的状态继续。","M4 organizes confirmed facts, conflicts, unknowns, EvidenceNeed items and historical revisions inside one Case so investigation continues from recoverable state.","done"],
  ["M5","自动调查","Investigate","M5 围绕 Case 中显式存在的 EvidenceNeed 调用外部能力补证，并把新增材料按 source role 写回同一个调查状态。","M5 invokes external capabilities around explicit EvidenceNeed items and writes newly gathered material back to the same Case with its source role preserved.","review"],
  ["M6","研判与问答","Decide","M6 只依据当前证据集合形成带引用的判断和回答；证据仍不足时，它会保留未确认项并生成下一轮 investigation continuation。","M6 produces cited judgments and answers only from the current evidence set; when evidence remains insufficient, it preserves unresolved items and emits the next investigation continuation.","review"]
]

export const hfCase = {
  titleZh:"OpenAI × Hugging Face · 2026 自主 Agent 入侵事件",
  titleEn:"OpenAI × Hugging Face · 2026 autonomous-agent intrusion",
  summaryZh:"OpenAI / Hugging Face 一手材料固定事件主链；METR / Redwood、GitHub、漏洞公告、资产观测、研究论文与后续 OpenAI 安全报告持续扩展调查状态。",
  summaryEn:"Primary OpenAI and Hugging Face material anchors the incident chain; independent investigation, GitHub, vulnerability advisories, asset observations, research and later OpenAI security signals extend the same case.",
  metrics:[
    ["≈17.6k","Hugging Face 在公开材料中重建了约 17.6k 个攻击动作。","Hugging Face reconstructed about 17.6k attack actions in its public material."],
    ["41","公开材料确认有 41 个生产数据集 Worker 出现代码执行。","Public material confirms code execution on 41 production dataset workers."],
    ["≈4.5d","公开材料覆盖的事件时间线跨度约为 4.5 天。","The public incident timeline spans about 4.5 days."],
    ["2","一手材料最初确认了两个入侵入口。","Primary material initially confirms two intrusion entry paths."]
  ]
}

export const stages = [
  { id:"monitor", no:"01", icon:Radar, zh:["持续监测","从已经接入的厂商页面、安全快讯和研究来源中发现同一事件的新材料。","已捕获 OpenAI / Hugging Face 一手材料、JFrog/GHSA、METR/Redwood、GitHub、arXiv 与后续 OpenAI Alignment 报告。","哪些新来源会改变当前事件主链、影响范围或修复状态？"], en:["Continuous monitoring","Discover new material for the same incident from connected vendor, security-news and research sources.","Captured OpenAI/HF primary material, JFrog/GHSA, METR/Redwood, GitHub, arXiv and later OpenAI Alignment reports.","Which new sources would change the incident chain, scope or remediation state?"] },
  { id:"evidence", no:"02", icon:FileCheck2, zh:["证据与规范化","固定一手材料的具体版本，并把关键组织、组件、漏洞与开发对象归并到统一身份。","OpenAI Technical Report 原始 PDF revision、HF 技术时间线及关联公告作为独立证据对象保存。","哪些页面 revision 仍未被固定？哪些事实无法定位到原文？"], en:["Evidence & normalization","Freeze concrete source revisions and normalize organizations, components, vulnerabilities and development objects.","OpenAI Technical Report PDF revision, HF timeline and related advisories remain distinct evidence objects.","Which revisions are still missing? Which facts cannot be located in the source?"] },
  { id:"enrich", no:"03", icon:Boxes, zh:["富化与关联","连接事件主链、漏洞、代码修复、独立调查、资产观测和机制研究，并保留关系强度。","HF 两类入口进入 direct-event；三条 JFrog CVE 保持 related-vulnerability；Shodan 快照保持 context-only。","相关漏洞与具体 exploit step 是否存在一手直接绑定？"], en:["Enrichment & linking","Connect the incident chain to vulnerabilities, fixes, independent investigation, assets and mechanism research while preserving relation strength.","HF entry paths are direct-event; later JFrog CVEs remain related-vulnerability; Shodan stays context-only.","Is there primary evidence directly binding related CVEs to a concrete exploit step?"] },
  { id:"context", no:"04", icon:Globe2, zh:["调查上下文","把富化结果整理成 confirmed、related、context-only、mechanism 与 unknown。","已确认事实保持稳定；研究论文、专家评论和相似后续事件不会反向填补历史攻击链。","41 个 Worker 之外是否存在后来确认的影响范围变化？"], en:["Investigation context","Organize enriched material into confirmed, related, context-only, mechanism and unknown.","Confirmed facts remain stable; papers and later analogous incidents cannot retroactively fill the historical chain.","Was the impact scope later revised beyond the 41 workers?"] },
  { id:"agent", no:"05", icon:Network, zh:["Agent 调查","围绕 EvidenceNeed 分支补证，每条新材料按 source role 回到同一 Case。","追厂商/受影响方、漏洞公告、GitHub、独立调查、被动资产搜索与研究材料。","修复 PR / Commit / Release 哪些已经进入生产版本？"], en:["Agent investigation","Branch on explicit EvidenceNeed items and return each new source to the same Case with its source role.","Follow vendors, affected parties, advisories, GitHub, independent investigation, passive assets and research.","Which repair PR/commit/release relationships are production-confirmed?"] },
  { id:"decision", no:"06", icon:FileCheck2, zh:["研判分析","依据当前证据集合生成带引用的判断；关系不足时明确保留未确认。","回答可以区分已确认攻击入口、相关漏洞、机制解释与上下文资产，不把搜索结果数量当证据强度。","当前证据足以支持哪些结论？哪些仍需 continuation？"], en:["Analysis & decision","Generate cited judgments from the current evidence set and preserve unresolved relations explicitly.","Answers distinguish confirmed entry paths, related vulnerabilities, mechanism research and contextual assets.","Which conclusions are supported now, and which require continuation?"] },
  { id:"update", no:"07", icon:Activity, zh:["持续更新","新公告、修复和后续安全信号追加到同一 Case；历史 revision 保持可回溯。","2026-09-25 OpenAI DNS misalignment report 进入 follow-up signal，而不是 HF 历史攻击步骤。","后续信号是否改变系统性控制缺口的判断？"], en:["Continuous update","Append new advisories, fixes and later security signals to the same Case while preserving prior revisions.","The 2026-09-25 DNS misalignment report is a follow-up signal, not a historical HF attack step.","Does the follow-up signal change the assessment of systemic control gaps?"] }
]
