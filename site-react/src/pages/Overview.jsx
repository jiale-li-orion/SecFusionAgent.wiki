import { ArrowRight, ExternalLink } from "lucide-react"
import { Shell } from "../components/Shell"
import { CaseConstellation, PipelineRail } from "../components/visuals"
import { Badge, ButtonLink } from "../components/ui"
import { hfCase, pipeline } from "../data"

export function Overview({ lang }) {
  const zh = lang === "zh"

  const sources = zh
    ? ["漏洞数据库", "代码与开发平台", "学术研究", "厂商技术材料", "独立安全研究", "法规与规范", "互联网资产", "真实安全事件"]
    : ["Vulnerability DB", "Development", "Research", "Vendor advisories", "Independent security", "Standards", "Internet assets", "Real incidents"]

  const relations = zh
    ? [
        ["已确认", "OpenAI / Hugging Face 一手材料固定事件发生、技术入口和响应。", "green"],
        ["相关材料", "后续 JFrog 漏洞公告与同一技术生态相关，系统保留关联，并让历史攻击链继续由直接事件证据维护。", "blue"],
        ["上下文参考", "公开资产观测用于描述服务面，受害主机事实继续由一手事件材料确认。", "neutral"],
        ["机制解释", "独立安全调查机构 METR / Redwood 与学术论文解释攻击机制和 AI Agent（智能体）的行为边界。", "violet"],
        ["待确认", "具体利用步骤与修复版本部署范围继续作为待补证据追踪。", "amber"],
      ]
    : [
        ["confirmed", "OpenAI / Hugging Face primary material anchors the incident, entry paths and response.", "green"],
        ["related", "Later JFrog CVEs stay related to the ecosystem without being written into the historical attack chain.", "blue"],
        ["context-only", "Public asset observations describe the service surface without becoming victim-host evidence.", "neutral"],
        ["mechanism", "METR / Redwood / arXiv explain attack mechanisms and Agent behavior boundaries.", "violet"],
        ["unresolved", "Specific exploit-step bindings and production remediation remain explicit EvidenceNeed.", "amber"],
      ]

  return (
    <Shell lang={lang} page="overview">
      <section className="overflow-hidden border-b border-[#D1D9E6] bg-white">
        <div className="mx-auto grid max-w-[1500px] gap-10 px-4 py-10 sm:px-5 lg:px-7 lg:py-14 xl:grid-cols-[minmax(430px,.82fr)_minmax(620px,1.18fr)] xl:items-center">
          <div data-reveal className="max-w-[610px]">
            <div className="flex items-center gap-3 text-[14px] font-semibold text-[#2559D6]">
              <span className="h-px w-8 bg-[#2559D6]" />
              {zh ? "AI 安全情报系统" : "AI SECURITY INTELLIGENCE"}
            </div>

            <h1 className="mt-6 text-[44px] font-semibold leading-[1.03] tracking-[-.055em] text-slate-950 sm:text-[52px]">
              SecFusionAgent
            </h1>

            <p className="mt-6 max-w-[580px] text-[17px] leading-8 text-slate-700">
              {zh
                ? "SecFusionAgent 持续采集漏洞、厂商公告、代码修复、研究材料、互联网资产和真实安全事件，并把这些来源整理成可追溯、可更新的调查状态。系统保留每条事实的来源角色、具体版本和关系强度；搜索结果会先进入待核验证据，再经过来源校验后进入结论，AI Agent（智能体）也会沿着明确的待补证据继续调查。"
                : "SecFusionAgent continuously ingests vulnerabilities, vendor advisories, code fixes, research, internet assets and real incidents and organizes them into traceable, continuously updated investigation state. The system preserves source role, concrete revision and relation strength for every fact, so later Agent actions can follow explicit EvidenceNeed items instead of turning search results directly into conclusions."}
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              <ButtonLink href={zh ? "lifecycle.html" : "lifecycle.en.html"}>
                {zh ? "进入真实调查" : "Open real investigation"} <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink href="https://github.com/jiale-li-orion/SecFusionAgent" variant="secondary">
                GitHub <ExternalLink className="size-4" />
              </ButtonLink>
            </div>

            <div className="mt-10 grid max-w-[560px] grid-cols-2 border-y border-slate-300/80 sm:grid-cols-4">
              {(zh
                ? [["8", "来源类别"], ["99", "来源条目"], ["63", "固定来源"], ["8", "真实调查案例"]]
                : [["8", "source classes"], ["99", "source entries"], ["63", "fixed sources"], ["8", "real cases"]]
              ).map(([value, label], index) => (
                <div key={label} className={"py-4 " + (index ? "border-l border-slate-300/80 pl-4" : "")}>
                  <div className="text-[26px] font-semibold tracking-[-.04em] text-slate-950">{value}</div>
                  <div className="mt-1 text-[14px] text-slate-600">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div data-reveal style={{ "--sf-reveal-delay": "70ms" }}>
            <CaseConstellation lang={lang} />
          </div>
        </div>
      </section>

      <section className="border-b border-[#D1D9E6] bg-white">
        <div data-reveal className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-8 gap-y-3 px-4 py-5 sm:px-5 lg:px-7">
          <span className="text-[14px] font-semibold text-slate-600">{zh ? "8 类来源" : "8 source classes"}</span>
          {sources.map((item) => (
            <span key={item} className="flex items-center gap-2 text-[14px] font-medium text-slate-700">
              <span className="size-1.5 rounded-full bg-[#2559D6]" />
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 py-16 sm:px-5 lg:px-7 lg:py-20">
        <div className="grid gap-12 xl:grid-cols-[minmax(0,1.18fr)_360px]">
          <div>
            <div data-reveal className="max-w-[820px]">
              <div className="text-[14px] font-semibold text-[#2559D6]">{zh ? "代表性真实事件 · 2026" : "FLAGSHIP CASE / 2026"}</div>
              <h2 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-.035em] text-slate-950 sm:text-[34px]">
                {zh ? "同一个调查案例里，证据角色始终分开。" : "One Case, with evidence roles kept separate."}
              </h2>
              <p className="mt-4 text-[16px] leading-8 text-slate-700">{zh ? hfCase.summaryZh : hfCase.summaryEn}</p>
            </div>

            <div data-reveal className="mt-10 border-t border-slate-300">
              {relations.map(([state, detail, tone], index) => (
                <div key={state} className="grid gap-4 border-b border-[#D1D9E6] py-5 sm:grid-cols-[58px_150px_minmax(0,1fr)] sm:items-start">
                  <div className="text-[14px] font-semibold text-slate-500">0{index + 1}</div>
                  <div><Badge tone={tone}>{state}</Badge></div>
                  <div className="text-[15px] leading-7 text-slate-700">{detail}</div>
                </div>
              ))}
            </div>
          </div>

          <aside data-reveal style={{ "--sf-reveal-delay": "60ms" }} className="border-l border-slate-300 pl-6 xl:pl-8">
            <div className="text-[14px] font-semibold text-slate-600">{zh ? "事件指标" : "Incident metrics"}</div>
            <div className="mt-6">
              {hfCase.metrics.map(([value, zhLabel, enLabel], index) => (
                <div key={value} className={index ? "border-t border-[#D1D9E6] py-5" : "pb-5"}>
                  <div className="text-[34px] font-semibold tracking-[-.05em] text-slate-950">{value}</div>
                  <div className="mt-1 text-[14px] leading-6 text-slate-600">{zh ? zhLabel : enLabel}</div>
                </div>
              ))}
            </div>
            <a href={zh ? "lifecycle.html" : "lifecycle.en.html"} className="mt-3 inline-flex items-center gap-2 text-[14px] font-semibold text-[#2559D6]">
              {zh ? "打开完整调查案例" : "Open the full Case × Stage"} <ArrowRight className="size-4" />
            </a>
          </aside>
        </div>

        <div data-reveal className="mt-12 grid border-y border-[#D1D9E6] lg:grid-cols-3">
          {(zh
            ? [
                ["情报监测", "系统持续从厂商公告、受影响项目复盘、安全快讯、技术博客、GitHub、漏洞数据库和独立调查中发现与同一事件有关的新材料，并记录每条材料的发布时间、来源角色与上游引用关系。"],
                ["情报富化", "系统把事件与 CVE 漏洞编号、CVSS 风险评分、CWE 弱点类型、受影响版本、利用状态、概念验证代码（PoC）、修复对象、互联网资产观测和研究报告连接起来，同时为每条关系保留证据强度和来源依据。"],
                ["调查与问答", "系统把已确认事实、来源差异、待确认项和待补证据组织进同一调查案例，Agent 围绕待补证据继续补证，最终回答攻击链、影响范围、修复进展等问题并给出可回溯引用。"],
              ]
            : [
                ["Intelligence monitoring", "The system continuously discovers new material for the same incident across vendor advisories, affected-party retrospectives, security news, technical blogs, GitHub, vulnerability databases and independent investigations, while recording publication time, source role and upstream references."],
                ["Intelligence enrichment", "The system links the incident to CVE, CVSS, CWE, affected versions, exploitation state, PoC material, remediation objects, internet asset observations and research reports while preserving relation strength and provenance for every link."],
                ["Investigation & QA", "The system organizes confirmed facts, source disagreement, unknowns and EvidenceNeed items inside the same Case. The Agent then gathers missing evidence and answers questions about attack chain, impact scope and remediation progress with traceable citations."],
              ]
          ).map(([title, detail], index) => (
            <div key={title} className={"py-6 " + (index ? "border-t border-[#D1D9E6] lg:border-l lg:border-t-0 lg:px-7" : "lg:pr-7")}>
              <div className="text-[16px] font-semibold text-slate-950">{title}</div>
              <p className="mt-2 text-[15px] leading-7 text-slate-700">{detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-[#D1D9E6] bg-[#F7F9FC] text-slate-950">
        <div className="mx-auto max-w-[1500px] px-4 py-14 sm:px-5 lg:px-7 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div data-reveal>
              <div className="text-[14px] font-semibold text-[#2559D6]">{zh ? "系统处理主链" : "SYSTEM PIPELINE"}</div>
              <h2 className="mt-3 text-[28px] font-semibold tracking-[-.035em]">{zh ? "M1–M6 共享同一套状态对象" : "M1–M6 share one state model"}</h2>
              <p className="mt-3 text-[15px] leading-7 text-slate-700">
                {zh ? "证据、结构化知识和调查案例沿处理链持续演化，历史版本持续保留并支持回放。" : "Evidence, Knowledge and Case evolve across the pipeline while historical revisions remain replayable."}
              </p>
            </div>

            <div data-reveal style={{ "--sf-reveal-delay": "60ms" }} className="min-w-0 max-w-full overflow-hidden rounded-[22px] border border-[#D1D9E6] bg-white px-5 py-6 text-slate-900 shadow-sm">
              <PipelineRail items={pipeline} lang={lang} />
            </div>
          </div>

          <div data-reveal className="mt-10 grid border-y border-slate-300 lg:grid-cols-3">
            {(zh
              ? [
                  ["评测与回归", "系统持续回归来源接入、富化、事件处理和问答能力，每次新增数据源、模型或策略后都会重新验证既有行为保持稳定。"],
                  ["工程运行", "工程层记录部署版本、运行指标、告警与恢复过程，使线上异常能够定位到具体版本和执行环境。"],
                  ["安全约束", "系统把外部内容按低信任级别输入处理，关键结论需要回溯到证据，工具执行也只发生在明确授权的边界内。"],
                ]
              : [
                  ["Evaluation & regression", "The system continuously regresses source ingestion, enrichment, incident handling and QA so new sources, models or policies do not silently break established behavior."],
                  ["Engineering operations", "The engineering layer records deployment revisions, runtime metrics, alerts and recovery actions so production failures can be tied to a concrete version and execution environment."],
                  ["Safety constraints", "The system treats external content as untrusted input, requires important conclusions to resolve to evidence, and keeps tool execution within explicit authorization boundaries."],
                ]
            ).map(([title, detail], index) => (
              <div key={title} className={"py-5 " + (index ? "border-t border-slate-300 lg:border-l lg:border-t-0 lg:px-6" : "lg:pr-6")}>
                <div className="text-[15px] font-semibold text-slate-950">{title}</div>
                <div className="mt-2 text-[14px] leading-6 text-slate-700">{detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-[1500px] px-4 py-14 sm:px-5 lg:px-7 lg:py-16">
          <div data-reveal className="max-w-[820px]">
            <div className="text-[14px] font-semibold text-[#2559D6]">{zh ? "当前能力" : "CURRENT CAPABILITY"}</div>
            <h2 className="mt-3 text-[28px] font-semibold tracking-[-.035em] text-slate-950">
              {zh ? "已经覆盖的系统能力与当前建设面" : "Implemented capability and active build surface"}
            </h2>
            <p className="mt-3 text-[15px] leading-7 text-slate-700">
              {zh
                ? "多源采集、证据与版本管理、漏洞与事件关联已经进入稳定主链；自动调查和情报问答继续围绕真实调查案例完善。"
                : "Multi-source ingestion, evidence and revision management, and vulnerability / incident linking are already in the stable path; automated investigation and intelligence QA continue to evolve around real cases."}
            </p>
          </div>

          <div data-reveal className="mt-7 border-y border-[#D1D9E6]">
            {(zh
              ? [
                  ["01", "已覆盖", "多源情报采集", "覆盖漏洞数据库、代码平台、研究材料、厂商与社区、法规标准、互联网资产和安全事件来源。"],
                  ["02", "已实现", "证据与版本管理", "保存来源版本、原文与观测时间，区分转载与独立来源，并保留冲突材料和历史变化。"],
                  ["03", "已实现", "漏洞与事件关联", "关联 CVE / GHSA、软件包、仓库、PR、提交、发布、研究材料和安全事件，形成可追溯关系。"],
                  ["04", "建设中", "调查与问答", "系统围绕待补证据继续查询和取证，并把已确认事实、冲突和待确认项组织成可引用的回答。"],
                ]
              : [
                  ["01", "covered", "Multi-source intelligence", "Covers vulnerability databases, code platforms, research, vendor/community material, standards, internet assets and security incidents."],
                  ["02", "implemented", "Evidence & revision management", "Preserves source revisions, raw text and observation time, distinguishes reposts from independent sources, and keeps conflicts and historical changes."],
                  ["03", "implemented", "Vulnerability & incident linking", "Links CVE / GHSA, packages, repositories, PRs, commits, releases, research material and incidents into traceable relations."],
                  ["04", "in progress", "Investigation & QA", "Continues evidence gathering around explicit gaps and organizes confirmed facts, conflicts and unknowns into citable answers."],
                ]
            ).map(([no, state, title, detail], index) => (
              <div key={no} className={"grid gap-3 py-5 md:grid-cols-[70px_120px_220px_minmax(0,1fr)] md:items-start " + (index ? "border-t border-[#D1D9E6]" : "")}>
                <div className="text-[14px] font-semibold text-slate-500">{no}</div>
                <div><Badge tone={state === "建设中" || state === "in progress" ? "amber" : "green"}>{state}</Badge></div>
                <div className="text-[16px] font-semibold text-slate-950">{title}</div>
                <div className="text-[15px] leading-7 text-slate-700">{detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  )
}
