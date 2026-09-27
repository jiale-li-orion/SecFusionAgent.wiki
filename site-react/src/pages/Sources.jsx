import { ArrowRight, Boxes, Clock3, Database, Layers3 } from "lucide-react"
import { Shell } from "../components/Shell"
import { Button, Metric, Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui"
import { SignalCard } from "../components/SignalCard"
import { sources } from "../data"

const routes = {
  vuln: {
    zh:["漏洞更新流","高写入 · 高变化 · 短生命周期","NVD、OSV、KEV、GHSA 围绕同一漏洞身份补充不同事实，共同维护当前漏洞状态；各来源值保留自己的来源链。","高频更新 → 多源补充 → 当前漏洞状态"],
    en:["Vulnerability updates","high write · high change · short lifecycle","NVD, OSV, KEV and GHSA add complementary facts around the same vulnerability identity while preserving provenance.","frequent updates → source complement → current vulnerability state"]
  },
  dev: {
    zh:["开发对象索引","稳定对象 · 确定关系 · 持续更新","仓库、PR、提交、发布和软件包具有稳定 ID 与关系，适合确定性同步和关系构建。","对象身份 → 版本变化 → 开发关系图"],
    en:["Development index","stable objects · deterministic relations · continuous update","Repositories, PRs, commits, releases and packages have stable identities and relations suitable for deterministic synchronization.","object identity → revision → development graph"]
  },
  corpus: {
    zh:["研究与规范语料","低频写入 · 长生命周期 · 重语义处理","论文、厂商技术材料、独立研究与规范都依赖具体版本长文档，共用受管内容生命周期。","保存原文 → 版本化解析 → 检索 → 结构化知识"],
    en:["Research & normative corpus","low write · long lifecycle · semantic processing","Papers, vendor material, independent research and standards depend on concrete document revisions and share managed-content lifecycle.","artifact → revision → retrieval → structured knowledge"]
  },
  incident: {
    zh:["安全事件监测","高时效 · 证据逐步完整 · 持续演化","事件从信号起步，一手确认、遥测和取证材料随后更新事实状态；共享上游转载折叠为同一证据来源。","事件信号 → 事件候选 → 来源跟进 → 长期事件"],
    en:["Incident monitoring","time-sensitive · evolving evidence · continuous","Incidents begin as signals; primary confirmation, telemetry and forensics progressively update state, while shared upstream reposting is collapsed.","signal → candidate → follow-up → durable incident"]
  }
}

export function Sources({ lang }) {
  const zh = lang === "zh"
  const catalogHref = (window.location.pathname.includes("/next/") ? "../" : "") + (zh ? "source-catalog.html" : "source-catalog.en.html")

  return (
    <Shell lang={lang} page="sources">
      <main className="mx-auto max-w-[1320px] px-5 pt-10 lg:px-8 lg:pt-14">
        <section className="grid gap-5 lg:grid-cols-[.78fr_1.22fr]">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 lg:p-9">
            <div>
              <div className="text-[10px] font-semibold tracking-[.12em] text-blue-600">SOURCE SPACE</div>
              <h1 className="mt-4 text-5xl font-semibold leading-[.92] tracking-[-.065em] lg:text-6xl">{zh ? "数据源与处理" : "Sources & processing"}</h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-500">
                {zh ? "八类来源描述系统面对的外部信息空间。来源权威、更新频率、重新获取成本与长期价值持续保留，并决定后续处理路径。" : "Eight source classes describe the external information space. Authority, change rate, reacquisition cost and long-term value remain explicit and drive processing."}
              </p>
              <div className="mt-6">
                <a href={catalogHref}><Button variant="secondary">{zh ? "完整来源目录" : "Full source catalog"} <ArrowRight className="size-4"/></Button></a>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-200 pt-5">
              <Metric value="8" label={zh?"来源类别":"classes"}/>
              <Metric value="99" label={zh?"来源条目":"records"} className="pl-5"/>
              <Metric value="63" label={zh?"固定来源":"fixed"} className="pl-5"/>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {sources.map((s)=>{
              const Icon=s.icon
              const copy=zh?s.zh:s.en
              return (
                <SignalCard key={s.id} tone={s.tone} className="min-h-[170px]">
                  <div className="flex h-full flex-col p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-400">{s.no}</span>
                      <span className="grid size-8 place-items-center rounded-lg border border-slate-200 bg-white/80 text-slate-600 shadow-sm"><Icon className="size-4"/></span>
                    </div>
                    <h3 className="mt-6 text-sm font-semibold tracking-[-.02em]">{copy[0]}</h3>
                    <p className="mt-2 text-[11px] leading-5 text-slate-500">{copy[2]}</p>
                  </div>
                </SignalCard>
              )
            })}
          </div>
        </section>

        <section className="mt-20">
          <div className="grid gap-6 lg:grid-cols-[.62fr_1.38fr]">
            <div>
              <div className="text-[10px] font-semibold tracking-[.12em] text-blue-600">SOURCE OWNERSHIP</div>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-.05em]">{zh ? "为什么分成八类" : "Why eight classes"}</h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-slate-500">{zh ? "分类按一条来源流对事实承担什么责任、变化多快、是否值得长期固定来确定。" : "Classification follows information responsibility, change rate and retention value rather than provider brand."}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                [Layers3,zh?"事实归属":"Authority",zh?"明确每条来源能够直接支撑哪些事实。":"What facts this source can directly support."],
                [Clock3,zh?"变化频率":"Change rate",zh?"版本判断、刷新频率和失效策略随来源变化。":"Refresh, revision and staleness follow the source."],
                [Database,zh?"重取成本":"Reacquisition cost",zh?"稳定数据库可按需重取，长文档和事件证据需要固定。":"Stable databases can be reacquired; documents and incident evidence need fixing."],
                [Boxes,zh?"长期价值":"Long-term value",zh?"被调查、引用或形成关系的材料进入长期状态。":"Investigated, cited and relation-forming material becomes durable."]
              ].map(([Icon,title,desc],i)=>(
                <SignalCard key={title} tone={["blue","cyan","amber","violet"][i]}>
                  <div className="flex gap-4 p-5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-700"><Icon className="size-4"/></span>
                    <div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1.5 text-xs leading-5 text-slate-500">{desc}</p></div>
                  </div>
                </SignalCard>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,.03)] lg:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-[10px] font-semibold tracking-[.12em] text-blue-600">PROCESSING ROUTES</div>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-.05em]">{zh ? "四条主处理路径" : "Four processing routes"}</h2>
            </div>
            <p className="max-w-xl text-xs leading-5 text-slate-500">{zh ? "来源共享采集和留存基础设施，但事实、版本、观测时间与 source role 不会在汇总中丢失。" : "Sources share acquisition and retention infrastructure while keeping fact ownership, revision, observation time and source role."}</p>
          </div>

          <Tabs defaultValue="vuln" className="mt-6">
            <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:grid-cols-4">
              <TabsTrigger value="vuln">{zh?"漏洞更新":"Vulnerability"}</TabsTrigger>
              <TabsTrigger value="dev">{zh?"开发索引":"Development"}</TabsTrigger>
              <TabsTrigger value="corpus">{zh?"研究与规范":"Corpus"}</TabsTrigger>
              <TabsTrigger value="incident">{zh?"安全事件":"Incident"}</TabsTrigger>
            </TabsList>

            {Object.entries(routes).map(([id,copy])=>{
              const c=zh?copy.zh:copy.en
              return (
                <TabsContent key={id} value={id} className="mt-4 outline-none">
                  <div className="grid gap-3 lg:grid-cols-[.7fr_1.3fr]">
                    <div className="rounded-xl bg-slate-950 p-6 text-white">
                      <div className="font-mono text-[10px] tracking-[.12em] text-sky-300">{id.toUpperCase()} ROUTE</div>
                      <h3 className="mt-3 text-2xl font-semibold tracking-[-.04em]">{c[0]}</h3>
                      <p className="mt-2 text-xs text-slate-400">{c[1]}</p>
                      <div className="mt-8 flex items-center gap-2 text-[11px] text-sky-200"><span>{c[3]}</span><ArrowRight className="size-3.5"/></div>
                    </div>
                    <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-6">
                      <p className="max-w-2xl text-sm leading-7 text-slate-600">{c[2]}</p>
                    </div>
                  </div>
                </TabsContent>
              )
            })}
          </Tabs>
        </section>
      </main>
    </Shell>
  )
}
