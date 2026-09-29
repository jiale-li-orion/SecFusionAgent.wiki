import { Shell } from "../components/Shell"
import { ArchitectureField, SignalLabel } from "../components/intelligence"

export function TechDesign({ lang }) {
  const zh = lang === "zh"
  const previewPrefix = window.location.pathname.includes("/next/") ? "../" : ""
  const suffix = zh ? "zh" : "en"
  const dataFrame = previewPrefix + "diagrams/tech-design." + suffix + ".html?v=20260929b"
  const agentFrame = previewPrefix + "diagrams/tech-design-lower." + suffix + ".html?v=20260929b"

  return (
    <Shell lang={lang} page="tech">
      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute right-0 top-0 h-[420px] w-[65%] bg-[radial-gradient(circle_at_75%_12%,rgba(99,102,241,.09),transparent_34%)]" />
          <div className="relative mx-auto max-w-[1460px] px-5 pb-14 pt-16 lg:px-8 lg:pb-20 lg:pt-24">
            <SignalLabel>TECHNICAL DESIGN / STATE OWNERSHIP</SignalLabel>
            <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,.95fr)_minmax(360px,.5fr)] lg:items-end">
              <h1 className="max-w-[980px] text-balance text-[clamp(2.9rem,5vw,5rem)] font-semibold leading-[.92] tracking-[-.06em] text-[#07111f]">
                {zh ? "状态 ownership 决定架构边界" : "State ownership defines architecture boundaries"}
              </h1>
              <p className="max-w-[560px] text-[16px] leading-8 text-slate-600 lg:justify-self-end">
                {zh
                  ? "外部事实、Evidence / Knowledge、Context / Perception、Agent Runtime 与 Decision / Eval 各自拥有不同状态责任；共享读能力，不混合策略责任。"
                  : "External facts, Evidence / Knowledge, Context / Perception, Agent Runtime and Decision / Eval own different state responsibilities. Read capabilities may be shared; policy ownership is not."}
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1460px] px-5 pb-20 lg:px-8 lg:pb-28">
          <ArchitectureField lang={lang} />
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-[1460px] px-5 py-16 lg:px-8 lg:py-20">
            <div className="mb-10 max-w-[760px]">
              <div className="font-mono text-[13px] font-semibold tracking-[.08em] text-blue-600">AUTHORITATIVE DIAGRAMS</div>
              <h2 className="mt-4 text-[2.6rem] font-semibold leading-[.96] tracking-[-.05em] text-slate-950">
                {zh ? "完整数据平面与 Agent 平面" : "Full data and Agent planes"}
              </h2>
              <p className="mt-5 text-[15px] leading-7 text-slate-600">
                {zh ? "上面的 Architecture Field 用于理解 ownership；下面保留 Wiki 中的完整技术拓扑作为权威设计。" : "The Architecture Field explains ownership; the complete Wiki topology remains the authoritative technical design below."}
              </p>
            </div>

            <div className="grid gap-8 xl:grid-cols-2">
              <div className="overflow-hidden rounded-[24px] border border-slate-200">
                <div className="border-b border-slate-200 px-5 py-4 text-[14px] font-semibold text-slate-800">01 / DATA PLANE</div>
                <iframe title={zh ? "数据平面" : "Data plane"} src={dataFrame} className="block h-[760px] w-full border-0 bg-white" />
              </div>
              <div className="overflow-hidden rounded-[24px] border border-slate-200">
                <div className="border-b border-slate-200 px-5 py-4 text-[14px] font-semibold text-slate-800">02 / AGENT PLANE</div>
                <iframe title={zh ? "Agent 平面" : "Agent plane"} src={agentFrame} className="block h-[760px] w-full border-0 bg-white" />
              </div>
            </div>
          </div>
        </section>
      </main>
    </Shell>
  )
}
