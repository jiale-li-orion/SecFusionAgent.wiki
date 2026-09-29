import { Shell } from "../components/Shell"
import { PageHeader, SectionHeading } from "../components/ui"

export function Requirements({ lang }) {
  const zh = lang === "zh"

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
        ["Evidence", "Claims must resolve to concrete sources and revisions. Conflicts, unknowns and relation strength are preserved separately."],
        ["Acceptance", "Real cases, replay, benchmark suites and regression tests verify capability; unsupported relations remain unresolved."],
      ]

  const acceptance = zh
    ? [
        ["可追溯", "页面上的关键事实可以定位到来源与 revision。"],
        ["可回放", "给定历史 snapshot，可以恢复当时的调查状态。"],
        ["可更新", "新增证据追加到同一 Case，不覆盖历史结论形成过程。"],
        ["可评测", "监测、富化、调查和问答都有明确的 case-level measurement。"],
      ]
    : [
        ["Traceable", "Important facts resolve to a source and concrete revision."],
        ["Replayable", "Historical snapshots recover the investigation state at that time."],
        ["Updatable", "New evidence appends to the same Case without erasing prior reasoning state."],
        ["Measurable", "Monitoring, enrichment, investigation and QA expose case-level measurements."],
      ]

  return (
    <Shell lang={lang} page="requirements">
      <PageHeader
        title={zh ? "需求与验收" : "Requirements and acceptance"}
        description={zh
          ? "本页只说明系统要做什么、谁负责什么、哪些对象必须被保存，以及能力怎样被验收。技术实现放在技术设计页。"
          : "This page states what the system must do, who owns each responsibility, which objects must be preserved, and how capability is accepted. Implementation belongs in Technical Design."}
      />

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
        <SectionHeading title={zh ? "需求边界" : "Requirement boundary"} />
        <div className="mt-8 border-y border-slate-200">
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
          <SectionHeading
            title={zh ? "验收条件" : "Acceptance conditions"}
            description={zh ? "这些条件直接对应测试、评测与回归，不使用“看起来能工作”作为验收标准。" : "These conditions map directly to tests, evaluation and regression. Visual plausibility is not an acceptance criterion."}
          />
          <div className="mt-8 grid gap-x-10 md:grid-cols-2">
            {acceptance.map(([title, description], index) => (
              <div key={title} className={index > 1 ? "border-t border-slate-200 py-6" : "border-t border-slate-200 py-6"}>
                <div className="text-[17px] font-semibold text-slate-950">{title}</div>
                <div className="mt-2 text-[16px] leading-7 text-slate-600">{description}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  )
}
