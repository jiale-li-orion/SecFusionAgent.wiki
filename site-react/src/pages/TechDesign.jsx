import { useState } from "react"
import { Database, Network, SearchCheck, Workflow } from "lucide-react"
import { Shell } from "../components/Shell"
import { DarkSurface, PageHeader } from "../components/ui"
import { cn } from "../lib"

export function TechDesign({ lang }) {
  const zh = lang === "zh"
  const [view,setView] = useState("agent")
  const previewPrefix = window.location.pathname.includes("/next/") ? "../" : ""
  const suffix = zh ? "zh" : "en"
  const frame = view === "data"
    ? previewPrefix + "diagrams/tech-design." + suffix + ".html?v=20260928a"
    : previewPrefix + "diagrams/tech-design-lower." + suffix + ".html?v=20260928a"

  const planes = zh ? [
    ["M1–M3","数据平面","采集、证据、版本、知识与富化。",Database],
    ["M4","查询与感知","围绕问题路由 exact / structured / lexical / dense / graph / evidence。",SearchCheck],
    ["M5","调查执行","围绕 EvidenceNeed 补证、委派能力并维护同一调查状态。",Workflow],
    ["M6+","研判与评测","带引用输出、continuation、回归与 benchmark。",Network]
  ] : [
    ["M1–M3","Data plane","Acquisition, evidence, revisions, knowledge and enrichment.",Database],
    ["M4","Query & perception","Route exact / structured / lexical / dense / graph / evidence around questions.",SearchCheck],
    ["M5","Investigation execution","Fill EvidenceNeed items, delegate capabilities and maintain one investigation state.",Workflow],
    ["M6+","Decision & evaluation","Cited output, continuation, regression and benchmarks.",Network]
  ]

  const aside = (
    <DarkSurface>
      <div className="border-b border-white/10 px-4 py-3">
        <div className="font-mono text-[9px] font-semibold tracking-[.12em] text-blue-400">SYSTEM PLANES</div>
      </div>
      <div className="grid grid-cols-2">
      {planes.map(([m,title,desc,Icon],i)=>(
        <div key={m} className={"min-h-[118px] p-4 " + (i%2 ? "border-l border-white/10" : "") + (i>1 ? "border-t border-white/10" : "")}>
          <div className="flex items-center justify-between"><span className="font-mono text-[9px] text-blue-400">{m}</span><Icon className="size-4 text-slate-600"/></div>
          <div className="mt-3 text-[11px] font-semibold text-slate-200">{title}</div>
          <p className="mt-1.5 text-[10px] leading-4 text-slate-500">{desc}</p>
        </div>
      ))}
      </div>
    </DarkSurface>
  )

  return (
    <Shell lang={lang} page="tech">
      <main className="mx-auto max-w-[1400px] px-5 pt-14 lg:px-8 lg:pt-18">
        <PageHeader
          eyebrow="TECHNICAL DESIGN / SYSTEM OWNERSHIP"
          title={zh ? "数据、感知与 Agent 执行平面" : "Data, perception & Agent execution"}
          description={zh ? "按状态 owner 拆开数据处理、查询感知、调查执行和评测。底层读能力可以复用，策略、证据责任和状态更新路径保持分离。" : "Separate data processing, query/perception, investigation execution and evaluation by state ownership. Low-level reads may be shared while policy, evidence responsibility and state updates remain distinct."}
          aside={aside}
        />

        <section className="mt-10 border border-slate-300 bg-white">
          <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="font-mono text-[9px] font-semibold tracking-[.12em] text-blue-600">ARCHITECTURE VIEW</div>
              <div className="mt-1 text-[13px] font-semibold text-slate-900">{view==="data" ? (zh?"数据平面":"Data plane") : (zh?"Agent 执行平面":"Agent execution plane")}</div>
            </div>
            <div className="inline-flex border border-slate-300 bg-white p-0.5">
              <button onClick={()=>setView("data")} className={cn("px-4 py-2 text-[10px] font-semibold transition",view==="data"?"bg-slate-950 text-white":"text-slate-500 hover:bg-slate-100 hover:text-slate-900")}>01 / DATA PLANE</button>
              <button onClick={()=>setView("agent")} className={cn("px-4 py-2 text-[10px] font-semibold transition",view==="agent"?"bg-slate-950 text-white":"text-slate-500 hover:bg-slate-100 hover:text-slate-900")}>02 / AGENT PLANE</button>
            </div>
          </div>
          <iframe key={frame} title={zh ? "技术设计视图" : "Technical design view"} src={frame} className="block h-[980px] w-full border-0 bg-white" />
        </section>
      </main>
    </Shell>
  )
}
