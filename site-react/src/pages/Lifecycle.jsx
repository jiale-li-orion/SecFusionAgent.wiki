import { useMemo, useState } from "react"
import { ExternalLink } from "lucide-react"
import { Shell } from "../components/Shell"
import { PageHeader, SectionHeading } from "../components/ui"
import { RelationLegend, StatusChip } from "../components/visuals"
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
  const caseOptions = useMemo(() => caseData.order.map((id) => [id, corpus[id]?.title || id]), [corpus])

  return (
    <Shell lang={lang} page="lifecycle">
      <PageHeader
        title={zh ? "调查工作台" : "Investigation"}
        description={zh
          ? "8 个真实 Case 使用同一套状态模型。切换 Case 和阶段，可以查看输入、处理、输出、失败边界、当前证据、EvidenceNeed、来源事实与后续调查问题。"
          : "Eight real cases share one state model. Switch case and stage to inspect input, process, output, failure boundary, current evidence, EvidenceNeed, source facts and follow-up questions."}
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
            <div className="mt-3 text-[14px] leading-6 text-slate-600">{selectedCase.status}</div>
          </div>
        }
      />

      <section className="mx-auto max-w-[1280px] px-5 py-14 lg:px-8 lg:py-16">
        <div className="grid gap-6 border-b border-slate-200 pb-7 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div>
            <div className="flex flex-wrap gap-2">
              <StatusChip color="blue">{selectedCase.sampleKind}</StatusChip>
              <StatusChip>{selectedCase.pathLabel}</StatusChip>
            </div>
            <h2 className="mt-4 max-w-[1000px] text-[28px] font-semibold leading-tight tracking-[-.03em] text-slate-950">{selectedCase.title}</h2>
            <p className="mt-3 max-w-[900px] text-[16px] leading-8 text-slate-600">{selectedCase.summary}</p>
          </div>
          <div className="border-t border-slate-200 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div className="text-[15px] font-semibold text-slate-950">{zh ? "处理路径" : "Flow"}</div>
            <div className="mt-2 text-[15px] leading-7 text-slate-600">{selectedCase.flowSummary}</div>
          </div>
        </div>

        <div className="mt-6">
          <RelationLegend lang={lang} />
        </div>

        <div className="sf-scrollbar mt-8 overflow-x-auto border-y border-slate-200">
          <div className="flex min-w-[900px]">
            {stages.map((item) => {
              const active = item.id === stage
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStage(item.id)}
                  className={cn(
                    "flex-1 border-b-2 px-3 py-4 text-left text-[15px] font-medium transition",
                    active ? "border-blue-600 bg-blue-50/60 text-blue-800" : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                  )}
                >
                  <span className="mr-2 text-[14px] text-slate-400">{item.no}</span>
                  {zh ? item.zh[0] : item.en[0]}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-12 xl:grid-cols-[minmax(0,1.12fr)_minmax(360px,.88fr)]">
          <div>
            <SectionHeading title={selectedStage.title} description={selectedStage.description} />

            <div className="mt-8 rounded-xl border border-slate-200 bg-white">
              {(zh
                ? [["输入", selectedStage.input], ["处理", selectedStage.process], ["输出", selectedStage.output], ["失败边界", selectedStage.failure]]
                : [["Input", selectedStage.input], ["Process", selectedStage.process], ["Output", selectedStage.output], ["Failure boundary", selectedStage.failure]]
              ).map(([label, value], index) => (
                <div key={label} className={cn("grid gap-3 px-5 py-5 sm:grid-cols-[140px_minmax(0,1fr)]", index ? "border-t border-slate-200" : "")}>
                  <div className="text-[15px] font-semibold text-slate-950">{label}</div>
                  <div className="text-[16px] leading-8 text-slate-600">{value}</div>
                </div>
              ))}
            </div>

            {selectedStage.details?.length ? (
              <div className="mt-10">
                <h3 className="text-[20px] font-semibold text-slate-950">{zh ? "当前状态细节" : "Current state details"}</h3>
                <div className="mt-4 border-y border-slate-200">
                  {selectedStage.details.map(([label, value], index) => (
                    <div key={label} className={cn("grid gap-3 py-5 sm:grid-cols-[180px_minmax(0,1fr)]", index ? "border-t border-slate-200" : "")}>
                      <div className="text-[15px] font-semibold text-slate-950">{label}</div>
                      <div className="text-[16px] leading-8 text-slate-600">{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {selectedStage.questions?.length ? (
              <div className="mt-10">
                <h3 className="text-[20px] font-semibold text-slate-950">EvidenceNeed</h3>
                <ol className="mt-4 space-y-3">
                  {selectedStage.questions.map((question, index) => (
                    <li key={question} className="flex gap-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-4 text-[16px] leading-7 text-slate-700">
                      <span className="font-semibold text-amber-800">{index + 1}</span>
                      <span>{question}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="text-[20px] font-semibold text-slate-950">{zh ? "Case 来源事实" : "Case source facts"}</h3>
            <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
              {(selectedCase.sourceFacts || []).map(([name, detail]) => (
                <div key={name} className="py-5">
                  <div className="text-[16px] font-semibold text-slate-900">{name}</div>
                  <div className="mt-2 text-[15px] leading-7 text-slate-600">{detail}</div>
                </div>
              ))}
            </div>

            {selectedStage.sources?.length ? (
              <div className="mt-10">
                <h3 className="text-[20px] font-semibold text-slate-950">{zh ? "本阶段来源" : "Stage sources"}</h3>
                <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
                  {selectedStage.sources.map(([name, href]) => (
                    <a key={href} href={href} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-4 py-4 text-[15px] font-medium text-blue-700 hover:text-blue-800">
                      <span>{name}</span><ExternalLink className="size-4 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}

            {selectedCase.checks?.length ? (
              <div className="mt-10">
                <h3 className="text-[20px] font-semibold text-slate-950">{zh ? "调查约束" : "Investigation checks"}</h3>
                <ul className="mt-4 space-y-3">
                  {selectedCase.checks.map((item) => <li key={item} className="border-l-2 border-blue-300 pl-4 text-[15px] leading-7 text-slate-600">{item}</li>)}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </Shell>
  )
}
