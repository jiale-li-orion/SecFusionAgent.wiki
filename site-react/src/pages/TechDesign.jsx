import { useState } from "react"
import { Shell } from "../components/Shell"
import { PageHeader, SectionHeading } from "../components/ui"
import { cn } from "../lib"

export function TechDesign({ lang }) {
  const zh = lang === "zh"
  const [plane, setPlane] = useState("data")

  const dataSteps = zh
    ? [
        ["1", "数据接入", "抓取来源并保存发布时间、来源身份与原始内容。"],
        ["2", "证据版本", "把原文固定成可引用 revision，支持重取与差异追踪。"],
        ["3", "规范化", "归并漏洞、组件、组织、代码对象与文档身份。"],
        ["4", "富化关联", "补充版本、修复、利用状态、开发关系与事件关系。"],
        ["5", "Knowledge", "形成可检索的对象、关系和历史 revision。"],
      ]
    : [
        ["1", "Ingestion", "Fetch sources while preserving publication time, source identity and raw content."],
        ["2", "Evidence revision", "Freeze source material into citable revisions with refetch and diff support."],
        ["3", "Normalization", "Resolve vulnerabilities, components, organizations, development objects and documents."],
        ["4", "Enrichment", "Add versions, fixes, exploitation state, development links and incident relations."],
        ["5", "Knowledge", "Expose searchable objects, relations and historical revisions."],
      ]

  const agentSteps = zh
    ? [
        ["1", "Case", "保存当前问题、已知事实、冲突、unknown 和历史状态。"],
        ["2", "EvidenceNeed", "把缺失证据写成显式调查需求。"],
        ["3", "Context / Perception", "根据当前 Case 读取相关 Knowledge 与历史 revision。"],
        ["4", "Agent Runtime", "围绕 EvidenceNeed 选择工具、执行补证并写回状态。"],
        ["5", "Decision / Eval", "生成带引用输出，并记录 replay、measurement 与 regression。"],
      ]
    : [
        ["1", "Case", "Preserve the current question, known facts, conflicts, unknowns and history."],
        ["2", "EvidenceNeed", "Represent missing evidence as an explicit investigation requirement."],
        ["3", "Context / Perception", "Read relevant Knowledge and historical revisions for the current Case."],
        ["4", "Agent Runtime", "Choose tools around EvidenceNeed, gather evidence and write state updates."],
        ["5", "Decision / Eval", "Produce cited output and record replay, measurement and regression."],
      ]

  const steps = plane === "data" ? dataSteps : agentSteps

  return (
    <Shell lang={lang} page="tech">
      <PageHeader
        title={zh ? "技术设计" : "Technical Design"}
        description={zh
          ? "系统分成数据平面和 Agent 平面。数据平面负责把外部世界变成可追溯 Knowledge；Agent 平面负责围绕 Case 和 EvidenceNeed 读取、补证、更新与评测。"
          : "The system has a data plane and an Agent plane. The data plane turns the external world into traceable Knowledge; the Agent plane reads, gathers evidence, updates and evaluates around Case and EvidenceNeed."}
      />

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading title={plane === "data" ? (zh ? "数据平面" : "Data plane") : (zh ? "Agent 平面" : "Agent plane")} />
          <div className="inline-flex w-fit rounded-lg border border-slate-300 p-1">
            <button
              type="button"
              onClick={() => setPlane("data")}
              className={cn("rounded-md px-4 py-2 text-[15px] font-medium", plane === "data" ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-50")}
            >
              {zh ? "数据平面" : "Data plane"}
            </button>
            <button
              type="button"
              onClick={() => setPlane("agent")}
              className={cn("rounded-md px-4 py-2 text-[15px] font-medium", plane === "agent" ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-50")}
            >
              {zh ? "Agent 平面" : "Agent plane"}
            </button>
          </div>
        </div>

        <div className="sf-scrollbar mt-8 overflow-x-auto border-y border-slate-200">
          <div className="grid min-w-[980px] grid-cols-5">
            {steps.map(([no, title, description], index) => (
              <div key={title} className={index ? "border-l border-slate-200 px-5 py-7" : "px-5 py-7"}>
                <div className="text-[14px] font-semibold text-blue-700">{no}</div>
                <h3 className="mt-4 text-[18px] font-semibold text-slate-950">{title}</h3>
                <p className="mt-3 text-[15px] leading-7 text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
          <SectionHeading
            title={zh ? "状态责任" : "State ownership"}
            description={zh ? "每层只写自己拥有的状态，跨层通过显式接口读取。这样可以回放，也能定位错误发生在哪一层。" : "Each layer writes only the state it owns and reads across layers through explicit interfaces. This supports replay and localizes failures."}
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
              <div key={owner} className={index ? "grid gap-3 border-t border-slate-200 py-5 md:grid-cols-[220px_minmax(0,1fr)]" : "grid gap-3 py-5 md:grid-cols-[220px_minmax(0,1fr)]"}>
                <div className="text-[16px] font-semibold text-slate-950">{owner}</div>
                <div className="text-[16px] leading-7 text-slate-600">{state}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  )
}
