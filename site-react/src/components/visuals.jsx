import { motion } from "motion/react"
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  FileText,
  GitBranch,
  Globe2,
  PackageCheck,
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { cn } from "../lib"
import { Badge } from "./ui"
import { Popover, PopoverContent, PopoverTrigger, ScrollArea } from "./primitives"

const palette = {
  primary: "#2457D6",
  ink: "#0F172A",
  mint: "#DDE9FF",
  warning: "#B7791F",
  danger: "#C2414B",
  violet: "#7567C8",
}

export function CaseConstellation({ lang = "zh" }) {
  const zh = lang === "zh"
  const nodes = [
    { x: 15, y: 23, label: zh ? "OpenAI 一手报告" : "OpenAI report", tone: "#DDE9FF" },
    { x: 13, y: 54, label: "Hugging Face", tone: "#2457D6" },
    { x: 22, y: 79, label: "GitHub", tone: "#7567C8" },
    { x: 79, y: 20, label: "JFrog / CVE", tone: "#B7791F" },
    { x: 86, y: 49, label: "METR / Redwood", tone: "#DDE9FF" },
    { x: 76, y: 78, label: "arXiv / Research", tone: "#7567C8" },
  ]

  return (
    <div className="relative h-[520px] overflow-hidden rounded-[28px] border border-[#D7E3FA] bg-[#F4F8FF] text-slate-900 shadow-[0_30px_90px_rgba(67,94,145,.16)]">
      <div className="absolute inset-0 opacity-80 [background-image:radial-gradient(circle_at_20%_20%,rgba(36,87,214,.10),transparent_32%),radial-gradient(circle_at_80%_80%,rgba(125,170,255,.10),transparent_28%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(100,116,139,.075)_1px,transparent_1px),linear-gradient(to_bottom,rgba(100,116,139,.075)_1px,transparent_1px)] bg-[size:42px_42px]" />

      <div className="absolute left-6 top-6 z-10">
        <div className="text-[14px] font-semibold tracking-[.12em] text-[#2457D6]">LIVE CASE / 2026</div>
        <div className="mt-2 text-[15px] text-slate-500">{zh ? "系统持续把新证据和关系写入同一个调查状态。" : "The system continuously writes new evidence and relations into the same investigation state."}</div>
      </div>
      <div className="absolute right-6 top-6 z-10 flex items-center gap-2 text-[14px] text-slate-500">
        <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_0_5px_rgba(52,211,153,.09)]" />
        live
      </div>

      <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M20 24 C34 24,38 45,48 50" stroke="#6B93F5" strokeOpacity=".58" strokeWidth=".34" fill="none" />
        <path d="M19 54 C31 54,37 51,48 50" stroke="#2457D6" strokeOpacity=".72" strokeWidth=".42" fill="none" />
        <path d="M27 78 C38 72,41 59,48 50" stroke="#7567C8" strokeOpacity=".5" strokeWidth=".34" fill="none" />
        <path d="M56 50 C67 44,70 25,79 20" stroke="#B7791F" strokeOpacity=".58" strokeWidth=".34" fill="none" />
        <path d="M56 50 C70 50,75 49,84 49" stroke="#6B93F5" strokeOpacity=".52" strokeWidth=".34" fill="none" />
        <path d="M56 50 C67 58,70 73,76 78" stroke="#7567C8" strokeOpacity=".5" strokeWidth=".34" fill="none" />
        <path d="M49 54 C50 66,50 72,50 84" stroke="#B7791F" strokeOpacity=".6" strokeDasharray="1.2 1.4" strokeWidth=".3" fill="none" />
      </svg>

      {nodes.map((node, index) => (
        <motion.div
          key={node.label}
          initial={{ opacity: 0, scale: .85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: .05 + index * .05, duration: .32 }}
          className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
          style={{ left: node.x + "%", top: node.y + "%" }}
        >
          <div className="flex items-center gap-2 whitespace-nowrap text-[14px] font-medium text-slate-700">
            <span className="size-2.5 rounded-full shadow-[0_0_0_5px_rgba(36,87,214,.05)]" style={{ background: node.tone }} />
            <span>{node.label}</span>
          </div>
        </motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, scale: .82 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: .42 }}
        className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
      >
        <div className="relative grid size-[126px] place-items-center rounded-full border border-[#BFD0F5] bg-white text-center shadow-[0_16px_45px_rgba(36,87,214,.14)]">
          <motion.span
            animate={{ scale: [1, 1.08, 1], opacity: [.45, .15, .45] }}
            transition={{ duration: 3.4, repeat: Infinity }}
            className="absolute inset-[-14px] rounded-full border border-[#2457D6]/24"
          />
          <div>
            <ShieldCheck className="mx-auto size-5 text-[#2457D6]" />
            <div className="mt-2 text-[15px] font-semibold">CASE</div>
            <div className="mt-1 text-[14px] text-slate-400">HF intrusion</div>
          </div>
        </div>
      </motion.div>

      <div className="absolute bottom-[72px] left-1/2 z-10 -translate-x-1/2 text-center">
        <div className="text-[14px] font-semibold text-[#9A6818]">EvidenceNeed</div>
        <div className="mt-1 text-[14px] text-slate-500">{zh ? "系统仍需确认修复版本实际部署到了哪些生产环境。" : "The system still needs evidence showing where the remediated versions were actually deployed."}</div>
      </div>

      <div className="absolute inset-x-6 bottom-5 z-10 flex items-end justify-between border-t border-slate-200 pt-4">
        <div>
          <div className="text-[14px] text-slate-400">{zh ? "事件跨度" : "timeline"}</div>
          <div className="mt-1 text-[20px] font-semibold">≈ 4.5d</div>
        </div>
        <div className="text-right">
          <div className="text-[14px] text-slate-400">{zh ? "已重建动作" : "reconstructed actions"}</div>
          <div className="mt-1 text-[20px] font-semibold">≈ 17.6k</div>
        </div>
      </div>
    </div>
  )
}

