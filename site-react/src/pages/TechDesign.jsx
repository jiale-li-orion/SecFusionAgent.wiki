import { motion } from "motion/react"
import { ArrowUpRight, ExternalLink } from "lucide-react"
import { Shell } from "../components/Shell"
import { ArchitectureCanvas } from "../components/visuals"
import { Badge, ButtonLink, WorkspaceHeader } from "../components/ui"

export function TechDesign({ lang }) {
  const zh = lang === "zh"
  const prefix = window.location.pathname.includes("/next/") ? "../" : ""
  const suffix = zh ? "zh" : "en"
  const dataFrame = prefix + "diagrams/tech-design." + suffix + ".html?v=20260930"
  const agentFrame = prefix + "diagrams/tech-design-lower." + suffix + ".html?v=20260930"

  const ownerRows = zh
    ? [
        ["证据与结构化知识", "数据平面拥有来源、具体版本、规范化对象、关系和冲突状态，其他模块通过显式读取接口使用这些事实，来源语义由数据平面统一维护。", "数据平面"],
        ["调查案例", "Agent 平面通过调查案例保存当前问题、已确认事实、待确认项、待补证据和历史状态，使一次调查能够跨多轮执行连续推进。", "智能体平面"],
        ["Agent 执行器", "Agent 执行器会记录任务、工具调用、尝试次数、资源使用和状态更新，使一次自动调查的执行过程能够被解释、复现和审计。", "智能体平面"],
        ["评测与回归", "评测层保存标准评测集、案例运行记录、评测指标、回归结果和比赛报告，使方法变化与部署变化能够在固定输入下被比较。", "评测层"],
      ]
    : [
        ["Evidence / Knowledge", "The data plane owns source identity, concrete revisions, normalized objects, relations and conflicts, so other modules read those facts through explicit interfaces.", "data plane"],
        ["Case", "The Agent plane uses Case to preserve the current question, confirmed facts, unknowns, EvidenceNeed items and state history so one investigation can continue across multiple executions.", "agent plane"],
        ["Agent Runtime", "Agent Runtime records task, tool calls, attempts, usage and state updates so an automated investigation can be explained, replayed and audited.", "agent plane"],
        ["Evaluation", "The evaluation layer stores benchmarks, case runs, measurements, regressions and reports so method changes and deployment changes can be compared under fixed inputs.", "evaluation"],
      ]

  const evalRows = zh
    ? [
        ["01", "冻结外部世界与历史知识快照", "系统冻结外部世界和历史知识读取面，使同一调查案例能够在固定条件下回放。", "外部世界快照", "已冻结"],
        ["02", "模型请求与执行记录", "系统记录模型请求、重试、工具调用和 token / latency 使用，并把执行差异与方法差异分开保存。", "模型请求", "已记录"],
        ["03", "标准评测集与案例运行", "BenchmarkSuite 冻结题目集合，Run 绑定部署与模型，CaseRun 保留每条调查轨迹。", "标准评测集", "可回放"],
        ["04", "指标、部署版本与比赛报告", "Measurement 只记录可计算指标；DeploymentRevision 和 CompetitionReport 负责版本与比赛证据输出。", "评测指标", "可比较"],
      ]
    : [
        ["01", "World snapshot & historical knowledge", "Freeze the external world and historical knowledge read surface so the same Case can replay under fixed conditions.", "Snapshot", "frozen"],
        ["02", "Model request & execution record", "Record model requests, retries, tool calls and token / latency usage so execution variance remains separate from method variance.", "Request", "recorded"],
        ["03", "Benchmark suite & case runs", "BenchmarkSuite freezes cases, Run binds deployment and model, and CaseRun preserves each investigation trace.", "Benchmark", "replayable"],
        ["04", "Measurements, revisions & reports", "Measurement stores computable metrics; DeploymentRevision and CompetitionReport own versioning and competition evidence output.", "Measurement", "comparable"],
      ]

  return (
    <Shell lang={lang} page="tech">
      <WorkspaceHeader
        eyebrow={zh ? "系统架构" : "System architecture"}
        title={zh ? "技术设计" : "Technical Design"}
        description={zh
          ? "数据平面把外部世界转换成可追溯的证据版本与结构化知识，并为来源、版本、对象身份和关系建立明确的状态归属。AI Agent（智能体）平面围绕调查案例与待补证据读取这些状态、调用工具补证、更新调查结果，再由评测层检查同一条执行链的回放与比较结果。"
          : "The data plane turns the external world into traceable Evidence and Knowledge. The Agent plane reads that state around Case and EvidenceNeed, gathers missing evidence, updates the investigation, and hands the execution chain to evaluation for replay and comparison."}
        actions={
          <ButtonLink href="https://github.com/jiale-li-orion/SecFusionAgent" variant="secondary">
            {zh ? "查看代码" : "View code"} <ExternalLink className="size-4" />
          </ButtonLink>
        }
      />

      <div className="mx-auto max-w-[1180px] px-5 py-16 lg:py-20">
        <section>
          <div data-reveal className="max-w-[780px]">
            <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#718084]">{zh ? "数据平面" : "DATA PLANE"}</div>
            <h2 className="mt-3 text-[40px] font-medium leading-[1.1] tracking-[-.04em] text-[#21353D]">
              {zh ? "外部来源先成为证据，再成为可查询的知识。" : "External sources become evidence before they become queryable knowledge."}
            </h2>
            <p className="mt-4 text-[16px] leading-7 text-[#5C6D72]">
              {zh ? "节点顺序描述状态归属与依赖关系。点击任意节点可以查看接口语义；同步调用时序继续由运行记录单独保存。" : "Node order describes state ownership and dependency. Click any node to inspect its interface semantics."}
            </p>
          </div>
          <div data-reveal className="mt-8 border-y border-[#C9D2CD]">
            <ArchitectureCanvas lang={lang} plane="data" />
          </div>
        </section>

        <section className="mt-24 lg:mt-28">
          <div data-reveal className="max-w-[820px]">
            <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#718084]">{zh ? "智能体平面" : "AGENT PLANE"}</div>
            <h2 className="mt-3 text-[40px] font-medium leading-[1.1] tracking-[-.04em] text-[#21353D]">
              {zh ? "调查从显式证据缺口出发，再把新状态写回同一个案例。" : "Investigation starts from explicit evidence gaps and writes new state back to the same case."}
            </h2>
            <p className="mt-4 text-[16px] leading-7 text-[#5C6D72]">
              {zh ? "AI Agent（智能体）围绕待补证据采取动作；调查上下文负责读取历史证据和结构化知识，执行器记录任务、工具调用、尝试与资源使用。历史版本持续保留。" : "The Agent acts around explicit evidence needs; context reads historical evidence and structured knowledge while the runtime records task, tool calls, attempts and usage."}
            </p>
          </div>
          <div data-reveal className="mt-8 border-y border-[#C9D2CD]">
            <ArchitectureCanvas lang={lang} plane="agent" />
          </div>
        </section>

        <section className="mt-24 grid gap-12 lg:grid-cols-[330px_minmax(0,1fr)] lg:items-start">
          <div data-reveal className="lg:sticky lg:top-[110px]">
            <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#718084]">{zh ? "评测与回放" : "EVALUATION & REPLAY"}</div>
            <h2 className="mt-3 text-[38px] font-medium leading-[1.1] tracking-[-.04em] text-[#21353D]">
              {zh ? "结果变化可以继续追到输入、执行、样本或部署版本。" : "Result changes can be traced to input, execution, cases or deployment."}
            </h2>
            <p className="mt-5 text-[15px] leading-7 text-[#5C6D72]">
              {zh ? "TD3 把冻结输入、记录执行、组织标准评测集、保存评测指标拆成四个独立状态负责人。这样一次结果变化能够继续追问：变化来自外部世界、模型请求、评测样本，还是部署版本。" : "TD3 separates frozen input, execution recording, benchmark organization and measurement into four state owners."}
            </p>
          </div>

          <div className="border-t border-[#C9D2CD]">
            {evalRows.map(([no, title, detail, owner, state]) => (
              <motion.article
                key={no}
                data-reveal
                whileHover={{ x: 6 }}
                transition={{ duration: .2, ease: [.22, 1, .36, 1] }}
                className="grid gap-4 border-b border-[#D6DDD8] py-7 sm:grid-cols-[48px_minmax(0,1fr)_120px]"
              >
                <div className="text-[13px] font-medium text-[#899598]">{no}</div>
                <div>
                  <h3 className="text-[18px] font-medium text-[#21353D]">{title}</h3>
                  <p className="mt-2 text-[15px] leading-7 text-[#5C6D72]">{detail}</p>
                </div>
                <div className="sm:text-right">
                  <div className="text-[12px] uppercase tracking-[.08em] text-[#889598]">{owner}</div>
                  <div className="mt-2 text-[14px] font-medium text-[#195A69]">{state}</div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="mt-24">
          <div data-reveal className="max-w-[760px]">
            <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#718084]">{zh ? "状态归属" : "STATE OWNERSHIP"}</div>
            <h2 className="mt-3 text-[38px] font-medium leading-[1.1] tracking-[-.04em] text-[#21353D]">
              {zh ? "每层只写自己拥有的状态，跨层通过显式接口读取。" : "Each layer writes only the state it owns and reads across layers through explicit interfaces."}
            </h2>
          </div>
          <div className="mt-9 border-t border-[#C9D2CD]">
            {ownerRows.map(([owner, state, scope], index) => (
              <motion.div
                key={owner}
                data-reveal
                whileHover={{ x: 6 }}
                className="grid gap-4 border-b border-[#D6DDD8] py-7 md:grid-cols-[50px_220px_minmax(0,1fr)_120px]"
              >
                <div className="text-[13px] font-medium text-[#899598]">0{index + 1}</div>
                <div className="text-[17px] font-medium text-[#21353D]">{owner}</div>
                <div className="text-[15px] leading-7 text-[#5C6D72]">{state}</div>
                <div className="text-[13px] font-medium text-[#195A69] md:text-right">{scope}</div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mt-24 pb-8">
          <div data-reveal className="flex flex-col gap-4 border-b border-[#C9D2CD] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#718084]">{zh ? "权威技术图" : "AUTHORITATIVE DIAGRAMS"}</div>
              <h2 className="mt-2 text-[34px] font-medium tracking-[-.035em] text-[#21353D]">{zh ? "完整拓扑继续由 Wiki 技术图维护。" : "The full topology remains maintained in the Wiki diagrams."}</h2>
            </div>
            <a href="https://github.com/jiale-li-orion/SecFusionAgent" className="inline-flex items-center gap-2 text-[14px] font-medium text-[#195A69]">
              GitHub <ArrowUpRight className="size-4" />
            </a>
          </div>

          <div className="mt-9 grid gap-14">
            <div data-reveal>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-[18px] font-medium text-[#21353D]">{zh ? "数据平面权威图" : "Authoritative data plane"}</div>
                  <div className="mt-1 text-[13px] text-[#718084]">Wiki diagram</div>
                </div>
                <Badge tone="cyan">{zh ? "权威来源" : "source"}</Badge>
              </div>
              <div className="overflow-hidden border-y border-[#D6DDD8] bg-white">
                <iframe title={zh ? "数据平面技术图" : "Data plane diagram"} src={dataFrame} className="block h-[760px] w-full border-0 bg-white" />
              </div>
            </div>

            <div data-reveal>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-[18px] font-medium text-[#21353D]">{zh ? "Agent 平面权威图" : "Authoritative Agent plane"}</div>
                  <div className="mt-1 text-[13px] text-[#718084]">Wiki diagram</div>
                </div>
                <Badge tone="cyan">{zh ? "权威来源" : "source"}</Badge>
              </div>
              <div className="overflow-hidden border-y border-[#D6DDD8] bg-white">
                <iframe title={zh ? "Agent 平面技术图" : "Agent plane diagram"} src={agentFrame} className="block h-[760px] w-full border-0 bg-white" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </Shell>
  )
}
