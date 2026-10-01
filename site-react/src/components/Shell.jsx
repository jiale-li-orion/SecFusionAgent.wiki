import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowUpRight,
  Github,
  Languages,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react"
import { cn } from "../lib.js"
import { useDataPlaneRuntime } from "../runtime.js"

const navItems = [
  ["overview", "概览", "Overview", "index.html", "index.en.html"],
  ["requirements", "需求视图", "Requirements", "requirements.html", "requirements.en.html"],
  ["tech", "技术设计", "Tech Design", "tech-design.html", "tech-design.en.html"],
  ["sources", "数据源", "Sources", "sources.html", "sources.en.html"],
  ["lifecycle", "真实调查", "Investigation", "lifecycle.html", "lifecycle.en.html"],
]

function NavLink({ item, lang, page }) {
  const [id, zh, en, zhHref, enHref] = item
  const active = id === page
  return (
    <a
      href={lang === "zh" ? zhHref : enHref}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative inline-flex h-11 items-center px-3 text-[14px] transition-colors duration-200",
        active ? "text-[#21353D]" : "text-[#5C6D72] hover:text-[#21353D]"
      )}
    >
      {lang === "zh" ? zh : en}
      {active ? (
        <motion.span
          layoutId="sf-nav-underline"
          className="absolute inset-x-3 bottom-[6px] h-px bg-[#21353D]"
          transition={{ duration: .22, ease: [.22, 1, .36, 1] }}
        />
      ) : null}
    </a>
  )
}

export function Shell({ lang = "zh", page, children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const runtime = useDataPlaneRuntime()
  const taxonomy = runtime?.taxonomy
  const health = runtime?.source_health?.counts
  const currentZhHref = navItems.find(x => x[0] === page)?.[3] || "index.html"
  const currentEnHref = navItems.find(x => x[0] === page)?.[4] || "index.en.html"
  const sourcesHref = lang === "zh" ? "sources.html#live-monitoring" : "sources.en.html#live-monitoring"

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
          if (!entry.isIntersecting && entry.boundingClientRect.bottom >= 0) return
          entry.target.setAttribute("data-reveal-visible", "true")
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    )

    nodes.forEach((node) => {
      const rect = node.getBoundingClientRect()
      if (rect.top < window.innerHeight * .94) {
        node.setAttribute("data-reveal-visible", "true")
        return
      }
      observer.observe(node)
    })
    return () => observer.disconnect()
  }, [page, lang, runtime])

  return (
    <div className="min-h-screen bg-[#F7F7ED] text-[#21353D]">
      <div className="border-b border-[#DDE2D8] bg-[#EFF1E7]">
        <div className="mx-auto flex min-h-11 max-w-[1180px] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-5 py-2 text-[13px] text-[#41565D]">
          <span className="inline-flex items-center gap-2">
            <span className="sf-live-dot size-1.5 rounded-full bg-[#1E7A63] text-[#1E7A63]" />
            {runtime
              ? (lang === "zh"
                  ? `${taxonomy.scheduled_monitors} 个 scheduled monitor 正在运行 · ${health.healthy} healthy / ${health.degraded} degraded / ${health.blocked} blocked`
                  : `${taxonomy.scheduled_monitors} scheduled monitors · ${health.healthy} healthy / ${health.degraded} degraded / ${health.blocked} blocked`)
              : (lang === "zh" ? "持续监测运行数据正在载入。" : "Loading continuous monitoring runtime.")}
          </span>
          <a
            href={sourcesHref}
            className="inline-flex items-center gap-1 font-medium text-[#21353D] hover:opacity-70"
          >
            {lang === "zh" ? "查看运行面板" : "Open runtime"} <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-[#E4E7DE]/90 bg-[#F7F7ED]/92 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1180px] items-center gap-5 px-5">
          <a
            href={lang === "zh" ? "index.html" : "index.en.html"}
            className="mr-4 inline-flex items-center gap-2.5 text-[17px] font-semibold tracking-[-.02em] text-[#21353D]"
          >
            <span className="grid size-8 place-items-center rounded-full border border-[#B9C7C2] bg-[#EEF4F1]">
              <ShieldCheck className="size-4 text-[#195A69]" />
            </span>
            SecFusionAgent
          </a>

          <nav className="hidden flex-1 items-center lg:flex">
            {navItems.map((item) => <NavLink key={item[0]} item={item} lang={lang} page={page} />)}
          </nav>

          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <a
              href="https://github.com/jiale-li-orion/SecFusionAgent"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 px-3 text-[14px] text-[#5C6D72] transition hover:text-[#21353D]"
            >
              <Github className="size-4" /> GitHub
            </a>
            <a
              href={lang === "zh" ? navItems.find(x => x[0] === page)?.[4] || "index.en.html" : navItems.find(x => x[0] === page)?.[3] || "index.html"}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#C9D1CC] bg-[#FBFBF5] px-4 text-[14px] font-medium text-[#21353D] transition hover:bg-white"
            >
              <Languages className="size-4" /> {lang === "zh" ? "English" : "中文"}
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(v => !v)}
            className="ml-auto grid size-10 place-items-center rounded-full border border-[#C9D1CC] bg-[#FBFBF5] text-[#21353D] lg:hidden"
            aria-label={lang === "zh" ? "打开导航" : "Open navigation"}
          >
            {menuOpen ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
          </button>
        </div>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: .18, ease: [.22, 1, .36, 1] }}
              className="border-t border-[#E4E7DE] bg-[#F7F7ED] px-5 pb-5 lg:hidden"
            >
              <div className="mx-auto max-w-[1180px] py-2">
                {navItems.map((item) => {
                  const [id, zh, en, zhHref, enHref] = item
                  const active = id === page
                  return (
                    <a
                      key={id}
                      href={lang === "zh" ? zhHref : enHref}
                      className={cn(
                        "flex items-center justify-between border-b border-[#E4E7DE] py-4 text-[16px]",
                        active ? "font-semibold text-[#21353D]" : "text-[#5C6D72]"
                      )}
                    >
                      {lang === "zh" ? zh : en}
                      <ArrowUpRight className="size-4" />
                    </a>
                  )
                })}
                <div className="mt-4 flex items-center gap-3">
                  <a href="https://github.com/jiale-li-orion/SecFusionAgent" target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 text-[14px] text-[#41565D]"><Github className="size-4" />GitHub</a>
                  <a href={lang === "zh" ? currentEnHref : currentZhHref} className="ml-auto inline-flex h-10 items-center gap-2 rounded-full border border-[#C9D1CC] px-4 text-[14px]"><Languages className="size-4" />{lang === "zh" ? "English" : "中文"}</a>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <main>{children}</main>

      <footer className="border-t border-[#DDE2D8] bg-[#EFF1E7]">
        <div className="mx-auto grid max-w-[1180px] gap-8 px-5 py-10 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <div className="text-[17px] font-semibold tracking-[-.02em]">SecFusionAgent</div>
            <p className="mt-2 max-w-[620px] text-[15px] leading-7 text-[#5C6D72]">
              {lang === "zh"
                ? "持续采集、关联并验证多源安全情报，把零散材料组织成可以回溯证据的调查结果。"
                : "Continuously ingest, connect and verify multi-source security intelligence into evidence-backed investigations."}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[#5C6D72]">
            <span>{taxonomy?.catalog_entries ?? 101} {lang === "zh" ? "来源条目" : "source entries"}</span>
            <span>{taxonomy?.executable_sources ?? 66} {lang === "zh" ? "可执行来源" : "executable sources"}</span>
            <span>8 {lang === "zh" ? "案例" : "cases"}</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
