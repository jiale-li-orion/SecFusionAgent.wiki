import { ArrowRight, BookOpen, Code2, Database, FileSearch, GitCommit, Radar, ShieldCheck } from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, ButtonLink, DarkSurface, Metric } from "../components/ui"
import { hfCase, pipeline } from "../data"

function EvidenceRow({ icon: Icon, title, detail, state, tone = "blue" }) {
  const toneClass = {
    green: "text-emerald-400",
    blue: "text-blue-400",
    violet: "text-violet-400",
    slate: "text-slate-400"
  }[tone]
  return (
    <div className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-start gap-3 border-t border-white/10 py-3 first:border-t-0">
      <span className="grid size-7 place-items-center border border-white/10 bg-white/[.03] text-slate-400"><Icon className="size-3.5" /></span>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold text-slate-200">{title}</div>
        <div className="mt-1 text-[10px] leading-4 text-slate-500">{detail}</div>
      </div>
      <span className={"pt-0.5 font-mono text-[9px] uppercase tracking-[.05em] " + toneClass}>{state}</span>
    </div>
  )
}

function IntelligencePanel({ lang }) {
  const zh = lang === "zh"
  return (
    <DarkSurface className="h-full">
      <div className="border-b border-white/10 px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="font-mono text-[9px] tracking-[.14em] text-blue-400">LIVE INTELLIGENCE INDEX</div>
            <div className="mt-1.5 text-[13px] font-semibold text-white">OpenAI × Hugging Face / 2026-07</div>
          </div>
          <span className="flex items-center gap-1.5 font-mono text-[9px] text-emerald-400"><span className="size-1.5 bg-emerald-400" /> ACTIVE</span>
        </div>
      </div>
      <div className="px-5 py-3">
        <EvidenceRow icon={FileSearch} title={zh ? "一手事件材料" : "Primary incident material"} detail="OpenAI Security · Hugging Face" state="confirmed" tone="green" />
        <EvidenceRow icon={GitCommit} title={zh ? "代码与修复关系" : "Code & remediation"} detail="GitHub PR · commit · release" state="related" tone="blue" />
        <EvidenceRow icon={Database} title={zh ? "漏洞与资产上下文" : "Vulnerability & asset context"} detail="GHSA · CVE · passive assets" state="related" tone="blue" />
        <EvidenceRow icon={BookOpen} title={zh ? "机制研究" : "Mechanism research"} detail="METR · Redwood · arXiv" state="mechanism" tone="violet" />
      </div>
      <div className="grid grid-cols-3 border-t border-white/10">
        <div className="p-4"><Metric dark value="8" label={zh ? "真实案例" : "real cases"} /></div>
        <div className="border-l border-white/10 p-4"><Metric dark value="7" label={zh ? "处理阶段" : "stages"} /></div>
        <div className="border-l border-white/10 p-4"><Metric dark value="M1–M6" label={zh ? "主处理链" : "pipeline"} /></div>
      </div>
    </DarkSurface>
  )
}

