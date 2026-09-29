import { useMemo, useState } from "react"
import {
  ExternalLink,
  Filter,
  GitBranch,
  MoreHorizontal,
  Search,
  ShieldCheck,
} from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, SectionHeading, WorkspaceHeader } from "../components/ui"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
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
  const [query, setQuery] = useState("")

  const selectedCase = corpus[caseId] || corpus["huggingface-agent-intrusion"]
  const selectedStage = selectedCase.stages.find((item) => item.id === stage) || selectedCase.stages[0]

  const caseList = useMemo(() => {
    const q = query.trim().toLowerCase()
    return caseData.order
      .map((id) => [id, corpus[id]])
      .filter(([, item]) => item && (!q || item.title.toLowerCase().includes(q) || item.summary?.toLowerCase().includes(q)))
  }, [query, corpus])

  return (
    <Shell lang={lang} page="lifecycle">
      <WorkspaceHeader
        eyebrow={zh ? "Case × Stage" : "Case × Stage"}
        title={zh ? "调查工作台" : "Investigation workbench"}
        description={zh
          ? "左侧选择真实 Case，中间推进调查阶段，右侧固定 EvidenceNeed、来源事实、调查约束和来源链接。"
          : "Choose a real Case on the left, advance the investigation stage in the center, and keep EvidenceNeed, source facts, checks and source links pinned on the right."}
      />

      <div className="mx-auto max-w-[1700px] px-3 py-4 sm:px-4 lg:px-5">
        <div className="grid min-h-[760px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_60px_rgba(42,60,92,.08)] lg:grid-cols-[270px_minmax(0,1fr)_340px]">
          <aside className="border-b border-slate-200 bg-[#F7F7F4] lg:border-b-0 lg:border-r">
            <div className="border-b border-slate-200 p-3">
              <div className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 shadow-sm">
                <Search className="size-4 text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={zh ? "搜索 Case…" : "Search cases…"}
                  className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-slate-400"
                />
                <Filter className="size-4 text-slate-300" />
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
                        "mb-1 w-full rounded-xl px-3 py-3 text-left transition",
                        active ? "bg-[#2A3C5C] text-white shadow-sm" : "text-slate-700 hover:bg-white"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <span className={cn("mt-1 grid size-8 shrink-0 place-items-center rounded-lg", active ? "bg-white/10 text-[#BCE5D6]" : "bg-[#2A3C5C]/7 text-[#2A3C5C]")}>
                          <ShieldCheck className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <div className={cn("line-clamp-2 text-[14px] font-semibold leading-5", active ? "text-white" : "text-slate-900")}>{item.title}</div>
                          <div className={cn("mt-1 line-clamp-1 text-[14px]", active ? "text-white/55" : "text-slate-400")}>{item.sampleKind}</div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </ScrollArea>
          </aside>

          <main className="min-w-0">
            <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="blue">{selectedCase.sampleKind}</Badge>
                    <Badge tone="cyan">{selectedCase.pathLabel}</Badge>
                  </div>
                  <h2 className="mt-3 text-[23px] font-semibold leading-tight tracking-[-.025em] text-slate-950">{selectedCase.title}</h2>
                  <p className="mt-2 max-w-[900px] text-[14px] leading-6 text-slate-600">{selectedCase.summary}</p>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="grid size-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm hover:text-slate-900">
                      <MoreHorizontal className="size-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>{zh ? "复制 Case ID" : "Copy Case ID"}</DropdownMenuItem>
                    <DropdownMenuItem>{zh ? "打开历史 revision" : "Open revision history"}</DropdownMenuItem>
                    <DropdownMenuItem>{zh ? "导出调查摘要" : "Export investigation summary"}</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-[14px] leading-5 text-slate-600">
                <span className="font-semibold text-slate-800">{zh ? "处理路径：" : "Flow: "}</span>{selectedCase.flowSummary}
              </div>
            </div>

            <Tabs value={stage} onValueChange={setStage} className="min-w-0">
              <div className="overflow-x-auto border-b border-slate-200 px-4 sm:px-5">
                <TabsList className="my-2 min-w-max bg-transparent p-0">
                  {stages.map((item) => (
                    <TabsTrigger
                      key={item.id}
                      value={item.id}
                      className="rounded-none border-b-2 border-transparent bg-transparent px-3 py-3 shadow-none data-[state=active]:border-[#1772B4] data-[state=active]:bg-transparent data-[state=active]:text-[#1661AB] data-[state=active]:shadow-none"
                    >
                      <span className="mr-2 text-[14px] text-slate-400">{item.no}</span>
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
                        <SectionHeading title={stageData.title} description={stageData.description} />

                        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
                          <div className="rounded-xl border border-slate-200 bg-white px-4 shadow-sm">
                            <Accordion type="multiple" defaultValue={["input", "process", "output"]}>
                              <AccordionItem value="input">
                                <AccordionTrigger>{zh ? "输入" : "Input"}</AccordionTrigger>
                                <AccordionContent>{stageData.input}</AccordionContent>
                              </AccordionItem>
                              <AccordionItem value="process">
                                <AccordionTrigger>{zh ? "处理" : "Process"}</AccordionTrigger>
                                <AccordionContent>{stageData.process}</AccordionContent>
                              </AccordionItem>
                              <AccordionItem value="output">
                                <AccordionTrigger>{zh ? "输出" : "Output"}</AccordionTrigger>
                                <AccordionContent>{stageData.output}</AccordionContent>
                              </AccordionItem>
                              <AccordionItem value="failure">
                                <AccordionTrigger>{zh ? "失败边界" : "Failure boundary"}</AccordionTrigger>
                                <AccordionContent>{stageData.failure}</AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          </div>

                          <div className="rounded-xl border border-[#D9A40E]/25 bg-[#D9A40E]/8 p-4">
                            <div className="flex items-center gap-2 text-[15px] font-semibold text-[#806332]">
                              <GitBranch className="size-4" /> EvidenceNeed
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
                            <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                              {stageData.details.map(([label, value]) => (
                                <div key={label} className="grid gap-2 px-4 py-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                                  <div className="text-[14px] font-semibold text-slate-900">{label}</div>
                                  <div className="text-[14px] leading-6 text-slate-600">{value}</div>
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

          <aside className="border-t border-slate-200 bg-white lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div>
                <div className="text-[15px] font-semibold text-slate-900">{zh ? "调查检查器" : "Inspector"}</div>
                <div className="mt-0.5 text-[14px] text-slate-400">{selectedCase.status}</div>
              </div>
              <Badge tone="green">live</Badge>
            </div>

            <ScrollArea className="h-[700px]">
              <div className="p-4">
                <Accordion type="multiple" defaultValue={["facts", "sources"]}>
                  <AccordionItem value="facts">
                    <AccordionTrigger>{zh ? "Case 来源事实" : "Case source facts"}</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        {(selectedCase.sourceFacts || []).map(([name, detail], index) => (
                          <div key={name}>
                            <div className="flex items-center gap-2">
                              <span className={cn("size-2 rounded-full", index < 2 ? "bg-emerald-500" : index < 5 ? "bg-[#1772B4]" : "bg-slate-400")} />
                              <div className="text-[14px] font-semibold text-slate-900">{name}</div>
                            </div>
                            <div className="mt-1 pl-4 text-[14px] leading-6 text-slate-600">{detail}</div>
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
                          <a key={href} href={href} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-[14px] font-medium text-[#1661AB] hover:bg-slate-50">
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
                        {(selectedCase.checks || []).map((item) => <li key={item} className="border-l-2 border-[#BCE5D6] pl-3 text-[14px] leading-6 text-slate-600">{item}</li>)}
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
    </Shell>
  )
}
