import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area"
import { Card as HeroCard } from "@heroui/react"
import { cva } from "class-variance-authority"
import { cn } from "../lib"

const buttonVariants = cva(
  "inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-[13px] font-semibold transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-sky-400/40 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "border border-blue-500/70 bg-blue-600 text-white shadow-sm hover:bg-blue-500 active:bg-blue-700",
        secondary:
          "border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950",
        dark:
          "border border-white/10 bg-white/[.055] text-slate-200 hover:border-sky-300/25 hover:bg-sky-300/[.06] hover:text-white",
        ghost:
          "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
      },
      size: {
        sm: "h-8 rounded-md px-3 text-xs",
        md: "h-9",
        lg: "h-11 rounded-xl px-5 text-sm"
      }
    },
    defaultVariants: { variant: "primary", size: "md" }
  }
)

export function Button({ className, variant, size, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export function Surface({ className, children, interactive = false, ...props }) {
  return (
    <HeroCard
      variant="default"
      className={cn(
        "relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,.035)]",
        interactive && "transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,.08)]",
        className
      )}
      {...props}
    >
      {children}
    </HeroCard>
  )
}

export function DarkSurface({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/[.09] bg-[#0b1020] text-slate-100 shadow-[0_28px_80px_rgba(3,7,18,.22)]",
        className
      )}
      {...props}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_380px_at_0%_0%,rgba(56,189,248,.12),transparent_62%),radial-gradient(580px_340px_at_100%_10%,rgba(99,102,241,.12),transparent_62%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(148,163,184,.055)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.055)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:linear-gradient(115deg,#000,transparent_82%)]" />
      <div className="relative">{children}</div>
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
    dark: "border-white/10 bg-white/[.055] text-slate-300"
  }
  return (
    <span className={cn("inline-flex items-center rounded-md border px-2 py-1 text-[10px] font-semibold tracking-[.03em]", tones[tone], className)}>
      {children}
    </span>
  )
}

export function Metric({ value, label, dark = false, className }) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className={cn("text-2xl font-semibold tracking-[-.045em]", dark ? "text-white" : "text-slate-950")}>{value}</div>
      <div className="mt-1 text-[11px] leading-4 text-slate-500">{label}</div>
    </div>
  )
}

export const Tabs = TabsPrimitive.Root

export function TabsList({ className, ...props }) {
  return <TabsPrimitive.List className={cn("inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1", className)} {...props} />
}

export function TabsTrigger({ className, ...props }) {
  return <TabsPrimitive.Trigger className={cn("rounded-md px-3 py-2 text-xs font-semibold text-slate-500 outline-none transition data-[state=active]:bg-white data-[state=active]:text-slate-950 data-[state=active]:shadow-sm focus-visible:ring-2 focus-visible:ring-sky-300/40", className)} {...props} />
}

export const TabsContent = TabsPrimitive.Content

export function Tooltip({ children, content }) {
  return (
    <TooltipPrimitive.Provider delayDuration={220}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content sideOffset={8} className="z-50 rounded-md bg-slate-950 px-2.5 py-1.5 text-[11px] text-white shadow-xl">
            {content}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}

export function ScrollArea({ className, children }) {
  return (
    <ScrollAreaPrimitive.Root className={cn("overflow-hidden", className)}>
      <ScrollAreaPrimitive.Viewport className="h-full w-full">{children}</ScrollAreaPrimitive.Viewport>
      <ScrollAreaPrimitive.Scrollbar orientation="vertical" className="flex w-2.5 touch-none select-none p-[3px]">
        <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-slate-300" />
      </ScrollAreaPrimitive.Scrollbar>
    </ScrollAreaPrimitive.Root>
  )
}
