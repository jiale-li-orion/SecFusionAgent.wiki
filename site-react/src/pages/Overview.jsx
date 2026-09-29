import { ArrowRight } from "lucide-react"
import { Shell } from "../components/Shell"
import { ButtonLink, KeyValueList, PageHeader, SectionHeading, TextLink } from "../components/ui"
import { hfCase, pipeline } from "../data"

export function Overview({ lang }) {
  const zh = lang === "zh"

  const current = zh
    ? [
        ["监测", "漏洞、厂商公告、代码、研究、规范、资产、事件"],
        ["证据", "保存原文与具体 revision，保留来源角色和冲突"],
        ["调查", "Case / EvidenceNeed / unknown / history"],
        ["输出", "Agent 补证、带引用研判与问答"],
      ]
    : [
        ["Monitor", "vulnerabilities, vendor advisories, code, research, standards, assets and incidents"],
        ["Evidence", "preserve source text, concrete revisions, source roles and conflicts"],
        ["Investigate", "Case / EvidenceNeed / unknown / history"],
        ["Output", "Agent evidence gathering, cited analysis and QA"],
      ]

  return (
    <Shell lang={lang} page="overview">
      <PageHeader
        title="SecFusionAgent"
        description={zh
          ? "AI 安全情报持续监测与调查系统。统一接入多类来源，保存可追溯证据，关联漏洞、代码、资产和安全事件，维护 Case 状态，并支持 Agent 补证与带引用问答。"
          : "A continuous AI security intelligence system that ingests multiple source classes, preserves traceable evidence, links vulnerabilities, code, assets and incidents, maintains Case state, and supports Agent evidence gathering with cited QA."}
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
          title={zh ? "处理链" : "Processing pipeline"}
          description={zh
            ? "M1–M6 共用同一套证据对象和 Case 状态。每一阶段有独立责任，但不复制事实。"
            : "M1–M6 share the same evidence objects and Case state. Each stage owns a distinct responsibility without duplicating facts."}
        />

        <div className="sf-scrollbar mt-8 overflow-x-auto border-y border-slate-200">
          <div className="grid min-w-[1050px] grid-cols-6">
            {pipeline.map(([module, zhTitle, enTitle, zhDesc, enDesc, state], index) => (
              <div key={module} className={index ? "border-l border-slate-200 px-5 py-6" : "px-5 py-6"}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[14px] font-semibold text-blue-700">{module}</span>
                  <span className={state === "done" ? "size-2 rounded-full bg-emerald-500" : "size-2 rounded-full bg-amber-500"} />
                </div>
                <h3 className="mt-5 text-[17px] font-semibold text-slate-950">{zh ? zhTitle : enTitle}</h3>
                <p className="mt-3 text-[15px] leading-7 text-slate-600">{zh ? zhDesc : enDesc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8 lg:py-20">
          <SectionHeading
            title={zh ? "真实 Case" : "Real Case"}
            description={zh
              ? "用同一事件验证监测、证据固定、富化、调查状态、Agent 补证和研判是否能够连续工作。"
              : "One incident is used to verify that monitoring, evidence fixation, enrichment, investigation state, Agent evidence gathering and decision work continuously."}
          />

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div>
              <h3 className="max-w-[820px] text-[28px] font-semibold leading-tight tracking-[-.03em] text-slate-950">
                {zh ? hfCase.titleZh : hfCase.titleEn}
              </h3>
              <p className="mt-4 max-w-[850px] text-[16px] leading-8 text-slate-600">{zh ? hfCase.summaryZh : hfCase.summaryEn}</p>
              <div className="mt-8">
                <TextLink href={zh ? "lifecycle.html" : "lifecycle.en.html"}>
                  {zh ? "查看完整调查状态" : "View full investigation state"}
                </TextLink>
              </div>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {hfCase.metrics.map(([value, zhLabel, enLabel]) => (
                <div key={value} className="grid grid-cols-[110px_minmax(0,1fr)] gap-5 py-4">
                  <div className="text-[24px] font-semibold tracking-[-.03em] text-slate-950">{value}</div>
                  <div className="text-[15px] leading-6 text-slate-600">{zh ? zhLabel : enLabel}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8">
        <SectionHeading title={zh ? "继续查看" : "Continue"} />
        <div className="mt-6 grid gap-x-10 md:grid-cols-2">
          {(zh
            ? [
                ["需求与验收", "系统边界、对象、证据责任与验收条件。", "requirements.html"],
                ["技术设计", "数据平面、调查状态与 Agent Runtime。", "tech-design.html"],
                ["数据源", "八类来源及其更新与留存规则。", "sources.html"],
                ["调查工作台", "真实 Case × stage 的状态回放。", "lifecycle.html"],
              ]
            : [
                ["Requirements", "System boundary, objects, evidence responsibility and acceptance.", "requirements.en.html"],
                ["Technical Design", "Data plane, investigation state and Agent Runtime.", "tech-design.en.html"],
                ["Sources", "Eight source classes with update and retention rules.", "sources.en.html"],
                ["Investigation", "State replay across real Case × stage combinations.", "lifecycle.en.html"],
              ]
          ).map(([title, description, href]) => (
            <a key={title} href={href} className="group flex items-start justify-between gap-6 border-t border-slate-200 py-5">
              <div>
                <div className="text-[16px] font-semibold text-slate-950">{title}</div>
                <div className="mt-1 text-[15px] leading-6 text-slate-600">{description}</div>
              </div>
              <ArrowRight className="mt-1 size-4 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-700" />
            </a>
          ))}
        </div>
      </section>
    </Shell>
  )
}
