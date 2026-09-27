import { Database, GitBranch, Network, ShieldCheck, Workflow } from "lucide-react"
import { cn } from "../lib"
import { Button } from "./ui"

const navZh = [
  ["index.html", "概览", "overview"],
  ["requirements.html", "需求视图", "requirements"],
  ["tech-design.html", "技术设计", "tech"],
  ["sources.html", "数据源", "sources"],
  ["lifecycle.html", "情报处理", "lifecycle"]
]

const navEn = [
  ["index.en.html", "Overview", "overview"],
  ["requirements.en.html", "Requirements", "requirements"],
  ["tech-design.en.html", "Tech Design", "tech"],
  ["sources.en.html", "Sources", "sources"],
  ["lifecycle.en.html", "Lifecycle", "lifecycle"]
]

export function Shell({ lang = "zh", page, children }) {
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
    <div className="min-h-screen bg-[#f4f7fb] text-slate-950 selection:bg-sky-200/70">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#f8fafc]/88 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-6 px-5 lg:px-8">
          <a href={lang === "zh" ? "index.html" : "index.en.html"} className="flex items-center gap-2.5 font-semibold tracking-[-.03em]">
            <span className="grid size-7 place-items-center rounded-lg border border-sky-200/70 bg-gradient-to-br from-sky-100 to-indigo-100 shadow-sm">
              <ShieldCheck className="size-4 text-blue-600" />
            </span>
            <span>SecFusionAgent</span>
          </a>
          <nav className="hidden items-center gap-1 md:flex">
            {nav.map(([href, label, id]) => (
              <a key={href} href={href} className={cn("rounded-md px-3 py-2 text-xs font-medium transition", page === id ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:bg-white hover:text-slate-900")}>
                {label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[10px] font-medium text-slate-400 lg:flex">
              <Database className="size-3.5" /> evidence
              <Network className="ml-2 size-3.5" /> graph
              <Workflow className="ml-2 size-3.5" /> agent
            </span>
            <a href={otherHref}><Button variant="secondary" size="sm">{lang === "zh" ? "English" : "中文"}</Button></a>
          </div>
        </div>
      </header>
      {children}
      <footer className="mt-24 border-t border-slate-200/70 bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-5 py-8 text-xs text-slate-400 md:flex-row md:items-center md:justify-between lg:px-8">
          <span>SecFusionAgent · AI security intelligence system</span>
          <span className="flex items-center gap-2"><GitBranch className="size-3.5"/> evidence-first · replayable · source-aware</span>
        </div>
      </footer>
    </div>
  )
}
