import { ArrowRight } from "lucide-react"
import { cn } from "../lib"

export function ButtonLink({ children, href, variant = "primary", className, size = "md" }) {
  const styles = variant === "primary"
    ? "bg-[#195A69] !text-[#F7F7ED] hover:bg-[#164E5B]"
    : variant === "quiet"
      ? "bg-transparent text-slate-700 hover:bg-black/[.045]"
      : "border border-[#C9D1CC] bg-[#FBFBF5] text-[#21353D] hover:border-[#9EAEAA] hover:bg-white"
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
    <header data-reveal className={cn("border-b border-[#D6DDD8] bg-[#F7F7ED]", className)}>
      <div className="mx-auto max-w-[1180px] px-5 py-14 sm:py-16">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0 max-w-[880px]">
            {eyebrow ? <div className="mb-4 text-[12px] font-medium uppercase tracking-[.12em] text-[#6B7B80]">{eyebrow}</div> : null}
            <h1 className="text-[42px] font-medium leading-[1.06] tracking-[-.045em] text-[#21353D] sm:text-[54px]">{title}</h1>
            {description ? <p className="mt-5 max-w-[820px] text-[17px] leading-8 text-[#5C6D72]">{description}</p> : null}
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
        <h2 className="text-[28px] font-medium leading-tight tracking-[-.035em] text-[#21353D]">{title}</h2>
        {description ? <p className="mt-3 text-[15px] leading-7 text-[#5C6D72]">{description}</p> : null}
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
    blue: "border-[#195A69]/25 bg-[#E9F0ED] text-[#195A69]",
    green: "border-emerald-200 bg-emerald-50 text-emerald-800",
    amber: "border-[#B7791F]/25 bg-[#B7791F]/10 text-[#806332]",
    red: "border-[#C73B44]/25 bg-[#C73B44]/10 text-[#9f2f38]",
    cyan: "border-[#BFD1CC] bg-[#E9F0ED] text-[#195A69]",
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
    <a href={href} className={cn("inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#195A69] hover:text-[#164E5B]", className)}>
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
