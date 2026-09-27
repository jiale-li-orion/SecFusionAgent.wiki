import { useState } from "react"
import { Boxes, Database, Network, SearchCheck, Workflow } from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, Surface } from "../components/ui"
import { cn } from "../lib"

export function TechDesign({ lang }) {
  const zh = lang === "zh"
  const [view,setView] = useState("agent")
  const previewPrefix = window.location.pathname.includes("/next/") ? "../" : ""
  const suffix = zh ? "zh" : "en"
  const frame = view === "data"
    ? previewPrefix + "diagrams/tech-design." + suffix + ".html?v=20260927e"
    : previewPrefix + "diagrams/tech-design-lower." + suffix + ".html?v=20260927e"

  const planes = zh ? [
    ["DATA","数据平面","M1–M3","采集、证据、版本、知识与富化。",Database],
    ["QUERY","查询与感知","M4","从问题构造到 exact / structured / lexical / dense / graph / evidence 路由。",SearchCheck],
    ["AGENT","调查执行","M5","围绕 EvidenceNeed 补证、委派能力并维护调查状态。",Workflow],
    ["EVAL","研判与评测","M6","带引用输出、continuation、回归与 benchmark。",Network]
  ] : [
    ["DATA","Data plane","M1–M3","Acquisition, evidence, revisions, knowledge and enrichment.",Database],
    ["QUERY","Query & perception","M4","Question construction and exact / structured / lexical / dense / graph / evidence routing.",SearchCheck],
    ["AGENT","Investigation execution","M5","Fill EvidenceNeed items, delegate capabilities and maintain case state.",Workflow],
    ["EVAL","Decision & evaluation","M6","Cited outputs, continuation, regression and benchmarks.",Network]
  ]

  return (
    <Shell lang={lang} page="tech">
      <main className="mx-auto max-w-[1320px] px-5 pt-10 lg:px-8 lg:pt-14">
        <section className="grid gap-5 lg:grid-cols-[.78fr_1.22fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 lg:p-9">
            <div className="text-[10px] font-semibold tracking-[.12em] text-blue-600">TECHNICAL DESIGN / SYSTEM PLANES</div>
            <h1 className="mt-4 text-5xl font-semibold leading-[.92] tracking-[-.065em] lg:text-6xl">
              {zh ? "数据平面与 Agent 执行平面" : "Data plane & Agent execution plane"}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-500">
              {zh ? "技术设计按数据、查询感知、调查执行和评测四个平面拆开 ownership；低层读能力可以共享，但策略、状态和证据责任不混在一起。" : "Technical design separates ownership across data, query/perception, investigation execution and evaluation. Low-level read capabilities may be shared; policy, state and evidence responsibility are not."}
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <Badge tone="blue">data</Badge><Badge tone="cyan">query</Badge><Badge tone="green">agent</Badge><Badge tone="slate">eval</Badge>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {planes.map(([k,t,m,d,Icon])=>(
              <Surface key={k} interactive className="p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-blue-600">{k}</span>
                  <span className="grid size-9 place-items-center rounded-lg bg-slate-100 text-slate-600"><Icon className="size-4"/></span>
                </div>
                <div className="mt-5 flex items-center gap-2"><h2 className="text-sm font-semibold">{t}</h2><span className="font-mono text-[9px] text-slate-400">{m}</span></div>
                <p className="mt-2 text-xs leading-5 text-slate-500">{d}</p>
              </Surface>
            ))}
          </div>
        </section>

        <section className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,.07)]">
          <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="text-[10px] font-semibold tracking-[.1em] text-slate-400">ARCHITECTURE VIEW</div>
              <div className="mt-1 text-sm font-semibold">{view==="data" ? (zh?"数据平面":"Data plane") : (zh?"Agent 执行平面":"Agent execution plane")}</div>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
              <button onClick={()=>setView("data")} className={cn("rounded-md px-4 py-2 text-xs font-semibold transition",view==="data"?"bg-white text-slate-950 shadow-sm":"text-slate-500 hover:text-slate-900")}>
                01 / DATA PLANE
              </button>
              <button onClick={()=>setView("agent")} className={cn("rounded-md px-4 py-2 text-xs font-semibold transition",view==="agent"?"bg-white text-slate-950 shadow-sm":"text-slate-500 hover:text-slate-900")}>
                02 / AGENT PLANE
              </button>
            </div>
          </div>
          <iframe key={frame} title={zh ? "技术设计视图" : "Technical design view"} src={frame} className="block h-[980px] w-full border-0 bg-white" />
        </section>
      </main>
    </Shell>
  )
}
