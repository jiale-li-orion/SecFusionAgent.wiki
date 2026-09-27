import { useRef } from "react"
import { cn } from "../lib"

export function SignalCard({ children, className, tone = "blue", interactive = true }) {
  const ref = useRef(null)
  const tones = {
    blue: "from-blue-500/16 via-sky-400/5",
    cyan: "from-cyan-400/16 via-sky-400/5",
    violet: "from-violet-500/14 via-indigo-400/5",
    red: "from-rose-500/13 via-orange-400/4",
    amber: "from-amber-400/14 via-orange-300/4",
    green: "from-emerald-400/14 via-cyan-400/4"
  }

  function move(e) {
    if (!interactive || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    ref.current.style.setProperty("--mx", String(e.clientX - rect.left) + "px")
    ref.current.style.setProperty("--my", String(e.clientY - rect.top) + "px")
  }

  return (
    <div
      ref={ref}
      onPointerMove={move}
      className={cn(
        "group relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,.035)]",
        interactive && "transition duration-200 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-[0_12px_34px_rgba(37,99,235,.09)]",
        className
      )}
    >
      <div className={cn("pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b to-transparent opacity-65", tones[tone])} />
      {interactive ? (
        <div className="pointer-events-none absolute left-[var(--mx)] top-[var(--my)] h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,.11),rgba(59,130,246,.035)_36%,transparent_68%)] opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
      ) : null}
      <div className="relative">{children}</div>
    </div>
  )
}
