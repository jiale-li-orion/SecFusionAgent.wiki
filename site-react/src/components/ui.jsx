import { ArrowRight } from "lucide-react"
import { cn } from "../lib"

export function ButtonLink({ children, href, variant = "primary", className, size = "md" }) {
  const styles = variant === "primary"
    ? "bg-[#2559D6] !text-white hover:bg-[#1E47B8]"
    : variant === "quiet"
      ? "bg-transparent text-slate-700 hover:bg-black/[.045]"
      : "border border-[#D1D9E6] bg-white text-slate-900 hover:border-slate-400 hover:bg-slate-50"
  const sizes = size === "sm" ? "h-9 px-3.5 text-[14px]" : "h-10 px-4 text-[14px]"
  return (
    <a href={href} className={cn("sf-pressable inline-flex items-center justify-center gap-2 rounded-lg font-semibold shadow-sm", styles, sizes, className)}>
      {children}
    </a>
  )
}

export const PageHeader = WorkspaceHeader

export function WorkspaceHeader({ title, description, eyebrow, actions, meta, aside, className }) {
  return (
    <header data-reveal className={cn("border-b border-[#D1D9E6] bg-white/70", className)}>
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-5 lg:px-7">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            {eyebrow ? <div className="mb-2 text-[14px] font-semibold text-[#2559D6]">{eyebrow}</div> : null}
            <h1 className="text-[30px] font-semibold leading-tight tracking-[-.035em] text-[#172033] sm:text-[34px]">{title}</h1>
            {description ? <p className="mt-2 max-w-[920px] text-[15px] leading-7 text-slate-700">{description}</p> : null}
          </div>
          {aside ? <div className="w-full max-w-[380px] shrink-0">{aside}</div> : actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
        {meta ? <div className="mt-5">{meta}</div> : null}
      </div>
    </header>
  )
}

export function SectionHeading({ title, description, action, className }) {
  return (
    <div data-reveal className={cn("flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-[850px]">
        <h2 className="text-[22px] font-semibold leading-tight tracking-[-.025em] text-[#172033]">{title}</h2>
        {description ? <p className="mt-2 text-[15px] leading-7 text-slate-700">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function MetricStrip({ items, className }) {
  return (
    <div data-reveal className={cn("grid overflow-hidden rounded-xl border border-[#D1D9E6] bg-white shadow-sm sm:grid-cols-2 xl:grid-cols-4", className)}>
      {items.map(([label, value, detail], index) => (
        <div key={label} className={cn("px-5 py-4", index ? "border-t border-[#D1D9E6] sm:border-l sm:border-t-0 xl:border-l" : "")}>
          <div className="text-[14px] font-medium text-slate-600">{label}</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[24px] font-semibold tracking-[-.035em] text-[#172033]">{value}</span>
            {detail ? <span className="text-[14px] text-slate-600">{detail}</span> : null}
          </div>
        </div>
      ))}
    </div>
  )
}

export function KeyValueList({ rows, className }) {
  return (
    <dl className={cn("divide-y divide-[#D1D9E6]", className)}>
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-4">
          <dt className="text-[14px] font-medium text-slate-600">{label}</dt>
          <dd className="text-[14px] leading-6 text-slate-800">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Badge({ children, tone = "neutral", className }) {
  const tones = {
    neutral: "border-[#D1D9E6] bg-slate-100 text-slate-700",
    blue: "border-[#2559D6]/25 bg-[#EAF0FF] text-[#214DB8]",
    green: "border-emerald-200 bg-emerald-50 text-emerald-800",
    amber: "border-[#B7791F]/25 bg-[#B7791F]/10 text-[#806332]",
    red: "border-[#C73B44]/25 bg-[#C73B44]/10 text-[#9f2f38]",
    cyan: "border-[#BFCDF0] bg-[#EAF0FF] text-[#214DB8]",
    violet: "border-violet-200 bg-violet-50 text-violet-800",
  }
  return (
    <span className={cn("inline-flex items-center rounded-md border px-2.5 py-1 text-[14px] font-medium", tones[tone] || tones.neutral, className)}>
      {children}
    </span>
  )
}

export function TextLink({ href, children, className }) {
  return (
    <a href={href} className={cn("inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#2559D6] hover:text-[#1E47B8]", className)}>
      {children} <ArrowRight className="size-4" />
    </a>
  )
}

export function IconButton({ children, label, className, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn("grid size-9 place-items-center rounded-lg border border-[#D1D9E6] bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950", className)}
      {...props}
    >
      {children}
    </button>
  )
}
