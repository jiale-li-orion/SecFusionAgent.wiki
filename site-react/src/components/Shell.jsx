import { useState } from "react"
import { Github, Menu, ShieldCheck, X } from "lucide-react"
import { cn } from "../lib"

const navZh = [
  ["index.html", "概览", "overview"],
  ["requirements.html", "需求", "requirements"],
  ["tech-design.html", "技术设计", "tech"],
  ["sources.html", "数据源", "sources"],
  ["lifecycle.html", "调查工作台", "lifecycle"]
]

const navEn = [
  ["index.en.html", "Overview", "overview"],
  ["requirements.en.html", "Requirements", "requirements"],
  ["tech-design.en.html", "Tech Design", "tech"],
  ["sources.en.html", "Sources", "sources"],
  ["lifecycle.en.html", "Investigation", "lifecycle"]
]

export function Shell({ lang = "zh", page, children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const nav = lang === "zh" ? navZh : navEn
  const otherHrefMap = {
    overview: ["index.en.html", "index.html"],
    requirements: ["requirements.en.html", "requirements.html"],
    tech: ["tech-design.en.html", "tech-design.html"],
    sources: ["sources.en.html", "sources.html"],
    lifecycle: ["lifecycle.en.html", "lifecycle.html"]
  }
  const otherHref = otherHrefMap[page]?.[lang === "zh" ? 0 : 1] || (lang === "zh" ? "index.en.html" : "index.html")

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-[#111827] selection:bg-blue-200/70">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0f18]/95 text-white backdrop-blur-xl">
        <div className="mx-auto flex h-[58px] max-w-[1400px] items-center px-5 lg:px-8">
          <a href={lang === "zh" ? "index.html" : "index.en.html"} className="flex shrink-0 items-center gap-2.5">
            <span className="grid size-7 place-items-center border border-white/15 bg-white/[.05]">
              <ShieldCheck className="size-4 text-blue-400" />
            </span>
            <span className="text-[14px] font-semibold tracking-[-.025em]">SecFusionAgent</span>
          </a>

          <nav className="ml-8 hidden h-full items-center md:flex">
            {nav.map(([href, label, id]) => (
              <a
                key={href}
                href={href}
                aria-current={page === id ? "page" : undefined}
                className={cn(
                  "relative flex h-full items-center px-3 text-[13px] font-medium transition-colors",
                  page === id ? "text-white" : "text-slate-400 hover:text-slate-100"
                )}
              >
                {label}
                {page === id ? <span className="absolute inset-x-3 bottom-0 h-[2px] bg-blue-400" /> : null}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-4">
            <a
              href="https://github.com/jiale-li-orion/SecFusionAgent"
              className="hidden items-center gap-1.5 text-[12px] font-medium text-slate-400 transition hover:text-white sm:flex"
            >
              <Github className="size-3.5" /> GitHub
            </a>
            <a
              href={otherHref}
              className="border border-white/15 px-2.5 py-1.5 text-[12px] font-medium text-slate-300 transition hover:border-white/30 hover:text-white"
            >
              {lang === "zh" ? "EN" : "中文"}
            </a>
            <button
              type="button"
              className="grid size-8 place-items-center border border-white/15 text-slate-300 transition hover:border-white/30 hover:text-white md:hidden"
              aria-label={
                mobileOpen
                  ? (lang === "zh" ? "关闭页面导航" : "Close page navigation")
                  : (lang === "zh" ? "打开页面导航" : "Open page navigation")
              }
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((value) => !value)}
            >
              {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>
        {mobileOpen ? (
          <nav className="border-t border-white/10 bg-[#0a0f18] px-5 py-2 md:hidden">
            <div className="mx-auto grid max-w-[1400px]">
              {nav.map(([href, label, id]) => (
                <a
                  key={href}
                  href={href}
                  aria-current={page === id ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between border-b border-white/[.07] py-3.5 text-[13px] font-medium last:border-b-0",
                    page === id ? "text-white" : "text-slate-400"
                  )}
                >
                  <span>{label}</span>
                  <span className={cn("font-mono text-[11px]", page === id ? "text-blue-400" : "text-slate-700")}>
                    {page === id ? "CURRENT" : "→"}
                  </span>
                </a>
              ))}
            </div>
          </nav>
        ) : null}
      </header>

      {children}

      <footer className="mt-28 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-5 py-8 text-[13px] text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span>SecFusionAgent · AI security intelligence</span>
          <span className="font-mono text-[12px] tracking-[.04em]">evidence-first / replayable / source-aware</span>
        </div>
      </footer>
    </div>
  )
}
