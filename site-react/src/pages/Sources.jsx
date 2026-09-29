import { useMemo, useState } from "react"
import { Filter, List, Map, Search, SlidersHorizontal } from "lucide-react"
import { Shell } from "../components/Shell"
import { SourceMatrix } from "../components/visuals"
import { Badge, ButtonLink, SectionHeading, WorkspaceHeader } from "../components/ui"
import {
  CheckRow,
  Dialog,
  DialogContent,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ToggleGroup,
  ToggleItem,
} from "../components/primitives"
import { sources } from "../data"

export function Sources({ lang }) {
  const zh = lang === "zh"
  const [view, setView] = useState("table")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState("all")
  const catalogHref = (window.location.pathname.includes("/next/") ? "../" : "") + (zh ? "source-catalog.html" : "source-catalog.en.html")

  const metadata = {
    vulnerability: { cadence: zh ? "高频" : "high", revision: zh ? "版本化" : "versioned", reacquire: zh ? "低" : "low", authority: zh ? "结构化事实" : "structured facts" },
    development: { cadence: zh ? "持续" : "continuous", revision: zh ? "对象关系" : "object graph", reacquire: zh ? "低" : "low", authority: zh ? "开发事实" : "development facts" },
    academic: { cadence: zh ? "低频" : "low", revision: zh ? "固定 revision" : "fixed revision", reacquire: zh ? "中" : "medium", authority: zh ? "机制与研究" : "mechanism / research" },
    vendor: { cadence: zh ? "事件驱动" : "event-driven", revision: zh ? "固定 revision" : "fixed revision", reacquire: zh ? "中" : "medium", authority: zh ? "产品事实" : "product facts" },
    independent: { cadence: zh ? "事件驱动" : "event-driven", revision: zh ? "固定来源" : "fixed source", reacquire: zh ? "高" : "high", authority: zh ? "独立调查" : "independent investigation" },
    normative: { cadence: zh ? "低频" : "low", revision: zh ? "版本化" : "versioned", reacquire: zh ? "低" : "low", authority: zh ? "规范事实" : "normative facts" },
    assets: { cadence: zh ? "高变化" : "volatile", revision: zh ? "观测快照" : "observation snapshot", reacquire: zh ? "高" : "high", authority: zh ? "服务面上下文" : "service-surface context" },
    incidents: { cadence: zh ? "高变化" : "volatile", revision: zh ? "持续追加" : "append-only", reacquire: zh ? "高" : "high", authority: zh ? "事件事实" : "incident facts" },
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return sources.filter((source) => {
      const copy = zh ? source.zh : source.en
      const matchQuery = !q || copy.join(" ").toLowerCase().includes(q) || source.id.includes(q)
      const meta = metadata[source.id]
      const matchFilter = filter === "all" || (filter === "volatile" && ["high", "volatile", "event-driven", "高频", "高变化", "事件驱动"].includes(meta.cadence)) || (filter === "stable" && ["low", "continuous", "低频", "持续"].includes(meta.cadence))
      return matchQuery && matchFilter
    })
  }, [query, filter, zh])

  const routes = zh
    ? [
        ["漏洞更新流", "NVD、OSV、KEV、GHSA 围绕同一漏洞身份补充评分、弱点、已知利用和受影响版本。"],
        ["开发对象索引", "仓库、Issue、PR、commit、release 和软件包按稳定 ID 建立确定关系。"],
        ["研究与规范语料", "论文、厂商技术材料和规范以具体文档 revision 进入检索与结构化知识。"],
        ["安全事件监测", "事件从 signal 起步，随后追加一手确认、遥测、取证、RCA 和响应。"],
      ]
    : [
        ["Vulnerability updates", "NVD, OSV, KEV and GHSA add severity, weakness, exploitation state and affected versions around one vulnerability identity."],
        ["Development object index", "Repositories, issues, PRs, commits, releases and packages form deterministic relations around stable IDs."],
        ["Research and standards corpus", "Papers, vendor technical material and standards enter retrieval and structured knowledge as concrete document revisions."],
        ["Incident monitoring", "Incidents start from signals, then append primary confirmation, telemetry, forensics, RCA and response material."],
      ]

  return (
    <Shell lang={lang} page="sources">
      <WorkspaceHeader
        eyebrow={zh ? "采集与证据" : "Ingestion & evidence"}
        title={zh ? "数据源" : "Sources"}
        description={zh
          ? "按事实责任与生命周期组织 8 类来源。authority、revision、刷新方式和留存策略独立于具体 provider。"
          : "Eight source classes are organized by factual responsibility and lifecycle. Authority, revision, refresh and retention policy stay independent of concrete providers."}
        actions={<ButtonLink href={catalogHref} variant="secondary">{zh ? "完整来源目录" : "Full catalog"}</ButtonLink>}
      />

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-5 lg:px-7 lg:py-8">
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm md:flex-row md:items-center">
          <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-[#F7F7F4] px-3">
            <Search className="size-4 shrink-0 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={zh ? "搜索来源类别、provider、事实责任…" : "Search class, provider, factual role…"}
              className="min-w-0 flex-1 bg-transparent text-[14px] text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <button className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-[14px] font-medium text-slate-700 shadow-sm hover:border-slate-300">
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

        <div className="mt-5">
          {view === "table" ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1080px] border-collapse text-left">
                  <thead>
                    <tr className="bg-slate-50/90">
                      <th className="w-[210px] px-5 py-3 text-[14px] font-semibold text-slate-600">{zh ? "来源类别" : "Source class"}</th>
                      <th className="px-5 py-3 text-[14px] font-semibold text-slate-600">{zh ? "事实责任" : "Factual role"}</th>
                      <th className="w-[250px] px-5 py-3 text-[14px] font-semibold text-slate-600">{zh ? "代表来源" : "Examples"}</th>
                      <th className="w-[140px] px-5 py-3 text-[14px] font-semibold text-slate-600">{zh ? "刷新" : "Cadence"}</th>
                      <th className="w-[150px] px-5 py-3 text-[14px] font-semibold text-slate-600">Revision</th>
                      <th className="w-[90px] px-5 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((source) => {
                      const copy = zh ? source.zh : source.en
                      const meta = metadata[source.id]
                      const Icon = source.icon
                      return (
                        <tr key={source.id} className="group border-t border-slate-200 align-top hover:bg-[#F7F7F4]">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#2A3C5C]/8 text-[#2A3C5C]"><Icon className="size-4" /></div>
                              <div>
                                <div className="text-[15px] font-semibold text-slate-950">{copy[0]}</div>
                                <div className="mt-1 text-[14px] text-slate-400">{source.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-[14px] leading-6 text-slate-600">{copy[1]}</td>
                          <td className="px-5 py-4 text-[14px] leading-6 text-slate-600">{copy[2]}</td>
                          <td className="px-5 py-4"><Badge tone={["高频", "高变化", "事件驱动", "high", "volatile", "event-driven"].includes(meta.cadence) ? "amber" : "cyan"}>{meta.cadence}</Badge></td>
                          <td className="px-5 py-4"><Badge tone="neutral">{meta.revision}</Badge></td>
                          <td className="px-5 py-4">
                            <button onClick={() => setSelected(source)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[14px] font-medium text-slate-600 opacity-0 shadow-sm transition hover:text-slate-950 group-hover:opacity-100">
                              {zh ? "查看" : "Inspect"}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <SourceMatrix sources={filtered} lang={lang} onSelect={setSelected} />
          )}
        </div>

        <section className="mt-8">
          <SectionHeading title={zh ? "处理路径" : "Processing routes"} description={zh ? "底层采集与留存基础设施共享，路径语义按来源生命周期区分。" : "Acquisition and retention infrastructure is shared while route semantics follow source lifecycle."} />
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {routes.map(([title, detail], index) => (
              <button key={title} className="group min-h-[170px] rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#1772B4]/30 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-semibold text-[#1772B4]">0{index + 1}</span>
                  <span className="size-2 rounded-full bg-[#BCE5D6] group-hover:bg-[#1772B4]" />
                </div>
                <div className="mt-5 text-[16px] font-semibold text-slate-950">{title}</div>
                <div className="mt-2 text-[14px] leading-6 text-slate-600">{detail}</div>
              </button>
            ))}
          </div>
        </section>
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        {selected ? (
          <DialogContent title={zh ? "来源详情" : "Source details"} className="w-[min(92vw,680px)]">
            <div className="border-b border-slate-200 px-5 py-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[14px] font-semibold text-[#1772B4]">{selected.id}</div>
                  <h2 className="mt-1 text-[24px] font-semibold tracking-[-.03em] text-slate-950">{(zh ? selected.zh : selected.en)[0]}</h2>
                </div>
                <Badge tone="cyan">{metadata[selected.id].authority}</Badge>
              </div>
            </div>
            <div className="grid gap-6 p-5 md:grid-cols-[minmax(0,1fr)_220px]">
              <div>
                <div className="text-[14px] font-semibold text-slate-900">{zh ? "承担的事实" : "Factual role"}</div>
                <div className="mt-2 text-[15px] leading-7 text-slate-600">{(zh ? selected.zh : selected.en)[1]}</div>
                <div className="mt-6 text-[14px] font-semibold text-slate-900">{zh ? "代表来源" : "Examples"}</div>
                <div className="mt-2 text-[15px] leading-7 text-slate-600">{(zh ? selected.zh : selected.en)[2]}</div>
              </div>
              <div className="space-y-3">
                {[
                  [zh ? "刷新" : "Cadence", metadata[selected.id].cadence],
                  ["Revision", metadata[selected.id].revision],
                  [zh ? "重取成本" : "Reacquisition", metadata[selected.id].reacquire],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-slate-50 px-3 py-3">
                    <div className="text-[14px] font-medium text-slate-500">{label}</div>
                    <div className="mt-1 text-[14px] font-semibold text-slate-900">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          </DialogContent>
        ) : null}
      </Dialog>
    </Shell>
  )
}
