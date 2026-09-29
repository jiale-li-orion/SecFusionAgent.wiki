import { ArrowRight } from "lucide-react"
import { Shell } from "../components/Shell"
import { ButtonLink, KeyValueList, PageHeader, SectionHeading, TextLink } from "../components/ui"
import { PipelineFlow, RelationLegend, StatusChip, SystemEvidenceMap } from "../components/visuals"
import { hfCase, pipeline } from "../data"

export function Overview({ lang }) {
  const zh = lang === "zh"

  const current = zh
    ? [
        ["监测", "8 类来源持续接入"],
        ["证据", "原文与 revision 可回溯"],
        ["调查", "Case / EvidenceNeed / unknown / history"],
        ["输出", "Agent 补证、研判与带引用问答"],
      ]
    : [
        ["Monitor", "8 source classes"],
        ["Evidence", "traceable source revisions"],
        ["Investigate", "Case / EvidenceNeed / unknown / history"],
        ["Output", "Agent evidence gathering and cited QA"],
      ]

  const facts = zh
    ? [
        ["一手事件主链", "OpenAI 与 Hugging Face 材料固定事件时间线和攻击入口。", "confirmed", "green"],
        ["代码与修复关系", "GitHub PR、commit、release 进入同一调查状态。", "confirmed", "green"],
        ["漏洞上下文", "相关 CVE / GHSA 保留 related，不自动升级成直接攻击证据。", "related", "blue"],
        ["机制与外部研究", "METR、Redwood、arXiv 用于解释机制，独立于事件事实。", "mechanism", "violet"],
        ["互联网资产", "被动资产观测只提供服务面上下文，不等价于受害主机。", "context-only", "slate"],
      ]
    : [
        ["Primary incident chain", "OpenAI and Hugging Face material anchors the timeline and entry paths.", "confirmed", "green"],
        ["Code and remediation", "GitHub PR, commit and release relations enter the same investigation state.", "confirmed", "green"],
        ["Vulnerability context", "Related CVE / GHSA remains related rather than becoming direct exploit evidence.", "related", "blue"],
        ["Mechanism research", "METR, Redwood and arXiv explain mechanisms while remaining separate from incident facts.", "mechanism", "violet"],
        ["Internet assets", "Passive observations provide service-surface context and do not identify victim hosts.", "context-only", "slate"],
      ]

  return (
    <Shell lang={lang} page="overview">
      <PageHeader
        title="SecFusionAgent"
        description={zh
          ? "AI 安全情报持续监测与调查系统。统一接入漏洞、厂商公告、代码修复、研究材料、规范知识、互联网资产与安全事件，保存可追溯证据，维护 Case 状态，并支持 Agent 补证与带引用问答。"
          : "A continuous AI security intelligence system that ingests vulnerabilities, vendor advisories, code fixes, research, standards, internet assets and incidents, preserves traceable evidence, maintains Case state, and supports Agent evidence gathering with cited QA."}
        actions={
          <>
            <ButtonLink href={zh ? "lifecycle.html" : "lifecycle.en.html"}>
              {zh ? "打开调查工作台" : "Open investigation"} <ArrowRight className="size-4" />
            </ButtonLink>
            <ButtonLink href="https://github.com/jiale-li-orion/SecFusionAgent" variant="secondary">GitHub</ButtonLink>
          </>
        }
        aside={<KeyValueList rows={current} />}
      />

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
        <SectionHeading
          title={zh ? "系统如何组织证据" : "How evidence is organized"}
          description={zh
            ? "不同来源先保留自己的事实责任和 revision，再进入同一个 Case。Case 内区分 confirmed、related、context、mechanism 与 EvidenceNeed。"
            : "Each source keeps its factual responsibility and revision before entering one Case. Inside the Case, confirmed, related, context, mechanism and EvidenceNeed remain distinct."}
        />
        <div className="mt-8">
          <SystemEvidenceMap lang={lang} />
        </div>
        <div className="mt-5">
          <RelationLegend lang={lang} />
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
          <SectionHeading
            title={zh ? "M1–M6 处理链" : "M1–M6 processing pipeline"}
            description={zh
              ? "六个模块共享同一套 Evidence、Knowledge 与 Case 对象；模块之间传递状态，不复制另一套事实。"
              : "All six modules share the same Evidence, Knowledge and Case objects. State moves across modules without duplicating facts."}
          />
          <div className="mt-8">
            <PipelineFlow items={pipeline} lang={lang} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_420px]">
          <div>
            <SectionHeading
              title={zh ? "旗舰 Case" : "Flagship Case"}
              description={zh
                ? "同一个真实事件贯穿监测、证据固定、富化、调查状态、Agent 补证、研判与持续更新。"
                : "One real incident runs through monitoring, evidence fixation, enrichment, investigation state, Agent evidence gathering, decision and continuous update."}
            />
            <h3 className="mt-8 max-w-[820px] text-[28px] font-semibold leading-tight tracking-[-.03em] text-slate-950">
              {zh ? hfCase.titleZh : hfCase.titleEn}
            </h3>
            <p className="mt-4 max-w-[850px] text-[16px] leading-8 text-slate-600">{zh ? hfCase.summaryZh : hfCase.summaryEn}</p>

            <div className="mt-7 flex flex-wrap gap-2">
              {facts.map(([title, , status, color]) => <StatusChip key={title} color={color}>{status}</StatusChip>)}
            </div>

            <div className="mt-8 space-y-5">
              {facts.map(([title, description, status, color]) => (
                <div key={title} className="grid gap-2 border-t border-slate-200 pt-5 sm:grid-cols-[190px_minmax(0,1fr)]">
                  <div>
                    <div className="text-[16px] font-semibold text-slate-950">{title}</div>
                    <div className="mt-2"><StatusChip color={color}>{status}</StatusChip></div>
                  </div>
                  <div className="text-[15px] leading-7 text-slate-600">{description}</div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <TextLink href={zh ? "lifecycle.html" : "lifecycle.en.html"}>
                {zh ? "查看完整 Case × stage 调查状态" : "View the full Case × stage investigation"}
              </TextLink>
            </div>
          </div>

          <div>
            <h3 className="text-[18px] font-semibold text-slate-950">{zh ? "事件指标" : "Incident metrics"}</h3>
            <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
              {hfCase.metrics.map(([value, zhLabel, enLabel]) => (
                <div key={value} className="grid grid-cols-[110px_minmax(0,1fr)] gap-5 py-5">
                  <div className="text-[24px] font-semibold tracking-[-.03em] text-slate-950">{value}</div>
                  <div className="text-[15px] leading-6 text-slate-600">{zh ? zhLabel : enLabel}</div>
                </div>
              ))}
            </div>

            <h3 className="mt-10 text-[18px] font-semibold text-slate-950">{zh ? "当前能力" : "Current capability"}</h3>
            <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
              {(zh
                ? ["多源情报采集", "证据与版本管理", "漏洞与事件关联", "调查状态与研判"]
                : ["multi-source intelligence", "evidence and revision management", "vulnerability and incident linking", "investigation state and decision"]
              ).map((item) => <div key={item} className="py-4 text-[15px] font-medium text-slate-700">{item}</div>)}
            </div>
          </div>
        </div>
      </section>
    </Shell>
  )
}
