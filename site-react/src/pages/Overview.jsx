import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRight, ArrowUpRight, Check } from "lucide-react"
import { Shell } from "../components/Shell"
import { ButtonLink } from "../components/ui"
import { hfCase, pipeline } from "../data"
import { formatDuration, formatPercent, useDataPlaneRuntime, useProjectStatus } from "../runtime"

function InvestigationDemo({ lang }) {
  const zh = lang === "zh"
  const [step, setStep] = useState(0)
  const stages = zh
    ? [
        {
          time: "01",
          label: "一手事件材料进入",
          title: "系统先确认事件本身。",
          body: "OpenAI 与 Hugging Face 的一手材料进入调查后，系统固定原文版本、发布时间和来源角色，并建立同一事件身份。",
          state: "已确认事件",
          tone: "#195A69",
          facts: ["OpenAI 一手报告", "Hugging Face 技术时间线", "事件身份与时间线"],
        },
        {
          time: "02",
          label: "代码与漏洞材料进入",
          title: "系统把修复和漏洞关系接到同一调查里。",
          body: "GitHub 修复对象、JFrog 漏洞公告与漏洞数据库补充版本、弱点类型和修复关系，每条关系继续保留自己的来源依据。",
          state: "关系已富化",
          tone: "#6B2E74",
          facts: ["GitHub 修复对象", "JFrog 漏洞公告", "版本与弱点关系"],
        },
        {
          time: "03",
          label: "研究与资产证据进入",
          title: "系统开始区分事实、机制和上下文。",
          body: "独立研究用于解释攻击机制，互联网资产观测用于描述公开服务面，历史攻击链继续由同期直接事件证据维护。",
          state: "证据已分层",
          tone: "#A16B18",
          facts: ["机制解释", "公开服务面", "历史攻击链"],
        },
        {
          time: "04",
          label: "调查状态形成",
          title: "系统形成一份可以继续追查的结论。",
          body: "已确认事实、相关材料、待确认项和待补证据进入同一调查状态；AI Agent（智能体）随后围绕证据缺口继续调查。",
          state: "调查持续更新",
          tone: "#1E7A63",
          facts: ["41 个生产工作节点", "两类已确认入口", "修复部署范围继续追踪"],
        },
      ]
    : [
        {
          time: "01", label: "Primary material arrives", title: "The system first anchors the incident.",
          body: "Primary material from OpenAI and Hugging Face is frozen with revision, publication time and source role, then linked to one incident identity.",
          state: "incident confirmed", tone: "#195A69", facts: ["OpenAI primary report", "Hugging Face timeline", "incident identity"],
        },
        {
          time: "02", label: "Code and vulnerability material arrives", title: "Fixes and vulnerability relations join the same investigation.",
          body: "GitHub development objects, JFrog advisories and vulnerability databases add versions, weakness classes and remediation relations with provenance intact.",
          state: "relations enriched", tone: "#6B2E74", facts: ["GitHub fixes", "JFrog advisories", "version relations"],
        },
        {
          time: "03", label: "Research and asset evidence arrives", title: "Facts, mechanisms and context become distinct.",
          body: "Independent research explains mechanisms while internet observations describe the public service surface and direct incident evidence preserves the historical chain.",
          state: "evidence separated", tone: "#A16B18", facts: ["mechanism", "public surface", "historical chain"],
        },
        {
          time: "04", label: "Investigation state emerges", title: "The system produces a conclusion that can keep evolving.",
          body: "Confirmed facts, related material, unresolved items and evidence needs enter one state, and the Agent continues from explicit evidence gaps.",
          state: "investigation updating", tone: "#1E7A63", facts: ["41 production workers", "two confirmed entry paths", "remediation scope tracked"],
        },
      ]

  const current = stages[step]

  return (
    <div className="overflow-hidden border-y border-[#D6DDD8] bg-[#EDF2EE]">
      <div className="mx-auto max-w-[1180px] px-5 py-16 lg:py-20">
        <div data-reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[720px]">
            <div className="text-[13px] font-medium uppercase tracking-[.12em] text-[#5C6D72]">
              {zh ? "真实调查演示" : "REAL INVESTIGATION DEMO"}
            </div>
            <h2 className="sf-display mt-3 text-[31px] leading-[1.16] text-[#21353D] sm:text-[35px]">
              {zh ? "同一个事件，随着证据进入，调查状态会持续变化。" : "The same incident changes as evidence arrives."}
            </h2>
          </div>
          <a href={zh ? "lifecycle.html" : "lifecycle.en.html"} className="inline-flex items-center gap-2 text-[14px] font-medium text-[#21353D]">
            {zh ? "打开完整调查" : "Open full investigation"} <ArrowUpRight className="size-4" />
          </a>
        </div>

        <div data-reveal className="mt-10 grid overflow-hidden border border-[#C9D2CD] bg-[#F8F9F3] lg:grid-cols-[330px_minmax(0,1fr)]">
          <div className="border-b border-[#D5DDD8] lg:border-b-0 lg:border-r">
            {stages.map((item, index) => {
              const active = index === step
              return (
                <button
                  key={item.time}
                  type="button"
                  onClick={() => setStep(index)}
                  onMouseEnter={() => setStep(index)}
                  onFocus={() => setStep(index)}
                  className="relative grid w-full grid-cols-[44px_minmax(0,1fr)] gap-3 border-b border-[#DCE2DE] px-5 py-5 text-left last:border-b-0"
                >
                  {active ? (
                    <motion.span
                      layoutId="demo-active"
                      className="absolute inset-0 bg-white"
                      transition={{ duration: .28, ease: [.22, 1, .36, 1] }}
                    />
                  ) : null}
                  <span className="relative z-10 text-[13px] font-medium text-[#8A979A]">{item.time}</span>
                  <span className="relative z-10">
                    <span className={"block text-[15px] font-medium " + (active ? "text-[#21353D]" : "text-[#67777B]")}>{item.label}</span>
                    <span className="mt-2 block h-[2px] overflow-hidden bg-[#DCE2DE]">
                      {active ? (
                        <motion.span
                          key={step}
                          className="block h-full bg-[#195A69]"
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: .48, ease: [.22, 1, .36, 1] }}
                        />
                      ) : null}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          <div className="relative min-h-[430px] overflow-hidden px-6 py-7 sm:px-9 sm:py-9 lg:min-h-[500px] lg:px-12 lg:py-11">
            <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,rgba(33,53,61,.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(33,53,61,.055)_1px,transparent_1px)] [background-size:56px_56px]" />
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: .34, ease: [.22, 1, .36, 1] }}
                className="relative z-10 flex min-h-[350px] flex-col"
              >
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#CCD5D0] bg-[#F8F9F3]/90 px-3 py-1.5 text-[13px] font-medium text-[#41565D]">
                  <span className="size-2 rounded-full" style={{ background: current.tone }} />
                  {current.state}
                </div>

                <h3 className="sf-display mt-8 max-w-[720px] text-[29px] leading-[1.17] text-[#21353D] sm:text-[34px]">
                  {current.title}
                </h3>
                <p className="mt-5 max-w-[760px] text-[17px] leading-8 text-[#5C6D72]">{current.body}</p>

                <div className="mt-auto grid gap-3 pt-10 sm:grid-cols-3">
                  {current.facts.map((fact, index) => (
                    <motion.div
                      key={fact}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: .12 + index * .08, duration: .3, ease: [.22, 1, .36, 1] }}
                      className="border-t border-[#C9D2CD] pt-3"
                    >
                      <div className="flex items-center gap-2 text-[13px] text-[#69797D]">
                        <Check className="size-3.5" /> {fact}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Overview({ lang }) {
  const zh = lang === "zh"
  const runtime = useDataPlaneRuntime()
  const projectStatus = useProjectStatus()
  const health = runtime?.source_health?.counts
  const lastHour = runtime?.rolling_windows?.["1h"]?.scheduled_monitoring
  const catalogEntries = projectStatus?.catalog_entries ?? "—"
  const executableSources = projectStatus?.source_definitions ?? "—"
  const scheduledMonitors = projectStatus?.scheduled_monitors ?? "—"

  const sourceNames = zh
    ? ["漏洞数据库", "代码平台", "厂商公告", "独立研究", "学术论文", "法规规范", "互联网资产", "安全事件"]
    : ["Vulnerability DB", "Code platforms", "Vendor advisories", "Independent research", "Academic papers", "Standards", "Internet assets", "Security incidents"]

  const capability = zh
    ? [
        ["多源采集", `系统维护 8 类、${catalogEntries} 个来源条目，其中 ${executableSources} 个具有可执行 owner、${scheduledMonitors} 个配置为 scheduled monitoring；每次读取继续记录来源、发布时间、采集时间与具体版本。`],
        ["证据关联", "系统把漏洞、软件包、仓库、修复、研究材料与安全事件连接到统一对象，同时保留每条关系的来源依据。"],
        ["持续调查", "AI Agent（智能体）围绕待补证据继续查询、取证和更新调查状态，最终形成可以回溯原文的研判结果。"],
      ]
    : [
        ["Multi-source ingestion", `The system maintains ${catalogEntries} source entries across 8 classes, with ${executableSources} executable owners and ${scheduledMonitors} configured scheduled monitors, while preserving provenance, publication time, acquisition time and revision.`],
        ["Evidence linking", "Vulnerabilities, packages, repositories, fixes, research and incidents are connected to stable objects with provenance for every relation."],
        ["Continuous investigation", "The Agent follows explicit evidence needs, gathers additional material and updates the same investigation into a citable conclusion."],
      ]

  const relations = zh
    ? [
        ["已确认", "OpenAI / Hugging Face 一手材料固定事件发生、技术入口和响应。"],
        ["相关材料", "后续 JFrog 漏洞公告与同一技术生态相关，系统保留关联，历史攻击链继续由直接事件证据维护。"],
        ["上下文参考", "公开资产观测用于描述服务面，受害主机事实继续由一手事件材料确认。"],
        ["机制解释", "METR / Redwood 与学术论文解释攻击机制和 AI Agent（智能体）的行为边界。"],
        ["待确认", "具体利用步骤与修复版本部署范围继续作为待补证据追踪。"],
      ]
    : [
        ["confirmed", "OpenAI / Hugging Face primary material anchors the incident, entry paths and response."],
        ["related", "Later JFrog CVEs stay related to the ecosystem while the historical attack chain remains anchored by direct incident evidence."],
        ["context", "Public asset observations describe the service surface while victim-host facts remain anchored by primary incident material."],
        ["mechanism", "METR / Redwood and research papers explain attack mechanisms and Agent behavior boundaries."],
        ["unresolved", "Specific exploit-step bindings and production remediation remain explicit evidence needs."],
      ]

  return (
    <Shell lang={lang} page="overview">
      <section className="bg-[#F7F7ED]">
        <div className="mx-auto max-w-[1180px] px-5 pb-20 pt-16 sm:pt-20 lg:pb-24 lg:pt-24">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .45, ease: [.22, 1, .36, 1] }}
          >
            <div className="text-[13px] font-medium uppercase tracking-[.14em] text-[#66787D]">
              {zh ? "AI 安全情报与调查系统" : "AI SECURITY INTELLIGENCE & INVESTIGATION"}
            </div>

            <h1 className="sf-display mt-6 max-w-[980px] text-[42px] leading-[1.06] text-[#172A31] sm:text-[48px] lg:text-[56px] xl:text-[60px]">
              {zh
                ? "SecFusionAgent 把分散的安全情报，持续整理成一份有证据的调查。"
                : "SecFusionAgent turns scattered security intelligence into an evidence-backed investigation."}
            </h1>

            <p className="mt-8 max-w-[960px] text-[17px] leading-8 text-[#52666C] sm:text-[18px]">
              {zh
                ? "系统持续采集漏洞、代码修复、厂商公告、研究材料、互联网资产和真实安全事件，并把每条事实固定到来源与版本。评委可以从一份调查里直接看到事实怎样进入、关系怎样形成、证据怎样补齐，以及结论怎样随着新材料持续更新。"
                : "The system continuously ingests vulnerabilities, code fixes, vendor advisories, research, internet assets and real incidents, anchoring every fact to source and revision. One investigation shows how facts arrive, relations form, evidence gaps close and conclusions evolve."}
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={zh ? "lifecycle.html" : "lifecycle.en.html"} size="lg">
                {zh ? "进入真实调查" : "Open real investigation"} <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink href={zh ? "sources.html" : "sources.en.html"} variant="secondary" size="lg">
                {zh ? `查看 ${catalogEntries} 个来源条目` : `Explore ${catalogEntries} source entries`}
              </ButtonLink>
            </div>
          </motion.div>

          <div data-reveal className="mt-24 grid gap-8 border-t border-[#D6DDD8] pt-7 md:grid-cols-[220px_minmax(0,1fr)]">
            <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#7C898C]">
              {zh ? "系统正在连接" : "CONNECTED INTELLIGENCE"}
            </div>
            <div className="flex flex-wrap gap-x-7 gap-y-3">
              {sourceNames.map((name) => (
                <span key={name} className="text-[15px] text-[#41565D]">{name}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#D6DDD8] bg-[#FBFBF5]">
        <div className="mx-auto max-w-[1180px] px-5 py-10">
          <div data-reveal className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start">
            <div>
              <div className="sf-rule-label">{zh ? "留存运行快照" : "RETAINED RUNTIME SNAPSHOT"}</div>
              <h2 className="sf-display mt-2 text-[29px] leading-[1.15] text-[#21353D]">
                {zh ? "来源配置与留存监测快照分别标识。" : "Source configuration and retained monitoring snapshots stay distinct."}
              </h2>
              <p className="mt-3 text-[13px] leading-6 text-[#657579]">{zh ? "监测快照时间：" : "Monitoring snapshot: "}{runtime?.generated_at ?? (zh ? "未取得" : "unavailable")}</p>
              <a href={zh ? "sources.html#live-monitoring" : "sources.en.html#live-monitoring"} className="mt-4 inline-flex items-center gap-2 text-[14px] font-medium text-[#195A69]">
                {zh ? "打开完整曲线与来源下钻" : "Open curves and source drill-down"} <ArrowUpRight className="size-4" />
              </a>
            </div>
            <div className="grid border-y border-[#CBD4CF] sm:grid-cols-2 xl:grid-cols-4">
              {[
                [`${catalogEntries} → ${executableSources} → ${scheduledMonitors}`, zh ? "来源目录 → 可执行来源 → 主动监测" : "Catalog → Exec → Scheduled"],
                [health ? `${health.healthy} / ${health.degraded} / ${health.blocked}` : "—", zh ? "健康 / 降级 / 阻塞" : "Healthy / Degraded / Blocked"],
                [formatPercent(lastHour?.scheduled_run_success_rate), zh ? "最近 1h 监测执行成功率" : "Last 1h scheduled run OK"],
                [formatDuration(lastHour?.queue_delay_p95_seconds), zh ? "最近 1h 排队 p95" : "Last 1h queue p95"],
              ].map(([value, label], index) => (
                <div key={label} className={index ? "border-t border-[#D6DDD8] px-4 py-5 sm:border-l sm:border-t-0" : "px-4 py-5"}>
                  <div className="text-[22px] font-medium tracking-[-.025em] text-[#21353D]">{value}</div>
                  <div className="mt-2 text-[13px] leading-5 text-[#718084]">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <InvestigationDemo lang={lang} />

      <section className="bg-[#F7F7ED]">
        <div className="mx-auto max-w-[1180px] px-5 py-20 lg:py-24">
          <div data-reveal className="max-w-[780px]">
            <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#718084]">{zh ? "调查背后的数据" : "THE DATA BEHIND THE INVESTIGATION"}</div>
            <h2 className="sf-display mt-3 text-[34px] leading-[1.14] text-[#21353D] sm:text-[38px]">
              {zh ? "同一份调查里，事件规模和证据角色被分别保留。" : "Incident scale and evidence roles stay distinct inside the same investigation."}
            </h2>
            <p className="mt-4 text-[16px] leading-7 text-[#5C6D72]">{zh ? hfCase.summaryZh : hfCase.summaryEn}</p>
          </div>

          <div className="mt-10 grid gap-12 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="border-t border-[#C9D2CD]">
              {hfCase.metrics.map(([value, zhLabel, enLabel], index) => (
                <div key={value + index} className="border-b border-[#D6DDD8] py-6">
                  <div className="text-[38px] font-medium tracking-[-.045em] text-[#21353D]">{value}</div>
                  <div className="mt-1 text-[14px] leading-6 text-[#718084]">{zh ? zhLabel : enLabel}</div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#C9D2CD]">
              {relations.map(([state, detail], index) => (
                <motion.div
                  key={state}
                  data-reveal
                  whileHover={{ x: 6 }}
                  className="grid gap-4 border-b border-[#D6DDD8] py-6 sm:grid-cols-[48px_140px_minmax(0,1fr)]"
                >
                  <div className="text-[13px] font-medium text-[#899598]">0{index + 1}</div>
                  <div className="text-[15px] font-medium text-[#21353D]">{state}</div>
                  <div className="text-[16px] leading-7 text-[#5C6D72]">{detail}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#D6DDD8] bg-[#F7F7ED]">
        <div className="mx-auto max-w-[1180px] px-5 py-20 lg:py-28">
          <div data-reveal className="grid gap-12 lg:grid-cols-[360px_minmax(0,1fr)]">
            <div>
              <div className="text-[13px] font-medium uppercase tracking-[.12em] text-[#6B7B80]">
                {zh ? "系统能力" : "WHAT THE SYSTEM DOES"}
              </div>
              <h2 className="sf-display mt-4 text-[32px] leading-[1.15] text-[#21353D] sm:text-[37px]">
                {zh ? `${catalogEntries} 个来源条目最终汇入同一份调查状态。` : `${catalogEntries} source entries converge into one investigation state.`}
              </h2>
            </div>

            <div className="border-t border-[#CDD5D1]">
              {capability.map(([title, body], index) => (
                <div key={title} data-reveal style={{ "--sf-reveal-delay": (index * 45) + "ms" }} className="grid gap-4 border-b border-[#D8DEDA] py-7 sm:grid-cols-[54px_180px_minmax(0,1fr)]">
                  <div className="text-[13px] font-medium text-[#8A979A]">0{index + 1}</div>
                  <div className="text-[17px] font-medium text-[#21353D]">{title}</div>
                  <p className="text-[16px] leading-7 text-[#5C6D72]">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#21353D] text-[#F7F7ED]">
        <div className="mx-auto max-w-[1180px] px-5 py-20 lg:py-24">
          <div data-reveal className="grid gap-10 lg:grid-cols-[330px_minmax(0,1fr)]">
            <div>
              <div className="text-[13px] font-medium uppercase tracking-[.12em] text-[#B7C5C6]">
                {zh ? "调查主链" : "INVESTIGATION PIPELINE"}
              </div>
              <h2 className="sf-display mt-4 text-[32px] leading-[1.15] sm:text-[37px]">
                {zh ? "每一步都在更新同一个调查状态。" : "Every stage updates the same investigation."}
              </h2>
              <p className="mt-5 text-[15px] leading-7 text-[#C2CDCE]">
                {zh
                  ? "从监测、证据保存、富化关联，到自动调查和研判，历史版本始终保留，任何结论都能够回到原始材料。"
                  : "From monitoring and evidence preservation to enrichment, investigation and decision, historical revisions remain preserved and every conclusion resolves to source material."}
              </p>
            </div>

            <div className="border-t border-[#52656B]">
              {pipeline.map(([module, zhTitle, enTitle, zhDesc, enDesc], index) => (
                <div key={module} data-reveal style={{ "--sf-reveal-delay": (index * 35) + "ms" }} className="grid gap-3 border-b border-[#43575D] py-5 sm:grid-cols-[60px_170px_minmax(0,1fr)]">
                  <div className="text-[13px] font-medium text-[#91A2A6]">{module}</div>
                  <div className="text-[16px] font-medium">{zh ? zhTitle : enTitle}</div>
                  <div className="text-[15px] leading-7 text-[#B8C5C7]">{zh ? zhDesc : enDesc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F7F7ED]">
        <div className="mx-auto max-w-[1180px] px-5 py-20 lg:py-28">
          <div data-reveal className="max-w-[900px]">
            <div className="text-[13px] font-medium uppercase tracking-[.12em] text-[#6B7B80]">
              {zh ? "当前系统" : "CURRENT SYSTEM"}
            </div>
            <h2 className="sf-display mt-4 text-[32px] leading-[1.15] text-[#21353D] sm:text-[37px]">
              {zh ? "真实来源、真实案例和可回放记录共同构成当前展示。" : "Real sources, real cases and replayable records make up the current showcase."}
            </h2>
            {projectStatus ? (
              <div className="mt-6 border-l border-[#B8C7C2] pl-5">
                <div className="text-[16px] leading-7 text-[#41565D]">{zh ? projectStatus.phase_zh : projectStatus.phase_en}</div>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-[#718084]">
                  <span className="sf-mono">main@{projectStatus.main_sha}</span>
                  <span>{projectStatus.test_files} {zh ? "个测试文件" : "test files"}</span>
                  <span>{projectStatus.source_definitions} {zh ? "个 source definition" : "source definitions"}</span>
                </div>
                <div className="mt-3 text-[14px] leading-6 text-[#657579]">{zh ? projectStatus.next_evidence_zh : projectStatus.next_evidence_en}</div>
              </div>
            ) : null}
          </div>

          <div data-reveal className="mt-12 grid border-y border-[#CDD5D1] sm:grid-cols-2 lg:grid-cols-4">
            {[
              [String(catalogEntries), zh ? "具体来源条目" : "source entries"],
              ["8", zh ? "来源类别" : "source classes"],
              [String(executableSources), zh ? "可执行来源" : "executable sources"],
              [String(scheduledMonitors), zh ? "主动监测" : "scheduled monitors"],
            ].map(([value, label], index) => (
              <div key={label} className={"py-7 " + (index ? "border-t border-[#D8DEDA] sm:border-l sm:border-t-0" : "") + (index === 2 ? " sm:border-t lg:border-t-0" : "")}>
                <div className="px-5 text-[34px] font-medium tracking-[-.04em] text-[#21353D]">{value}</div>
                <div className="mt-2 px-5 text-[14px] text-[#657579]">{label}</div>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <ButtonLink href={zh ? "requirements.html" : "requirements.en.html"} variant="secondary">
              {zh ? "继续查看系统需求与设计" : "Continue to requirements and design"} <ArrowRight className="size-4" />
            </ButtonLink>
          </div>
        </div>
      </section>
    </Shell>
  )
}
