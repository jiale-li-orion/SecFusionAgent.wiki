import { CheckCircle2, Compass, ShieldCheck, Target } from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, Surface } from "../components/ui"

export function Requirements({ lang }) {
  const zh = lang === "zh"
  const previewPrefix = window.location.pathname.includes("/next/") ? "../" : ""
  const frame = previewPrefix + "diagrams/requirements." + (zh ? "zh" : "en") + ".html?v=20260927e"
  const cards = zh ? [
    ["WHO","谁在使用","明确角色、责任和安全边界。"],
    ["WHAT","系统要完成什么","把命题要求落成可验证能力，而不是功能清单。"],
    ["BOUNDARY","哪些事实不能越界","来源权威、未确认关系和外部动作都有明确边界。"],
    ["DONE","什么时候算完成","每项能力都有验收对象、证据和回归方式。"]
  ] : [
    ["WHO","Who uses it","Make roles, responsibility and security boundaries explicit."],
    ["WHAT","What the system must do","Translate the brief into verifiable capability rather than a feature list."],
    ["BOUNDARY","Where it must stop","Authority, unresolved relations and external actions have explicit limits."],
    ["DONE","What completion means","Every capability has an acceptance object, evidence and regression path."]
  ]

  return (
    <Shell lang={lang} page="requirements">
      <main className="mx-auto max-w-[1320px] px-5 pt-10 lg:px-8 lg:pt-14">
        <section className="grid gap-5 lg:grid-cols-[.88fr_1.12fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 lg:p-9">
            <div className="text-[10px] font-semibold tracking-[.12em] text-blue-600">REQUIREMENTS / RISK MAP</div>
            <h1 className="mt-4 text-5xl font-semibold leading-[.92] tracking-[-.065em] lg:text-6xl">
              {zh ? "需求、约束与验收边界" : "Requirements, constraints & acceptance"}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-500">
              {zh ? "需求视图把赛题要求、用户目标、系统边界和验收条件放在一张图里，避免实现过程只围绕模块名或功能名推进。" : "The requirement view keeps brief, user goals, system boundaries and acceptance conditions on one map so implementation does not drift into feature checklists."}
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <Badge tone="blue">scope</Badge><Badge tone="green">acceptance</Badge><Badge tone="amber">risk</Badge><Badge tone="slate">traceability</Badge>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {cards.map(([k,t,d],i)=>{
              const Icon=[Compass,Target,ShieldCheck,CheckCircle2][i]
              return (
                <Surface key={k} interactive className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-blue-600">{k}</span>
                    <span className="grid size-9 place-items-center rounded-lg bg-slate-100 text-slate-600"><Icon className="size-4"/></span>
                  </div>
                  <h2 className="mt-6 text-sm font-semibold">{t}</h2>
                  <p className="mt-2 text-xs leading-5 text-slate-500">{d}</p>
                </Surface>
              )
            })}
          </div>
        </section>

        <section className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,.07)]">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-[10px] font-semibold tracking-[.1em] text-slate-400">LIVE REQUIREMENTS MAP</div>
              <div className="mt-1 text-sm font-semibold">{zh ? "当前需求视图" : "Current requirement view"}</div>
            </div>
            <div className="text-[11px] text-slate-400">{zh ? "内容继续由 Wiki / Tech Design 维护" : "Content remains owned by Wiki / Tech Design"}</div>
          </div>
          <iframe title={zh ? "需求视图" : "Requirements view"} src={frame} className="block h-[900px] w-full border-0 bg-white" />
        </section>
      </main>
    </Shell>
  )
}
