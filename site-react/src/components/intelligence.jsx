import { useMemo, useRef, useState } from "react"
import { ArrowUpRight, Check, CircleDot, GitBranch, Search, Sparkles } from "lucide-react"
import { cn } from "../lib"

const sourceTones = [
  "bg-sky-300",
  "bg-blue-400",
  "bg-violet-400",
  "bg-emerald-400",
  "bg-amber-300",
  "bg-rose-400",
]

export function FusionMark({ className }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M5 7.5 14 3l9 4.5v13L14 25l-9-4.5v-13Z" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8.8 9.4 14 6.8l5.2 2.6M14 6.8v6.7m0 0 5.2 2.6M14 13.5l-5.2 2.6" stroke="currentColor" strokeWidth="1.2" opacity=".72" />
      <circle cx="14" cy="13.5" r="2.3" fill="currentColor" />
    </svg>
  )
}

export function EvidenceSpine({ lang = "zh" }) {
  const zh = lang === "zh"
  const sources = zh
    ? [
        ["一手事件材料", "OpenAI / Hugging Face"],
        ["开发对象", "GitHub PR / commit"],
        ["漏洞公告", "CVE / GHSA"],
        ["独立调查", "METR / Redwood"],
        ["互联网资产", "passive observation"],
        ["研究材料", "arXiv / mechanism"],
      ]
    : [
        ["Primary incident", "OpenAI / Hugging Face"],
        ["Development", "GitHub PR / commit"],
        ["Vulnerability", "CVE / GHSA"],
        ["Independent research", "METR / Redwood"],
        ["Internet assets", "passive observation"],
        ["Research", "arXiv / mechanism"],
      ]

  return (
    <div className="sf-canvas relative min-h-[520px] overflow-hidden rounded-[28px] border border-white/10 bg-[#07111f] text-white shadow-[0_28px_80px_rgba(15,23,42,.18)]">
      <div className="absolute inset-x-0 top-0 flex items-center justify-between border-b border-white/10 px-6 py-4">
        <div className="flex items-center gap-3 text-[13px] font-semibold text-slate-200">
          <span className="sf-live-dot" />
          {zh ? "实时证据融合" : "Live evidence fusion"}
        </div>
        <div className="font-mono text-[12px] tracking-[.08em] text-slate-500">CASE / 2026-07</div>
      </div>

      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 760 520" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="sfLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#38bdf8" stopOpacity=".12" />
            <stop offset=".55" stopColor="#60a5fa" stopOpacity=".88" />
            <stop offset="1" stopColor="#22d3ee" stopOpacity=".18" />
          </linearGradient>
        </defs>
        {[126,178,230,282,334,386].map((y, i) => (
          <path key={y} d={"M170 " + y + " C270 " + y + ", 275 255, 360 255"} stroke="url(#sfLine)" strokeWidth={i < 2 ? 1.5 : 1} fill="none" opacity={i < 4 ? .8 : .45} />
        ))}
        <path d="M400 255 C500 255, 505 155, 590 155" stroke="url(#sfLine)" strokeWidth="1.5" fill="none" />
        <path d="M400 255 C500 255, 505 255, 590 255" stroke="url(#sfLine)" strokeWidth="1.5" fill="none" />
        <path d="M400 255 C500 255, 505 355, 590 355" stroke="url(#sfLine)" strokeWidth="1.5" fill="none" />
      </svg>

      <div className="relative z-10 grid min-h-[520px] grid-cols-[minmax(0,.95fr)_minmax(180px,.7fr)_minmax(0,.9fr)] items-center gap-4 px-7 pb-7 pt-20">
        <div className="space-y-3">
          {sources.map(([title, detail], i) => (
            <div key={title} className="group flex items-center gap-3 py-1.5">
              <span className={cn("size-2 shrink-0 rounded-full shadow-[0_0_16px_currentColor]", sourceTones[i])} />
              <div className="min-w-0">
                <div className="text-[14px] font-semibold text-slate-200">{title}</div>
                <div className="mt-0.5 text-[12px] text-slate-500">{detail}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center">
          <div className="relative grid size-[168px] place-items-center rounded-full border border-sky-300/30 bg-sky-400/[.06] shadow-[0_0_60px_rgba(56,189,248,.12)]">
            <div className="absolute inset-4 rounded-full border border-white/10" />
            <div className="absolute inset-8 rounded-full border border-white/[.06]" />
            <div className="text-center">
              <div className="font-mono text-[12px] tracking-[.08em] text-sky-300">CASE STATE</div>
              <div className="mt-2 text-[17px] font-semibold text-white">{zh ? "HF 入侵事件" : "HF intrusion"}</div>
              <div className="mt-2 text-[12px] text-slate-500">revision 584</div>
            </div>
          </div>
        </div>

        <div className="space-y-7">
          {[
            [zh ? "可引用事实" : "Cited facts", "confirmed / related", "text-emerald-300"],
            [zh ? "待补证缺口" : "Evidence gaps", "EvidenceNeed × 4", "text-amber-300"],
            [zh ? "持续调查" : "Continuation", "Agent → source → state", "text-sky-300"],
          ].map(([title, detail, tone]) => (
            <div key={title} className="border-l border-white/10 pl-5">
              <div className={cn("text-[15px] font-semibold", tone)}>{title}</div>
              <div className="mt-1 text-[13px] leading-5 text-slate-400">{detail}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PipelineRail({ items, lang = "zh" }) {
  const zh = lang === "zh"
  return (
    <div className="relative">
      <div className="absolute left-[18px] right-[18px] top-[18px] hidden h-px bg-slate-300 lg:block" />
      <div className="grid gap-7 lg:grid-cols-6 lg:gap-4">
        {items.map(([m, zhTitle, enTitle, zhDesc, enDesc, state], i) => (
          <div key={m} className="relative">
            <div className="relative z-10 flex items-center gap-4 lg:block">
              <span className={cn(
                "grid size-9 shrink-0 place-items-center rounded-full border text-[12px] font-semibold",
                state === "done" ? "border-slate-950 bg-slate-950 text-white" : "border-blue-300 bg-blue-50 text-blue-700"
              )}>
                {i + 1}
              </span>
              <div className="lg:mt-5">
                <div className="text-[15px] font-semibold text-slate-950">{zh ? zhTitle : enTitle}</div>
                <p className="mt-2 text-[13px] leading-6 text-slate-500">{zh ? zhDesc : enDesc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function CaseThread({ lang = "zh", facts }) {
  const zh = lang === "zh"
  return (
    <div className="relative">
      <div className="absolute bottom-4 left-[11px] top-4 w-px bg-slate-200" />
      <div className="space-y-5">
        {facts.map(([title, detail, state]) => (
          <div key={title} className="relative grid grid-cols-[24px_minmax(0,1fr)] gap-4">
            <span className={cn(
              "relative z-10 mt-1.5 size-[9px] rounded-full ring-4 ring-[#f7f8fa]",
              state === "confirmed" ? "bg-emerald-500" : state === "related" ? "bg-blue-500" : "bg-slate-400"
            )} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] font-semibold text-slate-900">{title}</span>
                <span className="font-mono text-[12px] uppercase tracking-[.04em] text-slate-400">{state}</span>
              </div>
              <p className="mt-1 text-[13px] leading-6 text-slate-500">{detail}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-7 flex items-center gap-2 pl-10 text-[13px] font-semibold text-blue-700">
        <GitBranch className="size-4" />
        {zh ? "所有新增材料回到同一 Case revision" : "Every new source returns to the same Case revision"}
      </div>
    </div>
  )
}

export function InvestigationCanvas({
  lang = "zh",
  cases,
  caseOrder,
  caseId,
  setCaseId,
  stages,
  stage,
  setStage,
  selectedCase,
  selectedStage,
  currentState,
  evidenceNeed,
  evidenceRows,
}) {
  const zh = lang === "zh"
  const canvasRef = useRef(null)
  const [spot, setSpot] = useState({ x: 70, y: 30 })

  const stateName = useMemo(() => {
    if (stage === "monitor") return zh ? "信号态" : "Signal state"
    if (stage === "evidence") return zh ? "证据态" : "Evidence state"
    if (stage === "enrich") return zh ? "关联态" : "Linked state"
    if (stage === "context") return zh ? "调查态" : "Investigation state"
    if (stage === "agent") return zh ? "补证态" : "Evidence-gathering state"
    if (stage === "decision") return zh ? "研判态" : "Decision state"
    return zh ? "持续态" : "Continuous state"
  }, [stage, zh])

  function handlePointerMove(event) {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    setSpot({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    })
  }

  return (
    <div
      ref={canvasRef}
      onPointerMove={handlePointerMove}
      className="sf-investigation relative overflow-hidden rounded-[30px] border border-slate-800 bg-[#07111f] text-white shadow-[0_32px_90px_rgba(15,23,42,.2)]"
      style={{ "--spot-x": spot.x + "%", "--spot-y": spot.y + "%" }}
    >
      <div className="relative z-10 border-b border-white/10 px-5 py-5 lg:px-7">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            <div className="font-mono text-[12px] tracking-[.08em] text-sky-300">
              CASE {String(caseOrder.indexOf(caseId) + 1).padStart(2, "0")} / {selectedCase.sampleKind}
            </div>
            <h2 className="mt-2 max-w-4xl text-[clamp(1.55rem,2.6vw,2.6rem)] font-semibold leading-[1.05] tracking-[-.035em] text-white">
              {selectedCase.title}
            </h2>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-slate-400">
            <span><b className="font-semibold text-white">{caseOrder.length}</b> {zh ? "真实案例" : "cases"}</span>
            <span><b className="font-semibold text-white">{stages.length}</b> {zh ? "状态阶段" : "stages"}</span>
            <span className="text-emerald-300">● replayable</span>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-b border-white/10">
        <div className="flex overflow-x-auto">
          {caseOrder.map((id, i) => {
            const c = cases[id]
            const selected = id === caseId
            return (
              <button
                key={id}
                type="button"
                onClick={() => setCaseId(id)}
                className={cn(
                  "group min-w-[220px] border-r border-white/10 px-5 py-4 text-left transition",
                  selected ? "bg-white/[.08]" : "hover:bg-white/[.035]"
                )}
              >
                <div className={cn("font-mono text-[12px]", selected ? "text-sky-300" : "text-slate-600")}>0{i + 1}</div>
                <div className={cn("mt-2 line-clamp-2 text-[13px] font-semibold leading-5", selected ? "text-white" : "text-slate-400")}>{c.title}</div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="relative z-10 px-5 pt-6 lg:px-7">
        <div className="relative overflow-x-auto pb-5">
          <div className="relative flex min-w-[760px] items-start justify-between">
            <div className="absolute left-5 right-5 top-[17px] h-px bg-white/10" />
            {stages.map((s) => {
              const current = s.id === stage
              return (
                <button key={s.id} type="button" onClick={() => setStage(s.id)} className="relative z-10 w-[110px] text-left">
                  <span className={cn(
                    "grid size-9 place-items-center rounded-full border text-[12px] transition",
                    current ? "border-sky-300 bg-sky-300 text-[#07111f] shadow-[0_0_30px_rgba(125,211,252,.28)]" : "border-white/15 bg-[#07111f] text-slate-500 hover:border-white/30 hover:text-white"
                  )}>
                    {s.no}
                  </span>
                  <div className={cn("mt-3 text-[13px] font-semibold", current ? "text-white" : "text-slate-500")}>{zh ? s.zh[0] : s.en[0]}</div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="relative z-10 grid min-h-[560px] lg:grid-cols-[minmax(0,.9fr)_minmax(240px,.56fr)_minmax(0,.95fr)]">
        <div className="border-t border-white/10 px-5 py-7 lg:border-r lg:px-7 lg:py-9">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-400">
            <Search className="size-4 text-sky-300" />
            {zh ? "进入当前状态的 evidence" : "Evidence entering current state"}
          </div>
          <div className="mt-5 space-y-4">
            {evidenceRows.map(([name, detail], i) => (
              <div key={name} className="relative pl-6">
                <span className={cn("absolute left-0 top-2 size-2 rounded-full", sourceTones[i % sourceTones.length])} />
                <div className="text-[14px] font-semibold text-slate-200">{name}</div>
                <div className="mt-1 text-[13px] leading-6 text-slate-500">{detail}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative grid place-items-center border-t border-white/10 px-5 py-8 lg:border-r">
          <div className="absolute inset-y-10 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-sky-300/35 to-transparent" />
          <div className="relative z-10 text-center">
            <div className="mx-auto grid size-[180px] place-items-center rounded-full border border-sky-300/25 bg-sky-400/[.055] shadow-[0_0_80px_rgba(56,189,248,.10)]">
              <div>
                <CircleDot className="mx-auto size-5 text-sky-300" />
                <div className="mt-3 font-mono text-[12px] tracking-[.08em] text-slate-500">CURRENT CASE STATE</div>
                <div className="mt-2 text-[18px] font-semibold text-white">{stateName}</div>
              </div>
            </div>
            <div className="mt-5 inline-flex items-center gap-2 text-[12px] text-emerald-300">
              <Check className="size-3.5" /> revision preserved
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 px-5 py-7 lg:px-7 lg:py-9">
          <div className="font-mono text-[12px] tracking-[.08em] text-sky-300">STAGE {stages.find((s) => s.id === stage)?.no}</div>
          <h3 className="mt-2 text-[clamp(1.7rem,2.7vw,2.6rem)] font-semibold leading-[1.02] tracking-[-.04em] text-white">{selectedStage.title}</h3>
          <p className="mt-4 text-[14px] leading-7 text-slate-400">{selectedStage.description}</p>

          <div className="mt-7 border-l-2 border-emerald-400/70 pl-4">
            <div className="text-[13px] font-semibold text-emerald-300">{zh ? "当前状态" : "Current state"}</div>
            <p className="mt-2 text-[14px] leading-7 text-slate-300">{currentState}</p>
          </div>
          <div className="mt-7 border-l-2 border-amber-300/70 pl-4">
            <div className="text-[13px] font-semibold text-amber-300">EvidenceNeed</div>
            <p className="mt-2 text-[14px] leading-7 text-slate-300">{evidenceNeed}</p>
          </div>

          <div className="mt-8 flex items-center gap-2 text-[13px] font-semibold text-sky-300">
            <GitBranch className="size-4" />
            {zh ? "缺口驱动下一轮调查" : "Evidence gaps drive the next investigation"}
          </div>
        </div>
      </div>
    </div>
  )
}

export function DirectionLink({ href, index, title, detail }) {
  return (
    <a href={href} className="group flex items-center gap-5 border-t border-slate-200 py-5 transition hover:border-slate-400">
      <span className="font-mono text-[12px] text-blue-600">{index}</span>
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-semibold text-slate-900">{title}</div>
        <div className="mt-1 text-[13px] leading-6 text-slate-500">{detail}</div>
      </div>
      <ArrowUpRight className="size-4 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-700" />
    </a>
  )
}

export function SignalLabel({ children }) {
  return (
    <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-slate-500">
      <Sparkles className="size-3.5 text-blue-500" /> {children}
    </span>
  )
}

export function ContractMap({ lang = "zh" }) {
  const zh = lang === "zh"
  const lanes = zh
    ? [
        ["01", "角色", "谁拥有事实，谁可以触发动作", "user / source / agent / system"],
        ["02", "对象", "需求落到可观察的状态变化", "Case / Evidence / Relation / Revision"],
        ["03", "证据", "来源权威和冲突不能被汇总抹平", "authority / provenance / conflict"],
        ["04", "验收", "用失败模式和回归证明能力成立", "benchmark / replay / regression"],
      ]
    : [
        ["01", "Roles", "Who owns facts and who may trigger actions", "user / source / agent / system"],
        ["02", "Objects", "Requirements map to observable state changes", "Case / Evidence / Relation / Revision"],
        ["03", "Evidence", "Authority and conflict survive aggregation", "authority / provenance / conflict"],
        ["04", "Acceptance", "Failure modes and regression prove capability", "benchmark / replay / regression"],
      ]

  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_210px]">
        <div className="relative">
          <div className="absolute left-[36px] top-0 hidden h-full w-px bg-slate-200 lg:block" />
          {lanes.map(([no, title, desc, tags], i) => (
            <div key={no} className={cn("relative grid gap-5 px-6 py-7 lg:grid-cols-[54px_170px_minmax(0,1fr)] lg:items-center lg:px-8", i ? "border-t border-slate-200" : "")}>
              <span className="relative z-10 grid size-10 place-items-center rounded-full border border-slate-300 bg-white font-mono text-[12px] font-semibold text-blue-600">{no}</span>
              <div className="text-[18px] font-semibold tracking-[-.02em] text-slate-950">{title}</div>
              <div>
                <div className="text-[15px] leading-7 text-slate-600">{desc}</div>
                <div className="mt-2 font-mono text-[12px] leading-5 text-slate-400">{tags}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="grid place-items-center border-t border-slate-200 bg-[#07111f] px-6 py-10 text-center text-white lg:border-l lg:border-t-0">
          <div>
            <div className="mx-auto grid size-16 place-items-center rounded-full border border-sky-300/30 bg-sky-300/[.06]">
              <Check className="size-5 text-sky-300" />
            </div>
            <div className="mt-5 font-mono text-[12px] tracking-[.08em] text-sky-300">ACCEPTED CONTRACT</div>
            <div className="mt-2 text-[18px] font-semibold">{zh ? "可验收调查能力" : "Acceptable investigation capability"}</div>
            <p className="mt-3 text-[13px] leading-6 text-slate-500">{zh ? "四条约束同时成立，功能才进入实现与回归。" : "Implementation and regression start only when all four constraints hold."}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SourceAtlas({ lang = "zh", sources }) {
  const zh = lang === "zh"
  const [selected, setSelected] = useState(sources[0]?.id)
  const positions = {
    vulnerability: [74, 31],
    development: [63, 61],
    academic: [32, 77],
    vendor: [84, 50],
    independent: [47, 38],
    normative: [18, 84],
    assets: [57, 19],
    incidents: [88, 14],
  }
  const current = sources.find((source) => source.id === selected) || sources[0]
  const copy = zh ? current.zh : current.en

  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-800 bg-[#07111f] text-white shadow-[0_26px_70px_rgba(15,23,42,.16)]">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="relative overflow-hidden border-b border-white/10 lg:min-h-[560px] lg:border-b-0 lg:border-r">
          <div className="hidden lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_68%_28%,rgba(56,189,248,.08),transparent_30%)]" />
          <div className="absolute bottom-12 left-16 right-8 h-px bg-white/10" />
          <div className="absolute bottom-12 left-16 top-12 w-px bg-white/10" />
          <div className="absolute bottom-3 left-16 right-8 flex justify-between text-[12px] text-slate-600">
            <span>{zh ? "解释 / 规范" : "interpretive / normative"}</span>
            <span>{zh ? "直接事实权威" : "direct factual authority"}</span>
          </div>
          <div className="absolute bottom-12 left-3 top-12 flex flex-col-reverse justify-between text-[12px] text-slate-600 [writing-mode:vertical-rl]">
            <span>{zh ? "稳定" : "stable"}</span>
            <span>{zh ? "高变化" : "volatile"}</span>
          </div>

          {sources.map((source, i) => {
            const [x, y] = positions[source.id] || [50, 50]
            const item = zh ? source.zh : source.en
            const active = selected === source.id
            return (
              <button
                key={source.id}
                type="button"
                onClick={() => setSelected(source.id)}
                className="group absolute -translate-x-1/2 -translate-y-1/2 text-left"
                style={{ left: x + "%", top: y + "%" }}
              >
                <span className={cn(
                  "block rounded-full border transition-all",
                  active
                    ? "size-5 border-sky-200 bg-sky-300 shadow-[0_0_30px_rgba(125,211,252,.55)]"
                    : "size-3 border-white/30 bg-white/10 group-hover:size-4 group-hover:border-sky-300 group-hover:bg-sky-300/40"
                )} />
                <span className={cn("absolute left-6 top-1/2 w-[170px] -translate-y-1/2 text-[13px] font-semibold transition", active ? "text-white" : "text-slate-500 group-hover:text-slate-300")}>
                  {item[0]}
                </span>
              </button>
            )
          })}
          </div>
          <div className="grid grid-cols-2 lg:hidden">
            {sources.map((source, i) => {
              const item = zh ? source.zh : source.en
              const active = selected === source.id
              return (
                <button
                  key={source.id}
                  type="button"
                  onClick={() => setSelected(source.id)}
                  className={cn(
                    "min-h-[104px] border-b border-r border-white/10 p-4 text-left transition",
                    active ? "bg-white/[.08]" : "bg-transparent"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className={cn("size-2 rounded-full", active ? "bg-sky-300 shadow-[0_0_14px_rgba(125,211,252,.45)]" : "bg-slate-600")} />
                    <span className="font-mono text-[12px] text-slate-500">0{i + 1}</span>
                  </div>
                  <div className={cn("mt-3 text-[14px] font-semibold leading-5", active ? "text-white" : "text-slate-400")}>{item[0]}</div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="p-6 lg:p-8">
          <div className="font-mono text-[12px] tracking-[.08em] text-sky-300">SOURCE / {current.no}</div>
          <h3 className="mt-3 text-[28px] font-semibold tracking-[-.04em] text-white">{copy[0]}</h3>
          <p className="mt-5 text-[15px] leading-7 text-slate-400">{copy[1]}</p>
          <div className="mt-7 border-y border-white/10 py-4 font-mono text-[13px] leading-6 text-slate-500">{copy[2]}</div>
          <div className="mt-7 space-y-4">
            {[
              [zh ? "来源责任" : "Authority", zh ? "该来源能够直接证明什么" : "what this source can directly establish"],
              ["Revision", zh ? "变化时保留具体观测版本" : "preserve concrete observation revisions"],
              [zh ? "留存" : "Retention", zh ? "依据重取成本决定固定策略" : "fix evidence based on reacquisition cost"],
            ].map(([label, value]) => (
              <div key={label} className="border-l border-white/10 pl-4">
                <div className="text-[13px] font-semibold text-slate-300">{label}</div>
                <div className="mt-1 text-[13px] leading-6 text-slate-500">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ArchitectureField({ lang = "zh" }) {
  const zh = lang === "zh"
  const [focus, setFocus] = useState("agent")
  const columns = zh
    ? [
        ["world", "外部世界", ["漏洞", "代码", "论文", "厂商", "资产", "事件"]],
        ["evidence", "Evidence / Knowledge", ["原文 revision", "规范化对象", "关系", "冲突"]],
        ["perception", "Context / Perception", ["query routing", "EvidenceNeed", "history", "unknown"]],
        ["agent", "Agent Runtime", ["task", "tool", "policy", "state update"]],
        ["decision", "Decision / Eval", ["citation", "continuation", "replay", "benchmark"]],
      ]
    : [
        ["world", "External world", ["vuln", "code", "papers", "vendors", "assets", "incidents"]],
        ["evidence", "Evidence / Knowledge", ["source revision", "normalized objects", "relations", "conflicts"]],
        ["perception", "Context / Perception", ["query routing", "EvidenceNeed", "history", "unknown"]],
        ["agent", "Agent Runtime", ["task", "tool", "policy", "state update"]],
        ["decision", "Decision / Eval", ["citation", "continuation", "replay", "benchmark"]],
      ]

  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div className="text-[14px] font-semibold text-slate-700">{zh ? "状态 ownership 视图" : "State ownership view"}</div>
        <div className="flex gap-2">
          {[
            ["data", zh ? "数据路径" : "Data path"],
            ["agent", zh ? "Agent 路径" : "Agent path"],
          ].map(([id, label]) => (
            <button key={id} type="button" onClick={() => setFocus(id)} className={cn("rounded-full px-4 py-2 text-[13px] font-semibold transition", focus === id ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-500 hover:text-slate-900")}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative overflow-x-auto">
        <div className="relative grid min-w-[1040px] grid-cols-5">
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1000 340" preserveAspectRatio="none" aria-hidden="true">
            <path d="M120 170 H880" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="5 8" />
            <path d="M310 170 C390 170 390 90 470 90 C550 90 550 170 630 170" stroke={focus === "agent" ? "#3b82f6" : "#94a3b8"} strokeWidth={focus === "agent" ? "2" : "1"} fill="none" />
          </svg>
          {columns.map(([id, title, items], index) => {
            const active = focus === "data" ? index <= 1 : index >= 2
            return (
              <div key={id} className={cn(
                "relative z-10 min-h-[360px] border-r border-slate-200 px-6 py-8 transition-all last:border-r-0",
                active ? "bg-[linear-gradient(to_bottom,rgba(239,246,255,.9),rgba(255,255,255,.1))]" : "bg-slate-50/40 opacity-50"
              )}>
                <div className="flex items-center justify-between">
                  <div className="font-mono text-[12px] text-blue-600">0{index + 1}</div>
                  <span className={cn("size-2 rounded-full", active ? "bg-blue-500 shadow-[0_0_18px_rgba(59,130,246,.35)]" : "bg-slate-300")} />
                </div>
                <h3 className="mt-7 text-[18px] font-semibold tracking-[-.025em] text-slate-950">{title}</h3>
                <div className="mt-9 space-y-4">
                  {items.map((item) => (
                    <div key={item} className="flex items-center gap-2 text-[14px] leading-6 text-slate-500">
                      <span className={cn("size-1.5 rounded-full", active ? "bg-blue-500" : "bg-slate-300")} />
                      {item}
                    </div>
                  ))}
                </div>
                <div className="absolute bottom-7 left-6 right-6 border-t border-slate-200 pt-3 font-mono text-[12px] text-slate-400">
                  {active ? (zh ? "当前 focus 内" : "in current focus") : (zh ? "共享读接口" : "shared read surface")}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
