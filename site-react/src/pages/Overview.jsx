import { ArrowRight, BookOpen, Code2, Database, ShieldCheck } from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, ButtonLink, ChapterHeader, Metric, SectionHeading } from "../components/ui"
import { hfCase, pipeline } from "../data"

export function Overview({ lang }) {
  const zh = lang === "zh"
  const systemRows = zh
    ? [
        ["STATE", "持续监测 / 可重放调查状态"],
        ["EVIDENCE", "原文、revision、source role 可追溯"],
        ["AGENT", "围绕 EvidenceNeed 主动补证"],
        ["OUTPUT", "带引用研判 + continuation"]
      ]
    : [
        ["STATE", "continuous monitoring / replayable investigation state"],
        ["EVIDENCE", "traceable source, revision and source role"],
        ["AGENT", "evidence gathering around explicit EvidenceNeed"],
        ["OUTPUT", "cited decision + continuation"]
      ]

  const links = zh
    ? [
        ["01","需求","系统边界与验收语义","requirements.html"],
        ["02","技术设计","数据、感知与 Agent ownership","tech-design.html"],
        ["03","数据源","来源责任、版本与留存路径","sources.html"],
        ["04","调查工作台","真实 Case × stage 状态回放","lifecycle.html"]
      ]
    : [
        ["01","Requirements","system boundary and acceptance semantics","requirements.en.html"],
        ["02","Technical design","data, perception and Agent ownership","tech-design.en.html"],
        ["03","Sources","source responsibility, revision and retention","sources.en.html"],
        ["04","Investigation","real Case × stage state replay","lifecycle.en.html"]
      ]

  const caseSignals = [
    [ShieldCheck, zh ? "事件主链" : "incident chain", zh ? "OpenAI / Hugging Face 一手材料固定" : "anchored by OpenAI / Hugging Face primary sources"],
    [Code2, zh ? "开发关系" : "development", "GitHub PR / commit / release"],
    [Database, zh ? "漏洞上下文" : "vulnerability", "CVE / GHSA · related"],
    [BookOpen, zh ? "机制材料" : "mechanism", "METR / Redwood / arXiv"]
  ]

  return (
    <Shell lang={lang} page="overview">
      <main>
        <div className="mx-auto max-w-[1400px] px-5 lg:px-8">
          <ChapterHeader
            index="00"
            eyebrow="AI SECURITY INTELLIGENCE"
            title={<>SecFusion<span className="text-blue-600">Agent</span></>}
            description={zh
              ? "面向 AI 安全情报的持续调查系统。把漏洞、厂商公告、代码修复、研究材料、规范知识、互联网资产与现实安全事件压进同一套可追溯、可更新、可继续调查的证据状态。"
              : "A continuous investigation system for AI security intelligence. Vulnerabilities, vendor advisories, code fixes, research, standards, internet assets and real incidents converge into one traceable, updateable investigation state."}
            meta={
              <div>
                <div className="font-mono text-[9px] font-semibold tracking-[.12em] text-slate-400">SYSTEM NOW</div>
                <div className="mt-3">
                  {systemRows.map(([k,v],i)=>(
                    <div key={k} className={"grid grid-cols-[76px_minmax(0,1fr)] gap-3 py-2.5 text-[10px] " + (i?"border-t border-slate-200":"")}>
                      <span className="font-mono text-blue-600">{k}</span>
                      <span className="leading-4 text-slate-600">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <ButtonLink href={zh ? "lifecycle.html" : "lifecycle.en.html"} size="sm">{zh ? "打开调查" : "Open investigation"} <ArrowRight className="size-3.5"/></ButtonLink>
                  <ButtonLink href="https://github.com/jiale-li-orion/SecFusionAgent" size="sm" variant="secondary">GitHub</ButtonLink>
                </div>
              </div>
            }
          />
        </div>

        <section className="mt-14 bg-[#0a0f18] text-white lg:mt-20">
          <div className="mx-auto max-w-[1400px] px-5 py-12 lg:px-8 lg:py-14">
            <div className="grid gap-8 lg:grid-cols-[72px_280px_minmax(0,1fr)] lg:gap-10">
              <div className="font-mono text-[9px] tracking-[.12em] text-slate-600">01</div>
              <div>
                <div className="font-mono text-[9px] font-semibold tracking-[.12em] text-blue-400">ONE CONTINUOUS STATE</div>
                <h2 className="mt-3 text-3xl font-semibold leading-[.98] tracking-[-.045em]">{zh ? "从外部信号到可引用结论" : "From external signal to cited decision"}</h2>
                <p className="mt-4 text-[11px] leading-5 text-slate-500">
                  {zh ? "每一步更新同一条调查状态，避免监测、富化、Agent 和问答变成互不相干的功能岛。" : "Every step updates the same investigation state so monitoring, enrichment, Agent execution and QA do not become isolated features."}
                </p>
              </div>
              <div className="grid border-y border-white/10 sm:grid-cols-2 xl:grid-cols-3">
                {pipeline.map(([m,zhTitle,enTitle,zhDesc,enDesc,state],i)=>(
                  <div key={m} className={"min-h-[166px] p-5 " + (i%3?"xl:border-l xl:border-white/10":"") + (i>2?"xl:border-t xl:border-white/10":"") + (i%2?"sm:border-l sm:border-white/10 xl:border-l":"") + (i>1?"sm:border-t sm:border-white/10":"")}>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] text-blue-400">{m}</span>
                      <span className={"size-1.5 " + (state==="done"?"bg-emerald-400":"bg-blue-400")}/>
                    </div>
                    <h3 className="mt-7 text-[12px] font-semibold text-slate-100">{zh?zhTitle:enTitle}</h3>
                    <p className="mt-2 text-[10px] leading-5 text-slate-500">{zh?zhDesc:enDesc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-5 py-20 lg:px-8 lg:py-24">
          <SectionHeading
            index="02"
            eyebrow="FLAGSHIP CASE / 2026-07"
            title={zh ? "一条真实事件贯穿整条系统" : "One real incident across the whole system"}
            description={zh ? "案例承担系统展示主线：同一事件从一手事实进入，随后接入代码、漏洞、资产与研究材料；关系强度始终保留。" : "The case is the product spine: one incident starts from primary facts, then absorbs code, vulnerability, asset and research material while relation strength stays explicit."}
          />

          <div className="mt-10 border-y border-slate-300 bg-white">
            <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,.8fr)]">
              <div className="p-6 lg:p-8">
                <div className="font-mono text-[9px] tracking-[.11em] text-rose-600">CASE DOSSIER</div>
                <h3 className="mt-3 max-w-[760px] text-[clamp(1.8rem,3vw,3rem)] font-semibold leading-[1.02] tracking-[-.045em] text-slate-950">{zh ? hfCase.titleZh : hfCase.titleEn}</h3>
                <p className="mt-5 max-w-[780px] text-[12px] leading-6 text-slate-600">{zh ? hfCase.summaryZh : hfCase.summaryEn}</p>
                <div className="mt-8 grid gap-0 border-t border-slate-200 sm:grid-cols-2">
                  {caseSignals.map(([Icon,title,desc],i)=>(
                    <div key={title} className={"grid grid-cols-[26px_minmax(0,1fr)] gap-3 py-4 " + (i%2?"sm:border-l sm:border-slate-200 sm:pl-5":"") + (i>1?"border-t border-slate-200":"")}>
                      <Icon className="mt-0.5 size-4 text-slate-400"/>
                      <div><div className="text-[11px] font-semibold text-slate-800">{title}</div><div className="mt-1 text-[10px] leading-4 text-slate-500">{desc}</div></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 border-t border-slate-300 lg:grid-cols-1 lg:border-l lg:border-t-0">
                {hfCase.metrics.slice(0,4).map(([v,z,e],i)=>(
                  <Metric key={v} value={v} label={zh?z:e} className={"p-5 lg:p-6 " + (i%2?"border-l border-slate-200 lg:border-l-0":"") + (i?"lg:border-t lg:border-slate-200":"")}/>
                ))}
              </div>
            </div>
            <a href={zh ? "lifecycle.html" : "lifecycle.en.html"} className="flex items-center justify-between border-t border-slate-300 px-6 py-4 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 lg:px-8">
              <span>{zh ? "进入真实 Case × stage 调查工作台" : "Open the real Case × stage investigation workbench"}</span>
              <ArrowRight className="size-4"/>
            </a>
          </div>
        </section>

        <section className="border-t border-slate-300 bg-[#eef1f5]">
          <div className="mx-auto max-w-[1400px] px-5 py-14 lg:px-8">
            <div className="grid border-y border-slate-300 bg-white sm:grid-cols-2 lg:grid-cols-4">
              {links.map(([no,title,desc,href],i)=>(
                <a key={no} href={href} className={"group min-h-[150px] p-5 transition hover:bg-slate-50 " + (i?"sm:border-l sm:border-slate-200":"")}>
                  <div className="flex items-center justify-between"><span className="font-mono text-[9px] text-blue-600">{no}</span><ArrowRight className="size-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-600"/></div>
                  <div className="mt-7 text-[13px] font-semibold text-slate-900">{title}</div>
                  <p className="mt-2 text-[10px] leading-5 text-slate-500">{desc}</p>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
    </Shell>
  )
}
