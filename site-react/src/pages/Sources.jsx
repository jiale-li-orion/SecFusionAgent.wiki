import { ArrowUpRight } from "lucide-react"
import { Shell } from "../components/Shell"
import { SignalLabel, SourceAtlas } from "../components/intelligence"
import { sources } from "../data"

export function Sources({ lang }) {
  const zh = lang === "zh"
  const catalogHref = (window.location.pathname.includes("/next/") ? "../" : "") + (zh ? "source-catalog.html" : "source-catalog.en.html")

  const routes = zh
    ? [
        ["漏洞更新", "高变化事实", "身份、评分、弱点、利用状态和受影响版本持续更新。"],
        ["开发索引", "稳定对象关系", "Issue、PR、commit、release 与软件包以确定性关系同步。"],
        ["研究与规范", "长生命周期语料", "原文 revision 固定后进入检索与结构化知识。"],
        ["安全事件", "证据逐步完整", "从 signal 到一手确认、遥测、取证和长期事件状态。"],
      ]
    : [
        ["Vulnerability", "high-change facts", "Identity, severity, weakness, exploitation state and affected versions update continuously."],
        ["Development", "stable object relations", "Issues, PRs, commits, releases and packages synchronize through deterministic relations."],
        ["Research & standards", "long-lived corpus", "Concrete document revisions enter retrieval and structured knowledge."],
        ["Incidents", "evidence matures over time", "Signals progress toward primary confirmation, telemetry, forensics and durable incident state."],
      ]

  return (
    <Shell lang={lang} page="sources">
      <main>
        <section className="relative">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(circle_at_25%_5%,rgba(14,165,233,.08),transparent_32%)]" />
          <div className="relative mx-auto max-w-[1460px] px-5 pb-14 pt-16 lg:px-8 lg:pb-20 lg:pt-24">
            <SignalLabel>SOURCE SPACE / AUTHORITY / RETENTION</SignalLabel>
            <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,.95fr)_minmax(360px,.5fr)] lg:items-end">
              <h1 className="max-w-[900px] text-balance text-[clamp(2.9rem,5vw,5rem)] font-semibold leading-[.92] tracking-[-.06em] text-[#07111f]">
                {zh ? "数据源是一张信息地形图" : "Sources form an information landscape"}
              </h1>
              <p className="max-w-[540px] text-[16px] leading-8 text-slate-600 lg:justify-self-end">
                {zh
                  ? "八类来源沿事实权威、变化频率和重取成本分布在不同位置。处理策略跟着这些变量变化，而不是跟着 provider 品牌变化。"
                  : "Eight source classes occupy different positions across factual authority, change rate and reacquisition cost. Processing follows those variables rather than provider branding."}
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1460px] px-5 pb-20 lg:px-8 lg:pb-28">
          <SourceAtlas lang={lang} sources={sources} />
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto grid max-w-[1460px] gap-10 px-5 py-16 lg:grid-cols-[320px_minmax(0,1fr)] lg:px-8 lg:py-20">
            <div>
              <div className="font-mono text-[13px] font-semibold tracking-[.08em] text-blue-600">PROCESSING ROUTES</div>
              <h2 className="mt-4 text-[2.6rem] font-semibold leading-[.96] tracking-[-.05em] text-slate-950">
                {zh ? "四种生命周期，四条处理路径" : "Four lifecycles, four processing routes"}
              </h2>
              <a href={catalogHref} className="mt-7 inline-flex items-center gap-2 text-[14px] font-semibold text-blue-700">
                {zh ? "打开完整来源目录" : "Open full source catalog"} <ArrowUpRight className="size-4" />
              </a>
            </div>
            <div>
              {routes.map(([title, mode, desc], i) => (
                <div key={title} className={i ? "grid gap-4 border-t border-slate-200 py-6 md:grid-cols-[180px_180px_minmax(0,1fr)]" : "grid gap-4 py-6 md:grid-cols-[180px_180px_minmax(0,1fr)]"}>
                  <div className="text-[16px] font-semibold text-slate-950">{title}</div>
                  <div className="text-[14px] font-medium text-blue-700">{mode}</div>
                  <div className="text-[14px] leading-7 text-slate-500">{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </Shell>
  )
}