export function StatusChip({ children, color = "neutral", className }) {
  return <Badge tone={color === "slate" ? "neutral" : color} className={className}>{children}</Badge>
}

export function RelationLegend({ lang = "zh" }) {
  const zh = lang === "zh"
  const items = zh
    ? [["confirmed", "green"], ["related", "blue"], ["context-only", "neutral"], ["mechanism", "violet"], ["unresolved", "amber"]]
    : [["confirmed", "green"], ["related", "blue"], ["context-only", "neutral"], ["mechanism", "violet"], ["unresolved", "amber"]]
  return <div className="flex flex-wrap gap-2">{items.map(([label, tone]) => <Badge key={label} tone={tone}>{label}</Badge>)}</div>
}

export function IntelGraph({ lang = "zh" }) {
  const zh = lang === "zh"
  const nodes = [
    { x: 10, y: 20, label: zh ? "一手事件" : "Primary incident", icon: FileText, tone: "blue" },
    { x: 10, y: 50, label: zh ? "代码修复" : "Code fixes", icon: Code2, tone: "violet" },
    { x: 10, y: 80, label: zh ? "漏洞公告" : "Vulnerability", icon: Database, tone: "amber" },
    { x: 45, y: 50, label: "CASE", icon: ShieldCheck, tone: "case", center: true },
    { x: 78, y: 22, label: "confirmed", icon: CheckCircle2, tone: "green" },
    { x: 78, y: 50, label: "related", icon: GitBranch, tone: "blue" },
    { x: 78, y: 78, label: "EvidenceNeed", icon: AlertTriangle, tone: "amber" },
  ]
  const toneClass = {
    blue: "border-[#2457D6]/25 bg-[#2457D6]/10 text-[#1F4BC0]",
    green: "border-emerald-300 bg-emerald-50 text-emerald-800",
    amber: "border-[#B7791F]/30 bg-[#B7791F]/10 text-[#806332]",
    violet: "border-violet-200 bg-violet-50 text-violet-800",
    case: "border-[#334155] bg-[#334155] text-white shadow-[0_10px_28px_rgba(42,60,92,.2)]",
  }

  return (
    <div className="relative h-[390px] overflow-hidden bg-[linear-gradient(to_right,rgba(42,60,92,.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(42,60,92,.045)_1px,transparent_1px)] bg-[size:28px_28px]">
      <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M18 20 C30 20, 31 50, 45 50" stroke={palette.primary} strokeOpacity=".35" strokeWidth=".45" fill="none" />
        <path d="M18 50 H45" stroke={palette.violet} strokeOpacity=".35" strokeWidth=".45" fill="none" />
        <path d="M18 80 C30 80, 31 50, 45 50" stroke={palette.warning} strokeOpacity=".38" strokeWidth=".45" fill="none" />
        <path d="M53 50 C64 50, 66 22, 78 22" stroke="#10b981" strokeOpacity=".42" strokeWidth=".45" fill="none" />
        <path d="M53 50 H78" stroke={palette.primary} strokeOpacity=".42" strokeWidth=".45" fill="none" />
        <path d="M53 50 C64 50, 66 78, 78 78" stroke={palette.warning} strokeOpacity=".48" strokeWidth=".45" fill="none" />
      </svg>

      {nodes.map((node) => {
        const Icon = node.icon
        return (
          <motion.div
            key={node.label}
            initial={{ opacity: 0, scale: .94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: .28 }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: node.x + "%", top: node.y + "%" }}
          >
            <div className={cn("flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-[14px] font-semibold whitespace-nowrap", toneClass[node.tone])}>
              <Icon className="size-4" />
              {node.label}
            </div>
          </motion.div>
        )
      })}

      <div className="absolute bottom-4 left-4 flex items-center gap-2 text-[14px] text-slate-500">
        <span className="size-2 rounded-full bg-[#2457D6]" />
        {zh ? "关系强度随来源证据保留" : "Relation strength follows source evidence"}
      </div>
    </div>
  )
}

