import { useMemo, useState } from "react"
import {
  Archive,
  ArrowRight,
  ExternalLink,
  Filter,
  List,
  Map,
  RadioTower,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { Shell } from "../components/Shell"
import { SourceMatrix } from "../components/visuals"
import { Badge, ButtonLink, SectionHeading, WorkspaceHeader } from "../components/ui"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  CheckRow,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ScrollArea,
  Sheet,
  SheetClose,
  SheetContent,
  ToggleGroup,
  ToggleItem,
} from "../components/primitives"
import { sources } from "../data"
import sourceCatalog from "../sourceCatalog.generated.json"

const iconById = Object.fromEntries(sources.map((source) => [source.id, source.icon]))

function statusTone(status) {
  if (status === "owned") return "green"
  if (status === "partial") return "amber"
  if (status === "dynamic") return "blue"
  return "neutral"
}

export function Sources({ lang }) {
  const zh = lang === "zh"
  const [view, setView] = useState("table")
  const [selectedId, setSelectedId] = useState(null)
  const [filter, setFilter] = useState("all")
  const catalogHref = (window.location.pathname.includes("/next/") ? "../" : "") + (zh ? "source-catalog.html" : "source-catalog.en.html")

  const catalog = zh ? sourceCatalog.zh : sourceCatalog.en
  const categories = catalog.categories
  const selected = categories.find((category) => category.id === selectedId) || null

  const cadenceById = {
    vulnerability: zh ? "高频" : "high",
    development: zh ? "持续" : "continuous",
    academic: zh ? "低频" : "low",
    vendor: zh ? "事件驱动" : "event-driven",
    independent: zh ? "事件驱动" : "event-driven",
    normative: zh ? "低频" : "low",
    assets: zh ? "高变化" : "volatile",
    incidents: zh ? "高变化" : "volatile",
  }

  const revisionById = {
    vulnerability: zh ? "可修改记录" : "mutable records",
    development: zh ? "稳定对象关系" : "stable object graph",
    academic: zh ? "文档版本" : "document revision",
    vendor: zh ? "文档版本" : "document revision",
    independent: zh ? "文档版本" : "document revision",
    normative: zh ? "规范版本" : "standard version",
    assets: zh ? "观测快照" : "observation snapshot",
    incidents: zh ? "持续追加" : "append-only",
  }

  const filtered = useMemo(() => {
    return categories.filter((category) => {
      const cadence = cadenceById[category.id]
      if (filter === "volatile") return ["高频", "高变化", "事件驱动", "high", "volatile", "event-driven"].includes(cadence)
      if (filter === "stable") return ["低频", "持续", "low", "continuous"].includes(cadence)
      return true
    })
  }, [filter, categories])

  const totalItems = categories.reduce((sum, category) => sum + category.groups.reduce((n, group) => n + group.items.length, 0), 0)

  const basis = zh
    ? [
        ["01", "事实归属", "区分权威漏洞记录、项目修复、一手厂商结论、独立复现、规范要求和现实观测，明确每条来源能够直接支撑哪些事实。"],
        ["02", "变化频率", "高频可修改记录、稳定对象关系、文档版本、事件追加和短时观测对应不同的发现频率、版本判断和失效策略。"],
        ["03", "重取成本", "稳定外部数据库可以按需重取；长文档需要固定具体版本；互联网资产查询成本高且时效短；事件信号需要连续跟踪。"],
        ["04", "本地长期价值", "漏洞流维护有界工作集；论文、报告和规范形成长期知识资产；被调查实际使用的来源版本与调查经验进入长期状态。"],
      ]
    : [
        ["01", "Factual ownership", "Separate authoritative vulnerability records, project fixes, primary vendor claims, independent reproduction, normative requirements and real-world observations."],
        ["02", "Change frequency", "Mutable records, stable object relations, document revisions, incident append streams and short-lived observations use different refresh and expiry strategies."],
        ["03", "Reacquisition cost", "Stable databases can be refetched; long documents need fixed revisions; internet observations are expensive and decay quickly; incidents require continuous follow-up."],
        ["04", "Long-term local value", "Vulnerability flows keep a bounded working set; papers, reports and standards become durable knowledge; actually consumed source revisions and investigation experience become long-lived state."],
      ]

  const routes = zh
    ? [
        {
          no: "01", title: "漏洞更新流", state: "高写入 · 高变化 · 短生命周期",
          sources: ["漏洞数据库", "GitHub 安全公告"],
          reason: "NVD（漏洞数据库）、OSV（开源漏洞库）、CISA KEV（已知被利用漏洞目录）和 GitHub Security Advisory（GitHub 安全公告）围绕同一漏洞身份补充不同事实，共同维护当前漏洞状态并服务 M3 富化。各来源值保留自己的来源链。",
          path: "高频更新 → 多源补充 → 形成当前漏洞状态",
          detail: "外部数据提供方持有长期权威记录。本地热度由最近发布、最近变化、访问频率和活动任务共同决定；进入调查、回答、评测、长期关系或来源冲突后晋升为长期证据。",
        },
        {
          no: "02", title: "开发对象索引", state: "稳定对象 · 确定关系 · 持续更新",
          sources: ["代码与开发平台", "目标仓库"],
          reason: "仓库、PR、提交、发布和软件包具有稳定 ID 与关系，适合确定性同步和关系构建；正文与高成本对象按需要抓取。",
          path: "对象身份 → 版本变化 → 开发关系图",
          detail: "同一个 GitHub 数据提供方会拆成不同来源流：Global Advisory 加入漏洞更新流，目标仓库元数据和开发对象进入结构化索引。",
        },
        {
          no: "03", title: "研究与规范语料", state: "低频写入 · 长生命周期 · 重语义处理",
          sources: ["学术研究", "厂商技术材料", "独立安全研究", "法规与标准"],
          reason: "四类内容都依赖具体版本的长文档，需要原文或快照、内容哈希、解析、章节切分和检索索引，因此共用受管内容生命周期。",
          path: "保存原文 → 版本化解析 → 检索 → 结构化知识",
          detail: "语义处理继续区分来源：论文保留发表状态与实验条件；厂商材料保留一手属性；独立研究承担外部复现；规范文档维护要求、控制项、司法辖区和适用性。",
        },
        {
          no: "04", title: "安全事件监测", state: "高时效 · 证据逐步完整 · 持续演化",
          sources: ["事件与新闻信号", "遥测", "一手确认", "取证分析", "权威通告"],
          reason: "事件从新闻或研究员信号起步；一手确认、链上/IOC 遥测和取证材料随后更新事实状态。共享上游的转载折叠为同一证据来源。",
          path: "事件信号 → 关联同一事件 → 一手确认 → 长期时间线",
          detail: "晋升后，支撑时间线和结论的一手材料与取证材料固定为长期证据；事件结束后的技术复盘继续进入研究与规范语料。",
        },
      ]
    : [
        {
          no: "01", title: "Vulnerability update flow", state: "high write · high change · short lifecycle",
          sources: ["Vulnerability databases", "GitHub 安全公告"],
          reason: "NVD, OSV, KEV and GHSA contribute different facts around one vulnerability identity while each value preserves its own provenance chain.",
          path: "frequent updates → multi-source enrichment → current vulnerability state",
          detail: "External providers keep long-term authoritative records. Local heat follows recency, changes, access and active tasks; used or conflicting records are promoted to durable evidence.",
        },
        {
          no: "02", title: "Development object index", state: "stable objects · deterministic relations · continuous updates",
          sources: ["Development platforms", "Target repositories"],
          reason: "Repositories, PRs, commits, releases and packages have stable IDs and deterministic relations, making them suitable for structured synchronization.",
          path: "object identity → version changes → development relation graph",
          detail: "The same GitHub provider splits into distinct flows: Global Advisories enrich vulnerabilities while target repositories populate the structured development index.",
        },
        {
          no: "03", title: "Research & standards corpus", state: "low write · long lifecycle · semantic processing",
          sources: ["Research", "Vendor technical material", "Independent security", "Standards"],
          reason: "These source classes depend on concrete document revisions, raw snapshots, content hashes, parsing, sectioning and retrieval indexes.",
          path: "preserve source → revisioned parse → retrieval → structured knowledge",
          detail: "Semantics remain source-specific: papers keep publication and experimental conditions, vendor material retains primary-source status, independent research provides external reproduction, and standards preserve jurisdiction and applicability.",
        },
        {
          no: "04", title: "Security incident monitoring", state: "time-sensitive · evidence matures · continuously evolving",
          sources: ["Incident signals", "Telemetry", "Primary confirmation", "Forensics", "Authoritative advisories"],
          reason: "Incidents start from news or researcher signals; primary confirmation, telemetry and forensic material progressively update the factual state.",
          path: "incident signal → same-incident linking → primary confirmation → durable timeline",
          detail: "After promotion, primary and forensic material supporting the timeline becomes durable evidence; post-incident analysis reconnects to research and standards.",
        },
      ]

  const handoff = zh
    ? [
        ["01", "发现与采集", "按来源更新方式获取新记录、文档、代码对象或事件信号。"],
        ["02", "证据保存", "保留原文、来源版本、发布时间、采集时间和必要的观测上下文。"],
        ["03", "归一与关联", "识别漏洞、产品、仓库、论文、组织和事件，并连接多来源事实。"],
        ["04", "情报输出", "形成当前漏洞状态、开发关系、研究知识、资产观测或事件时间线。"],
      ]
    : [
        ["01", "Discover & ingest", "Acquire new records, documents, development objects or incident signals according to source update behavior."],
        ["02", "Preserve evidence", "Keep source text, revision, publication time, acquisition time and required observation context."],
        ["03", "Normalize & link", "Resolve vulnerabilities, products, repositories, papers, organizations and incidents across sources."],
        ["04", "Intelligence state", "Produce current vulnerability state, development relations, research knowledge, asset observations or incident timelines."],
      ]

  return (
    <Shell lang={lang} page="sources">
      <WorkspaceHeader
        eyebrow={zh ? "采集与证据" : "Ingestion & evidence"}
        title={zh ? "数据源" : "Sources"}
        description={zh
          ? "8 类来源描述系统面对的外部信息空间，每一类都承担不同的事实责任、更新节奏和长期留存价值。分类粒度会一直保留到能够区分事实权威和更新行为，因此同一个数据提供方可以产生多个来源流，每个来源进入同一调查案例后仍继续保留自己的事实权威范围。"
          : "Eight source classes describe the external information space, and each class carries a different factual responsibility, update rhythm and long-term retention value. Classification stays fine-grained enough to distinguish authority and update behavior, so one provider may produce multiple source flows and sources do not lose their own authority merely because they enter the same Case."}
        actions={<ButtonLink href={catalogHref} variant="secondary">{zh ? "完整来源目录" : "Full catalog"}</ButtonLink>}
      />

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-5 lg:px-7 lg:py-8">
        <section>
          <SectionHeading
            title={zh ? "来源分类条件" : "Classification criteria"}
            description={zh ? "这四个变量共同决定采集频率、版本策略、留存方式和失效行为。" : "These four variables jointly determine acquisition frequency, revision policy, retention and expiry behavior."}
          />
          <div className="mt-5 border-y border-[#D1D9E6] bg-white">
            {basis.map(([no, title, detail], index) => (
              <div key={no} className={index ? "grid gap-4 border-t border-[#D1D9E6] px-4 py-5 md:grid-cols-[64px_180px_minmax(0,1fr)] md:items-start" : "grid gap-4 px-4 py-5 md:grid-cols-[64px_180px_minmax(0,1fr)] md:items-start"}>
                <div className="text-[14px] font-semibold text-[#2559D6]">{no}</div>
                <div className="text-[16px] font-semibold text-slate-950">{title}</div>
                <div className="text-[15px] leading-7 text-slate-700">{detail}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div className="flex flex-col gap-3 border-b border-[#D1D9E6] pb-4 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              title={zh ? "外部来源目录" : "External source catalog"}
              description={zh
                ? "当前目录包含 " + categories.length + " 类来源、" + totalItems + " 个具体来源条目。点击任意类别后，页面会打开该类别的来源组、具体来源、处理路径、状态和处理决定。"
                : "The current catalog contains " + categories.length + " source classes and " + totalItems + " concrete source entries. Open any class for the full detail rather than a repeated summary."}
            />
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <button className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D1D9E6] bg-white px-3.5 text-[14px] font-medium text-slate-700 shadow-sm hover:border-slate-300">
                    <Filter className="size-4" /> {zh ? "筛选" : "Filter"}
                    {filter !== "all" ? <Badge tone="blue">{filter}</Badge> : null}
                  </button>
                </PopoverTrigger>
                <PopoverContent>
                  <div className="flex items-center gap-2 text-[15px] font-semibold text-slate-900"><SlidersHorizontal className="size-4" />{zh ? "刷新特征" : "Refresh profile"}</div>
                  <div className="mt-4">
                    <button onClick={() => setFilter("all")} className="w-full text-left"><CheckRow checked={filter === "all"}>{zh ? "全部来源" : "All sources"}</CheckRow></button>
                    <button onClick={() => setFilter("volatile")} className="w-full text-left"><CheckRow checked={filter === "volatile"}>{zh ? "高变化 / 事件驱动" : "Volatile / event-driven"}</CheckRow></button>
                    <button onClick={() => setFilter("stable")} className="w-full text-left"><CheckRow checked={filter === "stable"}>{zh ? "稳定 / 低频" : "Stable / low frequency"}</CheckRow></button>
                  </div>
                </PopoverContent>
              </Popover>

              <ToggleGroup type="single" value={view} onValueChange={(value) => value && setView(value)} aria-label={zh ? "视图" : "View"}>
                <ToggleItem value="table" aria-label={zh ? "表格" : "Table"}><List className="size-4" /></ToggleItem>
                <ToggleItem value="matrix" aria-label={zh ? "矩阵" : "Matrix"}><Map className="size-4" /></ToggleItem>
              </ToggleGroup>
            </div>
          </div>

          <div className="mt-5">
            {view === "table" ? (
              <div className="overflow-hidden rounded-xl border border-[#D1D9E6] bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1120px] border-collapse text-left">
                    <thead>
                      <tr className="bg-slate-50/90">
                        <th className="w-[230px] px-5 py-3 text-[14px] font-semibold text-slate-700">{zh ? "来源类别" : "Source class"}</th>
                        <th className="px-5 py-3 text-[14px] font-semibold text-slate-700">{zh ? "事实责任" : "Factual role"}</th>
                        <th className="w-[150px] px-5 py-3 text-[14px] font-semibold text-slate-700">{zh ? "刷新" : "Cadence"}</th>
                        <th className="w-[170px] px-5 py-3 text-[14px] font-semibold text-slate-700">Revision</th>
                        <th className="w-[130px] px-5 py-3 text-[14px] font-semibold text-slate-700">{zh ? "具体来源" : "Entries"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((category) => {
                        const Icon = iconById[category.id]
                        const itemCount = category.groups.reduce((sum, group) => sum + group.items.length, 0)
                        const authority = category.meta[0]?.value || ""
                        return (
                          <tr
                            key={category.id}
                            tabIndex={0}
                            onClick={() => setSelectedId(category.id)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault()
                                setSelectedId(category.id)
                              }
                            }}
                            className="group cursor-pointer border-t border-[#D1D9E6] align-top transition hover:bg-[#F7F9FC] focus:bg-[#EAF0FF] focus:outline-none"
                          >
                            <td className="px-5 py-5">
                              <div className="flex items-start gap-3">
                                <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#EAF0FF] text-[#2559D6]">{Icon ? <Icon className="size-4.5" /> : null}</div>
                                <div>
                                  <div className="text-[16px] font-semibold text-slate-950">{category.title}</div>
                                  <div className="mt-1 text-[14px] text-slate-600">{category.no} · {category.id}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-5">
                              <div className="text-[15px] leading-7 text-slate-700">
                                {zh ? "这类来源直接负责记录：" + authority + "。" : "This source class directly owns the following facts: " + authority + "."}
                              </div>
                              <div className="mt-1 line-clamp-2 text-[14px] leading-6 text-slate-600">{category.summary}</div>
                            </td>
                            <td className="px-5 py-5"><Badge tone={["高频", "高变化", "事件驱动", "high", "volatile", "event-driven"].includes(cadenceById[category.id]) ? "amber" : "cyan"}>{cadenceById[category.id]}</Badge></td>
                            <td className="px-5 py-5"><Badge tone="neutral">{revisionById[category.id]}</Badge></td>
                            <td className="px-5 py-5">
                              <div className="flex items-center gap-2 text-[15px] font-semibold text-[#2559D6]">
                                {itemCount} {catalog.countLabel}
                                <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                              </div>
                              <div className="mt-1 text-[14px] text-slate-600">{category.groups.length} {zh ? "组" : "groups"}</div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <SourceMatrix sources={filtered.map((category) => ({ ...category, icon: iconById[category.id], zh: [category.title, category.summary, category.meta[0]?.value || ""], en: [category.title, category.summary, category.meta[0]?.value || ""] }))} lang={lang} onSelect={(category) => setSelectedId(category.id)} />
            )}
          </div>
        </section>

        <section className="mt-12">
          <SectionHeading
            title={zh ? "处理路径与留存策略" : "Processing and retention"}
            description={zh ? "不同来源共享采集和留存机制，但每条事实仍保留来源、版本和观测时间。" : "Sources share acquisition and retention infrastructure while every fact keeps provenance, revision and observation time."}
          />
          <div className="mt-5 overflow-hidden rounded-xl border border-[#D1D9E6] bg-white shadow-sm">
            <Accordion type="multiple" defaultValue={["01", "02"]}>
              {routes.map((route) => (
                <AccordionItem key={route.no} value={route.no} className="px-5">
                  <AccordionTrigger>
                    <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                      <span className="text-[14px] font-semibold text-[#2559D6]">{route.no}</span>
                      <span>{route.title}</span>
                      <span className="text-[14px] font-normal text-slate-600">{route.state}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="grid gap-5 pb-1 lg:grid-cols-[220px_minmax(0,1fr)]">
                      <div>
                        <div className="text-[14px] font-semibold text-slate-900">{zh ? "进入该路径" : "Source classes"}</div>
                        <div className="mt-2 flex flex-wrap gap-2">{route.sources.map((item) => <Badge key={item} tone="blue">{item}</Badge>)}</div>
                      </div>
                      <div>
                        <div className="text-[15px] leading-7 text-slate-700">{route.reason}</div>
                        <div className="mt-3 rounded-lg bg-[#EAF0FF] px-3 py-2.5 text-[14px] font-medium text-[#1E47B8]">{route.path}</div>
                        <div className="mt-3 text-[14px] leading-7 text-slate-600">{route.detail}</div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className="mt-5 grid gap-5 rounded-xl border border-[#C7D7FE] bg-[#EAF0FF] p-5 md:grid-cols-[240px_minmax(0,1fr)]">
            <div>
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[#2559D6]"><RadioTower className="size-4" />{zh ? "按需观测侧路" : "On-demand observation lane"}</div>
              <div className="mt-2 text-[18px] font-semibold text-slate-950">{zh ? "互联网资产情报" : "Internet asset intelligence"}</div>
            </div>
            <div>
              <p className="text-[15px] leading-7 text-slate-700">
                {zh
                  ? "资产观测绑定查询时间，重新获取成本高且结果衰减快。富化模块围绕具体漏洞、产品与版本触发查询，保存数据提供方、过滤条件、观测时间和返回对象，再进入证据保存与规范化流程。"
                  : "Asset observations are tied to query time, expensive to reacquire and decay quickly. M3 triggers them for concrete vulnerabilities, products and versions, preserving provider, filter, observation time and returned objects before M2 evidence normalization."}
              </p>
              <div className="mt-3 text-[14px] font-medium text-[#1E47B8]">{zh ? "按需查询 → 保存观测时间 → 证据归档 → 关联漏洞 / 产品" : "query on demand → preserve observation time → archive evidence → link vulnerability / product"}</div>
            </div>
          </div>
        </section>

        <section className="mt-12 pb-6">
          <SectionHeading
            title={zh ? "从来源到可用情报" : "From source to usable intelligence"}
            description={zh ? "所有来源进入同一基础处理链，差异保留在来源角色、来源版本与观测上下文里。" : "All source classes enter one base processing chain while source role, revision and observation context remain distinct."}
          />
          <div className="mt-6 overflow-x-auto">
            <div className="flex min-w-[900px] items-start">
              {handoff.map(([no, title, detail], index) => (
                <div key={no} className="contents">
                  <div className="w-[190px] shrink-0">
                    <div className="grid size-9 place-items-center rounded-full bg-[#2559D6] text-[14px] font-semibold text-white">{no}</div>
                    <div className="mt-4 text-[16px] font-semibold text-slate-950">{title}</div>
                    <div className="mt-2 text-[14px] leading-6 text-slate-700">{detail}</div>
                  </div>
                  {index < handoff.length - 1 ? <div className="mt-3 flex w-[45px] shrink-0 items-center justify-center text-slate-500"><ArrowRight className="size-5" /></div> : null}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelectedId(null)}>
        {selected ? (
          <SheetContent title={selected.title}>
            <div className="flex shrink-0 items-start gap-4 border-b border-[#D1D9E6] px-5 py-5 sm:px-6">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#EAF0FF] text-[#2559D6]">
                {iconById[selected.id] ? (() => { const Icon = iconById[selected.id]; return <Icon className="size-5" /> })() : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14px] font-semibold text-[#2559D6]">{selected.no} · {selected.id}</span>
                  <Badge tone="blue">{selected.groups.reduce((sum, group) => sum + group.items.length, 0)} {catalog.countLabel}</Badge>
                </div>
                <h2 className="mt-2 text-[26px] font-semibold tracking-[-.035em] text-slate-950">{selected.title}</h2>
                <p className="mt-2 text-[15px] leading-7 text-slate-700">{selected.summary}</p>
              </div>
              <SheetClose asChild>
                <button className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900" aria-label={zh ? "关闭" : "Close"}>
                  <X className="size-5" />
                </button>
              </SheetClose>
            </div>

            <div className="shrink-0 grid border-b border-[#D1D9E6] bg-[#F7F9FC] sm:grid-cols-3">
              {selected.meta.map((item, index) => (
                <div key={item.label} className={index ? "border-t border-[#D1D9E6] px-5 py-4 sm:border-l sm:border-t-0" : "px-5 py-4"}>
                  <div className="text-[14px] font-medium text-slate-600">{item.label}</div>
                  <div className="mt-1 text-[15px] font-semibold leading-6 text-slate-900">{item.value}</div>
                </div>
              ))}
            </div>

            <ScrollArea className="min-h-0 flex-1">
              <div className="px-5 py-5 sm:px-6">
                {selected.groups.map((group, groupIndex) => (
                  <section key={group.title} className={groupIndex ? "mt-8 border-t border-[#D1D9E6] pt-7" : ""}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-[18px] font-semibold text-slate-950">{group.title}</h3>
                        {group.note ? <p className="mt-1 text-[14px] leading-6 text-slate-600">{group.note}</p> : null}
                      </div>
                      <Badge tone="neutral">{group.items.length} {catalog.countLabel}</Badge>
                    </div>

                    <div className="mt-4 divide-y divide-[#D1D9E6] border-y border-[#D1D9E6]">
                      {group.items.map((item) => (
                        <article key={item.name} className="py-4">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                {item.url ? (
                                  <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#2559D6] hover:underline">
                                    {item.name}<ExternalLink className="size-3.5" />
                                  </a>
                                ) : (
                                  <div className="text-[15px] font-semibold text-slate-950">{item.name}</div>
                                )}
                                {item.kind ? <Badge tone="neutral">{item.kind}</Badge> : null}
                              </div>
                              <p className="mt-2 text-[14px] leading-6 text-slate-700">{item.role}</p>
                            </div>
                            <Badge tone={statusTone(item.status)} className="shrink-0">{catalog.statusLabels[item.status] || item.status}</Badge>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-slate-600">
                            {item.path ? <span className="flex items-center gap-1.5"><RefreshCw className="size-3.5" />{item.path}</span> : null}
                            {item.impl ? <span className="flex items-center gap-1.5"><Archive className="size-3.5" />{item.impl}</span> : null}
                            {item.note ? <span>{item.note}</span> : null}
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                ))}

                {selected.decision ? (
                  <section className="mt-8 rounded-xl border border-[#C7D7FE] bg-[#EAF0FF] p-5">
                    <div className="flex items-center gap-2 text-[15px] font-semibold text-[#1E47B8]"><ShieldCheck className="size-4" />{selected.decision.title}</div>
                    <p className="mt-2 text-[15px] leading-7 text-slate-700">{selected.decision.text}</p>
                  </section>
                ) : null}

                <div className="mt-8 pb-4">
                  <a href={catalogHref + "#" + selected.id} className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#2559D6]">
                    {zh ? "在完整来源目录中打开" : "Open in full source catalog"} <ExternalLink className="size-4" />
                  </a>
                </div>
              </div>
            </ScrollArea>
          </SheetContent>
        ) : null}
      </Sheet>
    </Shell>
  )
}
