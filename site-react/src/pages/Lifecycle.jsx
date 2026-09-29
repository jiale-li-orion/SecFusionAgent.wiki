import { useState } from "react"
import { Shell } from "../components/Shell"
import { InvestigationCanvas, SignalLabel } from "../components/intelligence"
import { stages } from "../data"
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
  const evidenceRows = (selectedCase.sourceFacts || []).slice(0, 6)

  return (
    <Shell lang={lang} page="lifecycle">
      <main className="overflow-hidden">
        <section className="relative">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-[radial-gradient(circle_at_82%_10%,rgba(14,165,233,.10),transparent_30%)]" />
          <div className="relative mx-auto max-w-[1460px] px-5 pb-12 pt-14 lg:px-8 lg:pb-16 lg:pt-20">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,.9fr)_minmax(380px,.55fr)] lg:items-end">
              <div>
                <SignalLabel>{zh ? "INVESTIGATION / REPLAYABLE STATE" : "INVESTIGATION / REPLAYABLE STATE"}</SignalLabel>
                <h1 className="mt-4 text-[clamp(3rem,6vw,6rem)] font-semibold leading-[.88] tracking-[-.07em] text-[#07111f]">
                  {zh ? "调查工作台" : "Investigation workbench"}
                </h1>
              </div>
              <p className="max-w-[560px] text-[16px] leading-8 text-slate-600 lg:justify-self-end">
                {zh
                  ? "Case、EvidenceNeed、证据关系和历史 revision 在同一块调查画布里持续演化。切换案例和阶段，看到状态到底怎样被新证据改变。"
                  : "Case, EvidenceNeed, evidence relations and historical revisions evolve on one investigation canvas. Switch case and stage to see exactly how new evidence changes state."}
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1540px] px-3 pb-24 sm:px-5 lg:px-8">
          <InvestigationCanvas
            lang={lang}
            cases={corpus}
            caseOrder={caseData.order}
            caseId={caseId}
            setCaseId={setCaseId}
            stages={stages}
            stage={stage}
            setStage={setStage}
            selectedCase={selectedCase}
            selectedStage={selectedStage}
            currentState={currentState}
            evidenceNeed={evidenceNeed}
            evidenceRows={evidenceRows}
          />
        </section>
      </main>
    </Shell>
  )
}