export function ActivityFeed({ items, lang = "zh" }) {
  const zh = lang === "zh"
  return (
    <ScrollArea className="h-[390px]">
      <div className="divide-y divide-slate-200">
        {items.map((item, index) => (
          <motion.div
            key={item.title + index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * .035, duration: .2 }}
            className="group px-4 py-4 hover:bg-black/[.025]"
          >
            <div className="flex items-start gap-3">
              <span className={cn(
                "mt-1.5 size-2.5 shrink-0 rounded-full",
                item.tone === "green" ? "bg-emerald-500" : item.tone === "amber" ? "bg-[#B7791F]" : item.tone === "violet" ? "bg-violet-500" : "bg-[#2457D6]"
              )} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <div className="truncate text-[15px] font-semibold text-slate-900">{item.title}</div>
                  <div className="shrink-0 text-[14px] text-slate-400">{item.time || (zh ? "刚刚" : "now")}</div>
                </div>
                <div className="mt-1 text-[14px] leading-6 text-slate-600">{item.detail}</div>
                {item.tag ? <div className="mt-2"><Badge tone={item.tone === "green" ? "green" : item.tone === "amber" ? "amber" : item.tone === "violet" ? "violet" : "blue"}>{item.tag}</Badge></div> : null}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </ScrollArea>
  )
}

export function PipelineRail({ items, lang = "zh" }) {
  const zh = lang === "zh"
  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex min-w-[980px] items-start">
        {items.map(([module, zhTitle, enTitle, zhDesc, enDesc, state], index) => (
          <div key={module} className="contents">
            <div className="w-[145px] shrink-0">
              <div className="flex items-center gap-2">
                <span className={cn("grid size-8 place-items-center rounded-full text-[14px] font-semibold", state === "done" ? "bg-[#2457D6] text-white" : "bg-[#E8EEFB] text-[#2457D6]")}>{index + 1}</span>
                <span className="text-[14px] font-semibold text-[#2457D6]">{module}</span>
              </div>
              <div className="mt-4 text-[16px] font-semibold text-slate-950">{zh ? zhTitle : enTitle}</div>
              <div className="mt-2 text-[14px] leading-6 text-slate-600">{zh ? zhDesc : enDesc}</div>
            </div>
            {index < items.length - 1 ? <div className="mt-3 flex w-[34px] shrink-0 items-center justify-center text-slate-300"><ArrowRight className="size-4" /></div> : null}
          </div>
        ))}
      </div>
    </div>
  )
}

export function SourceCoverage({ lang = "zh" }) {
  const zh = lang === "zh"
  const rows = [
    [zh ? "漏洞数据库" : "Vulnerability DB", 96, "#2457D6"],
    [zh ? "代码与开发" : "Development", 88, "#7567C8"],
    [zh ? "厂商公告" : "Vendor advisories", 82, "#1F4BC0"],
    [zh ? "学术研究" : "Research", 72, "#0F9D8A"],
    [zh ? "规范知识" : "Standards", 68, "#8B5D33"],
    [zh ? "资产观测" : "Asset observations", 61, "#B7791F"],
  ]
  return (
    <div className="space-y-4">
      {rows.map(([label, value, color]) => (
        <div key={label}>
          <div className="flex items-center justify-between text-[14px]">
            <span className="font-medium text-slate-700">{label}</span>
            <span className="text-slate-500">{value}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200/80">
            <motion.div initial={{ width: 0 }} animate={{ width: value + "%" }} transition={{ duration: .6 }} className="h-full rounded-full" style={{ background: color }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function RequirementMatrix({ lang = "zh" }) {
  const zh = lang === "zh"
  const rows = zh
    ? [
        ["角色责任", "用户确定调查目标并确认关键结论，外部来源提供可核验事实，Agent 围绕缺失证据继续补证，系统则保存证据、状态和执行记录。", ["用户确认", "来源事实", "Agent 补证", "系统留痕"]],
        ["核心对象", "系统用 Document 保存外部材料，用 Evidence 固定可引用版本，用 Case 组织一次调查，并用 Revision 保留状态变化。", ["Document", "Evidence", "Case", "Revision"]],
        ["证据约束", "任何进入结论的事实都必须能够回到来源与具体 revision；冲突、关系强度和 unknown 需要独立保留，不能被摘要覆盖。", ["来源可回溯", "冲突保留", "关系强度", "unknown"]],
        ["验收方式", "系统使用真实 Case 验证产品行为，用 Replay 恢复历史状态，再通过 Benchmark 与 Regression 判断版本变化是否破坏既有能力。", ["真实 Case", "Replay", "Benchmark", "Regression"]],
      ]
    : [
        ["Role ownership", "Users define investigation goals and confirm important conclusions, external sources provide verifiable facts, the Agent gathers missing evidence, and the system preserves evidence, state and execution records.", ["User confirmation", "Source facts", "Agent evidence", "System trace"]],
        ["Core objects", "The system stores external material as Document, freezes citable revisions as Evidence, organizes an investigation as Case, and preserves state change through Revision.", ["Document", "Evidence", "Case", "Revision"]],
        ["Evidence rules", "Every fact used in a conclusion must resolve to a concrete source revision, while conflicts, relation strength and unknowns remain explicit instead of disappearing into a summary.", ["traceable source", "preserved conflict", "relation strength", "unknown"]],
        ["Acceptance", "Real Cases verify product behavior, Replay reconstructs historical state, and Benchmark plus Regression reveal whether a new version has broken an established capability.", ["real Case", "Replay", "Benchmark", "Regression"]],
      ]

  return (
    <div>
      {rows.map(([label, statement, items], rowIndex) => (
        <div key={label} className={cn("grid gap-3 px-4 py-5 md:grid-cols-[170px_minmax(0,1fr)]", rowIndex ? "border-t border-slate-200" : "")}>
          <div className="text-[15px] font-semibold text-slate-900">{label}</div>
          <div>
            <p className="text-[15px] leading-7 text-slate-700">{statement}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {items.map((item, index) => (
                <span key={item} className="inline-flex items-center gap-2 rounded-md bg-slate-50 px-2.5 py-1.5 text-[14px] text-slate-600">
                  <span className={cn("size-2 rounded-full", index === 0 ? "bg-[#2457D6]" : index === 1 ? "bg-[#7567C8]" : index === 2 ? "bg-[#0F9D8A]" : "bg-[#B7791F]")} />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function ArchitectureCanvas({ lang = "zh", plane = "data" }) {
  const zh = lang === "zh"
  const data = zh
    ? [
        ["外部来源", "系统从厂商公告、漏洞库、GitHub、论文、规范、互联网资产和安全事件中获取外部事实，但不会把不同来源的权威边界合并掉。", Globe2],
        ["Evidence", "Evidence 固定外部材料的原文、具体 revision 和 source role，使后续结论能够回到当时实际看到的证据。", FileText],
        ["Knowledge", "Knowledge 把 Evidence 中的对象规范化为稳定身份和关系，同时继续保存冲突、来源差异与历史变化。", Database],
        ["富化", "富化过程为已有对象补充受影响版本、修复、利用状态和开发关系，并把新增关系的来源依据一并写入系统。", GitBranch],
        ["Query", "Query 层根据问题同时使用 structured、lexical、dense 和 graph 路径读取知识，而具体 Case 决定本次查询需要哪些证据。", Search],
      ]
    : [
        ["External sources", "The system acquires external facts from vendor advisories, vulnerability databases, GitHub, papers, standards, internet assets and security incidents while keeping each source's authority boundary distinct.", Globe2],
        ["Evidence", "Evidence freezes source text, the concrete revision and its source role so later claims can resolve to what the system actually observed at that time.", FileText],
        ["Knowledge", "Knowledge normalizes Evidence into stable identities and relations while preserving conflicts, source disagreement and historical change.", Database],
        ["Enrichment", "Enrichment adds affected versions, fixes, exploitation state and development relations to existing objects and stores provenance for each new relation.", GitBranch],
        ["Query", "The Query layer combines structured, lexical, dense and graph retrieval, while the current Case determines which evidence the investigation actually needs.", Search],
      ]
  const agent = zh
    ? [
        ["Case", "Case 保存当前问题、已确认事实、冲突、unknown 和历史 revision，因此同一调查可以在多轮执行之间继续演化。", FileText],
        ["EvidenceNeed", "EvidenceNeed 把“还缺什么证据、为什么缺、下一步要确认什么”变成显式状态，Agent 的后续动作必须围绕这些缺口展开。", AlertTriangle],
        ["Context", "Context 根据当前 Case 读取相关 Knowledge、历史 Evidence 和先前调查记录，并保留来源角色与时间边界。", Search],
        ["Agent Runtime", "Agent Runtime 执行具体 task，调用受控 tool，记录 policy、attempt 和 usage，再把结果交回 Case 更新。", Activity],
        ["Decision / Eval", "Decision 只依据当前证据形成带 citation 的回答；Evaluation 通过 continuation、replay 和 benchmark 检查这条调查链是否可靠。", CheckCircle2],
      ]
    : [
        ["Case", "Case stores the current question, confirmed facts, conflicts, unknowns and historical revisions so one investigation can continue across multiple executions.", FileText],
        ["EvidenceNeed", "EvidenceNeed makes missing evidence, its reason and the next verification target explicit, so later Agent actions stay tied to a concrete gap.", AlertTriangle],
        ["Context", "Context reads relevant Knowledge, historical Evidence and prior investigation records for the current Case while preserving source role and time boundaries.", Search],
        ["Agent Runtime", "Agent Runtime executes a concrete task, invokes controlled tools, records policy, attempts and usage, and returns the result to the Case state.", Activity],
        ["Decision / Eval", "Decision produces cited answers only from current evidence, while Evaluation uses continuation, replay and benchmarks to test whether the investigation chain remains reliable.", CheckCircle2],
      ]

  const items = plane === "data" ? data : agent
  return (
    <div className="overflow-x-auto">
      <div className="relative flex min-w-[1040px] items-stretch py-8">
        <div className="absolute left-[90px] right-[90px] top-[72px] h-px bg-slate-300" />
        {items.map(([title, detail, Icon], index) => (
          <div key={title} className="relative z-10 flex w-1/5 flex-col items-center px-4 text-center">
            <Popover>
              <PopoverTrigger asChild>
                <button className="grid size-16 place-items-center rounded-2xl border border-slate-200 bg-white text-[#334155] shadow-sm transition hover:-translate-y-0.5 hover:border-[#2457D6]/35 hover:shadow-md">
                  <Icon className="size-6" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="center" className="w-[280px]">
                <div className="text-[16px] font-semibold text-slate-950">{title}</div>
                <div className="mt-2 text-[14px] leading-6 text-slate-600">{detail}</div>
              </PopoverContent>
            </Popover>
            <div className="mt-4 text-[16px] font-semibold text-slate-950">{title}</div>
            <div className="mt-2 max-w-[180px] text-[14px] leading-6 text-slate-600">{detail}</div>
            <Badge tone={index < 2 ? "blue" : index === 2 ? "cyan" : index === 3 ? "violet" : "green"} className="mt-3">
              {zh ? "查看接口" : "inspect"}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  )
}

export function SourceMatrix({ sources, lang = "zh", onSelect }) {
  const zh = lang === "zh"
  const positions = {
    vulnerability: [82, 22],
    development: [72, 48],
    academic: [28, 76],
    vendor: [86, 63],
    independent: [54, 35],
    normative: [18, 82],
    assets: [62, 14],
    incidents: [91, 39],
  }

  return (
    <div className="relative h-[520px] overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="absolute bottom-12 left-14 right-5 h-px bg-slate-200" />
      <div className="absolute bottom-12 left-14 top-5 w-px bg-slate-200" />
      <div className="absolute bottom-3 left-14 right-5 flex justify-between text-[14px] text-slate-400">
        <span>{zh ? "解释 / 规范" : "interpretive / normative"}</span>
        <span>{zh ? "直接事实" : "direct facts"}</span>
      </div>
      <div className="absolute bottom-12 left-2 top-6 flex flex-col-reverse justify-between text-[14px] text-slate-400 [writing-mode:vertical-rl]">
        <span>{zh ? "稳定" : "stable"}</span>
        <span>{zh ? "高变化" : "volatile"}</span>
      </div>

      {sources.map((source) => {
        const [x, y] = positions[source.id] || [50, 50]
        const copy = zh ? source.zh : source.en
        const Icon = source.icon
        return (
          <button
            key={source.id}
            type="button"
            onClick={() => onSelect(source)}
            className="group absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: x + "%", top: y + "%" }}
          >
            <span className="grid size-11 place-items-center rounded-full border border-[#2457D6]/25 bg-[#2457D6]/10 text-[#1F4BC0] shadow-sm transition group-hover:scale-110 group-hover:bg-[#2457D6] group-hover:text-white">
              <Icon className="size-4.5" />
            </span>
            <span className="absolute left-1/2 top-12 w-[160px] -translate-x-1/2 text-center text-[14px] font-semibold text-slate-700">{copy[0]}</span>
          </button>
        )
      })}
    </div>
  )
}

export function SourceIcon({ id }) {
  const map = {
    vulnerability: Database,
    development: Code2,
    academic: BookOpen,
    vendor: ShieldCheck,
    independent: Sparkles,
    normative: PackageCheck,
    assets: Radio,
    incidents: AlertTriangle,
  }
  const Icon = map[id] || Database
  return <Icon className="size-4" />
}
