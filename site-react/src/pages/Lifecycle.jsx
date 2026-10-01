import { useState } from "react"
import { motion } from "motion/react"
import {
  Clock3,
  ExternalLink,
  GitBranch,
  ShieldCheck,
} from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, SectionHeading, WorkspaceHeader } from "../components/ui"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  ScrollArea,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/primitives"
import { stages } from "../data"
import { cn } from "../lib"
import caseData from "../cases.generated.json"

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

  return (
    <Shell lang={lang} page="lifecycle">
      <WorkspaceHeader
        eyebrow={zh ? "调查案例 × 阶段" : "Case × Stage"}
        title={zh ? "调查工作台" : "Investigation workbench"}
        description={zh
          ? "工作台把一次调查拆成调查案例、处理阶段和证据检查器三个同时可见的层次。左侧选择真实调查案例，中间展示当前阶段如何消费输入、产生状态和暴露证据边界，右侧持续保留待补证据、来源事实、调查约束和原始来源链接。"
          : "The workbench keeps three layers of an investigation visible at the same time: the Case, its processing stage and the evidence inspector. The left side selects a real Case, the center explains how the active stage consumes input, produces state and exposes failure boundaries, and the right side keeps EvidenceNeed, source facts, investigation checks and original source links in view."}
      />

      <div className="mx-auto max-w-[1700px] px-3 py-4 sm:px-4 lg:px-5">
        <div data-reveal className="grid min-h-[760px] overflow-hidden rounded-2xl border border-[#D1D9E6] bg-white shadow-[0_18px_60px_rgba(42,60,92,.08)] lg:grid-cols-[270px_minmax(0,1fr)_340px]">
          <aside className="border-b border-[#D1D9E6] bg-[#F7F7F4] lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between border-b border-[#D1D9E6] px-4 py-3">
              <div data-reveal>
                <div className="text-[14px] font-semibold text-slate-900">{zh ? "真实调查案例" : "Real cases"}</div>
                <div className="mt-1 text-[14px] leading-6 text-slate-600">
                  {zh
                    ? "这里列出 " + caseList.length + " 个使用真实公开材料构建的调查对象。选择任意调查案例后，中间区域会恢复该案例的完整调查状态。"
                    : "This list contains " + caseList.length + " investigations built from real public material. Selecting a Case restores its complete investigation state in the center workspace."}
                </div>
              </div>
            </div>

            <ScrollArea className="h-[250px] lg:h-[700px]">
              <div className="p-2">
                {caseList.map(([id, item]) => {
                  const active = id === caseId
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setCaseId(id)
                        setStage("context")
                        const url = new URL(window.location.href)
                        url.searchParams.set("case", id)
                        window.history.replaceState({}, "", url)
                      }}
                      className={cn(
                        "mb-1 w-full rounded-xl px-3 py-3 text-left transition-[background-color,color,box-shadow,transform] duration-200 ease-[var(--sf-ease-out)] active:scale-[.99]",
                        active ? "bg-[#EAF0FF] text-[#1E47B8] shadow-sm" : "text-slate-700 hover:bg-white"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <span className={cn("mt-1 grid size-8 shrink-0 place-items-center rounded-lg", active ? "bg-white text-[#2559D6]" : "bg-slate-100 text-slate-700")}>
                          <ShieldCheck className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <div className={cn("line-clamp-2 text-[14px] font-semibold leading-5", active ? "text-[#1E47B8]" : "text-slate-900")}>{item.title}</div>
                          <div className={cn("mt-1 line-clamp-1 text-[14px]", active ? "text-[#5070B8]" : "text-slate-600")}>{item.sampleKind}</div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </ScrollArea>
          </aside>

          <main className="min-w-0">
            <div className="border-b border-[#D1D9E6] px-4 py-4 sm:px-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="blue">{selectedCase.sampleKind}</Badge>
                    <Badge tone="cyan">{selectedCase.pathLabel}</Badge>
                  </div>
                  <h2 className="mt-3 text-[23px] font-semibold leading-tight tracking-[-.025em] text-slate-950">{selectedCase.title}</h2>
                  <p className="mt-2 max-w-[900px] text-[14px] leading-6 text-slate-700">{selectedCase.summary}</p>
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-[14px] leading-5 text-slate-700">
                {zh
                  ? <>这个调查案例当前沿 <span className="font-semibold text-slate-800">“{selectedCase.flowSummary}”</span> 这条路径推进；每个阶段得到的新证据都会回写同一案例，并保留此前历史版本。</>
                  : <>This Case currently progresses through <span className="font-semibold text-slate-800">“{selectedCase.flowSummary}”</span>. Evidence produced at every stage returns to the same Case while previous revisions remain preserved.</>}
              </div>
            </div>

            <Tabs value={stage} onValueChange={setStage} className="min-w-0">
              <div className="overflow-x-auto border-b border-[#D1D9E6] px-4 sm:px-5">
                <TabsList className="my-2 min-w-max bg-transparent p-0">
                  {stages.map((item) => (
                    <TabsTrigger
                      key={item.id}
                      value={item.id}
                      className="rounded-none border-b-2 border-transparent bg-transparent px-3 py-3 shadow-none data-[state=active]:border-[#2559D6] data-[state=active]:bg-transparent data-[state=active]:text-[#1E47B8] data-[state=active]:shadow-none"
                    >
                      <span className="mr-2 text-[14px] text-slate-600">{item.no}</span>
                      {zh ? item.zh[0] : item.en[0]}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              {stages.map((item) => {
                const stageData = selectedCase.stages.find((entry) => entry.id === item.id) || selectedCase.stages[0]
                return (
                  <TabsContent key={item.id} value={item.id} className="outline-none">
                    <ScrollArea className="h-[610px]">
                      <div className="p-4 sm:p-5">
                        <SectionHeading
                          title={stageData.title}
                          description={zh
                            ? "这个阶段负责完成以下任务：" + stageData.description
                            : "This stage is responsible for the following task: " + stageData.description}
                        />

                        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
                          <div className="rounded-xl border border-[#D1D9E6] bg-white px-4 shadow-sm">
                            <Accordion type="multiple" defaultValue={["input", "process", "output"]}>
                              <AccordionItem value="input">
                                <AccordionTrigger>{zh ? "输入" : "Input"}</AccordionTrigger>
                                <AccordionContent>
                                  {zh ? <>这个阶段读取的输入是：{stageData.input}</> : <>This stage reads the following input: {stageData.input}</>}
                                </AccordionContent>
                              </AccordionItem>
                              <AccordionItem value="process">
                                <AccordionTrigger>{zh ? "处理" : "Process"}</AccordionTrigger>
                                <AccordionContent>
                                  {zh ? <>系统在这个阶段执行以下处理：{stageData.process}</> : <>The system performs the following processing in this stage: {stageData.process}</>}
                                </AccordionContent>
                              </AccordionItem>
                              <AccordionItem value="output">
                                <AccordionTrigger>{zh ? "输出" : "Output"}</AccordionTrigger>
                                <AccordionContent>
                                  {zh ? <>这个阶段完成后，系统得到以下可继续使用的状态：{stageData.output}</> : <>After this stage completes, the system produces the following state for later use: {stageData.output}</>}
                                </AccordionContent>
                              </AccordionItem>
                              <AccordionItem value="failure">
                                <AccordionTrigger>{zh ? "边界条件" : "Failure boundary"}</AccordionTrigger>
                                <AccordionContent>
                                  {zh ? <>这个阶段明确记录以下边界条件：{stageData.failure}</> : <>This stage explicitly preserves the following failure boundary: {stageData.failure}</>}
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          </div>

                          <div className="rounded-xl border border-[#B7791F]/25 bg-[#B7791F]/8 p-4">
                            <div className="flex items-center gap-2 text-[15px] font-semibold text-[#806332]">
                              <GitBranch className="size-4" /> {zh ? "待补证据" : "EvidenceNeed"}
                            </div>
                            <div className="mt-3 space-y-3">
                              {(stageData.questions || []).map((question, index) => (
                                <div key={question} className="flex gap-3 text-[14px] leading-6 text-slate-700">
                                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-[14px] font-semibold text-[#806332] shadow-sm">{index + 1}</span>
                                  <span>{question}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {stageData.details?.length ? (
                          <div className="mt-6">
                            <SectionHeading title={zh ? "当前状态细节" : "Current state details"} />
                            <div className="mt-4 divide-y divide-[#D1D9E6] rounded-xl border border-[#D1D9E6] bg-white">
                              {stageData.details.map(([label, value]) => (
                                <div key={label} className="grid gap-2 px-4 py-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                                  <div className="text-[14px] font-semibold text-slate-900">{label}</div>
                                  <div className="text-[14px] leading-6 text-slate-700">{value}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </ScrollArea>
                  </TabsContent>
                )
              })}
            </Tabs>
          </main>

          <aside className="border-t border-[#D1D9E6] bg-white lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between border-b border-[#D1D9E6] px-4 py-3">
              <div>
                <div className="text-[15px] font-semibold text-slate-900">{zh ? "调查检查器" : "Inspector"}</div>
                <div className="mt-1 text-[14px] leading-6 text-slate-600">
                  {zh ? "当前调查案例处于“" + selectedCase.status + "”状态。" : "The current Case is in the following state: “" + selectedCase.status + ".”"}
                </div>
              </div>
              <Badge tone="green">live</Badge>
            </div>

            <ScrollArea className="h-[700px]">
              <div className="p-4">
                <Accordion type="multiple" defaultValue={["facts", "sources"]}>
                  <AccordionItem value="facts">
                    <AccordionTrigger>{zh ? "调查案例来源事实" : "Case source facts"}</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        {(selectedCase.sourceFacts || []).map(([name, detail], index) => (
                          <div key={name}>
                            <div className="flex items-center gap-2">
                              <span className={cn("size-2 rounded-full", index < 2 ? "bg-emerald-500" : index < 5 ? "bg-[#2559D6]" : "bg-slate-400")} />
                              <div className="text-[14px] font-semibold text-slate-900">{name}</div>
                            </div>
                            <div className="mt-1 pl-4 text-[14px] leading-6 text-slate-700">{detail}</div>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="sources">
                    <AccordionTrigger>{zh ? "本阶段来源" : "Stage sources"}</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-1">
                        {(selectedStage.sources || []).map(([name, href]) => (
                          <a key={href} href={href} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-[14px] font-medium text-[#1E47B8] hover:bg-slate-50">
                            <span className="line-clamp-2">{name}</span><ExternalLink className="size-3.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="checks">
                    <AccordionTrigger>{zh ? "调查约束" : "Investigation checks"}</AccordionTrigger>
                    <AccordionContent>
                      <ul className="space-y-3">
                        {(selectedCase.checks || []).map((item) => <li key={item} className="border-l-2 border-[#DDE9FF] pl-3 text-[14px] leading-6 text-slate-700">{item}</li>)}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="identity">
                    <AccordionTrigger>{zh ? "对象身份" : "Identity set"}</AccordionTrigger>
                    <AccordionContent>
                      <div className="flex flex-wrap gap-2">
                        {(selectedCase.identity || []).map((item) => <Badge key={item} tone="neutral">{item}</Badge>)}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </ScrollArea>
          </aside>
        </div>
      </div>

      {caseId === "huggingface-agent-intrusion" ? (
        <section className="border-t border-[#D1D9E6] bg-[#F7F9FC]">
          <div className="mx-auto max-w-[1500px] px-4 py-14 sm:px-5 lg:px-7 lg:py-16">
            <div className="grid gap-8 xl:grid-cols-[340px_minmax(0,1fr)]">
              <div>
                <div className="text-[14px] font-semibold text-[#2559D6]">{replay.kicker}</div>
                <h2 className="mt-3 text-[28px] font-semibold tracking-[-.035em] text-slate-950">{replay.title}</h2>
                <p className="mt-3 text-[15px] leading-7 text-slate-700">{replay.intro}</p>

                <div className="mt-6 border-y border-[#D1D9E6] bg-white">
                  {replay.events.map((event, index) => {
                    const active = replayStep === index
                    return (
                      <button
                        key={event.title}
                        type="button"
                        onClick={() => setReplayStep(index)}
                        className={cn(
                          "grid w-full grid-cols-[56px_minmax(0,1fr)] gap-3 border-t border-[#D1D9E6] px-4 py-4 text-left first:border-t-0 transition",
                          active ? "bg-[#EAF0FF]" : "hover:bg-slate-50"
                        )}
                      >
                        <div className={cn("text-[14px] font-semibold", active ? "text-[#2559D6]" : "text-slate-600")}>{String(index + 1).padStart(2, "0")}</div>
                        <div>
                          <div className={cn("text-[14px] font-semibold", active ? "text-[#1E47B8]" : "text-slate-900")}>{event.shortAt}</div>
                          <div className="mt-1 text-[14px] leading-6 text-slate-700">{event.title}</div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div data-reveal style={{ "--sf-reveal-delay": "60ms" }} className="overflow-hidden rounded-2xl border border-[#D1D9E6] bg-white shadow-sm">
                <motion.div
                  key={replayEvent.title}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: .22, ease: [.22, 1, .36, 1] }}
                >
                <div className="flex flex-col gap-5 border-b border-[#D1D9E6] px-5 py-5 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="blue">{replayEvent.stageLabel}</Badge>
                      <Badge tone={replayEvent.kind === "confirmed" ? "green" : replayEvent.kind === "related" ? "blue" : replayEvent.kind === "context" ? "neutral" : replayEvent.kind === "followup" ? "amber" : "violet"}>{replayEvent.typeLabel}</Badge>
                    </div>
                    <h3 className="mt-3 text-[23px] font-semibold tracking-[-.025em] text-slate-950">{replayEvent.title}</h3>
                    <p className="mt-3 max-w-[850px] text-[15px] leading-7 text-slate-700">{replayEvent.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-[14px] text-slate-600">
                    <Clock3 className="size-4" />{replayEvent.at}
                  </div>
                </div>

                <div className="grid md:grid-cols-2">
                  <div className="border-b border-[#D1D9E6] px-5 py-5 md:border-b-0 md:border-r">
                    <div className="text-[14px] font-semibold text-slate-900">{replay.changeLabel}</div>
                    <p className="mt-2 text-[15px] leading-7 text-slate-700">{replayEvent.change}</p>
                  </div>
                  <div className="px-5 py-5">
                    <div className="text-[14px] font-semibold text-slate-900">{replay.questionLabel}</div>
                    <p className="mt-2 text-[15px] leading-7 text-slate-700">{replayEvent.open}</p>
                  </div>
                </div>

                <div className="grid border-t border-[#D1D9E6] bg-slate-50 sm:grid-cols-4">
                  {[
                    [replay.metricLabels.step, String(replayStep + 1).padStart(2, "0") + " / " + String(replay.events.length).padStart(2, "0")],
                    [replay.metricLabels.lanes, replayEvent.lanes],
                    [replay.metricLabels.relations, replayEvent.relations],
                    [replay.metricLabels.questions, replayEvent.questions],
                  ].map(([label, value], index) => (
                    <div key={label} className={cn("px-4 py-4", index ? "border-t border-[#D1D9E6] sm:border-l sm:border-t-0" : "")}>
                      <div className="text-[14px] text-slate-600">{label}</div>
                      <div className="mt-1 text-[20px] font-semibold text-slate-950">{value}</div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#D1D9E6] px-5 py-5">
                  <div className="text-[14px] font-semibold text-slate-900">{replay.streamTitle}</div>
                  <p className="mt-2 text-[15px] leading-7 text-slate-700">{replayEvent.streamText}</p>
                </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </Shell>
  )
}
