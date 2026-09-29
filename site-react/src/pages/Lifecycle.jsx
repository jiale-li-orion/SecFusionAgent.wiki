import { useState } from "react"
import { CircleCheck, CircleDashed, GitBranch, Search } from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, ChapterHeader, Metric, SectionHeading } from "../components/ui"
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
  const caseIndex=caseData.order.indexOf(caseId)+1

  return (
    <Shell lang={lang} page="lifecycle">
      <main className="mx-auto max-w-[1400px] px-5 lg:px-8">
        <ChapterHeader
          index="04"
          eyebrow="INVESTIGATION / REPLAYABLE STATE"
          title={zh?"调查工作台":"Investigation workbench"}
          description={zh
            ? "8 个真实 Case 共用一套状态模型。切换 Case 与 stage，查看监测、证据固定、富化、上下文、Agent 补证、研判和持续更新如何作用于同一调查状态。"
            : "Eight real cases share one state model. Switch Case and stage to inspect how monitoring, evidence fixation, enrichment, context, Agent evidence gathering, decision and continuous update act on the same investigation state."}
          meta={
            <div>
              <div className="font-mono text-[11px] font-semibold tracking-[.1em] text-slate-400">WORKBENCH SCOPE</div>
              <div className="mt-4 grid grid-cols-3 border-y border-slate-200">
                <Metric value="8" label={zh?"真实案例":"cases"} className="py-4"/>
                <Metric value="7" label={zh?"处理阶段":"stages"} className="border-l border-slate-200 py-4 pl-4"/>
                <Metric value="1" label={zh?"共享状态模型":"state model"} className="border-l border-slate-200 py-4 pl-4"/>
              </div>
              <div className="mt-3 font-mono text-[11px] leading-5 text-slate-400">revisioned / cited / continuation-ready</div>
            </div>
          }
        />

        <section className="py-16 lg:py-20">
          <SectionHeading
            index="04.1"
            eyebrow="LIVE INVESTIGATION"
            title={zh ? "Case × stage，不再拆成演示页" : "Case × stage as one investigation surface"}
            description={zh
              ? "左侧选择真实 Case，上方切换状态阶段；中间展示当前语义，右侧只展示进入这条调查状态的 evidence trace。"
              : "Choose a real Case on the left and switch state stage above. The center shows current semantics while the right side contains only the evidence trace entering that investigation state."}
          />

          <div className="mt-10 min-w-0 overflow-hidden border-y border-slate-300 bg-white">
            <div className="grid min-w-0 lg:grid-cols-[250px_minmax(0,1fr)]">
              <aside className="min-w-0 border-b border-slate-200 bg-[#0a0f18] text-white lg:border-b-0 lg:border-r lg:border-slate-800">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
                  <div>
                    <div className="font-mono text-[11px] tracking-[.09em] text-blue-400">CASE INDEX</div>
                    <div className="mt-1 text-[13px] font-semibold text-slate-200">{zh?"真实调查样本":"Real investigation cases"}</div>
                  </div>
                  <Search className="size-3.5 text-slate-600"/>
                </div>
                <div className="flex w-full max-w-full overflow-x-auto lg:block lg:h-[680px] lg:overflow-y-auto">
                  {caseData.order.map((id,i)=>{
                    const c=corpus[id]
                    const selected=id===caseId
                    return (
                      <button
                        onClick={()=>setCaseId(id)}
                        key={id}
                        className={cn(
                          "min-w-[220px] border-r border-white/10 px-4 py-3.5 text-left transition lg:min-w-0 lg:w-full lg:border-b lg:border-r-0",
                          selected ? "bg-white/[.09]" : "hover:bg-white/[.04]"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <span className={cn("mt-0.5 font-mono text-[11px]",selected?"text-blue-400":"text-slate-700")}>0{i+1}</span>
                          <div className="min-w-0">
                            <div className={cn("line-clamp-2 text-[12px] font-semibold leading-5",selected?"text-white":"text-slate-400")}>{c.title}</div>
                            <div className="mt-1.5 line-clamp-1 font-mono text-[11px] text-slate-600">{c.sampleKind} · {c.status}</div>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </aside>

              <div className="min-w-0">
                <div className="border-b border-slate-200 px-5 py-4 lg:px-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div className="min-w-0">
                      <div className="font-mono text-[11px] tracking-[.08em] text-blue-600">CASE {String(caseIndex).padStart(2,"0")} / {selectedCase.sampleKind}</div>
                      <h2 className="mt-1.5 max-w-4xl text-xl font-semibold leading-tight tracking-[-.03em] text-slate-950">{selectedCase.title}</h2>
                    </div>
                    {caseId==="huggingface-agent-intrusion" ? (
                      <div className="flex shrink-0 gap-6">
                        {hfCase.metrics.slice(0,2).map(([v,z,e])=><Metric key={v} value={v} label={zh?z:e}/>)}
                      </div>
                    ) : (
                      <div className="max-w-sm text-[12px] leading-6 text-slate-500">{selectedCase.summary}</div>
                    )}
                  </div>
                </div>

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
                            "relative flex-1 border-r border-slate-200 px-3 py-3 text-left transition last:border-r-0",
                            current ? "bg-slate-950 text-white" : "bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={cn("font-mono text-[11px]",current?"text-blue-300":"text-slate-400")}>{s.no}</span>
                            <Icon className={cn("size-3",current?"text-blue-300":"text-slate-300")}/>
                          </div>
                          <div className="mt-2 text-[12px] font-semibold">{zh?s.zh[0]:s.en[0]}</div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid min-w-0 xl:grid-cols-[minmax(0,1.18fr)_minmax(320px,.82fr)]">
                  <div className="min-w-0 p-6 lg:p-8">
                    <div className="font-mono text-[11px] tracking-[.08em] text-blue-600">STAGE {active.no}</div>
                    <h3 className="mt-2 text-[clamp(1.8rem,3vw,2.8rem)] font-semibold leading-[1] tracking-[-.045em] text-slate-950">{selectedStage.title}</h3>
                    <p className="mt-5 max-w-3xl text-[15px] leading-8 text-slate-600">{selectedStage.description}</p>

                    <div className="mt-8 border-y border-slate-200">
                      <div className="grid gap-3 py-4 sm:grid-cols-[150px_minmax(0,1fr)]">
                        <div className="flex items-center gap-2 text-[12px] font-semibold text-emerald-700"><CircleCheck className="size-4"/>{zh?"当前状态":"CURRENT STATE"}</div>
                        <p className="text-[13px] leading-6 text-slate-600">{currentState}</p>
                      </div>
                      <div className="grid gap-3 border-t border-slate-200 py-4 sm:grid-cols-[150px_minmax(0,1fr)]">
                        <div className="flex items-center gap-2 text-[12px] font-semibold text-amber-700"><CircleDashed className="size-4"/>EVIDENCE NEED</div>
                        <p className="text-[13px] leading-6 text-slate-600">{evidenceNeed}</p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2">
                      <Badge tone="green">confirmed</Badge>
                      <Badge tone="blue">related</Badge>
                      <Badge tone="cyan">context-only</Badge>
                      <Badge tone="slate">mechanism</Badge>
                      <Badge tone="amber">unresolved</Badge>
                    </div>
                  </div>

                  <div className="min-w-0 border-t border-slate-800 bg-[#0a0f18] text-white xl:border-l xl:border-t-0">
                    <div className="border-b border-white/10 px-5 py-4">
                      <div className="font-mono text-[11px] tracking-[.09em] text-blue-400">EVIDENCE TRACE</div>
                      <div className="mt-1.5 text-[13px] font-semibold text-slate-200">{zh?"进入当前 Case 的来源事实":"Source facts entering the current Case"}</div>
                    </div>
                    <div className="px-5">
                      {evidenceRows.map(([name,detail],i)=>{
                        const state=i<2?"confirmed":i<4?"related":i===4?"context-only":"mechanism"
                        const dot=state==="confirmed"?"bg-emerald-400":state==="related"?"bg-blue-400":state==="mechanism"?"bg-violet-400":"bg-slate-500"
                        return (
                          <div key={name} className="grid grid-cols-[10px_minmax(0,1fr)] gap-3 border-b border-white/10 py-3.5 last:border-b-0">
                            <span className={"mt-1 size-1.5 " + dot}/>
                            <div className="min-w-0">
                              <div className="truncate text-[12px] font-medium text-slate-200">{name}</div>
                              <div className="mt-1.5 line-clamp-2 text-[11px] leading-5 text-slate-500">{detail}</div>
                              <div className="mt-1.5 font-mono text-[11px] uppercase tracking-[.04em] text-slate-600">{state}</div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    <div className="border-t border-white/10 px-5 py-4">
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-blue-300"><GitBranch className="size-3.5"/> EvidenceNeed → continuation</div>
                      <p className="mt-2 text-[11px] leading-5 text-slate-500">{zh?"缺少直接证据时保持 unresolved；时间接近和机制相似不会自动升级关系。":"Without direct evidence, the relation stays unresolved; temporal proximity and mechanism similarity do not upgrade it."}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Shell>
  )
}
