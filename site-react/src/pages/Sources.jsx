import { useState } from "react"
import { ArrowRight, Boxes, Clock3, Database, Layers3 } from "lucide-react"
import { Shell } from "../components/Shell"
import { DarkSurface, Metric, PageHeader } from "../components/ui"
import { cn } from "../lib"
import { sources } from "../data"

const routes = {
  vuln: {
    zh:["漏洞更新流","高写入 · 高变化 · 短生命周期","NVD、OSV、KEV、GHSA 围绕同一漏洞身份补充不同事实，共同维护当前漏洞状态；各来源值保留自己的来源链。","高频更新 → 多源补充 → 当前漏洞状态"],
    en:["Vulnerability updates","high write · high change · short lifecycle","NVD, OSV, KEV and GHSA add complementary facts around the same vulnerability identity while preserving provenance.","frequent updates → source complement → current vulnerability state"]
  },
  dev: {
    zh:["开发对象索引","稳定对象 · 确定关系 · 持续更新","仓库、PR、提交、发布和软件包具有稳定 ID 与关系，适合确定性同步和关系构建。","对象身份 → 版本变化 → 开发关系图"],
    en:["Development index","stable objects · deterministic relations · continuous update","Repositories, PRs, commits, releases and packages have stable identities and relations suitable for deterministic synchronization.","object identity → revision → development graph"]
  },
  corpus: {
    zh:["研究与规范语料","低频写入 · 长生命周期 · 重语义处理","论文、厂商技术材料、独立研究与规范都依赖具体版本长文档，共用受管内容生命周期。","保存原文 → 版本化解析 → 检索 → 结构化知识"],
    en:["Research & normative corpus","low write · long lifecycle · semantic processing","Papers, vendor material, independent research and standards depend on concrete document revisions and share managed-content lifecycle.","artifact → revision → retrieval → structured knowledge"]
  },
  incident: {
    zh:["安全事件监测","高时效 · 证据逐步完整 · 持续演化","事件从信号起步，一手确认、遥测和取证材料随后更新事实状态；共享上游转载折叠为同一证据来源。","事件信号 → 事件候选 → 来源跟进 → 长期事件"],
    en:["Incident monitoring","time-sensitive · evolving evidence · continuous","Incidents begin as signals; primary confirmation, telemetry and forensics progressively update state, while shared upstream reposting is collapsed.","signal → candidate → follow-up → durable incident"]
  }
}