export function Overview({ lang }) {
  const zh = lang === "zh"
  const capabilities = zh
    ? [["01","多源监测","漏洞、代码、研究、厂商、规范、资产与事件"],["02","证据固定","原文、revision、来源角色与观测时间"],["03","富化关联","版本、修复、开发对象、事件与关系强度"],["04","调查状态","EvidenceNeed、冲突、未知项与 continuation"]]
    : [["01","Multi-source monitoring","Vulnerabilities, code, research, vendors, standards, assets and incidents"],["02","Evidence fixation","Raw source, revision, source role and observation time"],["03","Enrichment & linking","Versions, fixes, development objects, incidents and relation strength"],["04","Investigation state","EvidenceNeed, conflicts, unknowns and continuation"]]

  return (
    <Shell lang={lang} page="overview">
      <main>
        <section className="mx-auto max-w-[1400px] px-5 pb-16 pt-14 lg:px-8 lg:pb-20 lg:pt-20">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(360px,.8fr)] lg:items-end">
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[.14em] text-blue-600">
                <Radar className="size-3.5" /> AI SECURITY INTELLIGENCE
              </div>
              <h1 className="mt-6 max-w-[900px] text-[2.8rem] font-semibold leading-[.82] tracking-[-.075em] text-[#0a0f18] sm:text-[4rem] lg:text-[clamp(5.4rem,7vw,7.6rem)]">
                SecFusion<span className="text-blue-600">Agent</span>
              </h1>
              <p className="mt-8 max-w-[780px] text-[15px] leading-7 text-slate-600 lg:text-[16px] lg:leading-8">
                {zh
                  ? "面向 AI 安全情报的持续调查系统：把漏洞、厂商公告、代码修复、研究材料、规范知识、互联网资产和现实安全事件组织成可追溯、可更新、可继续调查的证据状态。"
                  : "A continuous investigation system for AI security intelligence, organizing vulnerabilities, vendor advisories, code fixes, research, standards, internet assets and real incidents into traceable, updateable evidence state."}
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                <ButtonLink href={zh ? "lifecycle.html" : "lifecycle.en.html"} size="lg">{zh ? "打开调查工作台" : "Open investigation"} <ArrowRight className="size-4" /></ButtonLink>
                <ButtonLink href={zh ? "tech-design.html" : "tech-design.en.html"} size="lg" variant="secondary">{zh ? "技术设计" : "Technical design"}</ButtonLink>
              </div>
            </div>
            <IntelligencePanel lang={lang} />
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto grid max-w-[1400px] sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
            {capabilities.map(([no,title,desc],i)=>(
              <div key={no} className={"px-5 py-6 lg:px-6 " + (i ? "border-t border-slate-200 sm:border-t-0 sm:border-l" : "")}>
                <div className="font-mono text-[9px] text-blue-600">{no}</div>
                <div className="mt-2 text-[13px] font-semibold text-slate-900">{title}</div>
                <p className="mt-2 text-[11px] leading-5 text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-5 py-20 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,.72fr)_minmax(0,1.28fr)]">
            <div>
              <div className="font-mono text-[10px] font-semibold tracking-[.13em] text-rose-600">FLAGSHIP CASE / 2026-07</div>
              <h2 className="mt-4 max-w-[520px] text-[clamp(2.4rem,4.2vw,4rem)] font-semibold leading-[.95] tracking-[-.055em] text-slate-950">
                {zh ? "一条真实事件，贯穿整条情报链" : "One real incident across the entire intelligence chain"}
              </h2>
              <p className="mt-5 max-w-[560px] text-sm leading-7 text-slate-600">
                {zh ? hfCase.summaryZh : hfCase.summaryEn}
              </p>
              <div className="mt-7 flex flex-wrap gap-2">
                {["OpenAI Security","Hugging Face","METR / Redwood","GitHub","JFrog","arXiv"].map((x)=><Badge key={x} tone="slate">{x}</Badge>)}
              </div>
            </div>

            <div className="border-t-2 border-rose-500 bg-white">
              <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_230px]">
                <div className="p-6 lg:p-8">
                  <div className="font-mono text-[9px] uppercase tracking-[.1em] text-rose-600">CASE DOSSIER</div>
                  <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-[-.035em] text-slate-950">{zh ? hfCase.titleZh : hfCase.titleEn}</h3>
                  <div className="mt-7 grid gap-3 sm:grid-cols-2">
                    {[
                      [ShieldCheck,zh?"事件主链":"incident chain",zh?"一手材料固定":"primary-source anchored"],
                      [Code2,zh?"开发关系":"development",zh?"PR / commit / release":"PR / commit / release"],
                      [Database,zh?"漏洞上下文":"vulnerability",zh?"CVE / GHSA 分层":"CVE / GHSA layered"],
                      [BookOpen,zh?"机制解释":"mechanism",zh?"研究材料独立保存":"research kept distinct"]
                    ].map(([Icon,t,d])=>(
                      <div key={t} className="flex gap-3 border-t border-slate-200 pt-3">
                        <Icon className="mt-0.5 size-4 shrink-0 text-slate-400" />
                        <div><div className="text-[11px] font-semibold text-slate-800">{t}</div><div className="mt-1 text-[10px] text-slate-500">{d}</div></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 border-t border-slate-200 lg:grid-cols-1 lg:border-l lg:border-t-0">
                  {hfCase.metrics.slice(0,3).map(([v,z,e],i)=><Metric key={v} value={v} label={zh?z:e} className={"p-5 " + (i ? "border-l border-slate-200 lg:border-l-0 lg:border-t" : "")} />)}
                </div>
              </div>
              <a href={zh ? "lifecycle.html" : "lifecycle.en.html"} className="flex items-center justify-between border-t border-slate-200 px-6 py-4 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 lg:px-8">
                <span>{zh ? "查看证据如何进入同一调查状态" : "See how evidence enters the same investigation state"}</span>
                <ArrowRight className="size-4" />
              </a>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-[#eef1f5]">
          <div className="mx-auto max-w-[1400px] px-5 py-16 lg:px-8 lg:py-20">
            <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
              <div>
                <div className="font-mono text-[10px] font-semibold tracking-[.13em] text-blue-600">SYSTEM PIPELINE</div>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-slate-950">{zh ? "系统处理主链" : "Processing pipeline"}</h2>
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  {zh ? "M1–M3 固定外部事实与关系；M4–M6 围绕调查状态继续补证、研判并形成 continuation。" : "M1–M3 fix external facts and relations; M4–M6 continue evidence gathering, analysis and continuation around investigation state."}
                </p>
              </div>
              <div className="grid border-y border-slate-300 bg-white sm:grid-cols-2 xl:grid-cols-3">
                {pipeline.map(([m,zhTitle,enTitle,zhDesc,enDesc,state],i)=>(
                  <div key={m} className={"relative min-h-[180px] p-5 " + (i % 3 ? "xl:border-l xl:border-slate-200" : "") + (i > 2 ? " xl:border-t xl:border-slate-200" : "") + (i % 2 ? " sm:border-l sm:border-slate-200 xl:border-l" : "") + (i > 1 ? " sm:border-t sm:border-slate-200" : "")}>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-semibold text-blue-600">{m}</span>
                      <span className={"size-1.5 " + (state==="done" ? "bg-emerald-500" : "bg-blue-500")} />
                    </div>
                    <h3 className="mt-8 text-[13px] font-semibold text-slate-900">{zh?zhTitle:enTitle}</h3>
                    <p className="mt-2 text-[11px] leading-5 text-slate-500">{zh?zhDesc:enDesc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </Shell>
  )
}
