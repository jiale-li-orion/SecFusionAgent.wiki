import { useEffect, useMemo, useState } from "react"
import { Command } from "cmdk"
import { motion } from "motion/react"
import {
  CheckCircle2,
  ChevronDown,
  Database,
  Github,
  Languages,
  LayoutDashboard,
  Search,
  ShieldCheck,
  Workflow,
} from "lucide-react"
import caseData from "../cases.generated.json"
import { cn } from "../lib"
import {
  Dialog,
  DialogContent,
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
  lifecycle: { zh: "调查工作台", en: "Investigation", hrefZh: "lifecycle.html", hrefEn: "lifecycle.en.html", icon: Search },
}

const navOrder = ["overview", "requirements", "tech", "sources", "lifecycle"]

function RailButton({ active, href, label, Icon }) {
  return (
    <Tooltip content={label}>
      <motion.a
        href={href}
        whileHover={{ scale: 1.07, x: 2 }}
        whileTap={{ scale: .96 }}
        className={cn(
          "relative grid size-11 place-items-center rounded-xl transition",
          active
            ? "bg-[#1772B4] text-white shadow-[0_8px_24px_rgba(23,114,180,.28)]"
            : "text-[#C8D4E8] hover:bg-white/8 hover:text-white"
        )}
        aria-current={active ? "page" : undefined}
      >
        <Icon className="size-[19px]" />
        {active ? <span className="absolute -left-[15px] h-6 w-[3px] rounded-r-full bg-[#BCE5D6]" /> : null}
      </motion.a>
    </Tooltip>
  )
}

