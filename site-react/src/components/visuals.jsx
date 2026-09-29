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
  HelpCircle,
  Search,
  ShieldCheck,
} from "lucide-react"
import { cn } from "../lib"

const tone = {
  blue: "border-blue-200 bg-blue-50 text-blue-800",
  green: "border-emerald-200 bg-emerald-50 text-emerald-800",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  violet: "border-violet-200 bg-violet-50 text-violet-800",
  slate: "border-slate-200 bg-slate-50 text-slate-700",
  cyan: "border-cyan-200 bg-cyan-50 text-cyan-800",
}

export function StatusChip({ children, color = "slate" }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-3 py-1.5 text-[14px] font-medium", tone[color] || tone.slate)}>
      {children}
    </span>
  )
}

export function SystemEvidenceMap({ lang = "zh" }) {
  const zh = lang === "zh"
  const left = [
    [FileText, zh ? "一手事件材料" : "Primary incident", "OpenAI / Hugging Face", "blue"],
    [Code2, zh ? "代码与修复" : "Code & fixes", "GitHub PR / commit / release", "violet"],
    [Database, zh ? "漏洞与版本" : "Vulnerability & versions", "CVE / NVD / GHSA", "amber"],
    [BookOpen, zh ? "研究与调查" : "Research & investigation", "METR / Redwood / arXiv", "cyan"],
  ]
  const right = [
    [CheckCircle2, zh ? "已确认" : "Confirmed", zh ? "一手来源直接支持" : "directly supported by primary sources", "green"],
    [GitBranch, zh ? "相关" : "Related", zh ? "关系成立，强度单独保存" : "relation preserved with explicit strength", "blue"],
    [Globe2, zh ? "上下文" : "Context", zh ? "资产与机制材料不升级为主链事实" : "asset and mechanism material stays contextual", "slate"],
    [HelpCircle, "EvidenceNeed", zh ? "未确认项进入下一轮调查" : "unresolved items drive the next investigation", "amber"],
  ]

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_240px_minmax(0,1fr)]">
        <div className="divide-y divide-slate-200">
          {left.map(([Icon, title, detail, color]) => (
            <div key={title} className="flex min-h-[106px] items-center gap-4 px-5 py-4">
              <div className={cn("grid size-11 shrink-0 place-items-center rounded-lg border", tone[color])}>
                <Icon className="size-5" />
              </div>
              <div>
                <div className="text-[16px] font-semibold text-slate-950">{title}</div>
                <div className="mt-1 text-[14px] leading-6 text-slate-600">{detail}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="relative grid min-h-[420px] place-items-center border-y border-slate-200 bg-slate-50 px-5 lg:border-x lg:border-y-0">
          <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-slate-200" />
          <div className="relative z-10 w-full rounded-xl border border-blue-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-lg bg-blue-600 text-white">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <div className="text-[16px] font-semibold text-slate-950">Case</div>
                <div className="mt-1 text-[14px] text-slate-600">{zh ? "统一调查状态" : "shared investigation state"}</div>
              </div>
            </div>
            <div className="mt-5 border-t border-slate-200 pt-4 text-[14px] leading-6 text-slate-600">
              {zh ? "来源、revision、关系强度、unknown 与 EvidenceNeed 在同一对象中更新。" : "Sources, revisions, relation strength, unknowns and EvidenceNeed update in one object."}
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {right.map(([Icon, title, detail, color]) => (
            <div key={title} className="flex min-h-[106px] items-center gap-4 px-5 py-4">
              <div className={cn("grid size-11 shrink-0 place-items-center rounded-lg border", tone[color])}>
                <Icon className="size-5" />
              </div>
              <div>
                <div className="text-[16px] font-semibold text-slate-950">{title}</div>
                <div className="mt-1 text-[14px] leading-6 text-slate-600">{detail}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PipelineFlow({ items, lang = "zh" }) {
  const zh = lang === "zh"
  return (
    <div className="sf-scrollbar overflow-x-auto">
      <div className="flex min-w-[1120px] items-stretch">
        {items.map(([module, zhTitle, enTitle, zhDesc, enDesc, state], index) => (
          <div key={module} className="contents">
            <div className="w-[170px] shrink-0 rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-blue-700">{module}</span>
                <span className={cn("size-2.5 rounded-full", state === "done" ? "bg-emerald-500" : "bg-amber-500")} />
              </div>
              <div className="mt-4 text-[16px] font-semibold text-slate-950">{zh ? zhTitle : enTitle}</div>
              <p className="mt-2 text-[14px] leading-6 text-slate-600">{zh ? zhDesc : enDesc}</p>
            </div>
            {index < items.length - 1 ? (
              <div className="flex w-[28px] shrink-0 items-center justify-center text-slate-300">
                <ArrowRight className="size-5" />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

export function RequirementFlow({ lang = "zh" }) {
  const zh = lang === "zh"
  const columns = zh
    ? [
        ["角色", ["用户：调查目标与确认", "来源：外部事实", "Agent：补证动作", "系统：状态与执行记录"], "blue"],
        ["对象", ["Document / Evidence", "Knowledge / Relation", "Case / EvidenceNeed", "Revision"], "violet"],
        ["证据规则", ["来源可回溯", "revision 可定位", "冲突独立保存", "关系强度显式"], "amber"],
        ["验收", ["真实 Case", "历史回放", "Benchmark", "Regression"], "green"],
      ]
    : [
        ["Roles", ["User: goal & confirmation", "Source: external facts", "Agent: evidence actions", "System: state & execution"], "blue"],
        ["Objects", ["Document / Evidence", "Knowledge / Relation", "Case / EvidenceNeed", "Revision"], "violet"],
        ["Evidence rules", ["traceable source", "locatable revision", "preserved conflict", "explicit relation strength"], "amber"],
        ["Acceptance", ["real Case", "historical replay", "Benchmark", "Regression"], "green"],
      ]

  return (
    <div className="sf-scrollbar overflow-x-auto">
      <div className="flex min-w-[1020px] items-stretch">
        {columns.map(([title, items, color], index) => (
          <div key={title} className="contents">
            <div className="w-[235px] shrink-0 rounded-xl border border-slate-200 bg-white p-5">
              <div className={cn("inline-flex rounded-full border px-3 py-1.5 text-[14px] font-semibold", tone[color])}>{title}</div>
              <ul className="mt-5 space-y-3">
                {items.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] leading-6 text-slate-700">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-slate-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            {index < columns.length - 1 ? (
              <div className="flex w-[28px] shrink-0 items-center justify-center text-slate-300">
                <ArrowRight className="size-5" />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

export function ArchitectureFlow({ lang = "zh", plane = "data" }) {
  const zh = lang === "zh"
  const data = zh
    ? [
        ["外部来源", "厂商 / CVE / GitHub / 论文 / 规范 / 资产 / 事件", Globe2],
        ["Evidence", "原文、revision、来源角色", FileText],
        ["Knowledge", "规范化对象、关系、冲突", Database],
        ["富化", "版本、修复、利用状态、开发关系", GitBranch],
        ["查询接口", "structured / lexical / dense / graph", Search],
      ]
    : [
        ["External sources", "vendor / CVE / GitHub / papers / standards / assets / incidents", Globe2],
        ["Evidence", "source text, revision, source role", FileText],
        ["Knowledge", "normalized objects, relations, conflicts", Database],
        ["Enrichment", "versions, fixes, exploitation and development relations", GitBranch],
        ["Query interface", "structured / lexical / dense / graph", Search],
      ]
  const agent = zh
    ? [
        ["Case", "问题、事实、unknown、history", FileText],
        ["EvidenceNeed", "显式缺证项", AlertTriangle],
        ["Context / Perception", "按当前 Case 读取知识与历史", Search],
        ["Agent Runtime", "task / tool / policy / attempt", Activity],
        ["Decision / Eval", "citation / continuation / replay / benchmark", CheckCircle2],
      ]
    : [
        ["Case", "question, facts, unknowns, history", FileText],
        ["EvidenceNeed", "explicit missing evidence", AlertTriangle],
        ["Context / Perception", "read knowledge and history for the current Case", Search],
        ["Agent Runtime", "task / tool / policy / attempt", Activity],
        ["Decision / Eval", "citation / continuation / replay / benchmark", CheckCircle2],
      ]

  const items = plane === "data" ? data : agent
  return (
    <div className="sf-scrollbar overflow-x-auto">
      <div className="flex min-w-[1080px] items-center">
        {items.map(([title, detail, Icon], index) => (
          <div key={title} className="contents">
            <div className="w-[190px] shrink-0 rounded-xl border border-slate-200 bg-white p-5">
              <div className="grid size-10 place-items-center rounded-lg bg-slate-100 text-slate-700">
                <Icon className="size-5" />
              </div>
              <div className="mt-4 text-[17px] font-semibold text-slate-950">{title}</div>
              <div className="mt-2 text-[14px] leading-6 text-slate-600">{detail}</div>
            </div>
            {index < items.length - 1 ? (
              <div className="flex w-[32px] shrink-0 items-center justify-center text-blue-400">
                <ArrowRight className="size-5" />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

export function RelationLegend({ lang = "zh" }) {
  const zh = lang === "zh"
  const rows = zh
    ? [
        ["confirmed", "一手来源直接支持", "green"],
        ["related", "关系成立，但不等于攻击链事实", "blue"],
        ["context-only", "只提供环境或资产上下文", "slate"],
        ["mechanism", "用于解释机制，不证明本事件步骤", "violet"],
        ["unresolved", "证据不足，保留待调查", "amber"],
      ]
    : [
        ["confirmed", "directly supported by primary material", "green"],
        ["related", "related without becoming attack-chain fact", "blue"],
        ["context-only", "environment or asset context only", "slate"],
        ["mechanism", "explains mechanism without proving incident step", "violet"],
        ["unresolved", "insufficient evidence; remains under investigation", "amber"],
      ]

  return (
    <div className="flex flex-wrap gap-2">
      {rows.map(([label, description, color]) => (
        <div key={label} className={cn("flex items-center gap-2 rounded-full border px-3 py-2", tone[color])}>
          <span className="text-[14px] font-semibold">{label}</span>
          <span className="text-[14px] opacity-80">{description}</span>
        </div>
      ))}
    </div>
  )
}
