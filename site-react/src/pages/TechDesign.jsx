import { useState } from "react"
import { Database, Network, SearchCheck, Workflow } from "lucide-react"
import { Shell } from "../components/Shell"
import { ChapterHeader, SectionHeading } from "../components/ui"
import { cn } from "../lib"

export function TechDesign({ lang }) {
  const zh = lang === "zh"
  const [view,setView] = useState("agent")
  const previewPrefix = window.location.pathname.includes("/next/") ? "../" : ""
  const suffix = zh ? "zh" : "en"
  const frame = view === "data"
    ? previewPrefix + "diagrams/tech-design." + suffix + ".html?v=20260929a"
    : previewPrefix + "diagrams/tech-design-lower." + suffix + ".html?v=20260929a"

  const planes = zh ? [
    ["M1–M3","数据平面","采集、证据、版本、知识与富化。",Database],
    ["M4","查询与感知","问题构造与 exact / structured / lexical / dense / graph / evidence 路由。",SearchCheck],
    ["M5","调查执行","围绕 EvidenceNeed 补证、委派能力并维护同一调查状态。",Workflow],
    ["M6+","研判与评测","带引用输出、continuation、回归与 benchmark。",Network]
  ] : [
    ["M1–M3","Data plane","Acquisition, evidence, revisions, knowledge and enrichment.",Database],
    ["M4","Query & perception","Question construction and exact / structured / lexical / dense / graph / evidence routing.",SearchCheck],
    ["M5","Investigation execution","Fill EvidenceNeed items, delegate capabilities and maintain one investigation state.",Workflow],
    ["M6+","Decision & evaluation","Cited output, continuation, regression and benchmarks.",Network]
  ]

  return (
    <Shell lang={lang} page="tech">
      <main className="mx-auto max-w-[1400px] px-5 lg:px-8">
        <ChapterHeader
          index="02"
          eyebrow="TECHNICAL DESIGN / STATE OWNERSHIP"
          title={zh ? "数据、感知与 Agent 执行平面" : "Data, perception & Agent execution"}
          description={zh
            ? "架构围绕状态 ownership 拆开：数据层固定外部事实，查询层构造可用上下文，Agent 层围绕缺口推进调查，评测层冻结可复现证据。共享的是读能力，不混合策略责任。"
            : "Architecture is separated by state ownership: the data plane fixes external facts, query builds usable context, Agent execution advances explicit evidence gaps, and evaluation freezes reproducible evidence. Read capabilities may be shared; policy responsibility is not."}
          meta={
            <div>
              <div className="font-mono text-[11px] font-semibold tracking-[.1em] text-slate-400">OWNERSHIP MAP</div>
              <div className="mt-3">
                {planes.map(([m,title,desc],i)=>(
                  <div key={m} className={"py-2.5 " + (i?"border-t border-slate-200":"")}>
                    <div className="flex items-center gap-3"><span className="w-10 font-mono text-[11px] text-blue-600">{m}</span><span className="text-[13px] font-semibold text-slate-800">{title}</span></div>
                    <div className="mt-1.5 pl-[52px] text-[12px] leading-5 text-slate-500">{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          }
        />

        <section className="py-16 lg:py-20">
          <SectionHeading
            index="02.1"
            eyebrow="ARCHITECTURE"
            title={view==="data" ? (zh?"数据平面：从外部世界形成可追溯知识":"Data plane: external world to traceable knowledge") : (zh?"Agent 平面：从问题感知推进调查":"Agent plane: perception to investigation")}
            description={zh
              ? "两张图共用一套对象与协议。切换查看上游 Evidence / Knowledge 与下游 Context / Agent / Decision 的 ownership。"
              : "Both views share one object and protocol model. Switch between upstream Evidence / Knowledge and downstream Context / Agent / Decision ownership."}
          />

          <div className="mt-10 border-y border-slate-300 bg-white">
            <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="font-mono text-[11px] tracking-[.08em] text-blue-600">LIVE ARCHITECTURE VIEW</div>
              <div className="inline-flex border border-slate-300 bg-white p-0.5">
                <button onClick={()=>setView("data")} className={cn("px-4 py-2 text-[12px] font-semibold transition",view==="data"?"bg-slate-950 text-white":"text-slate-500 hover:bg-slate-100 hover:text-slate-900")}>01 / DATA PLANE</button>
                <button onClick={()=>setView("agent")} className={cn("px-4 py-2 text-[12px] font-semibold transition",view==="agent"?"bg-slate-950 text-white":"text-slate-500 hover:bg-slate-100 hover:text-slate-900")}>02 / AGENT PLANE</button>
              </div>
            </div>
            <iframe key={frame} title={zh ? "技术设计视图" : "Technical design view"} src={frame} className="block h-[980px] w-full border-0 bg-white" />
          </div>
        </section>

        <section className="border-t border-slate-300 pb-6 pt-10">
          <div className="grid border-y border-slate-300 bg-white sm:grid-cols-2 lg:grid-cols-4">
            {planes.map(([m,title,desc,Icon],i)=>(
              <div key={m} className={"min-h-[165px] p-5 " + (i?"sm:border-l sm:border-slate-200":"")}>
                <div className="flex items-center justify-between"><span className="font-mono text-[11px] text-blue-600">{m}</span><Icon className="size-4 text-slate-300"/></div>
                <div className="mt-6 text-[14px] font-semibold text-slate-900">{title}</div>
                <p className="mt-2 text-[12px] leading-6 text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </Shell>
  )
}
