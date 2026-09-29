import { useState } from "react"
import { ArrowRight, Boxes, Clock3, Database, Layers3 } from "lucide-react"
import { Shell } from "../components/Shell"
import { ChapterHeader, Metric, SectionHeading } from "../components/ui"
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

  const ownership = [
    [Layers3,zh?"事实归属":"Authority",zh?"一条来源能够直接支撑哪些事实。":"What facts the source can directly support."],
    [Clock3,zh?"变化频率":"Change rate",zh?"刷新、revision 与失效策略随来源变化。":"Refresh, revision and staleness follow the source."],
    [Database,zh?"重取成本":"Reacquisition",zh?"稳定数据库可重取，长文档和事件证据需要固定。":"Stable databases can be reacquired; documents and incident evidence need fixing."],
    [Boxes,zh?"长期价值":"Durability",zh?"被调查、引用或形成关系的材料进入长期状态。":"Investigated, cited and relation-forming material becomes durable."]
  ]

  const current = zh ? routes[routeId].zh : routes[routeId].en

  return (
    <Shell lang={lang} page="sources">
      <main className="mx-auto max-w-[1400px] px-5 lg:px-8">
        <ChapterHeader
          index="03"
          eyebrow="SOURCE SPACE / AUTHORITY / RETENTION"
          title={zh ? "数据源与处理" : "Sources & processing"}
          description={zh
            ? "来源分类由信息责任决定。系统保留谁能支撑什么事实、变化有多快、材料是否需要固定、重新获取成本多高，再据此选择采集、留存与富化路径。"
            : "Source classes are defined by information responsibility. The system keeps authority, change rate, retention need and reacquisition cost explicit, then chooses acquisition, retention and enrichment paths accordingly."}
          meta={
            <div>
              <div className="font-mono text-[11px] font-semibold tracking-[.1em] text-slate-400">SOURCE INVENTORY</div>
              <div className="mt-4 grid grid-cols-3 border-y border-slate-200">
                <Metric value="8" label={zh?"来源类别":"classes"} className="py-4"/>
                <Metric value="99" label={zh?"来源条目":"records"} className="border-l border-slate-200 py-4 pl-4"/>
                <Metric value="63" label={zh?"固定来源":"fixed"} className="border-l border-slate-200 py-4 pl-4"/>
              </div>
              <a href={catalogHref} className="mt-3 flex items-center justify-between text-[12px] font-semibold text-slate-600 transition hover:text-slate-950">
                <span>{zh?"完整来源目录":"Full source catalog"}</span><ArrowRight className="size-3.5"/>
              </a>
            </div>
          }
        />

        <section className="py-16 lg:py-20">
          <SectionHeading
            index="03.1"
            eyebrow="SOURCE CLASSES"
            title={zh ? "八类来源，一套 provenance 规则" : "Eight source classes, one provenance model"}
            description={zh
              ? "provider 名字可以变化，信息责任不会。下面八类覆盖漏洞、代码、研究、厂商、独立安全研究、规范、资产与事件。"
              : "Provider names may change; information responsibility does not. The eight classes cover vulnerabilities, code, research, vendors, independent security research, standards, assets and incidents."}
          />

          <div className="mt-10 border-y border-slate-300 bg-white">
            {Array.from({length: Math.ceil(sources.length/2)}, (_,row)=>(
              <div key={row} className={"grid md:grid-cols-2 " + (row?"border-t border-slate-200":"")}>
                {sources.slice(row*2,row*2+2).map((s,i)=>{
                  const Icon=s.icon
                  const copy=zh?s.zh:s.en
                  return (
                    <div key={s.id} className={"grid min-h-[150px] grid-cols-[44px_minmax(0,1fr)] gap-4 p-5 lg:p-6 " + (i?"md:border-l md:border-slate-200":"")}>
                      <div><span className="font-mono text-[11px] text-blue-600">{s.no}</span><Icon className="mt-5 size-4 text-slate-300"/></div>
                      <div>
                        <h3 className="text-[15px] font-semibold text-slate-900">{copy[0]}</h3>
                        <p className="mt-2 text-[13px] leading-6 text-slate-500">{copy[1]}</p>
                        <div className="mt-4 font-mono text-[11px] leading-5 text-slate-400">{copy[2]}</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-slate-300 py-16 lg:py-20">
          <SectionHeading
            index="03.2"
            eyebrow="PROCESSING ROUTES"
            title={zh ? "处理路径跟随来源生命周期" : "Processing follows source lifecycle"}
            description={zh
              ? "共享底层采集与留存基础设施，路径层保留各类来源的刷新、revision、关系与长期状态语义。"
              : "Sources share acquisition and retention infrastructure while route semantics preserve refresh, revision, relations and durable state."}
          />

          <div className="mt-10 grid border-y border-slate-300 bg-white lg:grid-cols-[260px_minmax(0,1fr)]">
            <div className="border-b border-slate-200 lg:border-b-0 lg:border-r">
              {[
                ["vuln",zh?"漏洞更新":"Vulnerability"],
                ["dev",zh?"开发索引":"Development"],
                ["corpus",zh?"研究与规范":"Corpus"],
                ["incident",zh?"安全事件":"Incident"]
              ].map(([id,label],i)=>(
                <button
                  key={id}
                  type="button"
                  aria-selected={routeId===id}
                  onClick={()=>setRouteId(id)}
                  className={cn(
                    "flex w-full items-center justify-between px-5 py-4 text-left text-[13px] font-semibold transition",
                    i?"border-t border-slate-200":"",
                    routeId===id?"bg-slate-950 text-white":"text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                  )}
                >
                  <span>{label}</span><span className={cn("font-mono text-[11px]",routeId===id?"text-blue-300":"text-slate-300")}>0{i+1}</span>
                </button>
              ))}
            </div>
            <div className="grid lg:grid-cols-[minmax(0,.72fr)_minmax(0,1.28fr)]">
              <div className="bg-[#0a0f18] p-6 text-white lg:p-8">
                <div className="font-mono text-[11px] tracking-[.1em] text-blue-400">{routeId.toUpperCase()} ROUTE</div>
                <h3 className="mt-4 text-2xl font-semibold tracking-[-.04em]">{current[0]}</h3>
                <p className="mt-2 text-[12px] text-slate-400">{current[1]}</p>
                <div className="mt-10 text-[12px] leading-6 text-blue-300">{current[3]}</div>
              </div>
              <div className="p-6 lg:p-8">
                <p className="max-w-2xl text-[15px] leading-8 text-slate-600">{current[2]}</p>
                <div className="mt-8 grid sm:grid-cols-2">
                  {ownership.map(([Icon,title,desc],i)=>(
                    <div key={title} className={"grid grid-cols-[24px_minmax(0,1fr)] gap-3 py-3 " + (i>1?"border-t border-slate-200":"") + (i%2?"sm:border-l sm:border-slate-200 sm:pl-4":"")}>
                      <Icon className="mt-0.5 size-3.5 text-slate-300"/>
                      <div><div className="text-[13px] font-semibold text-slate-800">{title}</div><div className="mt-1 text-[12px] leading-5 text-slate-500">{desc}</div></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Shell>
  )
}
