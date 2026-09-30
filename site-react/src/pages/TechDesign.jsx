import { Braces, DatabaseZap, ExternalLink, Gauge, Workflow } from "lucide-react"
import { Shell } from "../components/Shell"
import { ArchitectureCanvas } from "../components/visuals"
import { Badge, ButtonLink, SectionHeading, WorkspaceHeader } from "../components/ui"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/primitives"

export function TechDesign({ lang }) {
  const zh = lang === "zh"
  const prefix = window.location.pathname.includes("/next/") ? "../" : ""
  const suffix = zh ? "zh" : "en"
  const dataFrame = prefix + "diagrams/tech-design." + suffix + ".html?v=20260930"
  const agentFrame = prefix + "diagrams/tech-design-lower." + suffix + ".html?v=20260930"

  const ownerRows = zh
    ? [
        ["证据与结构化知识", "数据平面拥有来源、具体版本、规范化对象、关系和冲突状态，其他模块通过显式读取接口使用这些事实，来源语义由数据平面统一维护。", "data"],
        ["调查案例", "Agent 平面通过调查案例保存当前问题、已确认事实、待确认项、待补证据和历史状态，使一次调查能够跨多轮执行连续推进。", "agent"],
        ["Agent 执行器", "Agent 执行器会记录任务、工具调用、尝试次数、资源使用和状态更新，使一次自动调查的执行过程能够被解释、复现和审计。", "agent"],
        ["评测与回归", "评测层保存标准评测集、案例运行记录、评测指标、回归结果和比赛报告，使方法变化与部署变化能够在固定输入下被比较。", "eval"],
      ]
    : [
        ["证据与结构化知识", "The data plane owns source identity, concrete revisions, normalized objects, relations and conflicts, so other modules read those facts through explicit interfaces instead of rewriting source semantics.", "data"],
        ["Case", "The Agent plane uses Case to preserve the current question, confirmed facts, unknowns, EvidenceNeed items and state history so one investigation can continue across multiple executions.", "agent"],
        ["Agent 执行器", "Agent Runtime records task, tool calls, attempts, usage and state updates so an automated investigation can be explained, replayed and audited.", "agent"],
        ["评测与回归", "The evaluation layer stores benchmarks, case runs, measurements, regressions and reports so method changes and deployment changes can be compared under fixed inputs.", "eval"],
      ]

  return (
    <Shell lang={lang} page="tech">
      <WorkspaceHeader
        eyebrow={zh ? "系统架构" : "System architecture"}
        title={zh ? "技术设计" : "Technical Design"}
        description={zh
          ? "数据平面把外部世界转换成可追溯的证据版本与结构化知识，并为来源、版本、对象身份和关系建立明确的状态归属。AI Agent（智能体）平面围绕调查案例与待补证据读取这些状态、调用工具补证、更新调查结果，再由评测层检查同一条执行链的回放与比较结果。"
          : "The data plane turns the external world into traceable Evidence and Knowledge while keeping explicit ownership for sources, revisions, object identity and relations. The Agent plane reads that state around Case and EvidenceNeed, invokes tools to gather missing evidence, updates the investigation, and hands the execution chain to evaluation for replay and comparison."}
        actions={
          <ButtonLink href="https://github.com/jiale-li-orion/SecFusionAgent" variant="secondary">
            {zh ? "查看代码" : "View code"} <ExternalLink className="size-4" />
          </ButtonLink>
        }
      />

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-5 lg:px-7 lg:py-8">
        <Tabs defaultValue="data">
          <TabsList className="mb-5">
            <TabsTrigger value="data"><DatabaseZap className="mr-2 inline size-4" />{zh ? "数据平面" : "Data plane"}</TabsTrigger>
            <TabsTrigger value="agent"><Workflow className="mr-2 inline size-4" />{zh ? "智能体平面" : "Agent plane"}</TabsTrigger>
            <TabsTrigger value="eval"><Gauge className="mr-2 inline size-4" />{zh ? "评测与回放" : "Evaluation"}</TabsTrigger>
            <TabsTrigger value="diagrams"><Braces className="mr-2 inline size-4" />{zh ? "完整拓扑" : "Diagrams"}</TabsTrigger>
          </TabsList>

          <TabsContent value="data" className="outline-none">
            <div className="rounded-xl border border-[#D1D9E6] bg-white shadow-sm">
              <div className="border-b border-[#D1D9E6] px-5 py-4">
                <SectionHeading
                  title={zh ? "外部来源 → 证据版本 → 结构化知识 → 多路检索" : "External world → Evidence → Knowledge → Query"}
                  description={zh ? "点击节点可以查看接口语义。节点顺序描述状态归属与依赖关系，同步调用时序由运行记录单独展示。" : "Click nodes for interface semantics. Order represents state ownership and dependency, not a synchronous call stack."}
                />
              </div>
              <ArchitectureCanvas lang={lang} plane="data" />
            </div>
          </TabsContent>

          <TabsContent value="agent" className="outline-none">
            <div className="rounded-xl border border-[#D1D9E6] bg-white shadow-sm">
              <div className="border-b border-[#D1D9E6] px-5 py-4">
                <SectionHeading
                  title={zh ? "调查案例 → 待补证据 → 调查上下文 → Agent 执行器 → 研判" : "Case → EvidenceNeed → Context → Agent Runtime → Decision"}
                  description={zh ? "Agent 围绕显式待补证据采取动作；状态更新回到同一调查案例，历史版本持续保留。" : "The Agent acts only around explicit evidence gaps; state updates return to Case while historical revisions remain preserved."}
                />
              </div>
              <ArchitectureCanvas lang={lang} plane="agent" />
            </div>
          </TabsContent>

          <TabsContent value="eval" className="outline-none">
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
              <div className="rounded-xl border border-[#D1D9E6] bg-white px-5 shadow-sm">
                <Accordion type="multiple" defaultValue={["freeze", "measure"]}>
                  <AccordionItem value="freeze">
                    <AccordionTrigger>{zh ? "冻结外部世界与历史知识快照" : "WorldSnapshot / Historical Knowledge Read"}</AccordionTrigger>
                    <AccordionContent>{zh ? "系统冻结外部世界和历史知识读取面，使同一调查案例能够在固定条件下回放。" : "Freeze the external world and historical knowledge read surface so the same Case can replay under fixed conditions."}</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="request">
                    <AccordionTrigger>{zh ? "模型请求与执行记录" : "ModelRequest / Attempt / Usage"}</AccordionTrigger>
                    <AccordionContent>{zh ? "系统记录模型请求、重试、工具调用和 token / latency 使用，并把执行差异与方法差异分开保存。" : "Record model requests, retries, tool calls and token / latency usage so execution variance is not confused with method variance."}</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="measure">
                    <AccordionTrigger>{zh ? "标准评测集与案例运行" : "BenchmarkSuite / Run / CaseRun"}</AccordionTrigger>
                    <AccordionContent>{zh ? "BenchmarkSuite 冻结题目集合，Run 绑定部署与模型，CaseRun 保留每条调查轨迹。" : "BenchmarkSuite freezes cases, Run binds deployment and model, and CaseRun preserves each investigation trace."}</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="report">
                    <AccordionTrigger>{zh ? "指标、部署版本与比赛报告" : "Measurement / DeploymentRevision / CompetitionReport"}</AccordionTrigger>
                    <AccordionContent>{zh ? "Measurement 只记录可计算指标；DeploymentRevision 和 CompetitionReport 负责版本与比赛证据输出。" : "Measurement stores computable metrics; DeploymentRevision and CompetitionReport own versioning and competition evidence output."}</AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>

              <div className="rounded-xl border border-[#C7D7FE] bg-[#EAF0FF] p-5 text-slate-900 shadow-sm">
                <div className="text-[16px] font-semibold text-slate-950">{zh ? "TD3 owner" : "TD3 owners"}</div>
                <p className="mt-2 text-[14px] leading-6 text-slate-700">
                  {zh
                    ? "TD3 把“冻结输入、记录执行、组织标准评测集、保存评测指标”拆成四个独立状态负责人。这样一次结果变化能够继续追问：变化来自外部世界、模型请求、评测样本，还是部署版本。"
                    : "TD3 separates frozen input, execution recording, benchmark organization and measurement into four owners. A changed result can therefore be traced to the external world, the model request, the benchmark case or the deployment revision."}
                </p>
                <div className="mt-5 space-y-3">
                  {[
                    [zh ? "外部世界快照" : "Snapshot", zh ? "已冻结" : "frozen"],
                    [zh ? "模型请求" : "Request", zh ? "已记录" : "recorded"],
                    [zh ? "标准评测集" : "Benchmark", zh ? "可回放" : "replayable"],
                    [zh ? "评测指标" : "Measurement", zh ? "可比较" : "comparable"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between rounded-lg bg-white px-3 py-3">
                      <span className="text-[14px] text-slate-700">{label}</span>
                      <Badge tone="cyan">{value}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="diagrams" className="outline-none">
            <div className="grid gap-6 xl:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-[#D1D9E6] bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-[#D1D9E6] px-5 py-4">
                  <div>
                    <div className="text-[15px] font-semibold text-slate-900">{zh ? "数据平面权威图" : "Authoritative data plane"}</div>
                    <div className="mt-0.5 text-[14px] text-slate-600">Wiki diagram</div>
                  </div>
                  <Badge tone="cyan">{zh ? "权威" : "source"}</Badge>
                </div>
                <iframe title={zh ? "数据平面技术图" : "Data plane diagram"} src={dataFrame} className="block h-[760px] w-full border-0 bg-white" />
              </div>
              <div className="overflow-hidden rounded-xl border border-[#D1D9E6] bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-[#D1D9E6] px-5 py-4">
                  <div>
                    <div className="text-[15px] font-semibold text-slate-900">{zh ? "Agent 平面权威图" : "Authoritative Agent plane"}</div>
                    <div className="mt-0.5 text-[14px] text-slate-600">Wiki diagram</div>
                  </div>
                  <Badge tone="cyan">{zh ? "权威" : "source"}</Badge>
                </div>
                <iframe title={zh ? "Agent 平面技术图" : "Agent plane diagram"} src={agentFrame} className="block h-[760px] w-full border-0 bg-white" />
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <section className="mt-8 overflow-hidden rounded-xl border border-[#D1D9E6] bg-white shadow-sm">
          <div className="border-b border-[#D1D9E6] px-5 py-4">
            <SectionHeading title={zh ? "状态归属" : "State ownership"} description={zh ? "每层只写自己拥有的状态，跨层通过显式接口读取。" : "Each layer writes only the state it owns and reads across layers through explicit interfaces."} />
          </div>
          <div className="divide-y divide-[#D1D9E6]">
            {ownerRows.map(([owner, state, scope]) => (
              <div key={owner} className="grid gap-3 px-5 py-4 md:grid-cols-[220px_minmax(0,1fr)_120px] md:items-center">
                <div className="text-[15px] font-semibold text-slate-950">{owner}</div>
                <div className="text-[14px] leading-6 text-slate-700">{state}</div>
                <Badge tone={scope === "data" ? "blue" : scope === "eval" ? "amber" : "violet"} className="w-fit">{zh ? (scope === "data" ? "数据平面" : scope === "eval" ? "评测层" : "Agent 平面") : scope}</Badge>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Shell>
  )
}
