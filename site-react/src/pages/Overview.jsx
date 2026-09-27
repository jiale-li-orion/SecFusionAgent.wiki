import { ArrowRight, BookOpen, CircleDot, Database, FileSearch, GitCommit, Radar, ShieldCheck, Sparkles } from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, Button, DarkSurface, Metric, Surface } from "../components/ui"
import { SignalCard } from "../components/SignalCard"
import { hfCase, pipeline } from "../data"

function Node({ className, icon: Icon, label, detail, central }) {
  return (
    <div className={"absolute " + className}>
      <div className={central ? "min-w-[122px] rounded-xl border border-sky-300/25 bg-sky-300/[.08] p-3 text-center shadow-[0_0_36px_rgba(56,189,248,.10)]" : "min-w-[112px] rounded-lg border border-white/[.09] bg-white/[.045] p-3 backdrop-blur"}>
        <Icon className={central ? "mx-auto size-4 text-sky-300" : "size-4 text-slate-400"} />
        <div className="mt-2 text-xs font-semibold text-slate-100">{label}</div>
        <div className="mt-0.5 text-[10px] text-slate-500">{detail}</div>
      </div>
    </div>
  )
}

function EvidenceMap({ lang }) {
  const zh = lang === "zh"
  return (
    <DarkSurface className="h-full min-h-[380px]">
      <div className="flex items-center justify-between border-b border-white/[.08] px-5 py-4">
        <div>
          <div className="text-[10px] font-semibold tracking-[.12em] text-sky-300">LIVE CASE GRAPH</div>
          <div className="mt-1 text-sm font-semibold text-white">{zh ? "证据持续汇入同一调查状态" : "Evidence converging into one case"}</div>
        </div>
        <Badge tone="dark"><span className="mr-1.5 inline-block size-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,.7)]" />live</Badge>
      </div>
      <div className="relative h-[265px]">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 520 265" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="edge" x1="0" x2="1">
              <stop offset="0" stopColor="#38bdf8" stopOpacity=".25"/>
              <stop offset=".55" stopColor="#60a5fa" stopOpacity=".55"/>
              <stop offset="1" stopColor="#818cf8" stopOpacity=".25"/>
            </linearGradient>
          </defs>
          <path d="M86 68 C 170 74, 180 126, 252 132" fill="none" stroke="url(#edge)" strokeWidth="1.4"/>
          <path d="M92 188 C 172 180, 190 145, 252 132" fill="none" stroke="url(#edge)" strokeWidth="1.4"/>
          <path d="M430 62 C 352 72, 325 118, 269 130" fill="none" stroke="url(#edge)" strokeWidth="1.4"/>
          <path d="M430 194 C 346 186, 320 148, 269 134" fill="none" stroke="url(#edge)" strokeWidth="1.4"/>
        </svg>
        <Node className="left-[9%] top-[15%]" icon={FileSearch} label={zh ? "一手报告" : "Primary"} detail="OpenAI / HF"/>
        <Node className="left-[10%] top-[62%]" icon={GitCommit} label="GitHub" detail="PR / Commit"/>
        <Node central className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" icon={ShieldCheck} label="CASE" detail="HF intrusion"/>
        <Node className="right-[8%] top-[13%]" icon={Database} label="CVE" detail="related"/>
        <Node className="right-[7%] top-[64%]" icon={BookOpen} label="Research" detail="mechanism"/>
        <div className="absolute bottom-3 left-5 flex gap-2 text-[10px] text-slate-500">
          <span className="rounded-md border border-emerald-400/20 bg-emerald-400/5 px-2 py-1 text-emerald-300">confirmed</span>
          <span className="rounded-md border border-sky-400/20 bg-sky-400/5 px-2 py-1 text-sky-300">related</span>
          <span className="rounded-md border border-violet-400/20 bg-violet-400/5 px-2 py-1 text-violet-300">mechanism</span>
        </div>
      </div>
    </DarkSurface>
  )
}

