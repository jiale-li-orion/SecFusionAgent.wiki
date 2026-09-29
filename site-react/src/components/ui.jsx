import { cva } from "class-variance-authority"
import { cn } from "../lib"

const buttonVariants = cva(
  "inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap border px-4 text-[12px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "border-blue-600 bg-blue-600 text-white hover:border-blue-500 hover:bg-blue-500 active:bg-blue-700",
        secondary: "border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50",
        dark: "border-white/15 bg-white/[.04] text-slate-200 hover:border-white/30 hover:bg-white/[.08] hover:text-white",
        ghost: "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-950"
      },
      size: {
        sm: "h-8 px-3 text-[11px]",
        md: "h-9",
        lg: "h-10 px-4 text-[12px]"
      }
    },
    defaultVariants: { variant: "primary", size: "md" }
  }
)

export function ButtonLink({ className, variant, size, ...props }) {
  return <a className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export function PageHeader({ eyebrow, title, description, aside, className }) {
  return (
    <section className={cn("grid gap-8 border-b border-slate-300 pb-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,.8fr)] lg:items-end", className)}>
      <div className="min-w-0">
        <div className="font-mono text-[10px] font-semibold tracking-[.13em] text-blue-600">{eyebrow}</div>
        <h1 className="mt-4 max-w-[860px] text-[clamp(2.8rem,5.5vw,5.6rem)] font-semibold leading-[.9] tracking-[-.06em] text-slate-950">{title}</h1>
        <p className="mt-5 max-w-[760px] text-sm leading-7 text-slate-600">{description}</p>
      </div>
      {aside ? <div className="min-w-0">{aside}</div> : null}
    </section>
  )
}
export function Surface({ className, children, interactive = false, ...props }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-slate-200 bg-white",
        interactive && "transition-colors duration-150 hover:border-slate-400",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function DarkSurface({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-slate-800 bg-[#0a0f18] text-slate-100",
        className
      )}
      {...props}
    >
      {children}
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
    slate: "border-slate-200 bg-slate-50 text-slate-600",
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
      <div className={cn("mt-2 text-[10px] leading-4", dark ? "text-slate-500" : "text-slate-500")}>{label}</div>
    </div>
  )
}
