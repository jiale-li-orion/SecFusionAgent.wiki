import { useState } from "react"
import { Shell } from "../components/Shell"
import { PageHeader, SectionHeading } from "../components/ui"
import { ArchitectureFlow } from "../components/visuals"
import { cn } from "../lib"

export function TechDesign({ lang }) {
  const zh = lang === "zh"
  const [plane, setPlane] = useState("data")
  const prefix = window.location.pathname.includes("/next/") ? "../" : ""
  const suffix = zh ? "zh" : "en"
  const dataFrame = prefix + "diagrams/tech-design." + suffix + ".html?v=20260930"
  const agentFrame = prefix + "diagrams/tech-design-lower." + suffix + ".html?v=20260930"

  return (
    <Shell lang={lang} page="tech">
      <PageHeader
        title={zh ? "技术设计" : "Technical Design"}
        description={zh
          ? "数据平面负责把外部世界转换为可追溯 Evidence / Knowledge；Agent 平面围绕 Case、EvidenceNeed、Context / Perception、Agent Runtime 与 Decision / Eval 推进调查。"
          : "The data plane turns the external world into traceable Evidence / Knowledge. The Agent plane advances investigations through Case, EvidenceNeed, Context / Perception, Agent Runtime and Decision / Eval."}
      />

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title={plane === "data" ? (zh ? "数据平面" : "Data plane") : (zh ? "Agent 平面" : "Agent plane")}
            description={plane === "data"
              ? (zh ? "从来源到 Evidence、Knowledge、富化关系和查询接口。" : "From sources to Evidence, Knowledge, enriched relations and query interfaces.")
              : (zh ? "从 Case 与 EvidenceNeed 到上下文、执行、研判和评测。" : "From Case and EvidenceNeed to context, execution, decision and evaluation.")}
          />
          <div className="inline-flex w-fit rounded-lg border border-slate-300 p-1">
            <button type="button" onClick={() => setPlane("data")} className={cn("rounded-md px-4 py-2 text-[15px] font-medium", plane === "data" ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-50")}>
              {zh ? "数据平面" : "Data plane"}
            </button>
            <button type="button" onClick={() => setPlane("agent")} className={cn("rounded-md px-4 py-2 text-[15px] font-medium", plane === "agent" ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-50")}>
              {zh ? "Agent 平面" : "Agent plane"}
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5 lg:p-6">
          <ArchitectureFlow lang={lang} plane={plane} />
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
          <SectionHeading
            title={zh ? "状态责任" : "State ownership"}
            description={zh ? "每层只写自己拥有的状态，跨层通过显式接口读取；这样能够回放、评测并定位错误。" : "Each layer writes only the state it owns and reads across layers through explicit interfaces, enabling replay, evaluation and failure localization."}
          />
          <div className="mt-8 border-y border-slate-200 bg-white">
            {(zh
              ? [
                  ["Evidence / Knowledge", "来源、revision、规范化对象、关系、冲突"],
                  ["Case", "问题、已知事实、unknown、EvidenceNeed、历史状态"],
                  ["Agent Runtime", "task、tool call、attempt、usage、state update"],
                  ["Evaluation", "benchmark、case run、measurement、regression、report"],
                ]
              : [
                  ["Evidence / Knowledge", "source, revision, normalized objects, relations, conflicts"],
                  ["Case", "question, known facts, unknowns, EvidenceNeed, state history"],
                  ["Agent Runtime", "task, tool call, attempt, usage, state update"],
                  ["Evaluation", "benchmark, case run, measurement, regression, report"],
                ]
            ).map(([owner, state], index) => (
              <div key={owner} className={index ? "grid gap-3 border-t border-slate-200 px-5 py-5 md:grid-cols-[220px_minmax(0,1fr)]" : "grid gap-3 px-5 py-5 md:grid-cols-[220px_minmax(0,1fr)]"}>
                <div className="text-[16px] font-semibold text-slate-950">{owner}</div>
                <div className="text-[16px] leading-7 text-slate-600">{state}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
        <SectionHeading
          title={zh ? "完整技术拓扑" : "Full technical topology"}
          description={zh ? "下面保留 Wiki 中的数据平面与 Agent 平面权威设计，产品化视图不替代技术细节。" : "The authoritative Wiki diagrams for the data and Agent planes remain below; the product view does not replace technical detail."}
        />
        <div className="mt-8 grid gap-8 xl:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4 text-[15px] font-semibold text-slate-800">{zh ? "数据平面" : "Data plane"}</div>
            <iframe title={zh ? "数据平面技术图" : "Data plane diagram"} src={dataFrame} className="block h-[760px] w-full border-0 bg-white" />
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4 text-[15px] font-semibold text-slate-800">{zh ? "Agent 平面" : "Agent plane"}</div>
            <iframe title={zh ? "Agent 平面技术图" : "Agent plane diagram"} src={agentFrame} className="block h-[760px] w-full border-0 bg-white" />
          </div>
        </div>
      </section>
    </Shell>
  )
}
