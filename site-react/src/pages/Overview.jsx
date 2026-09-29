import { ArrowRight, ExternalLink, Play, RefreshCcw } from "lucide-react"
import { Shell } from "../components/Shell"
import { ActivityFeed, IntelGraph, PipelineRail, SourceCoverage } from "../components/visuals"
import { Badge, ButtonLink, MetricStrip, SectionHeading, WorkspaceHeader } from "../components/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/primitives"
import { hfCase, pipeline } from "../data"

export function Overview({ lang }) {
  const zh = lang === "zh"

  const activity = zh
    ? [
        { title: "OpenAI / Hugging Face", detail: "一手事件材料固定事件主链与技术入口。", tag: "confirmed", tone: "green", time: "09:24" },
        { title: "JFrog advisories", detail: "CVE-2026-65617 / 65923 / 66018 更新版本、CWE 与修复信息。", tag: "related", tone: "blue", time: "09:18" },
        { title: "GitHub development graph", detail: "PR / commit / release 关系同步进入 Knowledge。", tag: "development", tone: "violet", time: "08:56" },
        { title: "Internet asset observation", detail: "datasets-server.huggingface.co 被动资产快照更新。", tag: "context-only", tone: "amber", time: "08:41" },
        { title: "Research context", detail: "arXiv:2609.20614 作为 mechanism lane 保留。", tag: "mechanism", tone: "violet", time: "08:26" },
      ]
    : [
        { title: "OpenAI / Hugging Face", detail: "Primary material anchors the incident chain and technical entry points.", tag: "confirmed", tone: "green", time: "09:24" },
        { title: "JFrog advisories", detail: "CVE-2026-65617 / 65923 / 66018 update versions, CWE and remediation.", tag: "related", tone: "blue", time: "09:18" },
        { title: "GitHub development graph", detail: "PR / commit / release relations sync into Knowledge.", tag: "development", tone: "violet", time: "08:56" },
        { title: "Internet asset observation", detail: "Passive observation for datasets-server.huggingface.co updated.", tag: "context-only", tone: "amber", time: "08:41" },
        { title: "Research context", detail: "arXiv:2609.20614 remains in the mechanism lane.", tag: "mechanism", tone: "violet", time: "08:26" },
      ]

  const caseRelations = zh
    ? [
        ["confirmed", "OpenAI / Hugging Face 一手材料确认事件发生、技术入口和响应。", "green"],
        ["related", "JFrog 后续漏洞与同一技术生态关联，当前不写入历史攻击链。", "blue"],
        ["context-only", "公开资产观测只描述服务面，不识别受害主机。", "neutral"],
        ["mechanism", "METR / Redwood / arXiv 用于解释机制与行为边界。", "violet"],
        ["unresolved", "CVE 与具体 exploit step、修复版本部署范围仍需继续补证。", "amber"],
      ]
    : [
        ["confirmed", "OpenAI / Hugging Face primary material confirms the incident, entry points and response.", "green"],
        ["related", "Later JFrog vulnerabilities relate to the same technical ecosystem without becoming historical attack-chain steps.", "blue"],
        ["context-only", "Public asset observations describe the service surface without identifying victim hosts.", "neutral"],
        ["mechanism", "METR / Redwood / arXiv explain mechanisms and behavioral boundaries.", "violet"],
        ["unresolved", "Binding CVEs to specific exploit steps and production remediation still requires evidence.", "amber"],
      ]

  return (
    <Shell lang={lang} page="overview">
      <WorkspaceHeader
        eyebrow={zh ? "AI 安全情报工作区" : "AI security intelligence workspace"}
        title="SecFusionAgent"
        description={zh
          ? "持续监测多类 AI 安全来源，保存原始证据与 revision，维护 Case、EvidenceNeed 和关系强度，并让 Agent 围绕明确缺口继续调查。"
          : "Continuously monitor AI security sources, preserve source evidence and revisions, maintain Case, EvidenceNeed and relation strength, and let the Agent investigate explicit gaps."}
        actions={
          <>
            <ButtonLink href={zh ? "lifecycle.html" : "lifecycle.en.html"}><Play className="size-4" />{zh ? "打开调查" : "Open investigation"}</ButtonLink>
            <ButtonLink href="https://github.com/jiale-li-orion/SecFusionAgent" variant="secondary">GitHub <ExternalLink className="size-4" /></ButtonLink>
          </>
        }
        meta={
          <MetricStrip
            items={zh
              ? [["来源类别", "8", "类"], ["来源条目", "99", "项"], ["固定来源", "63", "项"], ["真实 Case", "8", "个"]]
              : [["Source classes", "8", ""], ["Source entries", "99", ""], ["Fixed sources", "63", ""], ["Real cases", "8", ""]]}
          />
        }
      />

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-5 lg:px-7 lg:py-8">
        <Tabs defaultValue="investigation">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <TabsList>
              <TabsTrigger value="investigation">{zh ? "调查态" : "Investigation"}</TabsTrigger>
              <TabsTrigger value="sources">{zh ? "来源覆盖" : "Sources"}</TabsTrigger>
              <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2 text-[14px] text-slate-500">
              <RefreshCcw className="size-3.5" />
              {zh ? "最后同步 2 min ago" : "Last sync 2 min ago"}
            </div>
          </div>

          <TabsContent value="investigation" className="mt-5 outline-none">
            <div className="grid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:grid-cols-[minmax(0,1.55fr)_minmax(360px,.75fr)]">
              <div className="min-w-0">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                  <div>
                    <div className="text-[15px] font-semibold text-slate-900">{zh ? "证据关系图" : "Evidence relation graph"}</div>
                    <div className="mt-0.5 text-[14px] text-slate-500">OpenAI × Hugging Face · 2026</div>
                  </div>
                  <Badge tone="green">live</Badge>
                </div>
                <IntelGraph lang={lang} />
              </div>
              <div className="border-t border-slate-200 xl:border-l xl:border-t-0">
                <div className="border-b border-slate-200 px-4 py-3">
                  <div className="text-[15px] font-semibold text-slate-900">{zh ? "情报更新" : "Intelligence activity"}</div>
                  <div className="mt-0.5 text-[14px] text-slate-500">{zh ? "按来源 revision 追加" : "append by source revision"}</div>
                </div>
                <ActivityFeed items={activity} lang={lang} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="sources" className="mt-5 outline-none">
            <div className="grid gap-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:grid-cols-[minmax(0,1fr)_360px]">
              <div>
                <SectionHeading title={zh ? "来源覆盖" : "Source coverage"} description={zh ? "覆盖率仅表示当前接入与刷新状态，不表示事实质量评分。" : "Coverage indicates ingestion and refresh status, not factual quality."} />
                <div className="mt-6"><SourceCoverage lang={lang} /></div>
              </div>
              <div className="border-t border-slate-200 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <div className="text-[15px] font-semibold text-slate-900">{zh ? "当前策略" : "Current policy"}</div>
                <div className="mt-4 space-y-4 text-[14px] leading-6 text-slate-600">
                  <p>{zh ? "高变化来源按 observation / revision 追加，旧观测不覆盖。" : "Volatile sources append observations and revisions without overwriting history."}</p>
                  <p>{zh ? "研究与规范按具体文档版本固定，再进入检索和结构化知识。" : "Research and standards are fixed by concrete document revision before retrieval and structuring."}</p>
                  <p>{zh ? "事件材料按 source role 分层，一手事件、独立调查、机制研究和资产上下文保持独立。" : "Incident material keeps source roles separate across primary evidence, independent investigation, mechanism research and asset context."}</p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="pipeline" className="mt-5 outline-none">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <SectionHeading
                title={zh ? "M1–M6 连续处理链" : "M1–M6 continuous pipeline"}
                description={zh ? "模块共享 Evidence、Knowledge 和 Case；状态向前传递，历史 revision 保持可回放。" : "Modules share Evidence, Knowledge and Case. State advances while historical revisions remain replayable."}
              />
              <div className="mt-7"><PipelineRail items={pipeline} lang={lang} /></div>
            </div>
          </TabsContent>
        </Tabs>

        <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(330px,.65fr)]">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="red">{zh ? "旗舰 Case" : "Flagship Case"}</Badge>
                <Badge tone="cyan">{zh ? "持续更新" : "continuous"}</Badge>
              </div>
              <h2 className="mt-3 text-[23px] font-semibold tracking-[-.025em] text-slate-950">{zh ? hfCase.titleZh : hfCase.titleEn}</h2>
              <p className="mt-2 text-[15px] leading-7 text-slate-600">{zh ? hfCase.summaryZh : hfCase.summaryEn}</p>
            </div>

            <div className="divide-y divide-slate-200">
              {caseRelations.map(([state, detail, tone]) => (
                <div key={state} className="grid gap-3 px-5 py-4 sm:grid-cols-[150px_minmax(0,1fr)]">
                  <div><Badge tone={tone}>{state}</Badge></div>
                  <div className="text-[14px] leading-6 text-slate-600">{detail}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-4">
              <ButtonLink href={zh ? "lifecycle.html" : "lifecycle.en.html"} size="sm">{zh ? "查看完整 Case" : "Open full Case"} <ArrowRight className="size-4" /></ButtonLink>
              <ButtonLink href={zh ? "sources.html" : "sources.en.html"} variant="secondary" size="sm">{zh ? "查看来源" : "Sources"}</ButtonLink>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-[15px] font-semibold text-slate-900">{zh ? "事件指标" : "Incident metrics"}</div>
            <div className="mt-4 divide-y divide-slate-200">
              {hfCase.metrics.map(([value, zhLabel, enLabel]) => (
                <div key={value} className="flex items-center justify-between gap-5 py-4">
                  <div className="text-[14px] leading-6 text-slate-600">{zh ? zhLabel : enLabel}</div>
                  <div className="shrink-0 text-[22px] font-semibold tracking-[-.03em] text-[#2A3C5C]">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Shell>
  )
}
