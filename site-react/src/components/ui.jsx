import { cva } from "class-variance-authority"
import { cn } from "../lib"

const buttonVariants = cva(
  "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap border px-5 text-[13px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40",
  {
    variants: {
      variant: {
        primary: "border-blue-600 bg-blue-600 text-white hover:border-blue-500 hover:bg-blue-500",
        secondary: "border-slate-300 bg-transparent text-slate-800 hover:border-slate-500 hover:bg-white",
        dark: "border-white/15 bg-white/[.04] text-slate-200 hover:border-white/30 hover:bg-white/[.08] hover:text-white"
      },
      size: {
        sm: "h-9 px-4 text-[12px]",
        md: "h-11",
        lg: "h-12 px-6 text-[13px]"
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
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,.65fr)] lg:gap-14">
        <div className="min-w-0">
          <div className="font-mono text-[12px] font-semibold tracking-[.11em] text-blue-600">{index} / {eyebrow}</div>
          <h1 className="mt-5 max-w-[980px] text-[clamp(3rem,5.8vw,5.9rem)] font-semibold leading-[.9] tracking-[-.06em] text-[#0a0f18]">{title}</h1>
          <p className="mt-6 max-w-[840px] text-[16px] leading-8 text-slate-600">{description}</p>
        </div>
        {meta ? <div className="min-w-0 border-t border-slate-300 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-1">{meta}</div> : null}
      </div>
    </section>
  )
}

export function SectionHeading({ index, eyebrow, title, description, className }) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-[minmax(0,.9fr)_minmax(320px,.5fr)] lg:gap-14", className)}>
      <div>
        <div className="font-mono text-[12px] font-semibold tracking-[.09em] text-blue-600">{index} / {eyebrow}</div>
        <h2 className="mt-4 text-[clamp(2.2rem,3.6vw,3.8rem)] font-semibold leading-[.95] tracking-[-.05em] text-slate-950">{title}</h2>
      </div>
      {description ? <p className="text-[14px] leading-7 text-slate-500 lg:pt-6">{description}</p> : null}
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
    <span className={cn("inline-flex items-center border px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[.04em]", tones[tone], className)}>
      {children}
    </span>
  )
}

export function Metric({ value, label, dark = false, className }) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className={cn("text-[30px] font-semibold leading-none tracking-[-.045em]", dark ? "text-white" : "text-slate-950")}>{value}</div>
      <div className="mt-2 text-[12px] leading-5 text-slate-500">{label}</div>
    </div>
  )
}

export function MetaRows({ rows, dark = false, className }) {
  return (
    <div className={className}>
      {rows.map(([label, value], i) => (
        <div key={label} className={cn("grid grid-cols-[104px_minmax(0,1fr)] gap-4 py-3 text-[12px]", i ? (dark ? "border-t border-white/10" : "border-t border-slate-200") : "")}>
          <span className={dark ? "font-mono text-slate-600" : "font-mono text-slate-400"}>{label}</span>
          <span className={dark ? "text-slate-300" : "text-slate-700"}>{value}</span>
        </div>
      ))}
    </div>
  )
}