export function Overview({ lang }) {
  const zh = lang === "zh"
  return (
    <Shell lang={lang} page="overview">
      <main>
        <section className="mx-auto max-w-[1320px] px-5 pt-10 lg:px-8 lg:pt-16">
          <div className="grid min-w-0 items-stretch gap-5 lg:grid-cols-[1.08fr_.92fr]">
            <div className="flex min-w-0 min-h-[430px] flex-col justify-center rounded-2xl border border-slate-200 bg-white px-6 py-10 shadow-[0_1px_2px_rgba(15,23,42,.03)] sm:px-7 lg:px-10">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[.10em] text-blue-600">
                <Radar className="size-4" /> AI SECURITY INTELLIGENCE
              </div>
              <h1 className="mt-6 min-w-0 max-w-[740px] text-[clamp(2.55rem,12vw,4.2rem)] font-semibold leading-[.88] tracking-[-.075em] text-slate-950 sm:text-[clamp(3.4rem,8vw,5rem)] lg:text-[clamp(4.6rem,6vw,6.3rem)]">
                SecFusion<span className="text-blue-600">Agent</span>
              </h1>
              <p className="mt-7 max-w-2xl text-[15px] leading-7 text-slate-500">
                {zh ? "持续采集 AI 安全漏洞、厂商公告、代码修复、研究材料、规范知识、互联网资产与现实安全事件，把分散信号整理成可追溯、可继续调查的情报状态。" : "Continuously collect AI security vulnerabilities, vendor advisories, code fixes, research, standards, internet assets and real incidents, then turn scattered signals into traceable investigation state."}
              </p>
              <div className="mt-7 flex flex-wrap gap-2">
                <a href="https://github.com/jiale-li-orion/SecFusionAgent"><Button size="lg">{zh ? "代码仓库" : "Repository"} <ArrowRight className="size-4"/></Button></a>
                <a href={zh ? "lifecycle.html" : "lifecycle.en.html"}><Button size="lg" variant="secondary">{zh ? "查看真实调查" : "Open investigation"}</Button></a>
              </div>
              <div className="mt-10 grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-200 pt-5">
                <Metric value="8" label={zh ? "情报来源类别" : "source classes"} />
                <Metric value="99" label={zh ? "来源条目" : "source records"} className="pl-5" />
                <Metric value="63" label={zh ? "固定来源" : "fixed sources"} className="pl-5" />
              </div>
            </div>
            <div className="min-w-0"><EvidenceMap lang={lang}/></div>
          </div>
        </section>

        <section className="mx-auto mt-20 max-w-[1320px] px-5 lg:px-8">
          <div className="mb-7 flex items-end justify-between gap-6">
            <div>
              <div className="text-[10px] font-semibold tracking-[.12em] text-rose-600">FLAGSHIP CASE · 2026-07</div>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-.05em] text-slate-950">{zh ? "真实事件贯穿整条情报链" : "One real incident across the whole intelligence chain"}</h2>
            </div>
            <Badge tone="red">{zh ? "持续更新" : "evolving case"}</Badge>
          </div>
          <div className="grid gap-4 lg:grid-cols-[1.5fr_.72fr]">
            <SignalCard tone="red" className="min-h-[350px]">
              <div className="grid h-full gap-6 p-7 lg:grid-cols-[1fr_220px]">
                <div className="flex flex-col">
                  <h3 className="max-w-[650px] text-4xl font-semibold leading-[1.02] tracking-[-.06em] text-slate-950">
                    {zh ? hfCase.titleZh : hfCase.titleEn}
                  </h3>
                  <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-500">
                    {zh ? hfCase.summaryZh : hfCase.summaryEn}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-7">
                    {["OpenAI Security","Hugging Face","METR / Redwood","GitHub","JFrog","arXiv"].map((x)=><Badge key={x} tone="slate">{x}</Badge>)}
                  </div>
                </div>
                <div className="grid grid-cols-2 border-l border-slate-200 pl-5 lg:grid-cols-1">
                  {hfCase.metrics.slice(0,3).map(([v,z,e])=><Metric key={v} value={v} label={zh?z:e} className="border-b border-slate-200 py-3 last:border-0"/>)}
                </div>
              </div>
            </SignalCard>

            <Surface className="p-3">
              <div className="px-3 py-2">
                <div className="text-[10px] font-semibold tracking-[.10em] text-blue-600">CURRENT SYSTEM</div>
                <div className="mt-1 text-lg font-semibold tracking-[-.035em]">{zh ? "当前能力" : "Current capability"}</div>
              </div>
              <div className="mt-2 divide-y divide-slate-100">
                {[
                  [Radar,zh?"多源情报采集":"Multi-source intake"],
                  [Database,zh?"证据与版本管理":"Evidence & revisions"],
                  [CircleDot,zh?"漏洞与事件关联":"Vulnerability & incident links"],
                  [Sparkles,zh?"调查状态与研判":"Investigation & decision"]
                ].map(([Icon,label],i)=>(
                  <div key={label} className="flex items-center gap-3 px-3 py-4">
                    <span className="grid size-8 place-items-center rounded-lg bg-blue-50 text-blue-600"><Icon className="size-4"/></span>
                    <span className="text-sm font-medium text-slate-700">{label}</span>
                    <span className="ml-auto font-mono text-[10px] text-slate-300">0{i+1}</span>
                  </div>
                ))}
              </div>
            </Surface>
          </div>
        </section>

        <section className="mt-20 bg-slate-950 py-16 text-white">
          <div className="mx-auto max-w-[1320px] px-5 lg:px-8">
            <div className="grid gap-6 lg:grid-cols-[.65fr_1.35fr]">
              <div>
                <div className="text-[10px] font-semibold tracking-[.12em] text-sky-300">SYSTEM PIPELINE</div>
                <h2 className="mt-3 text-4xl font-semibold leading-[1.02] tracking-[-.055em]">{zh ? "系统处理主链" : "Processing pipeline"}</h2>
                <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">{zh ? "M1–M3 固定证据、对象和关系；M4–M6 维护调查状态、补齐缺失证据并生成带引用的研判结果。" : "M1–M3 establish evidence, objects and relations; M4–M6 maintain case state, fill evidence gaps and produce cited decisions."}</p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {pipeline.map(([m,zhTitle,enTitle,zhDesc,enDesc,state])=>(
                  <div key={m} className="rounded-xl border border-white/[.08] bg-white/[.035] p-4 transition hover:border-sky-300/20 hover:bg-sky-300/[.045]">
                    <div className="flex items-center justify-between"><span className="font-mono text-[11px] text-sky-300">{m}</span><span className={state==="done"?"size-1.5 rounded-full bg-emerald-400":"size-1.5 rounded-full bg-sky-400"}/></div>
                    <h3 className="mt-6 text-sm font-semibold">{zh?zhTitle:enTitle}</h3>
                    <p className="mt-2 text-xs leading-5 text-slate-500">{zh?zhDesc:enDesc}</p>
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
