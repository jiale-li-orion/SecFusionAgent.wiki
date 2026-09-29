import { useState } from "react"
import { CircleCheck, CircleDashed, GitBranch, Search, ShieldAlert } from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, DarkSurface, Metric, PageHeader } from "../components/ui"
import { hfCase, stages } from "../data"
import { cn } from "../lib"
import caseData from "../cases.generated.json"

export function Lifecycle({ lang }) {
  const zh=lang==="zh"
  const [stage,setStage]=useState("context")
  const [caseId,setCaseId]=useState("huggingface-agent-intrusion")
  const active=stages.find((x)=>x.id===stage) || stages[0]
  const corpus=zh?caseData.zh:caseData.en
  const selectedCase=corpus[caseId] || corpus["huggingface-agent-intrusion"]
  const selectedStage=selectedCase.stages.find((x)=>x.id===stage) || selectedCase.stages[0]
  const currentState=selectedStage.details?.[0]?.[1] || selectedStage.output || selectedStage.description
  const evidenceNeed=selectedStage.questions?.[0] || selectedStage.failure
  const evidenceRows=(selectedCase.sourceFacts || []).slice(0,6)

  const aside = (
    <DarkSurface>
      <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
        <div>
          <div className="font-mono text-[9px] tracking-[.13em] text-blue-400">FLAGSHIP DOSSIER</div>
          <div className="mt-1.5 text-[13px] font-semibold text-white">OpenAI × Hugging Face</div>
        </div>
        <span className="flex items-center gap-1.5 font-mono text-[9px] text-emerald-400"><span className="size-1.5 bg-emerald-400"/> ACTIVE</span>
      </div>
      <div className="grid grid-cols-2">
        {hfCase.metrics.slice(0,4).map(([v,z,e],i)=>
          <Metric key={v} dark value={v} label={zh?z:e} className={"p-4 " + (i%2 ? "border-l border-white/10" : "") + (i>1 ? "border-t border-white/10" : "")}/>
        )}
      </div>
      <div className="flex items-center gap-2 border-t border-white/10 px-5 py-3 text-[10px] text-slate-500">
        <ShieldAlert className="size-3.5 text-rose-400"/>
        {zh?"一手主链、关联上下文与机制材料分层保存":"Primary chain, related context and mechanism material stay separated"}
      </div>
    </DarkSurface>
  )

  return (
    <Shell lang={lang} page="lifecycle">
      <main className="mx-auto max-w-[1400px] px-5 pt-14 lg:px-8 lg:pt-18">
        <PageHeader
          eyebrow="INVESTIGATION WORKBENCH / REPLAYABLE STATE"
          title={zh?"完整情报处理链":"End-to-end intelligence lifecycle"}
          description={zh?"8 个真实案例沿同一状态模型展开：持续监测、证据固定、富化关联、调查上下文、Agent 补证、研判与持续更新。下面的工作台直接切换真实 Case 和 stage。":"Eight real cases traverse one state model: continuous monitoring, evidence fixation, enrichment, investigation context, Agent evidence gathering, decision and continuous update. The workbench below switches real cases and stages directly."}
          aside={aside}
        />

        <section className="mt-10 border border-slate-300 bg-white">
          <div className="grid min-w-0 lg:grid-cols-[280px_minmax(0,1fr)]">
            <aside className="border-b border-slate-200 lg:border-b-0 lg:border-r">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
                <div>
                  <div className="font-mono text-[9px] tracking-[.11em] text-blue-600">CASE INDEX</div>
                  <div className="mt-1 text-[12px] font-semibold text-slate-900">{zh?"真实案例":"Real cases"}</div>
                </div>
                <Search className="size-4 text-slate-400"/>
              </div>
              <div className="h-[660px] overflow-y-auto">
                <div>
                  {caseData.order.map((id,i)=>{
                    const c=corpus[id]
                    const selected=id===caseId
                    return (
                      <button
                        onClick={()=>setCaseId(id)}
                        key={id}
                        className={cn(
                          "w-full border-b border-slate-100 px-4 py-3.5 text-left transition",
                          selected ? "bg-blue-50" : "hover:bg-slate-50"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <span className={cn("mt-0.5 font-mono text-[9px]",selected?"text-blue-600":"text-slate-400")}>0{i+1}</span>
                          <div className="min-w-0">
                            <div className={cn("line-clamp-2 text-[11px] font-semibold leading-4",selected?"text-slate-950":"text-slate-700")}>{c.title}</div>
                            <div className="mt-1.5 line-clamp-1 font-mono text-[9px] text-slate-400">{c.sampleKind} · {c.status}</div>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </aside>

            <div className="min-w-0">
              <div className="overflow-x-auto border-b border-slate-200">
                <div className="flex min-w-[760px]">
                  {stages.map((s)=>{
                    const Icon=s.icon
                    const current=s.id===stage
                    return (
                      <button
                        onClick={()=>setStage(s.id)}
                        key={s.id}
                        className={cn(
                          "relative flex-1 border-r border-slate-200 px-3 py-3.5 text-left transition last:border-r-0",
                          current ? "bg-slate-950 text-white" : "bg-white text-slate-600 hover:bg-slate-50"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={cn("font-mono text-[9px]",current?"text-blue-300":"text-slate-400")}>{s.no}</span>
                          <Icon className={cn("size-3.5",current?"text-blue-300":"text-slate-300")}/>
                        </div>
                        <div className="mt-2 text-[10px] font-semibold">{zh?s.zh[0]:s.en[0]}</div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid min-w-0 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,.85fr)]">
                <div className="min-w-0 p-6 lg:p-8">
                  <div className="flex items-start gap-4">
                    <span className="grid size-9 shrink-0 place-items-center border border-blue-200 bg-blue-50 text-blue-600"><active.icon className="size-4"/></span>
                    <div className="min-w-0">
                      <div className="font-mono text-[9px] tracking-[.08em] text-blue-600">{selectedCase.sampleKind} / STAGE {active.no}</div>
                      <h2 className="mt-1.5 text-[28px] font-semibold leading-tight tracking-[-.04em] text-slate-950">{selectedStage.title}</h2>
                    </div>
                  </div>

                  <div className="mt-6 border-l-2 border-slate-950 pl-4">
                    <div className="font-mono text-[9px] tracking-[.09em] text-slate-400">CASE</div>
                    <div className="mt-1.5 text-[12px] font-semibold text-slate-800">{selectedCase.title}</div>
                  </div>
                  <p className="mt-6 max-w-3xl text-sm leading-7 text-slate-600">{selectedStage.description}</p>

                  <div className="mt-8 border-y border-slate-200">
                    <div className="grid gap-3 py-4 sm:grid-cols-[150px_minmax(0,1fr)]">
                      <div className="flex items-center gap-2 text-[10px] font-semibold text-emerald-700"><CircleCheck className="size-4"/>{zh?"当前状态":"CURRENT STATE"}</div>
                      <p className="text-[11px] leading-5 text-slate-600">{currentState}</p>
                    </div>
                    <div className="grid gap-3 border-t border-slate-200 py-4 sm:grid-cols-[150px_minmax(0,1fr)]">
                      <div className="flex items-center gap-2 text-[10px] font-semibold text-amber-700"><CircleDashed className="size-4"/>EVIDENCE NEED</div>
                      <p className="text-[11px] leading-5 text-slate-600">{evidenceNeed}</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="font-mono text-[9px] tracking-[.1em] text-slate-400">{zh?"状态语义":"STATE SEMANTICS"}</div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge tone="green">confirmed</Badge>
                      <Badge tone="blue">related</Badge>
                      <Badge tone="cyan">context-only</Badge>
                      <Badge tone="slate">mechanism</Badge>
                      <Badge tone="amber">unresolved</Badge>
                    </div>
                  </div>
                </div>

                <DarkSurface className="min-w-0 border-x-0 border-b-0 border-r-0 xl:border-l xl:border-t-0">
                  <div className="border-b border-white/10 px-5 py-4">
                    <div className="font-mono text-[9px] tracking-[.13em] text-blue-400">INVESTIGATION REPLAY</div>
                    <div className="mt-1.5 text-[12px] font-semibold text-white">{zh?"证据进入后，状态随之更新":"State changes as evidence arrives"}</div>
                  </div>
                  <div className="p-5">
                    {evidenceRows.map(([name,detail],i)=>{
                      const state=i<2?"confirmed":i<4?"related":i===4?"context-only":"mechanism"
                      const dot=state==="confirmed"?"bg-emerald-400":state==="related"?"bg-blue-400":state==="mechanism"?"bg-violet-400":"bg-slate-500"
                      return (
                        <div key={name} className="grid grid-cols-[12px_minmax(0,1fr)_24px] gap-3 border-b border-white/10 py-3 last:border-b-0">
                          <span className={"mt-1 size-2 " + dot}/>
                          <div className="min-w-0">
                            <div className="truncate text-[11px] font-medium text-slate-200">{name}</div>
                            <div className="mt-1 line-clamp-2 text-[10px] leading-4 text-slate-500">{detail}</div>
                            <div className="mt-1.5 font-mono text-[8px] uppercase tracking-[.05em] text-slate-600">{state}</div>
                          </div>
                          <span className="font-mono text-[8px] text-slate-700">0{i+1}</span>
                        </div>
                      )
                    })}
                  </div>
                  <div className="m-5 border border-blue-400/20 bg-blue-400/[.05] p-3">
                    <div className="flex items-center gap-2 text-[9px] font-semibold text-blue-300"><GitBranch className="size-3.5"/> EvidenceNeed → continuation</div>
                    <p className="mt-2 text-[10px] leading-5 text-slate-500">{zh?"缺少直接证据时关系保持 unresolved；时间接近和机制相似不会自动升级。":"Without direct evidence, the relation stays unresolved; temporal proximity and mechanism similarity do not upgrade it."}</p>
                  </div>
                </DarkSurface>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Shell>
  )
}
