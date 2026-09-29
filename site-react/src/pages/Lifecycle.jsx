import { useMemo, useState } from "react"
import { Shell } from "../components/Shell"
import { PageHeader, SectionHeading } from "../components/ui"
import { stages } from "../data"
import { cn } from "../lib"
import caseData from "../cases.generated.json"

export function Lifecycle({ lang }) {
  const zh = lang === "zh"
  const [stage, setStage] = useState("context")
  const [caseId, setCaseId] = useState("huggingface-agent-intrusion")
  const corpus = zh ? caseData.zh : caseData.en
  const selectedCase = corpus[caseId] || corpus["huggingface-agent-intrusion"]
  const selectedStage = selectedCase.stages.find((x) => x.id === stage) || selectedCase.stages[0]
  const currentState = selectedStage.details?.[0]?.[1] || selectedStage.output || selectedStage.description
  const evidenceNeed = selectedStage.questions?.[0] || selectedStage.failure
  const evidenceRows = (selectedCase.sourceFacts || []).slice(0, 8)

  const caseOptions = useMemo(() => caseData.order.map((id) => [id, corpus[id]?.title || id]), [corpus])

  return (
    <Shell lang={lang} page="lifecycle">
      <PageHeader
        title={zh ? "调查工作台" : "Investigation"}
        description={zh
          ? "选择一个真实 Case，再切换处理阶段。页面直接展示当前状态、EvidenceNeed、进入 Case 的来源事实和历史处理语义。"
          : "Choose a real Case and switch processing stages. The page shows current state, EvidenceNeed, source facts entering the Case and stage semantics."}
        aside={
          <div>
            <label htmlFor="case-select" className="block text-[14px] font-medium text-slate-500">{zh ? "当前 Case" : "Current Case"}</label>
            <select
              id="case-select"
              value={caseId}
              onChange={(event) => setCaseId(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-[15px] leading-6 text-slate-900 outline-none focus:border-blue-500"
            >
              {caseOptions.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
            </select>
          </div>
        }
      />

      <section className="mx-auto max-w-[1280px] px-5 py-14 lg:px-8 lg:py-16">
        <div className="border-b border-slate-200 pb-6">
          <div className="text-[14px] font-medium text-blue-700">{selectedCase.sampleKind}</div>
          <h2 className="mt-2 max-w-[1000px] text-[28px] font-semibold leading-tight tracking-[-.03em] text-slate-950">{selectedCase.title}</h2>
          {selectedCase.summary ? <p className="mt-3 max-w-[900px] text-[16px] leading-7 text-slate-600">{selectedCase.summary}</p> : null}
        </div>

        <div className="sf-scrollbar mt-6 overflow-x-auto border-b border-slate-200">
          <div className="flex min-w-[860px]">
            {stages.map((item) => {
              const active = item.id === stage
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStage(item.id)}
                  className={cn(
                    "flex-1 border-b-2 px-3 py-4 text-left text-[15px] font-medium transition",
                    active ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500 hover:text-slate-950"
                  )}
                >
                  <span className="mr-2 text-[14px] text-slate-400">{item.no}</span>
                  {zh ? item.zh[0] : item.en[0]}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(340px,.75fr)]">
          <div>
            <SectionHeading title={selectedStage.title} description={selectedStage.description} />

            <div className="mt-8 border-y border-slate-200">
              <div className="grid gap-3 py-5 sm:grid-cols-[150px_minmax(0,1fr)]">
                <div className="text-[15px] font-semibold text-slate-950">{zh ? "当前状态" : "Current state"}</div>
                <div className="text-[16px] leading-8 text-slate-600">{currentState}</div>
              </div>
              <div className="grid gap-3 border-t border-slate-200 py-5 sm:grid-cols-[150px_minmax(0,1fr)]">
                <div className="text-[15px] font-semibold text-slate-950">EvidenceNeed</div>
                <div className="text-[16px] leading-8 text-slate-600">{evidenceNeed}</div>
              </div>
              {selectedStage.output ? (
                <div className="grid gap-3 border-t border-slate-200 py-5 sm:grid-cols-[150px_minmax(0,1fr)]">
                  <div className="text-[15px] font-semibold text-slate-950">{zh ? "阶段输出" : "Stage output"}</div>
                  <div className="text-[16px] leading-8 text-slate-600">{selectedStage.output}</div>
                </div>
              ) : null}
            </div>
          </div>

          <div>
            <h3 className="text-[18px] font-semibold text-slate-950">{zh ? "进入当前 Case 的来源事实" : "Source facts in the current Case"}</h3>
            <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
              {evidenceRows.map(([name, detail]) => (
                <div key={name} className="py-4">
                  <div className="text-[15px] font-semibold text-slate-900">{name}</div>
                  <div className="mt-1 text-[15px] leading-7 text-slate-600">{detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Shell>
  )
}
