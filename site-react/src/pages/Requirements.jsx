import { Shell } from "../components/Shell"
import { PageHeader, SectionHeading } from "../components/ui"
import { RequirementFlow } from "../components/visuals"

export function Requirements({ lang }) {
  const zh = lang === "zh"
  const prefix = window.location.pathname.includes("/next/") ? "../" : ""
  const frame = prefix + "diagrams/requirements." + (zh ? "zh" : "en") + ".html?v=20260930"

  const rows = zh
    ? [
        ["角色", "用户负责调查目标与确认；数据源负责外部事实；Agent 负责补证动作；系统负责保存证据、状态与执行记录。"],
        ["对象", "Document / Evidence / Knowledge / Relation / Case / EvidenceNeed / Revision。需求必须落到这些对象的可观察变化。"],
        ["证据", "结论必须能回到具体来源与 revision。冲突、未知和关系强度单独保存，不由摘要覆盖。"],
        ["验收", "通过真实 Case、回放、评测集和回归测试验证能力；无法证明的关系保持 unresolved。"],
      ]
    : [
        ["Roles", "Users own investigation goals and confirmation; sources own external facts; the Agent owns evidence-gathering actions; the system preserves evidence, state and execution records."],
        ["Objects", "Document / Evidence / Knowledge / Relation / Case / EvidenceNeed / Revision. Requirements map to observable changes on these objects."],
        ["Evidence", "Claims resolve to concrete sources and revisions. Conflicts, unknowns and relation strength are preserved separately."],
        ["Acceptance", "Real cases, replay, benchmark suites and regression tests verify capability; unsupported relations remain unresolved."],
      ]

  const acceptance = zh
    ? [
        ["可追溯", "页面上的关键事实可以定位到来源与 revision。"],
        ["可回放", "给定历史 snapshot，可以恢复当时的调查状态。"],
        ["可更新", "新增证据追加到同一 Case，不覆盖历史状态。"],
        ["可评测", "监测、富化、调查和问答都有 case-level measurement。"],
      ]
    : [
        ["Traceable", "Important facts resolve to a source and concrete revision."],
        ["Replayable", "Historical snapshots recover the investigation state at that time."],
        ["Updatable", "New evidence appends to the same Case without overwriting historical state."],
        ["Measurable", "Monitoring, enrichment, investigation and QA expose case-level measurements."],
      ]

  return (
    <Shell lang={lang} page="requirements">
      <PageHeader
        title={zh ? "需求与验收" : "Requirements and acceptance"}
        description={zh
          ? "定义系统边界、角色责任、核心对象、证据约束和验收条件。这里的约束直接决定技术设计与评测。"
          : "Define system boundaries, role responsibilities, core objects, evidence constraints and acceptance conditions. These constraints directly govern technical design and evaluation."}
      />

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
        <SectionHeading
          title={zh ? "从责任到验收" : "From responsibility to acceptance"}
          description={zh ? "四组约束连续成立，需求才进入实现。" : "All four constraint groups must hold before a requirement enters implementation."}
        />
        <div className="mt-8"><RequirementFlow lang={lang} /></div>

        <div className="mt-12 border-y border-slate-200">
          {rows.map(([title, description], index) => (
            <div key={title} className={index ? "grid gap-4 border-t border-slate-200 py-6 md:grid-cols-[180px_minmax(0,1fr)]" : "grid gap-4 py-6 md:grid-cols-[180px_minmax(0,1fr)]"}>
              <h3 className="text-[18px] font-semibold text-slate-950">{title}</h3>
              <p className="text-[16px] leading-8 text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
          <SectionHeading title={zh ? "验收条件" : "Acceptance conditions"} />
          <div className="mt-8 grid gap-x-10 md:grid-cols-2">
            {acceptance.map(([title, description]) => (
              <div key={title} className="border-t border-slate-200 py-6">
                <div className="text-[17px] font-semibold text-slate-950">{title}</div>
                <div className="mt-2 text-[16px] leading-7 text-slate-600">{description}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
        <SectionHeading
          title={zh ? "完整需求视图" : "Full requirement view"}
          description={zh ? "角色、目标、边界与验收对象仍由 Requirements-SPEC / Wiki 维护；这里直接展示同一份权威设计。" : "Roles, goals, boundaries and acceptance objects remain owned by Requirements-SPEC / Wiki. The same authoritative design is rendered here."}
        />
        <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <iframe title={zh ? "需求视图" : "Requirements view"} src={frame} className="block h-[900px] w-full border-0 bg-white" />
        </div>
      </section>
    </Shell>
  )
}
