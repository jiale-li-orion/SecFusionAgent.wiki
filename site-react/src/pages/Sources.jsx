import { Shell } from "../components/Shell"
import { PageHeader, SectionHeading } from "../components/ui"
import { sources } from "../data"

export function Sources({ lang }) {
  const zh = lang === "zh"

  const lifecycle = {
    vulnerability: zh ? "高频更新；保留评分、受影响版本和利用状态变化。" : "Frequent updates; preserve severity, affected-version and exploitation-state changes.",
    development: zh ? "按 Issue / PR / commit / release 关系增量同步。" : "Incremental sync across Issue / PR / commit / release relations.",
    academic: zh ? "固定论文 revision；版本变化进入新证据版本。" : "Freeze paper revisions; version changes create new evidence revisions.",
    vendor: zh ? "公告与补丁页面按发布时间和 revision 固定。" : "Freeze advisories and patch pages by publication time and revision.",
    independent: zh ? "保存复现、PoC、IOC/TTP 的来源与时间。" : "Preserve source and time for reproduction, PoC and IOC/TTP material.",
    normative: zh ? "长周期更新；保留版本、司法辖区和替代关系。" : "Long-cycle updates; preserve versions, jurisdiction and supersession.",
    assets: zh ? "按 observation time 保存快照，不覆盖旧观测。" : "Store snapshots by observation time without overwriting prior observations.",
    incidents: zh ? "持续追加后续通告、RCA、遥测和响应材料。" : "Append follow-up advisories, RCA, telemetry and response material.",
  }

  return (
    <Shell lang={lang} page="sources">
      <PageHeader
        title={zh ? "数据源" : "Sources"}
        description={zh
          ? "当前系统按八类来源组织采集与留存。分类依据是来源承担的事实责任和更新方式，provider 只是具体接入实现。"
          : "The system organizes ingestion and retention across eight source classes. Classification follows factual responsibility and update behavior; providers are concrete integrations."}
      />

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
        <SectionHeading
          title={zh ? "来源分类与处理规则" : "Source classes and processing rules"}
          description={zh ? "表格直接对应采集、版本管理和富化策略。" : "The table maps directly to ingestion, revision management and enrichment policy."}
        />

        <div className="sf-scrollbar mt-8 overflow-x-auto border-y border-slate-200">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="bg-slate-50">
                <th className="w-[180px] px-5 py-4 text-[14px] font-semibold text-slate-700">{zh ? "类别" : "Class"}</th>
                <th className="px-5 py-4 text-[14px] font-semibold text-slate-700">{zh ? "承担的事实" : "Factual role"}</th>
                <th className="w-[240px] px-5 py-4 text-[14px] font-semibold text-slate-700">{zh ? "代表来源" : "Examples"}</th>
                <th className="w-[330px] px-5 py-4 text-[14px] font-semibold text-slate-700">{zh ? "更新与留存" : "Update and retention"}</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => {
                const copy = zh ? source.zh : source.en
                return (
                  <tr key={source.id} className="border-t border-slate-200 align-top">
                    <td className="px-5 py-5 text-[16px] font-semibold text-slate-950">{copy[0]}</td>
                    <td className="px-5 py-5 text-[15px] leading-7 text-slate-600">{copy[1]}</td>
                    <td className="px-5 py-5 text-[15px] leading-7 text-slate-600">{copy[2]}</td>
                    <td className="px-5 py-5 text-[15px] leading-7 text-slate-600">{lifecycle[source.id]}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </Shell>
  )
}
