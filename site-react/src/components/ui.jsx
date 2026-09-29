import { cva } from "class-variance-authority"
import { cn } from "../lib"

const buttonVariants = cva(
  "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap border px-4 text-[12px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40",
  {
    variants: {
      variant: {
        primary: "border-blue-600 bg-blue-600 text-white hover:border-blue-500 hover:bg-blue-500",
        secondary: "border-slate-300 bg-transparent text-slate-800 hover:border-slate-500 hover:bg-white",
        dark: "border-white/15 bg-white/[.04] text-slate-200 hover:border-white/30 hover:bg-white/[.08] hover:text-white"
      },
      size: {
        sm: "h-8 px-3 text-[11px]",
        md: "h-10",
        lg: "h-11 px-5 text-[12px]"
      }
    },
    defaultVariants: { variant: "primary", size: "md" }
  }
)

export function ButtonLink({ className, variant, size, ...props }) {
  return <a className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export function ChapterHeader({ index, eyebrow, title, description, meta, className }) {
  return (
    <section className={cn("border-b border-slate-300 pb-12 pt-12 lg:pb-14 lg:pt-16", className)}>
      <div className="grid gap-8 lg:grid-cols-[72px_minmax(0,1fr)_minmax(280px,.48fr)] lg:gap-10">
        <div className="font-mono text-[10px] font-semibold tracking-[.14em] text-blue-600">{index}</div>
        <div className="min-w-0">
          <div className="font-mono text-[10px] font-semibold tracking-[.13em] text-blue-600">{eyebrow}</div>
          <h1 className="mt-4 max-w-[900px] text-[clamp(2.9rem,5.7vw,5.8rem)] font-semibold leading-[.9] tracking-[-.06em] text-[#0a0f18]">{title}</h1>
          <p className="mt-5 max-w-[780px] text-[14px] leading-7 text-slate-600 lg:text-[15px]">{description}</p>
        </div>
        {meta ? <div className="min-w-0 border-t border-slate-300 pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">{meta}</div> : null}
      </div>
    </section>
  )
}

export function SectionHeading({ index, eyebrow, title, description, className }) {
  return (
    <div className={cn("grid gap-5 lg:grid-cols-[72px_minmax(0,.72fr)_minmax(280px,.48fr)] lg:gap-10", className)}>
      <div className="font-mono text-[9px] font-semibold tracking-[.12em] text-slate-400">{index}</div>
      <div>
        <div className="font-mono text-[9px] font-semibold tracking-[.12em] text-blue-600">{eyebrow}</div>
        <h2 className="mt-3 text-[clamp(2rem,3.4vw,3.6rem)] font-semibold leading-[.95] tracking-[-.05em] text-slate-950">{title}</h2>
      </div>
      {description ? <p className="text-[12px] leading-6 text-slate-500 lg:pt-5">{description}</p> : null}
    </div>
  )
}

export function Badge({ children, tone = "blue", className }) {
  const tones = {
    blue: "border-blue-200 bg-blue-50 text-blue-700",
    cyan: "border-cyan-200 bg-cyan-50 text-cyan-700",
    red: "border-rose-200 bg-rose-50 text-rose-700",
    amber: "border-amber-200 bg-amber-50 text-amber-700",
    green: "border-emerald-200 bg-emerald-50 text-emerald-700",
    slate: "border-slate-200 bg-white text-slate-600",
    dark: "border-white/15 bg-white/[.04] text-slate-300"
  }
  return (
    <span className={cn("inline-flex items-center border px-2 py-1 text-[9px] font-semibold uppercase tracking-[.07em]", tones[tone], className)}>
      {children}
    </span>
  )
}

export function Metric({ value, label, dark = false, className }) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className={cn("text-[26px] font-semibold leading-none tracking-[-.045em]", dark ? "text-white" : "text-slate-950")}>{value}</div>
      <div className="mt-2 text-[10px] leading-4 text-slate-500">{label}</div>
    </div>
  )
}

export function MetaRows({ rows, dark = false, className }) {
  return (
    <div className={className}>
      {rows.map(([label, value], i) => (
        <div key={label} className={cn("grid grid-cols-[92px_minmax(0,1fr)] gap-4 py-2.5 text-[10px]", i ? (dark ? "border-t border-white/10" : "border-t border-slate-200") : "")}>
          <span className={dark ? "font-mono text-slate-600" : "font-mono text-slate-400"}>{label}</span>
          <span className={dark ? "text-slate-300" : "text-slate-700"}>{value}</span>
        </div>
      ))}
    </div>
  )
}
