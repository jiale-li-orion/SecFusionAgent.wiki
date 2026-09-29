import { CheckCircle2, Compass, ShieldCheck, Target } from "lucide-react"
import { Shell } from "../components/Shell"
import { ChapterHeader, SectionHeading } from "../components/ui"

export function Requirements({ lang }) {
  const zh = lang === "zh"
  const previewPrefix = window.location.pathname.includes("/next/") ? "../" : ""
  const frame = previewPrefix + "diagrams/requirements." + (zh ? "zh" : "en") + ".html?v=20260929a"
  const items = zh ? [
    ["01","角色与责任","谁使用系统，谁拥有事实，谁能够触发外部动作。",Compass],
    ["02","能力与对象","每项需求落到可观察对象、状态变化与系统输出。",Target],
    ["03","证据边界","来源权威、未确认关系与冲突材料不能在汇总中消失。",ShieldCheck],
    ["04","验收语义","能力通过对象、证据、失败模式与回归路径被验证。",CheckCircle2]
  ] : [
    ["01","Roles & responsibility","Who uses the system, owns facts and may trigger external actions.",Compass],
    ["02","Capability & objects","Each requirement maps to observable objects, state changes and outputs.",Target],
    ["03","Evidence boundary","Authority, unresolved relations and conflicting material remain explicit.",ShieldCheck],
    ["04","Acceptance semantics","Capabilities are verified through objects, evidence, failure modes and regression.",CheckCircle2]
  ]

  return (
    <Shell lang={lang} page="requirements">
      <main className="mx-auto max-w-[1400px] px-5 lg:px-8">
        <ChapterHeader
          index="01"
          eyebrow="REQUIREMENTS / SCOPE / ACCEPTANCE"
          title={zh ? "需求、约束与验收边界" : "Requirements, constraints & acceptance"}
          description={zh
            ? "需求页只回答四件事：谁负责、系统改变什么对象、什么证据可以支撑结论、怎样验证能力真的成立。它约束后续技术设计与实现。"
            : "The requirement view answers four things: who is responsible, what objects the system changes, what evidence can support conclusions and how capability is verified. It constrains the design that follows."}
          meta={
            <div>
              <div className="font-mono text-[11px] font-semibold tracking-[.1em] text-slate-400">CONTRACT</div>
              <div className="mt-3">
                {items.map(([no,title,desc],i)=>(
                  <div key={no} className={"py-2.5 " + (i?"border-t border-slate-200":"")}>
                    <div className="flex items-center gap-3"><span className="font-mono text-[11px] text-blue-600">{no}</span><span className="text-[13px] font-semibold text-slate-800">{title}</span></div>
                    <div className="mt-1.5 pl-7 text-[12px] leading-5 text-slate-500">{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          }
        />

        <section className="py-16 lg:py-20">
          <SectionHeading
            index="01.1"
            eyebrow="AUTHORITATIVE REQUIREMENT MAP"
            title={zh ? "从需求到验收，保持一条可追溯链" : "One traceable chain from requirement to acceptance"}
            description={zh
              ? "图中的角色、目标、边界与验收对象继续由 Requirements-SPEC / Wiki 维护；网站只负责把权威设计完整呈现出来。"
              : "Roles, goals, boundaries and acceptance objects remain owned by Requirements-SPEC / Wiki; the site renders that authoritative design without duplicating its semantics."}
          />

          <div className="mt-10 border-y border-slate-300 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <span className="font-mono text-[11px] tracking-[.08em] text-blue-600">LIVE SPEC VIEW</span>
              <span className="text-[11px] text-slate-400">{zh ? "Requirements-SPEC / Wiki owned" : "Requirements-SPEC / Wiki owned"}</span>
            </div>
            <iframe title={zh ? "需求视图" : "Requirements view"} src={frame} className="block h-[900px] w-full border-0 bg-white" />
          </div>
        </section>

        <section className="border-t border-slate-300 pb-6 pt-10">
          <div className="grid gap-0 border-y border-slate-300 bg-white sm:grid-cols-2 lg:grid-cols-4">
            {items.map(([no,title,desc,Icon],i)=>(
              <div key={no} className={"min-h-[150px] p-5 " + (i?"sm:border-l sm:border-slate-200":"")}>
                <div className="flex items-center justify-between"><span className="font-mono text-[11px] text-blue-600">{no}</span><Icon className="size-4 text-slate-300"/></div>
                <div className="mt-6 text-[14px] font-semibold text-slate-900">{title}</div>
                <p className="mt-2 text-[12px] leading-6 text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </Shell>
  )
}
