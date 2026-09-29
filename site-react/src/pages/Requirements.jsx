import { CheckCircle2, Compass, ShieldCheck, Target } from "lucide-react"
import { Shell } from "../components/Shell"
import { DarkSurface, PageHeader } from "../components/ui"

export function Requirements({ lang }) {
  const zh = lang === "zh"
  const previewPrefix = window.location.pathname.includes("/next/") ? "../" : ""
  const frame = previewPrefix + "diagrams/requirements." + (zh ? "zh" : "en") + ".html?v=20260928a"
  const items = zh ? [
    ["01","角色与责任","谁使用系统，谁拥有事实与动作边界。",Compass],
    ["02","能力与对象","每项需求落到可观察的数据对象与状态变化。",Target],
    ["03","证据边界","来源权威、未确认关系和外部动作保持显式约束。",ShieldCheck],
    ["04","验收语义","能力通过具体对象、证据和回归路径被验证。",CheckCircle2]
  ] : [
    ["01","Roles & responsibility","Who uses the system and who owns facts and action boundaries.",Compass],
    ["02","Capability & objects","Each requirement maps to observable objects and state changes.",Target],
    ["03","Evidence boundary","Authority, unresolved relations and external actions stay explicit.",ShieldCheck],
    ["04","Acceptance semantics","Capabilities are verified through concrete objects, evidence and regression.",CheckCircle2]
  ]

  const aside = (
    <DarkSurface>
      <div className="border-b border-white/10 px-4 py-3">
        <div className="font-mono text-[9px] font-semibold tracking-[.12em] text-blue-400">REQUIREMENT INDEX</div>
      </div>
      {items.map(([no,title,desc,Icon],i)=>(
        <div key={no} className={"grid grid-cols-[28px_minmax(0,1fr)_24px] gap-3 px-4 py-3.5 " + (i ? "border-t border-white/10" : "")}>
          <span className="font-mono text-[9px] text-blue-400">{no}</span>
          <div><div className="text-[11px] font-semibold text-slate-200">{title}</div><div className="mt-1 text-[10px] leading-4 text-slate-500">{desc}</div></div>
          <Icon className="size-4 text-slate-600" />
        </div>
      ))}
    </DarkSurface>
  )

  return (
    <Shell lang={lang} page="requirements">
      <main className="mx-auto max-w-[1400px] px-5 pt-14 lg:px-8 lg:pt-18">
        <PageHeader
          eyebrow="REQUIREMENTS / SCOPE / ACCEPTANCE"
          title={zh ? "需求、约束与验收边界" : "Requirements, constraints & acceptance"}
          description={zh ? "把赛题要求、用户目标、系统边界和验收条件放进同一套可追溯结构；实现只在这些约束内推进，不靠功能名自我扩张。" : "Keep the brief, user goals, system boundaries and acceptance conditions in one traceable structure so implementation advances within explicit constraints."}
          aside={aside}
        />

        <section className="mt-10 border border-slate-300 bg-white">
          <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-mono text-[9px] font-semibold tracking-[.12em] text-blue-600">AUTHORITATIVE VIEW</div>
              <div className="mt-1 text-[13px] font-semibold text-slate-900">{zh ? "当前需求拓扑" : "Current requirement topology"}</div>
            </div>
            <div className="text-[10px] text-slate-500">{zh ? "语义 owner：Requirements-SPEC / Wiki" : "Semantic owner: Requirements-SPEC / Wiki"}</div>
          </div>
          <iframe title={zh ? "需求视图" : "Requirements view"} src={frame} className="block h-[900px] w-full border-0 bg-white" />
        </section>
      </main>
    </Shell>
  )
}
