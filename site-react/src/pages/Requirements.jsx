import { Shell } from "../components/Shell"
import { ContractMap, SignalLabel } from "../components/intelligence"

export function Requirements({ lang }) {
  const zh = lang === "zh"
  const previewPrefix = window.location.pathname.includes("/next/") ? "../" : ""
  const frame = previewPrefix + "diagrams/requirements." + (zh ? "zh" : "en") + ".html?v=20260929b"

  return (
    <Shell lang={lang} page="requirements">
      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute right-0 top-0 h-[420px] w-[55%] bg-[radial-gradient(circle_at_70%_12%,rgba(37,99,235,.10),transparent_34%)]" />
          <div className="relative mx-auto max-w-[1460px] px-5 pb-14 pt-16 lg:px-8 lg:pb-20 lg:pt-24">
            <SignalLabel>REQUIREMENTS / SCOPE / ACCEPTANCE</SignalLabel>
            <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,.95fr)_minmax(360px,.5fr)] lg:items-end">
              <h1 className="max-w-[940px] text-balance text-[clamp(2.9rem,5vw,5rem)] font-semibold leading-[.92] tracking-[-.06em] text-[#07111f]">
                {zh ? "需求是一份调查契约" : "Requirements define the investigation contract"}
              </h1>
              <p className="max-w-[540px] text-[16px] leading-8 text-slate-600 lg:justify-self-end">
                {zh
                  ? "谁负责事实、系统改变什么对象、什么证据能够支撑结论、能力如何被验收——四条约束同时成立，技术设计才有合法输入。"
                  : "Who owns facts, what objects the system changes, what evidence supports conclusions and how capability is accepted: all four constraints must hold before technical design has valid input."}
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1460px] px-5 pb-20 lg:px-8 lg:pb-28">
          <ContractMap lang={lang} />
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-[1460px] px-5 py-16 lg:px-8 lg:py-20">
            <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-14">
              <div>
                <div className="font-mono text-[13px] font-semibold tracking-[.08em] text-blue-600">AUTHORITATIVE SPEC</div>
                <h2 className="mt-4 text-[2.6rem] font-semibold leading-[.96] tracking-[-.05em] text-slate-950">
                  {zh ? "完整需求拓扑" : "Full requirement topology"}
                </h2>
                <p className="mt-5 text-[15px] leading-7 text-slate-600">
                  {zh
                    ? "上面的 Contract Map 是产品化视图；角色、目标、边界与验收对象仍由 Requirements-SPEC / Wiki 维护。"
                    : "The Contract Map is the product view; roles, goals, boundaries and acceptance objects remain owned by Requirements-SPEC / Wiki."}
                </p>
              </div>
              <div className="overflow-hidden rounded-[24px] border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                  <span className="text-[14px] font-semibold text-slate-800">{zh ? "规范视图" : "Specification view"}</span>
                  <span className="font-mono text-[12px] text-slate-400">Requirements-SPEC / Wiki</span>
                </div>
                <iframe title={zh ? "需求视图" : "Requirements view"} src={frame} className="block h-[820px] w-full border-0 bg-white" />
              </div>
            </div>
          </div>
        </section>
      </main>
    </Shell>
  )
}
