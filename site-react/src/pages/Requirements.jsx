import { motion } from "motion/react"
import { ArrowUpRight, Check, ExternalLink } from "lucide-react"
import { Shell } from "../components/Shell"
import { ButtonLink, WorkspaceHeader } from "../components/ui"

function ObjectVisual({ index }) {
  const offsets = [
    [18, 46, 78],
    [22, 54, 84],
    [14, 42, 74],
    [20, 50, 80],
    [12, 48, 86],
    [24, 58, 82],
  ][index % 6]
  return (
    <motion.div
      initial={{ opacity: .76, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover="hover"
      viewport={{ once: true, amount: .55 }}
      transition={{ duration: .32, ease: [.22, 1, .36, 1] }}
      className="group relative h-[150px] overflow-hidden rounded-[28px] border border-[#D6DDD8] bg-[#EFF2EA]"
    >
      <div className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(33,53,61,.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(33,53,61,.055)_1px,transparent_1px)] [background-size:28px_28px]" />
      <svg className="absolute inset-0 size-full" viewBox="0 0 100 60" aria-hidden="true">
        <motion.path
          d={"M6 44 C 20 " + offsets[0] + ", 34 12, 50 31 S 76 " + offsets[1] + ", 94 " + offsets[2] / 2}
          fill="none"
          stroke="#195A69"
          strokeWidth="1.6"
          strokeLinecap="round"
          initial={{ pathLength: .72, opacity: .4 }}
          whileInView={{ pathLength: .9, opacity: .58 }}
          viewport={{ once: true }}
          variants={{ hover: { pathLength: 1, opacity: 1 } }}
          transition={{ duration: .45, ease: [.22, 1, .36, 1] }}
        />
        <motion.path
          d="M8 23 C 24 48, 38 44, 49 25 S 73 8, 93 28"
          fill="none"
          stroke="#C48662"
          strokeWidth="1.2"
          strokeLinecap="round"
          initial={{ pathLength: .58, opacity: .26 }}
          whileInView={{ pathLength: .82, opacity: .42 }}
          viewport={{ once: true }}
          variants={{ hover: { pathLength: 1, opacity: .82 } }}
          transition={{ duration: .55, ease: [.22, 1, .36, 1] }}
        />
      </svg>
      <div className="absolute bottom-4 left-4 text-[12px] font-medium tracking-[.12em] text-[#718084]">0{index + 1}</div>
    </motion.div>
  )
}

export function Requirements({ lang }) {
  const zh = lang === "zh"
  const prefix = window.location.pathname.includes("/next/") ? "../" : ""
  const frame = prefix + "diagrams/requirements." + (zh ? "zh" : "en") + ".html?v=20260930"
  const specUrl = zh
    ? "https://github.com/jiale-li-orion/SecFusionAgent/wiki/Requirements-SPEC"
    : "https://github.com/jiale-li-orion/SecFusionAgent/wiki/Requirements-SPEC.en"

  const scope = zh
    ? [
        ["角色责任", "用户负责调查目标与确认；数据源负责外部事实；AI Agent（智能体）负责补证动作；系统负责保存证据、状态和执行记录。"],
        ["对象边界", "系统把外部原文保存为原始文档，把可引用版本固定为证据版本，再把实体与关系组织进结构化知识；一次调查由调查案例承载，待补证据显式记录下一步取证目标，所有重要变化通过历史版本保留。"],
        ["证据约束", "结论必须能够回到具体来源与来源版本；冲突、待确认项和关系强度都会单独保存。"],
        ["验收语义", "真实调查案例、历史回放、标准评测集与回归验证共同验证能力；直接证据仍待补充的关系会进入待确认状态。"],
      ]
    : [
        ["Role ownership", "Users own investigation goals and confirmation; sources own external facts; the Agent owns evidence-gathering actions; the system preserves evidence, state and execution records."],
        ["Object boundary", "The system stores external text as Document, freezes citable versions as Evidence, organizes entities and relations in Knowledge, carries each investigation in Case, represents missing evidence as EvidenceNeed, and preserves important changes through Revision."],
        ["Evidence constraints", "Claims resolve to concrete sources and revisions; conflicts, unknowns and relation strength are preserved separately."],
        ["Acceptance semantics", "Real cases, replay, Benchmark and Regression jointly verify capability; unsupported relations remain unresolved."],
      ]

  const modules = zh
    ? [
        ["M1", "情报监测", "发现新发布或更新的情报，记录来源、发布时间、采集时间与 source health；Fresh、Backfill、按需读取分别计量。"],
        ["M2", "证据留存与规范化", "固定外部原文、Observation / EvidenceArtifact / EvidenceLink 与 locator，再把对象身份、claim、relation 和冲突状态写入可追溯知识。"],
        ["M3", "情报富化与关联", "围绕漏洞、版本、修复、利用状态、开发对象和跨来源关系补齐事实；富化字段继续携带来源证据。"],
        ["M4", "调查上下文", "Case / InvestigationState 持有已确认事实、冲突、开放问题、EvidenceNeed 与历史 revision，是 M5 与 M6 共用的 durable state。"],
        ["M5", "Agent 调查", "Task / Context / Capability / Policy / Budget / Execution 约束调查动作；外部结果先经过证据入口，再由 StatePatch Gate 更新调查状态。"],
        ["M6", "研判与问答", "Decision Runtime 只消费当前调查状态与受控 retrieval context，形成带引用的 typed result；证据不足时产生 continuation request。"],
        ["M7", "评测", "冻结 world、deployment、benchmark case 与 model execution coordinate，记录可重放的 CaseRun、指标、回归与比赛报告。"],
        ["M8", "工程与运行", "承载部署、健康检查、TaskEvent、WATCH wake/resume、日志、trace、恢复与长期运行；运行失败与 provider failure 分开归因。"],
      ]
    : [
        ["M1", "Monitoring", "Discover new or changed intelligence while recording source, publication time, acquisition time and source health; Fresh, Backfill and query-time reads keep separate denominators."],
        ["M2", "Evidence & normalization", "Freeze external content, Observation / EvidenceArtifact / EvidenceLink and locator, then write traceable identities, claims, relations and conflicts into knowledge."],
        ["M3", "Enrichment & linking", "Complete vulnerability, version, fix, exploitation, development-object and cross-source relations while retaining provenance for every enriched fact."],
        ["M4", "Investigation context", "Case / InvestigationState owns confirmed facts, conflicts, unknowns, EvidenceNeed and revision history as the durable state shared by M5 and M6."],
        ["M5", "Agent investigation", "Task / Context / Capability / Policy / Budget / Execution constrain investigation actions; external results return through evidence ingress before StatePatch updates the case."],
        ["M6", "Decision & QA", "Decision Runtime consumes current investigation state and bounded retrieval context, producing cited typed results or explicit continuation requests."],
        ["M7", "Evaluation", "Freeze world, deployment, benchmark case and model-execution coordinates, then record replayable CaseRun, metrics, regressions and competition reports."],
        ["M8", "Engineering & operations", "Own deployment, health checks, TaskEvent, WATCH wake/resume, logs, traces, recovery and long-running operation while separating provider failure from runtime failure."],
      ]

  const objectRows = zh
    ? [
        ["原始文档（Document）", "原始文档保存系统获取到的外部原文或规范文档，并把内容本身与后续结构化对象分开管理。", "系统需要保留来源身份、发布时间、具体来源版本和可恢复的原文内容。"],
        ["证据版本（Evidence）", "证据版本表示已经被固定、能够直接引用的具体来源版本，它是调查结论与外部事实之间的可追溯边界。", "系统需要保留 source role、provenance、content location，以及能够定位到原文的引用信息。"],
        ["结构化知识（Knowledge）", "结构化知识把证据版本中的实体和关系规范化为可查询状态，同时允许多个来源对同一对象给出不同事实。", "系统需要保留 identity、relation、conflict 和 history，使归并后的知识持续携带来源差异。"],
        ["调查案例（Case）", "调查案例保存一次调查当前已经确认的事实、待确认项和正在继续追查的证据。", "系统需要保留已知事实、待确认项、待补证据和历史版本，使后续执行能够从同一调查状态继续。"],
        ["待补证据（EvidenceNeed）", "待补证据把调查中的证据缺口显式化，并说明这条证据的目标、原因和下一步验证动作。", "系统需要保留目标、原因、状态和后续调查任务，使 Agent 的动作能够对应一个明确缺口。"],
        ["历史版本（Revision）", "历史版本记录来源内容或调查状态发生过的具体变化，使历史时刻能够被恢复和比较。", "系统需要保留 timestamp、parent、diff 和 replay 所需的信息，并通过追加版本持续保存旧状态。"],
      ]
    : [
        ["Document", "Document stores external source text or normative material while keeping raw content separate from later structured objects.", "The system preserves source identity, publication time, the concrete revision and recoverable source text."],
        ["Evidence", "Evidence represents a frozen, directly citable source revision and forms the traceable boundary between investigation claims and external facts.", "The system preserves source role, provenance, content location and references that resolve back to source text."],
        ["Knowledge", "Knowledge normalizes entities and relations from Evidence into queryable state while allowing different sources to disagree about the same object.", "The system preserves identity, relation, conflict and history so normalization does not erase source differences."],
        ["Case", "Case stores what an investigation currently knows, what remains unknown and which missing evidence is still being pursued.", "The system preserves known facts, unknowns, EvidenceNeed items and revisions so later execution continues from the same investigation state."],
        ["EvidenceNeed", "EvidenceNeed makes a missing-evidence requirement explicit and records why it matters and what the investigation must verify next.", "The system preserves target, reason, status and continuation so an Agent action corresponds to a concrete evidence gap."],
        ["Revision", "Revision records concrete changes to source content or investigation state so historical points can be reconstructed and compared.", "The system preserves timestamp, parent, diff and replay information so new state never overwrites old state."],
      ]

  const acceptance = zh
    ? [
        "关键事实可以定位到来源与具体版本。",
        "历史快照可以恢复当时的调查案例状态。",
        "新增证据会追加到同一调查案例，历史状态通过版本链持续保留。",
        "冲突、待确认项和弱关系都会作为独立状态保留下来。",
        "监测、富化、调查和问答都会记录每个调查案例的可比较评测指标。",
        "直接证据仍待补充的关系会保持待确认状态，并转成待补证据继续追踪。",
      ]
    : [
        "Important facts resolve to a source and concrete revision.",
        "Historical snapshots recover the Case state at that time.",
        "New evidence appends to the same Case without overwriting history.",
        "Conflicts, unknowns and weak relations survive summarization.",
        "Monitoring, enrichment, investigation and QA expose case-level measurements.",
        "Unsupported relations remain unresolved and become EvidenceNeed.",
      ]

  return (
    <Shell lang={lang} page="requirements">
      <WorkspaceHeader
        eyebrow={zh ? "产品约束" : "Product contract"}
        title={zh ? "需求与验收" : "Requirements & acceptance"}
        description={zh
          ? "需求层定义谁对事实负责、系统必须保存哪些对象、什么证据能够支撑结论，以及产品最终如何被验收。技术设计围绕这些已经确认的边界展开，需求语义由产品责任与证据规则统一约束。"
          : "The requirement layer defines who owns facts, which objects the system must preserve, what evidence may support a conclusion, and how the product is accepted."}
        actions={
          <ButtonLink href={specUrl} variant="secondary">
            {zh ? "打开规范" : "Open spec"} <ExternalLink className="size-4" />
          </ButtonLink>
        }
      />

      <div className="mx-auto max-w-[1180px] px-5 py-16 lg:py-20">
        <section data-reveal className="grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)]">
          <div>
            <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#718084]">{zh ? "需求骨架" : "CONTRACT SHAPE"}</div>
            <h2 className="sf-display mt-3 text-[31px] leading-[1.16] text-[#21353D] sm:text-[34px]">
              {zh ? "责任、对象、证据和验收连续约束同一条产品链。" : "Responsibility, objects, evidence and acceptance constrain one product chain."}
            </h2>
          </div>
          <div className="border-t border-[#C9D2CD]">
            {scope.map(([title, detail], index) => (
              <motion.div
                key={title}
                data-reveal
                whileHover={{ x: 6 }}
                transition={{ duration: .2, ease: [.22, 1, .36, 1] }}
                className="grid gap-3 border-b border-[#D6DDD8] py-6 sm:grid-cols-[48px_160px_minmax(0,1fr)]"
              >
                <div className="text-[13px] font-medium text-[#899598]">0{index + 1}</div>
                <div className="text-[16px] font-medium text-[#21353D]">{title}</div>
                <div className="text-[16px] leading-7 text-[#5C6D72]">{detail}</div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mt-24">
          <div data-reveal className="max-w-[820px]">
            <div className="sf-rule-label">{zh ? "M1–M8 产品合同" : "M1–M8 PRODUCT CONTRACT"}</div>
            <h2 className="sf-display mt-3 text-[34px] leading-[1.14] text-[#21353D] sm:text-[38px]">
              {zh ? "网站按当前八个产品模块展开职责，并把对象语义放回完整产品链。" : "The site keeps the current eight product modules visible instead of collapsing them into abstract objects."}
            </h2>
          </div>
          <div className="mt-8 border-t border-[#C9D2CD]">
            {modules.map(([id, title, detail]) => (
              <motion.article key={id} data-reveal whileHover={{ x: 5 }} className="grid gap-4 border-b border-[#D6DDD8] py-6 sm:grid-cols-[54px_190px_minmax(0,1fr)]">
                <div className="sf-mono text-[13px] font-medium text-[#195A69]">{id}</div>
                <h3 className="text-[17px] font-medium text-[#21353D]">{title}</h3>
                <p className="text-[16px] leading-7 text-[#5C6D72]">{detail}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="mt-24 lg:mt-28">
          <div data-reveal className="max-w-[760px]">
            <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#718084]">{zh ? "核心对象" : "CORE OBJECTS"}</div>
            <h2 className="sf-display mt-3 text-[34px] leading-[1.14] text-[#21353D] sm:text-[38px]">
              {zh ? "六个对象共同承担可追溯、可恢复和可继续调查。" : "Six objects carry traceability, recovery and investigation continuity."}
            </h2>
            <p className="mt-4 text-[16px] leading-7 text-[#5C6D72]">
              {zh ? "每一项需求都落到这些对象的可观察变化上；对象之间通过引用与版本链连接，来源事实始终保留自己的身份。" : "Every requirement maps to observable change on these objects, connected by references and revision history."}
            </p>
          </div>

          <div className="mt-10 border-t border-[#C9D2CD]">
            {objectRows.map(([name, role, fields], index) => (
              <motion.article
                key={name}
                data-reveal
                whileHover="hover"
                className="group grid gap-7 border-b border-[#D6DDD8] py-8 md:grid-cols-[210px_minmax(0,1fr)] md:items-center"
              >
                <ObjectVisual index={index} />
                <div className="min-w-0">
                  <div className="text-[12px] font-medium uppercase tracking-[.1em] text-[#7B898C]">
                    {zh ? "系统对象" : "SYSTEM OBJECT"} · 0{index + 1}
                  </div>
                  <h3 className="sf-display mt-2 text-[26px] text-[#21353D] transition-colors duration-200 group-hover:text-[#195A69]">{name}</h3>
                  <p className="mt-3 text-[16px] leading-7 text-[#4F6268]">{role}</p>
                  <div className="mt-4 grid gap-2 border-l border-[#BFC9C4] pl-4 text-[15px] leading-7 text-[#6A797D]">
                    <span className="text-[12px] font-medium uppercase tracking-[.09em] text-[#879396]">{zh ? "系统保存" : "MUST PRESERVE"}</span>
                    <span>{fields}</span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="mt-24 grid gap-12 lg:grid-cols-[330px_minmax(0,1fr)] lg:items-start">
          <div data-reveal className="lg:sticky lg:top-[110px]">
            <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#718084]">{zh ? "验收" : "ACCEPTANCE"}</div>
            <h2 className="sf-display mt-3 text-[32px] leading-[1.15] text-[#21353D] sm:text-[36px]">
              {zh ? "能力通过真实调查、历史回放、评测和回归被检查。" : "Capability is checked through real investigations, replay, evaluation and regression."}
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-6 border-t border-[#C9D2CD] pt-5">
              {[
                [zh ? "真实调查案例" : "Real cases", "8"],
                [zh ? "历史回放" : "Replay", "R0"],
                [zh ? "标准评测集" : "Benchmark", "suite"],
                [zh ? "回归验证" : "Regression", "active"],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="text-[22px] font-medium text-[#21353D]">{value}</div>
                  <div className="mt-1 text-[13px] text-[#718084]">{label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-[#C9D2CD]">
            {acceptance.map((item, index) => (
              <motion.div
                key={item}
                data-reveal
                whileHover={{ x: 5 }}
                className="grid gap-4 border-b border-[#D6DDD8] py-6 sm:grid-cols-[48px_34px_minmax(0,1fr)]"
              >
                <div className="text-[13px] font-medium text-[#899598]">0{index + 1}</div>
                <div className="mt-0.5 grid size-6 place-items-center rounded-full border border-[#B9C8C3] text-[#195A69]"><Check className="size-3.5" /></div>
                <p className="text-[16px] leading-7 text-[#41565D]">{item}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mt-24 pb-8">
          <div data-reveal className="flex flex-col gap-4 border-b border-[#C9D2CD] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-[12px] font-medium uppercase tracking-[.12em] text-[#718084]">{zh ? "权威需求视图" : "AUTHORITATIVE SPEC"}</div>
              <h2 className="sf-display mt-2 text-[30px] leading-[1.16] text-[#21353D]">{zh ? "完整需求规范" : "Full requirement specification"}</h2>
            </div>
            <a href={specUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[14px] font-medium text-[#195A69]">
              Requirements-SPEC <ArrowUpRight className="size-4" />
            </a>
          </div>
          <div data-reveal className="mt-7 overflow-hidden border-y border-[#D6DDD8] bg-white">
            <iframe title={zh ? "需求视图" : "Requirements view"} src={frame} className="block h-[900px] w-full border-0 bg-white" />
          </div>
        </section>
      </div>
    </Shell>
  )
}
