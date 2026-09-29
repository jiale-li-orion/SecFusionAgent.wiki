import React, { Suspense, lazy } from "react"
import { createRoot } from "react-dom/client"
import "./styles.css"

const file = window.location.pathname.split("/").pop() || "index.html"
const lang = file.includes(".en.") ? "en" : "zh"
const pageKey = file.startsWith("sources")
  ? "sources"
  : file.startsWith("lifecycle")
    ? "lifecycle"
    : file.startsWith("requirements")
      ? "requirements"
      : file.startsWith("tech-design")
        ? "tech"
        : "overview"

const titles = {
  zh: {
    overview: "SecFusionAgent · AI 安全情报",
    requirements: "需求与验收 · SecFusionAgent",
    tech: "技术设计 · SecFusionAgent",
    sources: "数据源与处理 · SecFusionAgent",
    lifecycle: "调查工作台 · SecFusionAgent"
  },
  en: {
    overview: "SecFusionAgent · AI Security Intelligence",
    requirements: "Requirements · SecFusionAgent",
    tech: "Technical Design · SecFusionAgent",
    sources: "Sources & Processing · SecFusionAgent",
    lifecycle: "Investigation Workbench · SecFusionAgent"
  }
}

document.title = titles[lang][pageKey]
document.documentElement.lang = lang === "zh" ? "zh-CN" : "en"

function lazyNamed(loader, name) {
  return lazy(() => loader().then((module) => ({ default: module[name] })))
}

let Page = lazyNamed(() => import("./pages/Overview"), "Overview")
if (pageKey === "sources") Page = lazyNamed(() => import("./pages/Sources"), "Sources")
if (pageKey === "lifecycle") Page = lazyNamed(() => import("./pages/Lifecycle"), "Lifecycle")
if (pageKey === "requirements") Page = lazyNamed(() => import("./pages/Requirements"), "Requirements")
if (pageKey === "tech") Page = lazyNamed(() => import("./pages/TechDesign"), "TechDesign")

function BootFallback() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#f7f8fa] text-slate-500">
      <div className="font-mono text-[10px] tracking-[.12em]">SECFUSION / LOADING</div>
    </div>
  )
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Suspense fallback={<BootFallback />}>
      <Page lang={lang}/>
    </Suspense>
  </React.StrictMode>
)
