import { useState } from "react"
import { Github, Menu, X } from "lucide-react"
import { cn } from "../lib"

const navZh = [
  ["index.html", "概览", "overview"],
  ["requirements.html", "需求与验收", "requirements"],
  ["tech-design.html", "技术设计", "tech"],
  ["sources.html", "数据源", "sources"],
  ["lifecycle.html", "调查工作台", "lifecycle"],
]

const navEn = [
  ["index.en.html", "Overview", "overview"],
  ["requirements.en.html", "Requirements", "requirements"],
  ["tech-design.en.html", "Technical Design", "tech"],
  ["sources.en.html", "Sources", "sources"],
  ["lifecycle.en.html", "Investigation", "lifecycle"],
]

export function Shell({ lang = "zh", page, children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const nav = lang === "zh" ? navZh : navEn
  const otherHrefMap = {
    overview: ["index.en.html", "index.html"],
    requirements: ["requirements.en.html", "requirements.html"],
    tech: ["tech-design.en.html", "tech-design.html"],
    sources: ["sources.en.html", "sources.html"],
    lifecycle: ["lifecycle.en.html", "lifecycle.html"],
  }
  const otherHref = otherHrefMap[page]?.[lang === "zh" ? 0 : 1] || (lang === "zh" ? "index.en.html" : "index.html")

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center px-5 lg:px-8">
          <a href={lang === "zh" ? "index.html" : "index.en.html"} className="flex shrink-0 items-center gap-3">
            <span className="grid size-8 place-items-center rounded-lg bg-blue-600 text-[15px] font-bold text-white">S</span>
            <span className="text-[16px] font-semibold tracking-[-.02em] text-slate-950">SecFusionAgent</span>
          </a>

          <nav className="ml-10 hidden h-full items-center lg:flex">
            {nav.map(([href, label, id]) => (
              <a
                key={href}
                href={href}
                aria-current={page === id ? "page" : undefined}
                className={cn(
                  "relative flex h-full items-center px-3 text-[15px] font-medium transition-colors",
                  page === id ? "text-blue-700" : "text-slate-600 hover:text-slate-950"
                )}
              >
                {label}
                {page === id ? <span className="absolute inset-x-3 bottom-0 h-0.5 bg-blue-600" /> : null}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <a
              href="https://github.com/jiale-li-orion/SecFusionAgent"
              className="hidden items-center gap-2 rounded-md px-3 py-2 text-[14px] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 sm:flex"
            >
              <Github className="size-4" /> GitHub
            </a>
            <a
              href={otherHref}
              className="rounded-md border border-slate-300 px-3 py-2 text-[14px] font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              {lang === "zh" ? "EN" : "中文"}
            </a>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-md border border-slate-300 text-slate-700 lg:hidden"
              aria-label={mobileOpen ? (lang === "zh" ? "关闭导航" : "Close navigation") : (lang === "zh" ? "打开导航" : "Open navigation")}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((value) => !value)}
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <nav className="border-t border-slate-200 bg-white px-5 py-2 lg:hidden">
            <div className="mx-auto max-w-[1280px]">
              {nav.map(([href, label, id]) => (
                <a
                  key={href}
                  href={href}
                  aria-current={page === id ? "page" : undefined}
                  className={cn(
                    "block border-b border-slate-100 py-3.5 text-[15px] font-medium last:border-b-0",
                    page === id ? "text-blue-700" : "text-slate-700"
                  )}
                >
                  {label}
                </a>
              ))}
            </div>
          </nav>
        ) : null}
      </header>

      {children}

      <footer className="mt-24 border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-5 py-8 text-[14px] text-slate-600 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span>SecFusionAgent</span>
          <span>{lang === "zh" ? "AI 安全情报监测、调查与问答" : "AI security intelligence monitoring, investigation and QA"}</span>
        </div>
      </footer>
    </div>
  )
}