export function Sources({ lang }) {
  const zh = lang === "zh"
  const [routeId, setRouteId] = useState("vuln")
  const catalogHref = (window.location.pathname.includes("/next/") ? "../" : "") + (zh ? "source-catalog.html" : "source-catalog.en.html")

  const aside = (
    <DarkSurface>
      <div className="border-b border-white/10 px-4 py-3">
        <div className="font-mono text-[9px] font-semibold tracking-[.12em] text-blue-400">SOURCE INVENTORY</div>
      </div>
      <div className="grid grid-cols-3">
        <Metric dark value="8" label={zh?"来源类别":"source classes"} className="p-4"/>
        <Metric dark value="99" label={zh?"来源条目":"source records"} className="border-l border-white/10 p-4"/>
        <Metric dark value="63" label={zh?"固定来源":"fixed sources"} className="border-l border-white/10 p-4"/>
      </div>
      <a href={catalogHref} className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-[11px] font-semibold text-slate-300 transition hover:bg-white/[.04] hover:text-white">
        <span>{zh ? "完整来源目录" : "Full source catalog"}</span><ArrowRight className="size-4"/>
      </a>
    </DarkSurface>
  )

  const ownership = [
    [Layers3,zh?"事实归属":"Authority",zh?"一条来源能直接支撑哪些事实，不能靠聚合结果反推。":"What facts a source can directly support."],
    [Clock3,zh?"变化频率":"Change rate",zh?"刷新、版本判断和失效策略随来源变化。":"Refresh, revision and staleness follow the source."],
    [Database,zh?"重取成本":"Reacquisition cost",zh?"稳定数据库可按需重取；长文档和事件证据需要固定。":"Stable databases can be reacquired; documents and incident evidence need fixing."],
    [Boxes,zh?"长期价值":"Long-term value",zh?"被调查、引用或形成关系的材料进入长期状态。":"Investigated, cited and relation-forming material becomes durable."]
  ]

  return (
    <Shell lang={lang} page="sources">
      <main className="mx-auto max-w-[1400px] px-5 pt-14 lg:px-8 lg:pt-18">
        <PageHeader
          eyebrow="SOURCE SPACE / AUTHORITY / RETENTION"
          title={zh ? "数据源与处理" : "Sources & processing"}
          description={zh ? "八类来源描述系统面对的外部信息空间。来源权威、更新频率、重新获取成本与长期价值持续保留，并直接约束采集、留存和富化路径。" : "Eight source classes describe the external information space. Authority, change rate, reacquisition cost and long-term value remain explicit and constrain acquisition, retention and enrichment."}
          aside={aside}
        />

        <section className="mt-12">
          <div className="mb-5 flex items-end justify-between gap-6">
            <div><div className="font-mono text-[9px] font-semibold tracking-[.12em] text-blue-600">SOURCE CLASSES</div><h2 className="mt-2 text-2xl font-semibold tracking-[-.035em]">{zh?"外部信息空间":"External information space"}</h2></div>
            <div className="hidden text-[10px] text-slate-500 sm:block">{zh?"分类依据是信息责任，不是 provider 品牌":"Classified by information responsibility, not provider brand"}</div>
          </div>
          <div className="grid border-y border-slate-300 bg-white sm:grid-cols-2 lg:grid-cols-4">
            {sources.map((s,i)=>{
              const Icon=s.icon
              const copy=zh?s.zh:s.en
              return (
                <div key={s.id} className={"min-h-[190px] p-5 " + (i%4 ? "lg:border-l lg:border-slate-200" : "") + (i>3 ? "lg:border-t lg:border-slate-200" : "") + (i%2 ? "sm:border-l sm:border-slate-200 lg:border-l" : "") + (i>1 ? "sm:border-t sm:border-slate-200" : "")}>
                  <div className="flex items-center justify-between"><span className="font-mono text-[9px] text-blue-600">{s.no}</span><Icon className="size-4 text-slate-400"/></div>
                  <h3 className="mt-8 text-[13px] font-semibold text-slate-900">{copy[0]}</h3>
                  <p className="mt-2 text-[11px] leading-5 text-slate-500">{copy[1]}</p>
                  <div className="mt-4 font-mono text-[9px] leading-4 text-slate-400">{copy[2]}</div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="mt-20 grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div>
            <div className="font-mono text-[9px] font-semibold tracking-[.12em] text-blue-600">SOURCE OWNERSHIP</div>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-.045em]">{zh?"为什么分成八类":"Why eight classes"}</h2>
            <p className="mt-4 text-sm leading-6 text-slate-600">{zh?"分类直接决定什么需要固定、什么可以重取、什么事实能够被该来源支撑。":"Classification directly determines what must be fixed, what can be reacquired and what facts the source may support."}</p>
          </div>
          <div className="border-t-2 border-slate-950 bg-white">
            {ownership.map(([Icon,title,desc],i)=>(
              <div key={title} className={"grid grid-cols-[36px_160px_minmax(0,1fr)] items-start gap-4 px-5 py-4 " + (i?"border-t border-slate-200":"")}>
                <Icon className="mt-0.5 size-4 text-slate-400"/>
                <div className="text-[11px] font-semibold text-slate-800">{title}</div>
                <p className="text-[11px] leading-5 text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-20 border border-slate-300 bg-white">
          <div className="flex flex-col gap-5 border-b border-slate-200 px-5 py-5 lg:flex-row lg:items-end lg:justify-between">
            <div><div className="font-mono text-[9px] font-semibold tracking-[.12em] text-blue-600">PROCESSING ROUTES</div><h2 className="mt-2 text-2xl font-semibold tracking-[-.035em]">{zh?"四条主处理路径":"Four processing routes"}</h2></div>
            <p className="max-w-xl text-[11px] leading-5 text-slate-500">{zh?"来源共享采集和留存基础设施，但事实、revision、观测时间与 source role 在汇总中保持可追溯。":"Sources share acquisition and retention infrastructure while keeping fact ownership, revision, observation time and source role traceable."}</p>
          </div>

          <div className="p-5">
            <div className="grid w-full grid-cols-2 border border-slate-200 bg-white p-0.5 lg:w-auto lg:max-w-[560px] lg:grid-cols-4" role="tablist" aria-label={zh ? "处理路径" : "Processing routes"}>
              {[
                ["vuln",zh?"漏洞更新":"Vulnerability"],
                ["dev",zh?"开发索引":"Development"],
                ["corpus",zh?"研究与规范":"Corpus"],
                ["incident",zh?"安全事件":"Incident"]
              ].map(([id,label])=>(
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={routeId===id}
                  onClick={()=>setRouteId(id)}
                  className={cn("px-3 py-2 text-[11px] font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-blue-300/40",routeId===id?"bg-slate-950 text-white":"text-slate-500 hover:bg-slate-100 hover:text-slate-900")}
                >
                  {label}
                </button>
              ))}
            </div>
            {Object.entries(routes).map(([id,copy])=>{
              if (id !== routeId) return null
              const c=zh?copy.zh:copy.en
              return (
                <div key={id} role="tabpanel" className="mt-5">
                  <div className="grid border border-slate-200 lg:grid-cols-[.72fr_1.28fr]">
                    <div className="bg-[#0a0f18] p-6 text-white">
                      <div className="font-mono text-[9px] tracking-[.13em] text-blue-400">{id.toUpperCase()} ROUTE</div>
                      <h3 className="mt-3 text-xl font-semibold tracking-[-.03em]">{c[0]}</h3>
                      <p className="mt-2 text-[10px] text-slate-400">{c[1]}</p>
                      <div className="mt-8 flex items-center gap-2 text-[10px] text-blue-300"><span>{c[3]}</span><ArrowRight className="size-3.5"/></div>
                    </div>
                    <div className="flex items-center border-t border-slate-200 bg-white p-6 lg:border-l lg:border-t-0">
                      <p className="max-w-2xl text-sm leading-7 text-slate-600">{c[2]}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </main>
    </Shell>
  )
}
