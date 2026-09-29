import { ArrowRight } from "lucide-react"
import { cn } from "../lib"

export function ButtonLink({ children, href, variant = "primary", className }) {
  const styles = variant === "primary"
    ? "bg-blue-600 text-white hover:bg-blue-700"
    : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
  return (
    <a href={href} className={cn("inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-[15px] font-semibold transition", styles, className)}>
      {children}
    </a>
  )
}

export function PageHeader({ title, description, actions, aside }) {
  return (
    <section className="border-b border-slate-200 bg-slate-50/70">
      <div className="mx-auto grid max-w-[1280px] gap-8 px-5 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(300px,.42fr)] lg:items-end lg:px-8 lg:py-16">
        <div>
          <h1 className="max-w-[850px] text-[38px] font-semibold leading-[1.08] tracking-[-.04em] text-slate-950 sm:text-[44px] lg:text-[48px]">{title}</h1>
          {description ? <p className="mt-5 max-w-[820px] text-[17px] leading-8 text-slate-600">{description}</p> : null}
          {actions ? <div className="mt-7 flex flex-wrap gap-3">{actions}</div> : null}
        </div>
        {aside ? <div className="border-t border-slate-200 pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">{aside}</div> : null}
      </div>
    </section>
  )
}

export function SectionHeading({ title, description, className }) {
  return (
    <div className={cn("max-w-[820px]", className)}>
      <h2 className="text-[28px] font-semibold leading-tight tracking-[-.03em] text-slate-950 sm:text-[30px]">{title}</h2>
      {description ? <p className="mt-3 text-[16px] leading-7 text-slate-600">{description}</p> : null}
    </div>
  )
}

export function KeyValueList({ rows }) {
  return (
    <dl className="divide-y divide-slate-200 border-y border-slate-200">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-2 py-3.5 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-5">
          <dt className="text-[14px] font-medium text-slate-500">{label}</dt>
          <dd className="text-[15px] leading-6 text-slate-800">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function TextLink({ href, children }) {
  return (
    <a href={href} className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-blue-700 hover:text-blue-800">
      {children} <ArrowRight className="size-4" />
    </a>
  )
}
