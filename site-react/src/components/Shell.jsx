import { useEffect } from "react"
import { motion } from "motion/react"
import {
  CheckCircle2,
  ChevronDown,
  Database,
  Github,
  Languages,
  LayoutDashboard,
  Radar,
  ShieldCheck,
  Workflow,
} from "lucide-react"
import { cn } from "../lib"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Tooltip,
  TooltipProvider,
} from "./primitives"

const pageMeta = {
  overview: { zh: "概览", en: "Overview", hrefZh: "index.html", hrefEn: "index.en.html", icon: LayoutDashboard },
  requirements: { zh: "需求与验收", en: "Requirements", hrefZh: "requirements.html", hrefEn: "requirements.en.html", icon: CheckCircle2 },
  tech: { zh: "技术设计", en: "Technical Design", hrefZh: "tech-design.html", hrefEn: "tech-design.en.html", icon: Workflow },
  sources: { zh: "数据源", en: "Sources", hrefZh: "sources.html", hrefEn: "sources.en.html", icon: Database },
  lifecycle: { zh: "调查工作台", en: "Investigation", hrefZh: "lifecycle.html", hrefEn: "lifecycle.en.html", icon: Radar },
}

const navOrder = ["overview", "requirements", "tech", "sources", "lifecycle"]

function RailButton({ active, href, label, Icon }) {
  return (
    <Tooltip content={label}>
      <motion.a
        href={href}
        whileHover={{ scale: 1.035, x: 1 }}
        whileTap={{ scale: .975 }}
        transition={{ duration: .18, ease: [.22, 1, .36, 1] }}
        className={cn(
          "relative grid size-11 place-items-center rounded-xl transition",
          active
            ? "bg-[#2559D6] text-white shadow-[0_8px_24px_rgba(37,87,214,.18)]"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        )}
        aria-current={active ? "page" : undefined}
      >
        <Icon className="size-[19px]" />
        {active ? <span className="absolute -left-[15px] h-6 w-[3px] rounded-r-full bg-[#2559D6]" /> : null}
      </motion.a>
    </Tooltip>
  )
}

export function Shell({ lang = "zh", page, children }) {
  const current = pageMeta[page] || pageMeta.overview

  useEffect(() => {
    const nodes = [...document.querySelectorAll("[data-reveal]")]
    if (!nodes.length) return undefined

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced || !("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.setAttribute("data-reveal-visible", "true"))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.setAttribute("data-reveal-visible", "true")
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: "0px 0px -9% 0px", threshold: 0.08 }
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [page, lang])

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-[#F7F9FC] text-[#0F172A]">
        <aside className="fixed inset-y-0 left-0 z-50 hidden w-[74px] flex-col items-center border-r border-[#D1D9E6] bg-white py-3 md:flex">
          <a href={lang === "zh" ? "index.html" : "index.en.html"} className="mb-5 grid size-11 place-items-center rounded-xl bg-[#EAF0FF] text-[#2559D6]">
            <ShieldCheck className="size-5" />
          </a>

          <nav className="flex flex-1 flex-col items-center gap-2">
            {navOrder.map((id) => {
              const meta = pageMeta[id]
              return (
                <RailButton
                  key={id}
                  active={page === id}
                  href={lang === "zh" ? meta.hrefZh : meta.hrefEn}
                  label={lang === "zh" ? meta.zh : meta.en}
                  Icon={meta.icon}
                />
              )
            })}
          </nav>

          <div className="flex flex-col items-center gap-2">
            <Tooltip content="GitHub">
              <motion.a
                href="https://github.com/jiale-li-orion/SecFusionAgent"
                whileHover={{ scale: 1.035 }}
                whileTap={{ scale: .975 }}
                transition={{ duration: .18, ease: [.22, 1, .36, 1] }}
                className="grid size-11 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <Github className="size-[19px]" />
              </motion.a>
            </Tooltip>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="grid size-11 place-items-center rounded-xl text-slate-600 outline-none hover:bg-slate-100 hover:text-slate-900">
                  <Languages className="size-[19px]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="ml-2">
                <DropdownMenuItem onSelect={() => { window.location.href = current.hrefZh }}>中文</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => { window.location.href = current.hrefEn }}>English</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </aside>

        <header className="sf-topbar fixed inset-x-0 top-0 z-40 h-[58px] border-b border-[#D1D9E6] bg-white/95 backdrop-blur md:left-[74px]">
          <div className="flex h-full items-center gap-3 px-4 md:px-5 lg:px-7">
            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden text-[14px] font-semibold text-slate-900 sm:inline">SecFusionAgent</span>
              <span className="hidden text-slate-500 sm:inline">/</span>
              <span className="truncate text-[14px] font-medium text-slate-700">{lang === "zh" ? current.zh : current.en}</span>
            </div>

            <div className="ml-auto hidden items-center gap-5 text-[14px] text-slate-600 lg:flex">
              <span><b className="font-semibold text-slate-800">99</b> {lang === "zh" ? "来源" : "sources"}</span>
              <span><b className="font-semibold text-slate-800">8</b> {lang === "zh" ? "案例" : "cases"}</span>
              <span className="flex items-center gap-2 text-slate-700">
                <span className="size-2 rounded-full bg-emerald-500" />
                {lang === "zh" ? "同步正常" : "healthy"}
              </span>
            </div>

            <a
              href="https://github.com/jiale-li-orion/SecFusionAgent"
              className="grid size-9 place-items-center rounded-lg text-slate-600 transition hover:bg-black/[.045] hover:text-slate-900"
              aria-label="GitHub"
            >
              <Github className="size-[18px]" />
            </a>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex h-9 items-center gap-1.5 rounded-lg border border-[#D1D9E6] bg-white px-3 text-[14px] font-medium text-slate-700 shadow-sm outline-none hover:border-slate-300">
                  {lang === "zh" ? "中文" : "EN"} <ChevronDown className="size-3.5 text-slate-600" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => { window.location.href = current.hrefZh }}>中文</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => { window.location.href = current.hrefEn }}>English</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="min-h-screen pt-[58px] md:pl-[74px]">
          {children}
        </main>

        <nav className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-around rounded-2xl border border-[#D1D9E6] bg-white/95 px-2 py-2 shadow-[0_16px_48px_rgba(42,60,92,.18)] backdrop-blur md:hidden">
          {navOrder.map((id) => {
            const meta = pageMeta[id]
            const Icon = meta.icon
            const active = id === page
            return (
              <a
                key={id}
                href={lang === "zh" ? meta.hrefZh : meta.hrefEn}
                aria-current={active ? "page" : undefined}
                className={cn("grid size-11 place-items-center rounded-xl transition", active ? "bg-[#2559D6] text-white" : "text-slate-600 hover:bg-slate-100")}
              >
                <Icon className="size-[18px]" />
              </a>
            )
          })}
        </nav>
      </div>
    </TooltipProvider>
  )
}
