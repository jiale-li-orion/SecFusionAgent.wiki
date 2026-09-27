import { useState } from "react"
import { CircleCheck, CircleDashed, GitBranch, Search, ShieldAlert } from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, DarkSurface, Metric, ScrollArea, Surface } from "../components/ui"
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

  return (
    <Shell lang={lang} page="lifecycle">
      <main className="mx-auto max-w-[1320px] px-5 pt-10 lg:px-8 lg:pt-14">
        <section className="grid gap-5 lg:grid-cols-[1.05fr_.95fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 lg:p-9">
            <div className="text-[10px] font-semibold tracking-[.12em] text-blue-600">REAL CASES · REPLAYABLE STATE</div>
            <h1 className="mt-4 max-w-[720px] text-5xl font-semibold leading-[.92] tracking-[-.065em] lg:text-6xl">{zh?"完整情报处理链":"End-to-end intelligence lifecycle"}</h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-500">{zh?"8 个真实案例沿同一条情报链展开：监测、证据固定、富化关联、调查上下文、Agent 补证、研判与持续更新。":"Eight real cases traverse monitoring, evidence fixation, enrichment, investigation context, agent evidence gathering, decision and continuous update."}</p>
            <div className="mt-7 flex flex-wrap gap-2">
              <Badge tone="blue">8 cases</Badge><Badge tone="green">7 stages</Badge><Badge tone="slate">revisioned</Badge><Badge tone="slate">cited</Badge>
            </div>
          </div>

          <DarkSurface className="min-h-[330px]">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-semibold tracking-[.12em] text-sky-300">FLAGSHIP DOSSIER</div>
                  <h2 className="mt-2 text-xl font-semibold">OpenAI × Hugging Face</h2>
                </div>
                <Badge tone="dark"><span className="mr-1.5 inline-block size-1.5 rounded-full bg-emerald-400"/>active</Badge>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[.08] bg-white/[.08]">
                {hfCase.metrics.map(([v,z,e])=><div key={v} className="bg-[#0e1727] p-4"><Metric dark value={v} label={zh?z:e}/></div>)}
              </div>
              <div className="mt-5 flex items-center gap-2 text-[11px] text-slate-400">
                <ShieldAlert className="size-4 text-rose-300"/>
                {zh?"一手主链与关联上下文分层保存":"Primary chain and related context remain separated"}
              </div>
            </div>
          </DarkSurface>
        </section>

        <section className="mt-16 grid min-w-0 gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
          <Surface className="h-[720px] min-w-0 w-full p-3">
            <div className="flex items-center justify-between px-3 py-2">
              <div>
                <div className="text-[10px] font-semibold tracking-[.1em] text-slate-400">CASE INDEX</div>
                <div className="mt-1 text-sm font-semibold">{zh?"真实案例":"Real cases"}</div>
              </div>
              <Search className="size-4 text-slate-400"/>
            </div>
            <ScrollArea className="mt-2 h-[640px]">
              <div className="space-y-1 pr-2">
                {caseData.order.map((id,i)=>{
                  const c=corpus[id]
                  const selected=id===caseId
                  return (
                  <button onClick={()=>setCaseId(id)} key={id} className={cn("w-full rounded-lg border p-3 text-left transition",selected?"border-blue-200 bg-blue-50 shadow-sm":"border-transparent hover:bg-slate-50")}>
                    <div className="flex items-center gap-2">
                      <span className={cn("font-mono text-[10px]",selected?"text-blue-600":"text-slate-400")}>0{i+1}</span>
                      <span className="line-clamp-1 text-xs font-semibold text-slate-800">{c.title}</span>
                    </div>
                    <div className="mt-1.5 line-clamp-1 pl-6 text-[10px] text-slate-400">{c.sampleKind} · {c.status}</div>
                  </button>
                  )
                })}
              </div>
            </ScrollArea>
          </Surface>

          <div className="min-w-0 space-y-4">
            <Surface className="min-w-0 p-4">
              <div className="min-w-0 max-w-full overflow-x-auto">
                <div className="flex min-w-[720px] gap-1">
                  {stages.map((s)=>{
                    const Icon=s.icon
                    const current=s.id===stage
                    return (
                      <button onClick={()=>setStage(s.id)} key={s.id} className={cn("group flex-1 rounded-lg border px-3 py-3 text-left transition",current?"border-blue-200 bg-blue-50 shadow-sm":"border-transparent hover:bg-slate-50")}>
                        <div className="flex items-center justify-between">
                          <span className={cn("font-mono text-[10px]",current?"text-blue-600":"text-slate-400")}>{s.no}</span>
                          <Icon className={cn("size-3.5",current?"text-blue-600":"text-slate-300")}/>
                        </div>
                        <div className={cn("mt-3 text-[11px] font-semibold",current?"text-slate-950":"text-slate-600")}>{zh?s.zh[0]:s.en[0]}</div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </Surface>

            <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)]">
              <Surface className="min-w-0 min-h-[520px] p-6 sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-600"><active.icon className="size-5"/></span>
                  <div>
                    <div className="font-mono text-[10px] text-blue-600">{selectedCase.sampleKind} · STAGE {active.no}</div>
                    <h2 className="mt-1 text-3xl font-semibold tracking-[-.05em]">{selectedStage.title}</h2>
                  </div>
                </div>
                <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="text-[10px] font-semibold tracking-[.08em] text-slate-400">CASE</div>
                  <div className="mt-1 text-sm font-semibold text-slate-800">{selectedCase.title}</div>
                </div>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600">{selectedStage.description}</p>

                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[.08em] text-emerald-700"><CircleCheck className="size-4"/>{zh?"当前状态":"CURRENT STATE"}</div>
                    <p className="mt-3 text-xs leading-6 text-emerald-950/75">{currentState}</p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                    <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[.08em] text-amber-700"><CircleDashed className="size-4"/>EVIDENCE NEED</div>
                    <p className="mt-3 text-xs leading-6 text-amber-950/75">{evidenceNeed}</p>
                  </div>
                </div>

                <div className="mt-8 border-t border-slate-200 pt-5">
                  <div className="text-[10px] font-semibold tracking-[.10em] text-slate-400">{zh?"状态语义":"STATE SEMANTICS"}</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge tone="green">confirmed</Badge>
                    <Badge tone="blue">related</Badge>
                    <Badge tone="cyan">context-only</Badge>
                    <Badge tone="slate">mechanism</Badge>
                    <Badge tone="amber">unresolved</Badge>
                  </div>
                </div>
              </Surface>

              <DarkSurface className="min-w-0 min-h-[520px]">
                <div className="border-b border-white/[.08] px-5 py-4">
                  <div className="text-[10px] font-semibold tracking-[.12em] text-sky-300">INVESTIGATION REPLAY</div>
                  <div className="mt-1 text-sm font-semibold">{zh?"证据进入后，状态随之更新":"State changes as evidence arrives"}</div>
                </div>
                <div className="space-y-0 p-5">
                  {evidenceRows.map(([name,detail],i)=>{
                    const state=i<2?"confirmed":i<4?"related":i===4?"context-only":"mechanism"
                    return (
                    <div key={name} className="relative flex gap-3 pb-5 last:pb-0">
                      {i<evidenceRows.length-1?<span className="absolute left-[5px] top-4 h-full w-px bg-white/[.08]"/>:null}
                      <span className={cn("relative mt-1 size-[11px] shrink-0 rounded-full border-2 border-[#0b1020]",state==="confirmed"?"bg-emerald-400":state==="related"?"bg-sky-400":state==="mechanism"?"bg-violet-400":"bg-slate-500")}/>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-medium text-slate-200">{name}</span>
                          <span className="font-mono text-[9px] text-slate-600">0{i+1}</span>
                        </div>
                        <div className="mt-1 line-clamp-2 text-[10px] leading-4 text-slate-500">{detail}</div>
                        <div className="mt-1 font-mono text-[9px] text-slate-600">{state}</div>
                      </div>
                    </div>
                    )
                  })}
                </div>
                <div className="mx-5 mb-5 rounded-lg border border-sky-300/15 bg-sky-300/[.05] p-3">
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-sky-300"><GitBranch className="size-3.5"/> EvidenceNeed → continuation</div>
                  <p className="mt-2 text-[11px] leading-5 text-slate-500">{zh?"找不到直接证据时关系保持 unresolved；时间接近、机制相似都不会自动升级。" : "Without direct evidence, the relation stays unresolved; temporal proximity and mechanism similarity do not upgrade it."}</p>
                </div>
              </DarkSurface>
            </div>
          </div>
        </section>
      </main>
    </Shell>
  )
}
