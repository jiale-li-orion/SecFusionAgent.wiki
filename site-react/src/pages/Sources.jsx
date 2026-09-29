import { ArrowRight } from "lucide-react"
import { Shell } from "../components/Shell"
import { PageHeader, SectionHeading, TextLink } from "../components/ui"
import { StatusChip } from "../components/visuals"
import { sources } from "../data"

export function Sources({ lang }) {
  const zh = lang === "zh"
  const catalogHref = (window.location.pathname.includes("/next/") ? "../" : "") + (zh ? "source-catalog.html" : "source-catalog.en.html")

  const lifecycle = {
    vulnerability: zh ? ["高频", "版本化", "低重取成本"] : ["high", "versioned", "low reacquisition"],
    development: zh ? ["持续", "对象关系", "低重取成本"] : ["continuous", "object graph", "low reacquisition"],
    academic: zh ? ["低频", "固定 revision", "中重取成本"] : ["low", "fixed revision", "medium reacquisition"],
    vendor: zh ? ["事件驱动", "固定 revision", "中重取成本"] : ["event-driven", "fixed revision", "medium reacquisition"],
    independent: zh ? ["事件驱动", "固定来源", "高重取成本"] : ["event-driven", "fixed source", "high reacquisition"],
    normative: zh ? ["低频", "版本化", "低重取成本"] : ["low", "versioned", "low reacquisition"],
    assets: zh ? ["高变化", "观测快照", "高重取成本"] : ["volatile", "observation snapshot", "high reacquisition"],
    incidents: zh ? ["高变化", "持续追加", "高重取成本"] : ["volatile", "append-only", "high reacquisition"],
  }

  const routes = zh
    ? [
        ["漏洞更新流", "NVD、OSV、KEV、GHSA 围绕同一漏洞身份补充评分、弱点、已知利用和受影响版本。"],
        ["开发对象索引", "仓库、Issue、PR、commit、release 和软件包按稳定 ID 建立确定关系。"],
        ["研究与规范语料", "论文、厂商技术材料和规范以具体文档 revision 进入检索与结构化知识。"],
        ["安全事件监测", "事件从 signal 起步，随后追加一手确认、遥测、取证、RCA 和响应。"],
      ]
    : [
        ["Vulnerability updates", "NVD, OSV, KEV and GHSA add severity, weakness, exploitation state and affected versions around one vulnerability identity."],
        ["Development object index", "Repositories, issues, PRs, commits, releases and packages form deterministic relations around stable IDs."],
        ["Research and standards corpus", "Papers, vendor technical material and standards enter retrieval and structured knowledge as concrete document revisions."],
        ["Incident monitoring", "Incidents start from signals, then append primary confirmation, telemetry, forensics, RCA and response material."],
      ]

  return (
    <Shell lang={lang} page="sources">
      <PageHeader
        title={zh ? "数据源" : "Sources"}
        description={zh
          ? "按事实责任和生命周期组织八类来源。每类来源保留自己的 authority、revision、刷新方式和留存策略，provider 只负责具体接入。"
          : "Eight source classes are organized by factual responsibility and lifecycle. Each class preserves its own authority, revision, refresh and retention policy; providers are concrete integrations."}
        actions={<TextLink href={catalogHref}>{zh ? "打开完整来源目录" : "Open full source catalog"}</TextLink>}
      />

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
        <SectionHeading
          title={zh ? "来源分类与处理规则" : "Source classes and processing rules"}
          description={zh ? "下面的信息直接决定采集频率、revision 策略、富化路径和长期留存。" : "The following properties directly govern acquisition frequency, revision policy, enrichment path and durable retention."}
        />

        <div className="sf-scrollbar mt-8 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[1080px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-50">
                <th className="w-[190px] px-5 py-4 text-[14px] font-semibold text-slate-700">{zh ? "来源类别" : "Source class"}</th>
                <th className="px-5 py-4 text-[14px] font-semibold text-slate-700">{zh ? "承担的事实" : "Factual role"}</th>
                <th className="w-[250px] px-5 py-4 text-[14px] font-semibold text-slate-700">{zh ? "代表来源" : "Examples"}</th>
                <th className="w-[300px] px-5 py-4 text-[14px] font-semibold text-slate-700">{zh ? "生命周期" : "Lifecycle"}</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => {
                const copy = zh ? source.zh : source.en
                const Icon = source.icon
                return (
                  <tr key={source.id} className="border-t border-slate-200 align-top">
                    <td className="px-5 py-5">
                      <div className="flex items-start gap-3">
                        <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-700"><Icon className="size-4" /></div>
                        <div className="text-[16px] font-semibold text-slate-950">{copy[0]}</div>
                      </div>
                    </td>
                    <td className="px-5 py-5 text-[15px] leading-7 text-slate-600">{copy[1]}</td>
                    <td className="px-5 py-5 text-[15px] leading-7 text-slate-600">{copy[2]}</td>
                    <td className="px-5 py-5">
                      <div className="flex flex-wrap gap-2">
                        {lifecycle[source.id].map((item) => <StatusChip key={item}>{item}</StatusChip>)}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
          <SectionHeading
            title={zh ? "四条处理路径" : "Four processing routes"}
            description={zh ? "底层采集与留存基础设施可以共享，路径语义仍按来源生命周期区分。" : "Acquisition and retention infrastructure can be shared while route semantics remain source-lifecycle specific."}
          />
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {routes.map(([title, desc], index) => (
              <div key={title} className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-[18px] font-semibold text-slate-950">{title}</h3>
                  <span className="text-[14px] font-semibold text-blue-700">0{index + 1}</span>
                </div>
                <p className="mt-3 text-[15px] leading-7 text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
          <a href={catalogHref} className="mt-8 inline-flex items-center gap-2 text-[15px] font-semibold text-blue-700">
            {zh ? "完整来源目录与 provider 明细" : "Full source catalog and provider details"} <ArrowRight className="size-4" />
          </a>
        </div>
      </section>
    </Shell>
  )
}