function CommandPalette({ lang, open, setOpen }) {
  const zh = lang === "zh"
  const corpus = zh ? caseData.zh : caseData.en
  const items = useMemo(() => caseData.order.map((id) => ({ id, title: corpus[id]?.title || id })), [corpus])

  function go(href) {
    setOpen(false)
    window.location.href = href
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent title={zh ? "快速导航" : "Quick navigation"} className="p-0">
        <Command className="bg-white" loop>
          <div className="flex items-center gap-3 border-b border-slate-200 px-4">
            <Search className="size-4 text-slate-400" />
            <Command.Input
              autoFocus
              placeholder={zh ? "搜索页面或 Case…" : "Search pages or cases…"}
              className="h-14 flex-1 bg-transparent text-[15px] text-slate-950 outline-none placeholder:text-slate-400"
            />
            <kbd className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[14px] text-slate-500">ESC</kbd>
          </div>
          <Command.List className="max-h-[460px] overflow-y-auto p-2">
            <Command.Empty className="px-4 py-10 text-center text-[14px] text-slate-500">
              {zh ? "没有匹配项" : "No results"}
            </Command.Empty>

            <Command.Group heading={zh ? "页面" : "Pages"} className="px-1 py-2 text-[14px] font-semibold text-slate-400 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-2">
              {navOrder.map((id) => {
                const meta = pageMeta[id]
                const Icon = meta.icon
                return (
                  <Command.Item
                    key={id}
                    value={zh ? meta.zh : meta.en}
                    onSelect={() => go(zh ? meta.hrefZh : meta.hrefEn)}
                    className="flex cursor-default items-center gap-3 rounded-lg px-3 py-3 text-[14px] text-slate-700 outline-none data-[selected=true]:bg-slate-100 data-[selected=true]:text-slate-950"
                  >
                    <Icon className="size-4 text-[#1772B4]" />
                    <span>{zh ? meta.zh : meta.en}</span>
                  </Command.Item>
                )
              })}
            </Command.Group>

            <Command.Group heading="Cases" className="px-1 py-2 text-[14px] font-semibold text-slate-400 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-2">
              {items.map((item) => (
                <Command.Item
                  key={item.id}
                  value={item.title}
                  onSelect={() => go((zh ? "lifecycle.html" : "lifecycle.en.html") + "?case=" + encodeURIComponent(item.id))}
                  className="flex cursor-default items-center gap-3 rounded-lg px-3 py-3 text-[14px] text-slate-700 outline-none data-[selected=true]:bg-slate-100 data-[selected=true]:text-slate-950"
                >
                  <ShieldCheck className="size-4 text-[#2A3C5C]" />
                  <span className="line-clamp-1">{item.title}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

export function Shell({ lang = "zh", page, children }) {
  const [commandOpen, setCommandOpen] = useState(false)
  const current = pageMeta[page] || pageMeta.overview

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setCommandOpen(true)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-[#F7F7F4] text-[#172033]">
        <aside className="fixed inset-y-0 left-0 z-50 hidden w-[74px] flex-col items-center border-r border-white/10 bg-[#2A3C5C] py-3 md:flex">
          <a href={lang === "zh" ? "index.html" : "index.en.html"} className="mb-5 grid size-11 place-items-center rounded-xl bg-white text-[#2A3C5C] shadow-sm">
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
                whileHover={{ scale: 1.07 }}
                className="grid size-11 place-items-center rounded-xl text-[#C8D4E8] hover:bg-white/8 hover:text-white"
              >
                <Github className="size-[19px]" />
              </motion.a>
            </Tooltip>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="grid size-11 place-items-center rounded-xl text-[#C8D4E8] outline-none hover:bg-white/8 hover:text-white">
                  <Languages className="size-[19px]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="ml-2">
                <DropdownMenuItem onSelect={() => { window.location.href = lang === "zh" ? current.hrefZh : current.hrefZh }}>中文</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => { window.location.href = lang === "zh" ? current.hrefEn : current.hrefEn }}>English</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </aside>

        <header className="fixed inset-x-0 top-0 z-40 h-[58px] border-b border-slate-200/90 bg-[#F7F7F4]/95 backdrop-blur md:left-[74px]">
          <div className="flex h-full items-center gap-3 px-4 md:px-5 lg:px-7">
            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden text-[14px] font-semibold text-[#2A3C5C] sm:inline">SecFusionAgent</span>
              <span className="hidden text-slate-300 sm:inline">/</span>
              <span className="truncate text-[14px] font-medium text-slate-700">{lang === "zh" ? current.zh : current.en}</span>
            </div>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="ml-auto flex h-9 min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-left text-[14px] text-slate-500 shadow-sm transition hover:border-slate-300 hover:text-slate-700 sm:w-[280px]"
            >
              <Search className="size-4 shrink-0" />
              <span className="hidden flex-1 truncate sm:inline">{lang === "zh" ? "搜索页面、Case、来源…" : "Search pages, cases, sources…"}</span>
              <kbd className="hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[14px] text-slate-400 sm:inline">⌘K</kbd>
            </button>

            <div className="hidden items-center gap-2 rounded-lg border border-[#BCE5D6] bg-[#BCE5D6]/35 px-3 py-2 text-[14px] font-medium text-[#2A3C5C] lg:flex">
              <span className="size-2 rounded-full bg-emerald-500" />
              {lang === "zh" ? "数据同步正常" : "Sources healthy"}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[14px] font-medium text-slate-700 shadow-sm outline-none hover:border-slate-300">
                  {lang === "zh" ? "中文" : "EN"} <ChevronDown className="size-3.5 text-slate-400" />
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

        <nav className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-around rounded-2xl border border-slate-200 bg-white/95 px-2 py-2 shadow-[0_16px_48px_rgba(42,60,92,.18)] backdrop-blur md:hidden">
          {navOrder.map((id) => {
            const meta = pageMeta[id]
            const Icon = meta.icon
            const active = id === page
            return (
              <a
                key={id}
                href={lang === "zh" ? meta.hrefZh : meta.hrefEn}
                aria-current={active ? "page" : undefined}
                className={cn("grid size-11 place-items-center rounded-xl transition", active ? "bg-[#1772B4] text-white" : "text-slate-500 hover:bg-slate-100")}
              >
                <Icon className="size-[18px]" />
              </a>
            )
          })}
          <button type="button" onClick={() => setCommandOpen(true)} className="grid size-11 place-items-center rounded-xl text-slate-500 hover:bg-slate-100">
            <Search className="size-[18px]" />
          </button>
        </nav>

        <CommandPalette lang={lang} open={commandOpen} setOpen={setCommandOpen} />
      </div>
    </TooltipProvider>
  )
}
