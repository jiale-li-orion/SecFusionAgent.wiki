import { ArrowRight } from "lucide-react"
import { Shell } from "../components/Shell"
import { ButtonLink } from "../components/ui"
import { CaseThread, DirectionLink, EvidenceSpine, PipelineRail, SignalLabel } from "../components/intelligence"
import { hfCase, pipeline } from "../data"

export function Overview({ lang }) {
  const zh = lang === "zh"

  const facts = zh
    ? [
        ["一手事件主链", "OpenAI 与 Hugging Face 材料固定事件时间线和攻击入口。", "confirmed"],
        ["代码与修复关系", "GitHub PR、commit、release 进入同一调查状态。", "confirmed"],
        ["漏洞上下文", "相关 CVE / GHSA 保留 related，不自动升级成直接攻击证据。", "related"],
        ["机制与外部研究", "METR、Redwood、arXiv 用于解释机制，独立于事件事实。", "context"],
      ]
    : [
        ["Primary incident chain", "OpenAI and Hugging Face material anchors the timeline and entry paths.", "confirmed"],
        ["Code and remediation", "GitHub PR, commit and release relations enter the same investigation state.", "confirmed"],
        ["Vulnerability context", "Related CVE / GHSA items remain related instead of becoming direct exploit evidence.", "related"],
        ["Mechanism research", "METR, Redwood and arXiv explain mechanisms while remaining separate from incident facts.", "context"],
      ]

  const links = zh
    ? [
        ["01", "需求", "角色、对象、证据责任与验收语义。", "requirements.html"],
        ["02", "技术设计", "数据、感知、Agent 与评测的 ownership。", "tech-design.html"],
        ["03", "数据源", "八类来源的 authority、revision 与生命周期。", "sources.html"],
        ["04", "调查工作台", "真实 Case × stage 的持续状态回放。", "lifecycle.html"],
      ]
    : [
        ["01", "Requirements", "Roles, objects, evidence responsibility and acceptance semantics.", "requirements.en.html"],
        ["02", "Technical design", "Ownership across data, perception, Agent execution and evaluation.", "tech-design.en.html"],
        ["03", "Sources", "Authority, revision and lifecycle across eight source classes.", "sources.en.html"],
        ["04", "Investigation", "Continuous state replay across real Case × stage combinations.", "lifecycle.en.html"],
      ]

  return (
    <Shell lang={lang} page="overview">
      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(circle_at_78%_18%,rgba(59,130,246,.11),transparent_34%),linear-gradient(to_bottom,#f7f8fa,#f3f6fa)]" />
          <div className="relative mx-auto grid max-w-[1460px] gap-12 px-5 pb-16 pt-16 lg:px-8 lg:pb-24 lg:pt-24 xl:grid-cols-[minmax(0,.78fr)_minmax(620px,1.22fr)] xl:items-center">
            <div className="min-w-0">
              <SignalLabel>{zh ? "AI SECURITY INTELLIGENCE" : "AI SECURITY INTELLIGENCE"}</SignalLabel>
              <h1 className="mt-5 max-w-[760px] text-[3.15rem] font-semibold leading-[.84] tracking-[-.075em] text-[#07111f] sm:text-[4.7rem] xl:text-[clamp(5rem,6.4vw,7rem)]">
                <span className="block sm:inline">SecFusion</span><span className="text-blue-600">Agent</span>
              </h1>
              <p className="mt-8 max-w-[670px] text-[17px] leading-8 text-slate-600">
                {zh
                  ? "持续监测 AI 安全世界，把来源、版本、关系强度和未知项汇聚成同一个可重放的调查状态，再让 Agent 围绕明确缺口继续补证。"
                  : "Continuously monitor the AI security world, fuse source, revision, relation strength and unknowns into one replayable investigation state, then let the Agent gather evidence around explicit gaps."}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href={zh ? "lifecycle.html" : "lifecycle.en.html"} size="lg">
                  {zh ? "进入调查工作台" : "Open investigation"} <ArrowRight className="size-4" />
                </ButtonLink>
                <ButtonLink href="https://github.com/jiale-li-orion/SecFusionAgent" size="lg" variant="secondary">
                  GitHub
                </ButtonLink>
              </div>
              <div className="mt-12 grid max-w-[680px] grid-cols-3 border-y border-slate-300">
                {[
                  ["8", zh ? "真实案例" : "real cases"],
                  ["7", zh ? "调查阶段" : "stages"],
                  ["M1–M6", zh ? "连续处理链" : "continuous pipeline"],
                ].map(([value, label], i) => (
                  <div key={value} className={i ? "border-l border-slate-200 px-5 py-4" : "py-4 pr-5"}>
                    <div className="text-[28px] font-semibold tracking-[-.045em] text-slate-950">{value}</div>
                    <div className="mt-1 text-[13px] text-slate-500">{label}</div>
                  </div>
                ))}
              </div>
            </div>
            <EvidenceSpine lang={lang} />
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-[1460px] px-5 py-16 lg:px-8 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-14">
              <div>
                <div className="font-mono text-[13px] font-semibold tracking-[.08em] text-blue-600">01 / CONTINUOUS STATE</div>
                <h2 className="mt-4 text-[clamp(2.2rem,3.7vw,3.8rem)] font-semibold leading-[.96] tracking-[-.05em] text-slate-950">
                  {zh ? "一条状态链，贯穿监测到研判" : "One state chain from monitoring to decision"}
                </h2>
                <p className="mt-5 text-[15px] leading-7 text-slate-600">
                  {zh
                    ? "M1–M6 不再作为六个页面模块存在；它们共同修改一条 Case 状态。这样监测、富化、Agent 和问答共享同一事实边界。"
                    : "M1–M6 do not exist as six isolated feature blocks. They all update one Case state, so monitoring, enrichment, Agent execution and QA share the same factual boundary."}
                </p>
              </div>
              <PipelineRail items={pipeline} lang={lang} />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1460px] px-5 py-20 lg:px-8 lg:py-28">
          <div className="grid gap-12 xl:grid-cols-[minmax(0,1.05fr)_minmax(420px,.95fr)] xl:gap-16">
            <div>
              <div className="font-mono text-[13px] font-semibold tracking-[.08em] text-rose-600">02 / FLAGSHIP DOSSIER</div>
              <h2 className="mt-4 max-w-[820px] text-[clamp(2.6rem,4.5vw,5rem)] font-semibold leading-[.92] tracking-[-.06em] text-slate-950">
                {zh ? hfCase.titleZh : hfCase.titleEn}
              </h2>
              <p className="mt-7 max-w-[820px] text-[16px] leading-8 text-slate-600">
                {zh ? hfCase.summaryZh : hfCase.summaryEn}
              </p>

              <div className="mt-10 grid grid-cols-2 gap-y-7 border-y border-slate-300 py-6 sm:grid-cols-4">
                {hfCase.metrics.map(([value, zhLabel, enLabel], i) => (
                  <div key={value} className={i ? "border-l border-slate-200 pl-5" : ""}>
                    <div className="text-[30px] font-semibold tracking-[-.045em] text-slate-950">{value}</div>
                    <div className="mt-2 text-[13px] leading-5 text-slate-500">{zh ? zhLabel : enLabel}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] bg-[#f1f4f8] p-6 lg:p-8">
              <div className="mb-7 flex items-center justify-between">
                <div>
                  <div className="font-mono text-[12px] tracking-[.08em] text-blue-600">EVIDENCE THREAD</div>
                  <div className="mt-1 text-[15px] font-semibold text-slate-900">{zh ? "关系强度随来源保留" : "Relation strength follows source evidence"}</div>
                </div>
                <span className="size-2 rounded-full bg-emerald-500 shadow-[0_0_16px_rgba(16,185,129,.45)]" />
              </div>
              <CaseThread lang={lang} facts={facts} />
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-[#f3f5f8]">
          <div className="mx-auto grid max-w-[1460px] gap-10 px-5 py-16 lg:grid-cols-[360px_minmax(0,1fr)] lg:px-8 lg:py-20">
            <div>
              <div className="font-mono text-[13px] font-semibold tracking-[.08em] text-blue-600">03 / EXPLORE</div>
              <h2 className="mt-4 text-[2.5rem] font-semibold leading-[.98] tracking-[-.05em] text-slate-950">
                {zh ? "沿真实对象继续往下看" : "Continue through real system objects"}
              </h2>
              <p className="mt-5 text-[15px] leading-7 text-slate-600">
                {zh ? "每个入口对应一种不同的信息结构，不再重复同一套卡片布局。" : "Each destination exposes a different information structure instead of repeating the same card layout."}
              </p>
            </div>
            <div>
              {links.map(([index, title, detail, href]) => (
                <DirectionLink key={index} href={href} index={index} title={title} detail={detail} />
              ))}
            </div>
          </div>
        </section>
      </main>
    </Shell>
  )
}
