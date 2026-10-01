import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRight, Clock3, ExternalLink, GitBranch, ShieldCheck } from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, WorkspaceHeader } from "../components/ui"
import { stages } from "../data"
import { cn } from "../lib"
import caseData from "../cases.generated.json"

function CaseGlyph({ index }) {
  return (
    <motion.div
      initial={{ opacity: .78, y: 5 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover="hover"
      viewport={{ once: true, amount: .55 }}
      transition={{ duration: .3, ease: [.22, 1, .36, 1] }}
      className="group relative h-[118px] overflow-hidden rounded-[26px] border border-[#D6DDD8] bg-[#EFF2EA]"
    >
      <div className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(33,53,61,.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(33,53,61,.05)_1px,transparent_1px)] [background-size:24px_24px]" />
      <motion.div
        className="absolute left-[18%] top-1/2 h-px w-[64%] origin-left bg-[#195A69]/50"
        initial={{ scaleX: .45 }}
        variants={{ hover: { scaleX: 1, rotate: index % 2 ? 8 : -8 } }}
        transition={{ duration: .42, ease: [.22, 1, .36, 1] }}
      />
      <motion.div
        className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#B8C7C2] bg-[#F7F7ED] text-[#195A69]"
        variants={{ hover: { scale: 1.13 } }}
        transition={{ duration: .24, ease: [.22, 1, .36, 1] }}
      >
        <ShieldCheck className="size-4" />
      </motion.div>
      <div className="absolute bottom-3 left-3 text-[11px] font-medium tracking-[.1em] text-[#7A878A]">{String(index + 1).padStart(2, "0")}</div>
    </motion.div>
  )
}

export function Lifecycle({ lang }) {
  const zh = lang === "zh"
  const corpus = zh ? caseData.zh : caseData.en
  const initialFromUrl = new URLSearchParams(window.location.search).get("case")
  const initialCase = initialFromUrl && corpus[initialFromUrl] ? initialFromUrl : "huggingface-agent-intrusion"
  const [caseId, setCaseId] = useState(initialCase)
  const [stage, setStage] = useState("context")
  const [replayStep, setReplayStep] = useState(1)

  const selectedCase = corpus[caseId] || corpus["huggingface-agent-intrusion"]
  const selectedStage = selectedCase.stages.find((item) => item.id === stage) || selectedCase.stages[0]
  const replay = zh ? caseData.replay.zh : caseData.replay.en
  const replayEvent = replay.events[Math.min(replayStep, replay.events.length - 1)]
  const caseList = caseData.order.map((id) => [id, corpus[id]]).filter(([, item]) => item)

  function chooseCase(id) {
    setCaseId(id)
    setStage("context")
    const url = new URL(window.location.href)
    url.searchParams.set("case", id)
    window.history.replaceState({}, "", url)
  }

  return (
    <Shell lang={lang} page="lifecycle">
      <WorkspaceHeader
        eyebrow={zh ? "真实调查" : "Real investigations"}
        title={zh ? "调查工作台" : "Investigation workbench"}
        description={zh
          ? "8 个真实调查案例保留完整处理阶段、来源事实、待补证据、调查约束和原始来源链接。页面把它们展开成一条连续调查叙事：先选事件，再沿阶段读取输入、处理、输出和证据边界，最后回放历史状态如何变化。"
          : "Eight real investigations preserve complete stages, source facts, evidence needs, investigation checks and original links. Select a case, follow its stage semantics, then replay how the investigation changed over time."}
      />

      <div className="mx-auto max-w-[1180px] px-5 py-16 lg:py-20">
        <section>
          <div data-reveal className="max-w-[760px]">
            <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#718084]">{zh ? "案例索引" : "CASE INDEX"}</div>
            <h2 className="mt-3 text-[38px] font-medium leading-[1.1] tracking-[-.04em] text-[#21353D]">
              {zh ? "每个案例都来自真实公开材料。" : "Every case is built from real public material."}
            </h2>
            <p className="mt-4 text-[16px] leading-7 text-[#5C6D72]">
              {zh ? "选择一个案例后，下面会恢复它的完整调查状态；来源、阶段和历史版本始终跟随该案例。" : "Selecting a case restores its full investigation state below, with sources, stages and history attached to the same case."}
            </p>
          </div>

          <div className="mt-9 border-b border-[#C9D2CD]">
            {caseList.map(([id, item], index) => {
              const active = id === caseId
              return (
                <motion.button
                  key={id}
                  type="button"
                  onClick={() => chooseCase(id)}
                  whileHover="hover"
                  className="group relative grid w-full gap-6 border-t border-[#D6DDD8] py-6 text-left md:grid-cols-[160px_minmax(0,1fr)_120px] md:items-center"
                >
                  {active ? (
                    <motion.span
                      layoutId="case-active-line"
                      className="absolute inset-y-0 left-0 w-[3px] bg-[#195A69]"
                      transition={{ duration: .26, ease: [.22, 1, .36, 1] }}
                    />
                  ) : null}
                  <CaseGlyph index={index} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3 text-[12px] font-medium uppercase tracking-[.08em] text-[#7A878A]">
                      <span>{item.sampleKind}</span><span>·</span><span>{item.pathLabel}</span>
                    </div>
                    <h3 className={cn("mt-2 text-[22px] font-medium tracking-[-.025em] transition-colors duration-200", active ? "text-[#195A69]" : "text-[#21353D] group-hover:text-[#195A69]")}>{item.title}</h3>
                    <p className="mt-2 line-clamp-2 max-w-[760px] text-[14px] leading-6 text-[#657579]">{item.summary}</p>
                  </div>
                  <div className="flex items-center justify-end gap-2 text-[13px] font-medium text-[#195A69]">
                    {active ? (zh ? "当前案例" : "selected") : (zh ? "打开" : "open")}
                    <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </motion.button>
              )
            })}
          </div>
        </section>

        <section className="mt-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={caseId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: .34, ease: [.22, 1, .36, 1] }}
            >
              <div className="max-w-[920px]">
                <div className="flex flex-wrap items-center gap-3 text-[12px] font-medium uppercase tracking-[.08em] text-[#718084]">
                  <span>{selectedCase.sampleKind}</span><span>·</span><span>{selectedCase.pathLabel}</span><span>·</span><span>{selectedCase.status}</span>
                </div>
                <h2 className="mt-4 text-[42px] font-medium leading-[1.08] tracking-[-.045em] text-[#21353D] sm:text-[52px]">{selectedCase.title}</h2>
                <p className="mt-5 max-w-[920px] text-[17px] leading-8 text-[#5C6D72]">{selectedCase.summary}</p>
                <p className="mt-5 border-l border-[#B8C7C2] pl-5 text-[15px] leading-7 text-[#657579]">
                  {zh
                    ? <>当前路径：<span className="font-medium text-[#21353D]">{selectedCase.flowSummary}</span>。每个阶段得到的新证据都会回写同一调查案例，历史版本持续保留。</>
                    : <>Current path: <span className="font-medium text-[#21353D]">{selectedCase.flowSummary}</span>. New evidence returns to the same case while historical revisions remain preserved.</>}
                </p>
              </div>

              <div className="mt-10 overflow-x-auto border-y border-[#C9D2CD]">
                <div className="flex min-w-max">
                  {stages.map((item) => {
                    const active = item.id === stage
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setStage(item.id)}
                        className={cn("relative px-5 py-4 text-left text-[14px] transition-colors", active ? "text-[#195A69]" : "text-[#66767B] hover:text-[#21353D]")}
                      >
                        <span className="mr-2 text-[12px] text-[#8A979A]">{item.no}</span>
                        {zh ? item.zh[0] : item.en[0]}
                        {active ? <motion.span layoutId="stage-active" className="absolute inset-x-5 bottom-0 h-[2px] bg-[#195A69]" /> : null}
                      </button>
                    )
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={caseId + "-" + stage}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: .3, ease: [.22, 1, .36, 1] }}
                  className="py-12"
                >
                  <div className="grid gap-12 lg:grid-cols-[300px_minmax(0,1fr)]">
                    <div>
                      <div className="text-[12px] font-medium uppercase tracking-[.1em] text-[#718084]">{zh ? "当前阶段" : "CURRENT STAGE"}</div>
                      <h3 className="mt-3 text-[34px] font-medium leading-[1.12] tracking-[-.035em] text-[#21353D]">{selectedStage.title}</h3>
                      <p className="mt-4 text-[15px] leading-7 text-[#5C6D72]">
                        {zh ? "这个阶段负责完成以下任务：" + selectedStage.description : "This stage is responsible for the following task: " + selectedStage.description}
                      </p>
                    </div>

                    <div className="border-t border-[#C9D2CD]">
                      {[
                        [zh ? "输入" : "Input", selectedStage.input],
                        [zh ? "处理" : "Process", selectedStage.process],
                        [zh ? "输出" : "Output", selectedStage.output],
                        [zh ? "边界条件" : "Boundary", selectedStage.failure],
                      ].map(([label, value], index) => (
                        <motion.div
                          key={label}
                          data-reveal
                          whileHover={{ x: 5 }}
                          className="grid gap-4 border-b border-[#D6DDD8] py-6 sm:grid-cols-[48px_120px_minmax(0,1fr)]"
                        >
                          <div className="text-[13px] font-medium text-[#899598]">0{index + 1}</div>
                          <div className="text-[15px] font-medium text-[#21353D]">{label}</div>
                          <div className="text-[15px] leading-7 text-[#5C6D72]">{value}</div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-14 grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)]">
                    <div>
                      <div className="flex items-center gap-2 text-[13px] font-medium uppercase tracking-[.08em] text-[#A06D24]">
                        <GitBranch className="size-4" /> {zh ? "待补证据" : "EvidenceNeed"}
                      </div>
                      <p className="mt-3 text-[14px] leading-6 text-[#718084]">
                        {zh ? "这些问题直接驱动下一轮调查动作。" : "These questions directly drive the next investigation actions."}
                      </p>
                    </div>
                    <div className="border-t border-[#D8C9B4]">
                      {(selectedStage.questions || []).map((question, index) => (
                        <div key={question} className="grid gap-4 border-b border-[#E4D8C7] py-5 sm:grid-cols-[48px_minmax(0,1fr)]">
                          <div className="text-[13px] font-medium text-[#A06D24]">{String(index + 1).padStart(2, "0")}</div>
                          <div className="text-[15px] leading-7 text-[#5C6260]">{question}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedStage.details?.length ? (
                    <div className="mt-14 grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)]">
                      <div>
                        <div className="text-[13px] font-medium uppercase tracking-[.08em] text-[#718084]">{zh ? "当前状态细节" : "CURRENT STATE DETAILS"}</div>
                      </div>
                      <div className="border-t border-[#C9D2CD]">
                        {selectedStage.details.map(([label, value]) => (
                          <div key={label} className="grid gap-3 border-b border-[#D6DDD8] py-5 sm:grid-cols-[180px_minmax(0,1fr)]">
                            <div className="text-[14px] font-medium text-[#21353D]">{label}</div>
                            <div className="text-[14px] leading-7 text-[#5C6D72]">{value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </section>

        <section className="mt-12 border-y border-[#C9D2CD] py-14">
          <div data-reveal className="grid gap-12 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="lg:sticky lg:top-[110px] lg:self-start">
              <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[.1em] text-[#718084]">
                {zh ? "调查检查器" : "INVESTIGATION INSPECTOR"} <span className="size-2 rounded-full bg-emerald-500" />
              </div>
              <h2 className="mt-3 text-[32px] font-medium leading-[1.12] tracking-[-.035em] text-[#21353D]">{selectedCase.status}</h2>
              <p className="mt-4 text-[14px] leading-7 text-[#5C6D72]">
                {zh ? "来源事实、阶段来源、调查约束和对象身份都保持在当前案例旁边，便于检查结论依据。" : "Source facts, stage sources, investigation checks and identity remain attached to the current case."}
              </p>
            </div>

            <div className="space-y-12">
              <div>
                <h3 className="text-[18px] font-medium text-[#21353D]">{zh ? "调查案例来源事实" : "Case source facts"}</h3>
                <div className="mt-4 border-t border-[#D6DDD8]">
                  {(selectedCase.sourceFacts || []).map(([name, detail], index) => (
                    <div key={name} className="grid gap-3 border-b border-[#D6DDD8] py-5 sm:grid-cols-[200px_minmax(0,1fr)]">
                      <div className="flex items-center gap-2 text-[14px] font-medium text-[#21353D]">
                        <span className={cn("size-2 rounded-full", index < 2 ? "bg-emerald-500" : index < 5 ? "bg-[#195A69]" : "bg-[#899598]")} />
                        {name}
                      </div>
                      <div className="text-[14px] leading-7 text-[#5C6D72]">{detail}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-10 md:grid-cols-2">
                <div>
                  <h3 className="text-[18px] font-medium text-[#21353D]">{zh ? "本阶段来源" : "Stage sources"}</h3>
                  <div className="mt-4 border-t border-[#D6DDD8]">
                    {(selectedStage.sources || []).map(([name, href]) => (
                      <a key={href} href={href} target="_blank" rel="noreferrer" className="group flex items-center justify-between gap-3 border-b border-[#D6DDD8] py-4 text-[14px] font-medium text-[#195A69]">
                        <span>{name}</span><ExternalLink className="size-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-[18px] font-medium text-[#21353D]">{zh ? "调查约束" : "Investigation checks"}</h3>
                  <div className="mt-4 border-t border-[#D6DDD8]">
                    {(selectedCase.checks || []).map((item, index) => (
                      <div key={item} className="grid grid-cols-[36px_minmax(0,1fr)] gap-3 border-b border-[#D6DDD8] py-4">
                        <span className="text-[12px] text-[#899598]">{String(index + 1).padStart(2, "0")}</span>
                        <span className="text-[14px] leading-6 text-[#5C6D72]">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-[18px] font-medium text-[#21353D]">{zh ? "对象身份" : "Identity set"}</h3>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-y border-[#D6DDD8] py-5 text-[14px] text-[#5C6D72]">
                  {(selectedCase.identity || []).map((item) => <span key={item}>{item}</span>)}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {caseId === "huggingface-agent-intrusion" ? (
        <section className="border-t border-[#D6DDD8] bg-[#EDF2EE]">
          <div className="mx-auto max-w-[1180px] px-5 py-16 lg:py-20">
            <div data-reveal className="max-w-[760px]">
              <div className="text-[12px] font-medium uppercase tracking-[.1em] text-[#195A69]">{replay.kicker}</div>
              <h2 className="mt-3 text-[40px] font-medium leading-[1.1] tracking-[-.04em] text-[#21353D]">{replay.title}</h2>
              <p className="mt-4 text-[16px] leading-7 text-[#5C6D72]">{replay.intro}</p>
            </div>

            <div className="mt-10 grid gap-12 lg:grid-cols-[310px_minmax(0,1fr)]">
              <div className="border-t border-[#C9D2CD]">
                {replay.events.map((event, index) => {
                  const active = replayStep === index
                  return (
                    <button
                      key={event.title}
                      type="button"
                      onClick={() => setReplayStep(index)}
                      className="group relative grid w-full grid-cols-[44px_minmax(0,1fr)] gap-3 border-b border-[#D6DDD8] py-5 text-left"
                    >
                      {active ? <motion.span layoutId="replay-active" className="absolute inset-y-0 left-0 w-[2px] bg-[#195A69]" /> : null}
                      <div className={cn("text-[12px] font-medium", active ? "text-[#195A69]" : "text-[#899598]")}>{String(index + 1).padStart(2, "0")}</div>
                      <div>
                        <div className={cn("text-[13px] font-medium", active ? "text-[#195A69]" : "text-[#718084]")}>{event.shortAt}</div>
                        <div className={cn("mt-1 text-[14px] leading-6 transition-colors", active ? "text-[#21353D]" : "text-[#5C6D72] group-hover:text-[#21353D]")}>{event.title}</div>
                      </div>
                    </button>
                  )
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.article
                  key={replayEvent.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: .3, ease: [.22, 1, .36, 1] }}
                >
                  <div className="flex flex-wrap items-center gap-3 text-[12px] font-medium uppercase tracking-[.08em] text-[#718084]">
                    <span>{replayEvent.stageLabel}</span><span>·</span><span>{replayEvent.typeLabel}</span><span>·</span>
                    <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" />{replayEvent.at}</span>
                  </div>
                  <h3 className="mt-4 text-[32px] font-medium leading-[1.12] tracking-[-.035em] text-[#21353D]">{replayEvent.title}</h3>
                  <p className="mt-4 text-[16px] leading-8 text-[#5C6D72]">{replayEvent.summary}</p>

                  <div className="mt-9 grid gap-8 border-y border-[#C9D2CD] py-7 md:grid-cols-2">
                    <div>
                      <div className="text-[12px] font-medium uppercase tracking-[.08em] text-[#718084]">{replay.changeLabel}</div>
                      <p className="mt-3 text-[15px] leading-7 text-[#4F6268]">{replayEvent.change}</p>
                    </div>
                    <div>
                      <div className="text-[12px] font-medium uppercase tracking-[.08em] text-[#718084]">{replay.questionLabel}</div>
                      <p className="mt-3 text-[15px] leading-7 text-[#4F6268]">{replayEvent.open}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 border-b border-[#C9D2CD] sm:grid-cols-4">
                    {[
                      [replay.metricLabels.step, String(replayStep + 1).padStart(2, "0") + " / " + String(replay.events.length).padStart(2, "0")],
                      [replay.metricLabels.lanes, replayEvent.lanes],
                      [replay.metricLabels.relations, replayEvent.relations],
                      [replay.metricLabels.questions, replayEvent.questions],
                    ].map(([label, value]) => (
                      <div key={label} className="py-5">
                        <div className="text-[12px] text-[#718084]">{label}</div>
                        <div className="mt-1 text-[21px] font-medium text-[#21353D]">{value}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 border-l border-[#B8C7C2] pl-5">
                    <div className="text-[12px] font-medium uppercase tracking-[.08em] text-[#718084]">{replay.streamTitle}</div>
                    <p className="mt-2 text-[15px] leading-7 text-[#5C6D72]">{replayEvent.streamText}</p>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>
          </div>
        </section>
      ) : null}
    </Shell>
  )
}
