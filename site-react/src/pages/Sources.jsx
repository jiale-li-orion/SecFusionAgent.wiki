import { useMemo, useState } from "react"
import { motion } from "motion/react"
import {
  Archive,
  ArrowRight,
  ExternalLink,
  Filter,
  RadioTower,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { Shell } from "../components/Shell"
import { Badge, SectionHeading, WorkspaceHeader } from "../components/ui"
import {
  CheckRow,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ScrollArea,
  Sheet,
  SheetClose,
  SheetContent,
} from "../components/primitives"
import { sources } from "../data"
import sourceCatalog from "../sourceCatalog.generated.json"
import { formatBytes, formatDuration, formatPercent, useDataPlaneRuntime } from "../runtime"

const iconById = Object.fromEntries(sources.map((source) => [source.id, source.icon]))

function statusTone(status) {
  if (status === "owned") return "green"
  if (status === "partial") return "amber"
  if (status === "dynamic") return "blue"
  return "neutral"
}

const windowOptions = ["1h", "6h", "24h", "168h"]

function polylinePoints(values, width = 640, height = 150, maxValue = 1) {
  if (!values.length) return ""
  if (values.length === 1) return `${width / 2},${height - values[0] / maxValue * height}`
  return values.map((value, index) => {
    const x = index / (values.length - 1) * width
    const y = height - value / maxValue * height
    return `${x.toFixed(2)},${y.toFixed(2)}`
  }).join(" ")
}

function RuntimePanel({ lang, runtime }) {
  const zh = lang === "zh"
  const [windowKey, setWindowKey] = useState("1h")
  if (!runtime) {
    return (
      <section id="live-monitoring" className="border-y border-[#C9D2CD] py-12">
        <div className="sf-rule-label">LIVE DATA PLANE</div>
        <div className="mt-3 text-[16px] text-[#5C6D72]">{zh ? "持续监测运行数据正在载入。" : "Loading continuous monitoring runtime."}</div>
      </section>
    )
  }

  const currentWindow = runtime.rolling_windows?.[windowKey] || runtime.rolling_windows?.["1h"]
  const current = currentWindow?.scheduled_monitoring || {}
  const categories = currentWindow?.categories || {}
  const sourcesById = currentWindow?.sources || {}
  const health = runtime.source_health?.counts || {}
  const scheduled = runtime.taxonomy?.scheduled_monitors || 0
  const warming = Math.max(0, scheduled - (health.healthy || 0) - (health.degraded || 0) - (health.blocked || 0))
  const hours = Number(windowKey.replace("h", ""))
  const end = new Date(runtime.generated_at).getTime()
  const cutoff = end - hours * 3600000
  const series = (runtime.hourly_series || []).filter((item) => new Date(item.hour_start).getTime() >= cutoff)
  const fresh = series.map((item) => item.fresh_external_changes || 0)
  const backfill = series.map((item) => item.backfill_observations || 0)
  const maxValue = Math.max(1, ...fresh, ...backfill)
  const categoryNames = zh
    ? { vulnerability: "漏洞", development: "开发", academic: "学术", vendor: "厂商", independent: "独立研究", normative: "规范", assets: "资产", incidents: "事件" }
    : { vulnerability: "Vulnerability", development: "Development", academic: "Academic", vendor: "Vendor", independent: "Independent", normative: "Normative", assets: "Assets", incidents: "Incidents" }
  const sourceRows = Object.entries(sourcesById)
    .filter(([, flow]) => (flow.scheduled_runs || 0) > 0 || (flow.observations || 0) > 0 || (flow.canonical_writes || 0) > 0)
    .sort(([, a], [, b]) =>
      (b.fresh_external_changes || 0) - (a.fresh_external_changes || 0) ||
      (b.observations || 0) - (a.observations || 0) ||
      (b.canonical_writes || 0) - (a.canonical_writes || 0) ||
      (b.scheduled_runs || 0) - (a.scheduled_runs || 0)
    )
    .slice(0, 12)
  const epochIntegrity = runtime.storage?.artifact_store?.public_epoch?.integrity_rate
  const generated = new Date(runtime.generated_at).toLocaleString(zh ? "zh-CN" : "en-US")

  return (
    <section id="live-monitoring" className="scroll-mt-28">
      <div data-reveal className="flex flex-col gap-6 border-b border-[#C9D2CD] pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-[800px]">
          <div className="sf-rule-label">RETAINED DATA PLANE · SCHEDULED MONITORING</div>
          <h2 className="sf-display mt-3 text-[34px] leading-[1.12] text-[#21353D] sm:text-[38px]">{zh ? "持续监测留存快照" : "Retained monitoring snapshot"}</h2>
          <p className="mt-4 text-[16px] leading-7 text-[#52666C]">
            {zh
              ? "正式 monitoring epoch 之后的主动采集进入这一运行面。Fresh、Backfill、按需查询和历史预埋分别记账；曲线、健康状态与来源下钻直接读取运行快照。"
              : "Only scheduled acquisition after the public monitoring epoch enters this view. Fresh, backfill, query-time reads and bootstrap ingestion remain separate denominators."}
          </p>
        </div>
        <div className="inline-flex w-fit rounded-full border border-[#C9D2CD] bg-[#F1F3EC] p-1">
          {windowOptions.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setWindowKey(key)}
              aria-pressed={windowKey === key}
              className={`rounded-full px-3 py-1.5 text-[13px] font-medium transition ${windowKey === key ? "bg-white text-[#21353D] shadow-sm" : "text-[#6B7B80] hover:text-[#21353D]"}`}
            >
              {key === "168h" ? "7d" : key}
            </button>
          ))}
        </div>
      </div>

      <div data-reveal className="mt-7 grid border-y border-[#CBD4CF] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[
          [`${runtime.taxonomy.catalog_entries} → ${runtime.taxonomy.executable_sources} → ${runtime.taxonomy.scheduled_monitors}`, zh ? "来源目录 → 可执行来源 → 主动监测" : "Catalog → Exec → Scheduled", zh ? "产品覆盖 → 运行 owner → 主动监测" : "catalog → executable owners → scheduled monitors"],
          [String(current.fresh_external_changes ?? 0), zh ? "外部新增 / 更新" : "Fresh changes", zh ? `${windowKey === "168h" ? "7d" : windowKey} 内的新变化` : `new/updated external events in ${windowKey === "168h" ? "7d" : windowKey}`],
          [`${current.fresh_contributing_sources ?? 0}/${current.fresh_contributing_categories ?? 0}`, zh ? "变化覆盖" : "Fresh breadth", zh ? "贡献来源 / 来源类别" : "contributing sources / categories"],
          [formatPercent(current.scheduled_run_success_rate), zh ? "监测执行成功率" : "Scheduled run OK", "success + no_change / terminal runs"],
          [formatDuration(current.fresh_knowledge_latency_p95_seconds), zh ? "事件进入知识 p95" : "Event → Knowledge p95", zh ? "统计 fresh event" : "fresh events only"],
          [formatPercent(epochIntegrity), zh ? "证据闭环率" : "Evidence integrity", zh ? "正式 epoch 内物理证据闭环" : "physical evidence since public epoch"],
        ].map(([value, label, detail], index) => (
          <div key={label} className={`min-w-0 px-4 py-5 ${index ? "border-t border-[#D6DDD8] sm:border-l sm:border-t-0" : ""} ${index >= 2 ? "sm:border-t lg:border-t-0" : ""}`}>
            <div className="text-[12px] font-medium tracking-[.04em] text-[#718084]">{label}</div>
            <div className="mt-2 text-[22px] font-medium tracking-[-.025em] text-[#21353D]">{value}</div>
            <div className="mt-2 text-[12px] leading-5 text-[#7B898C]">{detail}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,.7fr)]">
        <article data-reveal>
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="sf-rule-label">{zh ? "小时流量" : "HOURLY FLOW"}</div>
              <h3 className="sf-display mt-2 text-[26px] text-[#21353D]">{zh ? "Fresh / Backfill" : "Fresh / Backfill"}</h3>
            </div>
            <span className="text-[13px] text-[#718084]">max {maxValue}/h</span>
          </div>
          <div className="mt-5 border-y border-[#D6DDD8] py-5">
            <div className="relative">
            <svg className="h-[210px] w-full overflow-visible" viewBox="0 0 640 150" preserveAspectRatio="none" aria-label={zh ? "Fresh 与 Backfill 小时流量曲线" : "Fresh and backfill hourly traffic"}>
              <line x1="0" y1="150" x2="640" y2="150" stroke="#D6DDD8" strokeWidth="1" />
              <line x1="0" y1="75" x2="640" y2="75" stroke="#E2E6E1" strokeWidth="1" />
              <motion.polyline
                key={"backfill-" + windowKey}
                points={polylinePoints(backfill, 640, 150, maxValue)}
                fill="none"
                stroke="#B7791F"
                strokeWidth="1.8"
                strokeDasharray="5 4"
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0, opacity: .2 }}
                animate={{ pathLength: 1, opacity: .75 }}
                transition={{ duration: .45 }}
              />
              <motion.polyline
                key={"fresh-" + windowKey}
                points={polylinePoints(fresh, 640, 150, maxValue)}
                fill="none"
                stroke="#195A69"
                strokeWidth="2.2"
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0, opacity: .2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: .45 }}
              />
            </svg>
            {maxValue === 1 && !fresh.some(Boolean) && !backfill.some(Boolean) ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-8 text-center">
                <div>
                  <div className="text-[15px] font-medium text-[#41565D]">{zh ? "当前窗口保持稳定" : "No fresh or backfill changes in this window"}</div>
                  <div className="mt-2 text-[13px] leading-6 text-[#7A878A]">
                    {zh
                      ? `${current.scheduled_runs ?? 0} 次主动监测持续运行，记录 ${current.observations ?? 0} 次观测与 ${current.canonical_writes ?? 0} 次知识写入。`
                      : `${current.scheduled_runs ?? 0} scheduled runs produced ${current.observations ?? 0} observations and ${current.canonical_writes ?? 0} knowledge writes.`}
                  </div>
                </div>
              </div>
            ) : null}
            </div>
            <div className="mt-3 flex gap-6 text-[13px] text-[#657579]">
              <span className="inline-flex items-center gap-2"><i className="h-[2px] w-4 bg-[#195A69]" />Fresh external change</span>
              <span className="inline-flex items-center gap-2"><i className="h-[2px] w-4 bg-[#B7791F]" />Backfill</span>
            </div>
          </div>
        </article>

        <article data-reveal>
          <div className="sf-rule-label">{zh ? "来源健康状态" : "SOURCE HEALTH"}</div>
          <h3 className="sf-display mt-2 text-[26px] text-[#21353D]">{zh ? "当前来源健康状态" : "Current source health"}</h3>
          <div className="mt-5 space-y-4 border-y border-[#D6DDD8] py-5">
            {[
              ["healthy", health.healthy || 0, "#1E7A63"],
              ["degraded", health.degraded || 0, "#B7791F"],
              ["blocked", health.blocked || 0, "#B54A55"],
              ["warming", warming, "#93A0A2"],
            ].map(([state, count, color]) => (
              <div key={state} className="grid grid-cols-[78px_minmax(0,1fr)_28px] items-center gap-3 text-[14px]">
                <span className="capitalize text-[#52666C]">{state}</span>
                <div className="h-2 overflow-hidden rounded-full bg-[#E2E6E1]">
                  <motion.i
                    key={state + count}
                    className="block h-full rounded-full"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: scheduled ? Math.max(0, Math.min(100, Number(count) / scheduled * 100)) + "%" : "0%" }}
                    transition={{ duration: .45, ease: [.22, 1, .36, 1] }}
                  />
                </div>
                <strong className="text-right font-medium text-[#21353D]">{count}</strong>
              </div>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 text-[13px]">
            {[
              ["Healthy rate", formatPercent(scheduled ? (health.healthy || 0) / scheduled : null)],
              [zh ? "外部数据源失败" : "Provider fail", formatPercent(current.provider_boundary_failure_rate)],
              [zh ? "系统执行失败" : "Runtime fail", formatPercent(current.runtime_owned_failure_rate)],
              [zh ? "排队 p95" : "Queue p95", formatDuration(current.queue_delay_p95_seconds)],
              [zh ? "执行 p95" : "Execution p95", formatDuration(current.execution_p95_seconds)],
            ].map(([label, value]) => (
              <div key={label} className="border-t border-[#D6DDD8] pt-3">
                <div className="text-[#718084]">{label}</div>
                <div className="mt-1 text-[16px] font-medium text-[#21353D]">{value}</div>
              </div>
            ))}
          </div>
        </article>
      </div>

      <div className="mt-12">
        <div className="flex items-end justify-between gap-4 border-b border-[#C9D2CD] pb-4">
          <div>
            <div className="sf-rule-label">{zh ? "八类来源" : "EIGHT SOURCE CLASSES"}</div>
            <h3 className="sf-display mt-2 text-[27px] text-[#21353D]">{zh ? "运行画像" : "Runtime profile"}</h3>
          </div>
          <span className="text-[13px] text-[#718084]">{zh ? "物理 source 唯一归类，可直接相加" : "one measurement class per physical source"}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-[13px]">
            <thead className="text-left text-[#718084]">
              <tr>{(zh ? ["类别","Scheduled","Fresh","Backfill","Knowledge writes","Text growth","Run OK","Provider fail","Runtime fail"] : ["Class","Scheduled","Fresh","Backfill","Knowledge writes","Text growth","Run OK","Provider fail","Runtime fail"]).map((label) => <th key={label} className="border-b border-[#D6DDD8] px-3 py-3 font-medium first:pl-0">{label}</th>)}</tr>
            </thead>
            <tbody>
              {Object.keys(runtime.taxonomy.categories).map((category) => {
                const cfg = runtime.taxonomy.categories[category]
                const flow = categories[category] || {}
                return (
                  <tr key={category} className="border-b border-[#E0E5E1] text-[#4F6268]">
                    <td className="px-3 py-3.5 pl-0 font-medium text-[#21353D]">{categoryNames[category]}</td>
                    <td className="px-3 py-3.5">{cfg.scheduled_monitors}</td>
                    <td className="px-3 py-3.5">{flow.fresh_external_changes || 0}</td>
                    <td className="px-3 py-3.5">{flow.backfill_observations || 0}</td>
                    <td className="px-3 py-3.5">{flow.canonical_writes || 0}</td>
                    <td className="px-3 py-3.5">{formatBytes(flow.document_text_bytes)}</td>
                    <td className="px-3 py-3.5">{formatPercent(flow.scheduled_run_success_rate)}</td>
                    <td className="px-3 py-3.5">{formatPercent(flow.provider_boundary_failure_rate)}</td>
                    <td className="px-3 py-3.5">{formatPercent(flow.runtime_owned_failure_rate)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-12">
        <div className="flex items-end justify-between gap-4 border-b border-[#C9D2CD] pb-4">
          <div>
            <div className="sf-rule-label">SOURCE FLOW</div>
            <h3 className="sf-display mt-2 text-[27px] text-[#21353D]">{zh ? "来源级下钻" : "Source-level drill-down"}</h3>
          </div>
          <span className="text-[13px] text-[#718084]">Fresh → Observation → Knowledge writes</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-[13px]">
            <thead className="text-left text-[#718084]">
              <tr>{(zh ? ["Source","类别","Fresh","Obs","Writes","Evidence","Run OK","Provider fail","Runtime fail"] : ["Source","Class","Fresh","Obs","Writes","Evidence","Run OK","Provider fail","Runtime fail"]).map((label) => <th key={label} className="border-b border-[#D6DDD8] px-3 py-3 font-medium first:pl-0">{label}</th>)}</tr>
            </thead>
            <tbody>
              {sourceRows.length ? sourceRows.map(([sourceId, flow]) => (
                <tr key={sourceId} className="border-b border-[#E0E5E1] text-[#4F6268]">
                  <td className="sf-mono px-3 py-3.5 pl-0 text-[12px] text-[#21353D]">{sourceId}</td>
                  <td className="px-3 py-3.5">{categoryNames[flow.measurement_category] || flow.measurement_category || "—"}</td>
                  <td className="px-3 py-3.5">{flow.fresh_external_changes || 0}</td>
                  <td className="px-3 py-3.5">{flow.observations || 0}</td>
                  <td className="px-3 py-3.5">{flow.canonical_writes || 0}</td>
                  <td className="px-3 py-3.5">{formatBytes(flow.evidence_physical_bytes)}</td>
                  <td className="px-3 py-3.5">{formatPercent(flow.scheduled_run_success_rate)}</td>
                  <td className="px-3 py-3.5">{formatPercent(flow.provider_boundary_failure_rate)}</td>
                  <td className="px-3 py-3.5">{formatPercent(flow.runtime_owned_failure_rate)}</td>
                </tr>
              )) : (
                <tr><td colSpan="9" className="py-6 text-center text-[#718084]">{zh ? "当前窗口等待下一次主动监测记录" : "Waiting for the next scheduled run in this window"}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-7 grid gap-2 border-t border-[#C9D2CD] pt-5 text-[12px] leading-5 text-[#718084] md:grid-cols-[1.3fr_1fr_auto]">
        <span>{zh ? "正式持续监测起点：" : "Public monitoring epoch: "}<strong className="font-medium text-[#41565D]">{runtime.public_monitoring_epoch_local?.replace("T", " ").replace("+08:00", " UTC+8")}</strong></span>
        <span>Backfill <strong className="font-medium text-[#41565D]">{current.backfill_observations ?? 0}</strong> · DB <strong className="font-medium text-[#41565D]">{formatBytes(runtime.storage?.postgres_database_bytes)}</strong></span>
        <span>snapshot <strong className="font-medium text-[#41565D]">{generated}</strong></span>
      </div>
    </section>
  )
}

function SourceVisual({ index, Icon }) {
  const shifts = [8, 18, 28, 12, 24, 34, 16, 30]
  return (
    <motion.div
      initial={{ opacity: .78, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover="hover"
      viewport={{ once: true, amount: .55 }}
      transition={{ duration: .32, ease: [.22, 1, .36, 1] }}
      className="group relative h-[190px] overflow-hidden rounded-[30px] border border-[#D6DDD8] bg-[#EFF2EA]"
    >
      <div className="absolute inset-0 [background-image:radial-gradient(circle_at_center,rgba(33,53,61,.08)_1px,transparent_1px)] [background-size:18px_18px]" />
      <motion.div
        className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#B9C7C2] bg-[#F7F7ED] text-[#195A69]"
        variants={{ hover: { scale: 1.12, rotate: 4 } }}
        transition={{ duration: .26, ease: [.22, 1, .36, 1] }}
      >
        {Icon ? <Icon className="size-5" /> : null}
      </motion.div>
      <motion.div
        className="absolute left-[14%] top-[24%] h-px w-[72%] origin-left bg-[#195A69]/40"
        initial={{ scaleX: .45 }}
        variants={{ hover: { scaleX: 1 } }}
        transition={{ duration: .45, ease: [.22, 1, .36, 1] }}
        style={{ rotate: shifts[index % shifts.length] + "deg" }}
      />
      <motion.div
        className="absolute bottom-[24%] left-[18%] h-px w-[64%] origin-right bg-[#C48662]/45"
        initial={{ scaleX: .55 }}
        variants={{ hover: { scaleX: 1 } }}
        transition={{ duration: .5, ease: [.22, 1, .36, 1] }}
        style={{ rotate: -shifts[(index + 2) % shifts.length] + "deg" }}
      />
      <div className="absolute bottom-4 left-4 text-[12px] font-medium tracking-[.12em] text-[#7A878A]">0{index + 1}</div>
    </motion.div>
  )
}

export function Sources({ lang }) {
  const zh = lang === "zh"
  const runtime = useDataPlaneRuntime()
  const [selectedId, setSelectedId] = useState(null)
  const [filter, setFilter] = useState("all")

  const catalog = zh ? sourceCatalog.zh : sourceCatalog.en
  const categories = catalog.categories
  const selected = categories.find((category) => category.id === selectedId) || null

  const cadenceById = {
    vulnerability: zh ? "高频" : "high",
    development: zh ? "持续" : "continuous",
    academic: zh ? "低频" : "low",
    vendor: zh ? "事件驱动" : "event-driven",
    independent: zh ? "事件驱动" : "event-driven",
    normative: zh ? "低频" : "low",
    assets: zh ? "高变化" : "volatile",
    incidents: zh ? "高变化" : "volatile",
  }

  const revisionById = {
    vulnerability: zh ? "可修改记录" : "mutable records",
    development: zh ? "稳定对象关系" : "stable object graph",
    academic: zh ? "文档版本" : "document revision",
    vendor: zh ? "文档版本" : "document revision",
    independent: zh ? "文档版本" : "document revision",
    normative: zh ? "规范版本" : "standard version",
    assets: zh ? "观测快照" : "observation snapshot",
    incidents: zh ? "持续追加" : "append-only",
  }

  const filtered = useMemo(() => {
    return categories.filter((category) => {
      const cadence = cadenceById[category.id]
      if (filter === "volatile") return ["高频", "高变化", "事件驱动", "high", "volatile", "event-driven"].includes(cadence)
      if (filter === "stable") return ["低频", "持续", "low", "continuous"].includes(cadence)
      return true
    })
  }, [filter, categories])

  const totalItems = categories.reduce((sum, category) => sum + category.groups.reduce((n, group) => n + group.items.length, 0), 0)

  const basis = zh
    ? [
        ["01", "事实归属", "区分权威漏洞记录、项目修复、一手厂商结论、独立复现、规范要求和现实观测，明确每条来源能够直接支撑哪些事实。"],
        ["02", "变化频率", "高频可修改记录、稳定对象关系、文档版本、事件追加和短时观测对应不同的发现频率、版本判断和失效策略。"],
        ["03", "重取成本", "稳定外部数据库可以按需重取；长文档需要固定具体版本；互联网资产查询成本高且时效短；事件信号需要连续跟踪。"],
        ["04", "本地长期价值", "漏洞流维护有界工作集；论文、报告和规范形成长期知识资产；被调查实际使用的来源版本与调查经验进入长期状态。"],
      ]
    : [
        ["01", "Factual ownership", "Separate authoritative vulnerability records, project fixes, primary vendor claims, independent reproduction, normative requirements and real-world observations."],
        ["02", "Change frequency", "Mutable records, stable object relations, document revisions, incident append streams and short-lived observations use different refresh and expiry strategies."],
        ["03", "Reacquisition cost", "Stable databases can be refetched; long documents need fixed revisions; internet observations are expensive and decay quickly; incidents require continuous follow-up."],
        ["04", "Long-term local value", "Vulnerability flows keep a bounded working set; papers, reports and standards become durable knowledge; actually consumed source revisions and investigation experience become long-lived state."],
      ]

  const routes = zh
    ? [
        {
          no: "01", title: "漏洞更新流", state: "高写入 · 高变化 · 短生命周期",
          sources: ["漏洞数据库", "GitHub 安全公告"],
          reason: "NVD（漏洞数据库）、OSV（开源漏洞库）、CISA KEV（已知被利用漏洞目录）和 GitHub Security Advisory（GitHub 安全公告）围绕同一漏洞身份补充不同事实，共同维护当前漏洞状态并服务 M3 富化。各来源值保留自己的来源链。",
          path: "高频更新 → 多源补充 → 形成当前漏洞状态",
          detail: "外部数据提供方持有长期权威记录。本地热度由最近发布、最近变化、访问频率和活动任务共同决定；进入调查、回答、评测、长期关系或来源冲突后晋升为长期证据。",
        },
        {
          no: "02", title: "开发对象索引", state: "稳定对象 · 确定关系 · 持续更新",
          sources: ["代码与开发平台", "目标仓库"],
          reason: "仓库、PR、提交、发布和软件包具有稳定 ID 与关系，适合确定性同步和关系构建；正文与高成本对象按需要抓取。",
          path: "对象身份 → 版本变化 → 开发关系图",
          detail: "同一个 GitHub 数据提供方会拆成不同来源流：Global Advisory 加入漏洞更新流，目标仓库元数据和开发对象进入结构化索引。",
        },
        {
          no: "03", title: "研究与规范语料", state: "低频写入 · 长生命周期 · 重语义处理",
          sources: ["学术研究", "厂商技术材料", "独立安全研究", "法规与标准"],
          reason: "四类内容都依赖具体版本的长文档，需要原文或快照、内容哈希、解析、章节切分和检索索引，因此共用受管内容生命周期。",
          path: "保存原文 → 版本化解析 → 检索 → 结构化知识",
          detail: "语义处理继续区分来源：论文保留发表状态与实验条件；厂商材料保留一手属性；独立研究承担外部复现；规范文档维护要求、控制项、司法辖区和适用性。",
        },
        {
          no: "04", title: "安全事件监测", state: "高时效 · 证据逐步完整 · 持续演化",
          sources: ["事件与新闻信号", "遥测", "一手确认", "取证分析", "权威通告"],
          reason: "事件从新闻或研究员信号起步；一手确认、链上/IOC 遥测和取证材料随后更新事实状态。共享上游的转载折叠为同一证据来源。",
          path: "事件信号 → 关联同一事件 → 一手确认 → 长期时间线",
          detail: "晋升后，支撑时间线和结论的一手材料与取证材料固定为长期证据；事件结束后的技术复盘继续进入研究与规范语料。",
        },
      ]
    : [
        {
          no: "01", title: "Vulnerability update flow", state: "high write · high change · short lifecycle",
          sources: ["Vulnerability databases", "GitHub 安全公告"],
          reason: "NVD, OSV, KEV and GHSA contribute different facts around one vulnerability identity while each value preserves its own provenance chain.",
          path: "frequent updates → multi-source enrichment → current vulnerability state",
          detail: "External providers keep long-term authoritative records. Local heat follows recency, changes, access and active tasks; used or conflicting records are promoted to durable evidence.",
        },
        {
          no: "02", title: "Development object index", state: "stable objects · deterministic relations · continuous updates",
          sources: ["Development platforms", "Target repositories"],
          reason: "Repositories, PRs, commits, releases and packages have stable IDs and deterministic relations, making them suitable for structured synchronization.",
          path: "object identity → version changes → development relation graph",
          detail: "The same GitHub provider splits into distinct flows: Global Advisories enrich vulnerabilities while target repositories populate the structured development index.",
        },
        {
          no: "03", title: "Research & standards corpus", state: "low write · long lifecycle · semantic processing",
          sources: ["Research", "Vendor technical material", "Independent security", "Standards"],
          reason: "These source classes depend on concrete document revisions, raw snapshots, content hashes, parsing, sectioning and retrieval indexes.",
          path: "preserve source → revisioned parse → retrieval → structured knowledge",
          detail: "Semantics remain source-specific: papers keep publication and experimental conditions, vendor material retains primary-source status, independent research provides external reproduction, and standards preserve jurisdiction and applicability.",
        },
        {
          no: "04", title: "Security incident monitoring", state: "time-sensitive · evidence matures · continuously evolving",
          sources: ["Incident signals", "Telemetry", "Primary confirmation", "Forensics", "Authoritative advisories"],
          reason: "Incidents start from news or researcher signals; primary confirmation, telemetry and forensic material progressively update the factual state.",
          path: "incident signal → same-incident linking → primary confirmation → durable timeline",
          detail: "After promotion, primary and forensic material supporting the timeline becomes durable evidence; post-incident analysis reconnects to research and standards.",
        },
      ]

  const handoff = zh
    ? [
        ["01", "发现与采集", "按来源更新方式获取新记录、文档、代码对象或事件信号。"],
        ["02", "证据保存", "保留原文、来源版本、发布时间、采集时间和必要的观测上下文。"],
        ["03", "归一与关联", "识别漏洞、产品、仓库、论文、组织和事件，并连接多来源事实。"],
        ["04", "情报输出", "形成当前漏洞状态、开发关系、研究知识、资产观测或事件时间线。"],
      ]
    : [
        ["01", "Discover & ingest", "Acquire new records, documents, development objects or incident signals according to source update behavior."],
        ["02", "Preserve evidence", "Keep source text, revision, publication time, acquisition time and required observation context."],
        ["03", "Normalize & link", "Resolve vulnerabilities, products, repositories, papers, organizations and incidents across sources."],
        ["04", "Intelligence state", "Produce current vulnerability state, development relations, research knowledge, asset observations or incident timelines."],
      ]

  return (
    <Shell lang={lang} page="sources">
      <WorkspaceHeader
        eyebrow={zh ? "采集与证据" : "Ingestion & evidence"}
        title={zh ? "数据源" : "Sources"}
        description={zh
          ? "8 类来源描述系统面对的外部信息空间，每一类都承担不同的事实责任、更新节奏和长期留存价值。分类粒度会一直保留到能够区分事实权威和更新行为，因此同一个数据提供方可以产生多个来源流，每个来源进入同一调查案例后仍继续保留自己的事实权威范围。"
          : "Eight source classes describe the external information space, and each class carries a different factual responsibility, update rhythm and long-term retention value. Classification stays fine-grained enough to distinguish authority and update behavior, so one provider may produce multiple source flows and sources do not lose their own authority merely because they enter the same Case."}
        actions={
          <a href="#live-monitoring" className="inline-flex h-10 items-center gap-2 rounded-full border border-[#C9D1CC] bg-[#FBFBF5] px-4 text-[14px] font-medium text-[#21353D] transition hover:bg-white">
            {zh ? "持续监测运行面板" : "Live monitoring runtime"} <ArrowRight className="size-4" />
          </a>
        }
      />

      <div className="mx-auto max-w-[1180px] px-5 py-16 lg:py-20">
        <RuntimePanel lang={lang} runtime={runtime} />

        <section className="mt-24">
          <SectionHeading
            title={zh ? "来源分类条件" : "Classification criteria"}
            description={zh ? "这四个变量共同决定采集频率、版本策略、留存方式和失效行为。" : "These four variables jointly determine acquisition frequency, revision policy, retention and expiry behavior."}
          />
          <div className="mt-6 border-y border-[#C9D2CD]">
            {basis.map(([no, title, detail], index) => (
              <motion.div
                key={no}
                data-reveal
                whileHover={{ x: 6 }}
                className={index ? "grid gap-4 border-t border-[#D6DDD8] py-6 md:grid-cols-[64px_180px_minmax(0,1fr)] md:items-start" : "grid gap-4 py-6 md:grid-cols-[64px_180px_minmax(0,1fr)] md:items-start"}
              >
                <div className="text-[13px] font-medium text-[#899598]">{no}</div>
                <div className="text-[16px] font-medium text-[#21353D]">{title}</div>
                <div className="text-[16px] leading-7 text-[#5C6D72]">{detail}</div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mt-20 lg:mt-24">
          <div className="flex flex-col gap-5 border-b border-[#C9D2CD] pb-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              title={zh ? "外部来源目录" : "External source catalog"}
              description={zh
                ? "当前目录包含 " + categories.length + " 类来源、" + totalItems + " 个具体来源条目。点击任意类别后，页面会打开该类别的来源组、具体来源、处理路径、状态和处理决定。"
                : "The current catalog contains " + categories.length + " source classes and " + totalItems + " concrete source entries. Open any class for the full detail rather than a repeated summary."}
            />
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <button className="inline-flex h-10 items-center gap-2 rounded-full border border-[#C9D2CD] bg-[#FBFBF5] px-4 text-[14px] font-medium text-[#41565D] hover:border-[#AEBDB8]">
                    <Filter className="size-4" /> {zh ? "筛选" : "Filter"}
                    {filter !== "all" ? <Badge tone="blue">{filter}</Badge> : null}
                  </button>
                </PopoverTrigger>
                <PopoverContent>
                  <div className="flex items-center gap-2 text-[15px] font-semibold text-slate-900"><SlidersHorizontal className="size-4" />{zh ? "刷新特征" : "Refresh profile"}</div>
                  <div className="mt-4">
                    <button onClick={() => setFilter("all")} className="w-full text-left"><CheckRow checked={filter === "all"}>{zh ? "全部来源" : "All sources"}</CheckRow></button>
                    <button onClick={() => setFilter("volatile")} className="w-full text-left"><CheckRow checked={filter === "volatile"}>{zh ? "高变化 / 事件驱动" : "Volatile / event-driven"}</CheckRow></button>
                    <button onClick={() => setFilter("stable")} className="w-full text-left"><CheckRow checked={filter === "stable"}>{zh ? "稳定 / 低频" : "Stable / low frequency"}</CheckRow></button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="border-b border-[#C9D2CD]">
            {filtered.map((category, index) => {
              const Icon = iconById[category.id]
              const itemCount = category.groups.reduce((sum, group) => sum + group.items.length, 0)
              const authority = category.meta[0]?.value || ""
              return (
                <motion.button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedId(category.id)}
                  whileHover="hover"
                  className="group grid w-full gap-7 border-t border-[#D6DDD8] py-8 text-left md:grid-cols-[220px_minmax(0,1fr)] md:items-center"
                >
                  <SourceVisual index={index} Icon={Icon} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3 text-[12px] font-medium uppercase tracking-[.08em] text-[#7B898C]">
                      <span>{category.no}</span>
                      <span>·</span>
                      <span>{cadenceById[category.id]}</span>
                      <span>·</span>
                      <span>{revisionById[category.id]}</span>
                      <span>·</span>
                      <span>{itemCount} {catalog.countLabel}</span>
                    </div>
                    <h3 className="sf-display mt-3 text-[27px] text-[#21353D] transition-colors duration-200 group-hover:text-[#195A69]">{category.title}</h3>
                    <p className="mt-3 max-w-[760px] text-[16px] leading-7 text-[#5C6D72]">{category.summary}</p>
                    <p className="mt-3 max-w-[760px] text-[15px] leading-6 text-[#718084]">
                      {zh ? "这类来源直接负责记录：" + authority + "。" : "This source class directly owns the following facts: " + authority + "."}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-2 text-[14px] font-medium text-[#195A69]">
                      {zh ? "查看来源组、处理路径与状态" : "Inspect source groups, path and state"}
                      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </section>

        <section className="mt-24">
          <SectionHeading
            title={zh ? "处理路径与留存策略" : "Processing and retention"}
            description={zh ? "不同来源共享采集和留存机制，但每条事实仍保留来源、版本和观测时间。" : "Sources share acquisition and retention infrastructure while every fact keeps provenance, revision and observation time."}
          />
          <div className="mt-6 border-t border-[#C9D2CD]">
            {routes.map((route) => (
              <motion.article
                key={route.no}
                data-reveal
                whileHover={{ x: 6 }}
                className="grid gap-5 border-b border-[#D6DDD8] py-8 lg:grid-cols-[54px_230px_minmax(0,1fr)]"
              >
                <div className="text-[13px] font-medium text-[#899598]">{route.no}</div>
                <div>
                  <h3 className="text-[18px] font-medium text-[#21353D]">{route.title}</h3>
                  <div className="mt-2 text-[13px] leading-6 text-[#718084]">{route.state}</div>
                  <div className="mt-4 flex flex-wrap gap-x-3 gap-y-2 text-[13px] text-[#195A69]">
                    {route.sources.map((item) => <span key={item}>{item}</span>)}
                  </div>
                </div>
                <div>
                  <p className="text-[16px] leading-7 text-[#4F6268]">{route.reason}</p>
                  <div className="mt-4 border-l border-[#B8C8C3] pl-4 text-[14px] font-medium leading-6 text-[#195A69]">{route.path}</div>
                  <p className="mt-4 text-[15px] leading-7 text-[#6B7B80]">{route.detail}</p>
                </div>
              </motion.article>
            ))}
          </div>

          <div data-reveal className="mt-10 grid gap-7 border-y border-[#C9D2CD] bg-[#EDF2EE] px-5 py-8 md:grid-cols-[260px_minmax(0,1fr)]">
            <div>
              <div className="flex items-center gap-2 text-[13px] font-medium uppercase tracking-[.08em] text-[#195A69]"><RadioTower className="size-4" />{zh ? "按需观测侧路" : "On-demand observation lane"}</div>
              <div className="mt-3 text-[24px] font-medium tracking-[-.025em] text-[#21353D]">{zh ? "互联网资产情报" : "Internet asset intelligence"}</div>
            </div>
            <div>
              <p className="text-[15px] leading-7 text-[#4F6268]">
                {zh
                  ? "资产观测绑定查询时间，重新获取成本高且结果衰减快。富化模块围绕具体漏洞、产品与版本触发查询，保存数据提供方、过滤条件、观测时间和返回对象，再进入证据保存与规范化流程。"
                  : "Asset observations are tied to query time, expensive to reacquire and decay quickly. M3 triggers them for concrete vulnerabilities, products and versions, preserving provider, filter, observation time and returned objects before M2 evidence normalization."}
              </p>
              <div className="mt-4 text-[14px] font-medium text-[#195A69]">{zh ? "按需查询 → 保存观测时间 → 证据归档 → 关联漏洞 / 产品" : "query on demand → preserve observation time → archive evidence → link vulnerability / product"}</div>
            </div>
          </div>
        </section>

        <section className="mt-24 pb-10">
          <SectionHeading
            title={zh ? "从来源到可用情报" : "From source to usable intelligence"}
            description={zh ? "所有来源进入同一基础处理链，差异保留在来源角色、来源版本与观测上下文里。" : "All source classes enter one base processing chain while source role, revision and observation context remain distinct."}
          />
          <div className="mt-7 overflow-x-auto border-y border-[#C9D2CD]">
            <div className="flex min-w-[900px] items-stretch">
              {handoff.map(([no, title, detail], index) => (
                <div key={no} className="contents">
                  <div className="w-[210px] shrink-0 px-2 py-7">
                    <div className="text-[13px] font-medium text-[#899598]">{no}</div>
                    <div className="mt-4 text-[17px] font-medium text-[#21353D]">{title}</div>
                    <div className="mt-2 text-[14px] leading-6 text-[#5C6D72]">{detail}</div>
                  </div>
                  {index < handoff.length - 1 ? <div className="flex w-[48px] shrink-0 items-center justify-center text-[#9AA6A8]"><ArrowRight className="size-5" /></div> : null}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelectedId(null)}>
        {selected ? (
          <SheetContent title={selected.title}>
            <div className="flex shrink-0 items-start gap-4 border-b border-[#D6DDD8] px-5 py-5 sm:px-6">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#E9F0ED] text-[#195A69]">
                {iconById[selected.id] ? (() => { const Icon = iconById[selected.id]; return <Icon className="size-5" /> })() : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14px] font-semibold text-[#195A69]">{selected.no} · {selected.id}</span>
                  <Badge tone="blue">{selected.groups.reduce((sum, group) => sum + group.items.length, 0)} {catalog.countLabel}</Badge>
                </div>
                <h2 className="sf-display mt-2 text-[27px] text-slate-950">{selected.title}</h2>
                <p className="mt-2 text-[16px] leading-7 text-slate-700">{selected.summary}</p>
              </div>
              <SheetClose asChild>
                <button className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900" aria-label={zh ? "关闭" : "Close"}>
                  <X className="size-5" />
                </button>
              </SheetClose>
            </div>

            <div className="shrink-0 grid border-b border-[#D6DDD8] bg-[#F3F4EC] sm:grid-cols-3">
              {selected.meta.map((item, index) => (
                <div key={item.label} className={index ? "border-t border-[#D6DDD8] px-5 py-4 sm:border-l sm:border-t-0" : "px-5 py-4"}>
                  <div className="text-[14px] font-medium text-slate-600">{item.label}</div>
                  <div className="mt-1 text-[15px] font-semibold leading-6 text-slate-900">{item.value}</div>
                </div>
              ))}
            </div>

            <ScrollArea className="min-h-0 flex-1">
              <div className="px-5 py-5 sm:px-6">
                {selected.groups.map((group, groupIndex) => (
                  <section key={group.title} className={groupIndex ? "mt-8 border-t border-[#D6DDD8] pt-7" : ""}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-[18px] font-semibold text-slate-950">{group.title}</h3>
                        {group.note ? <p className="mt-1 text-[14px] leading-6 text-slate-600">{group.note}</p> : null}
                      </div>
                      <Badge tone="neutral">{group.items.length} {catalog.countLabel}</Badge>
                    </div>

                    <div className="mt-4 divide-y divide-[#D6DDD8] border-y border-[#D6DDD8]">
                      {group.items.map((item) => (
                        <article key={item.name} className="py-4">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                {item.url ? (
                                  <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#195A69] hover:underline">
                                    {item.name}<ExternalLink className="size-3.5" />
                                  </a>
                                ) : (
                                  <div className="text-[15px] font-semibold text-slate-950">{item.name}</div>
                                )}
                                {item.kind ? <Badge tone="neutral">{item.kind}</Badge> : null}
                              </div>
                              <p className="mt-2 text-[15px] leading-6 text-slate-700">{item.role}</p>
                            </div>
                            <Badge tone={statusTone(item.status)} className="shrink-0">{catalog.statusLabels[item.status] || item.status}</Badge>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-slate-600">
                            {item.path ? <span className="flex items-center gap-1.5"><RefreshCw className="size-3.5" />{item.path}</span> : null}
                            {item.impl ? <span className="flex items-center gap-1.5"><Archive className="size-3.5" />{item.impl}</span> : null}
                            {item.note ? <span>{item.note}</span> : null}
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                ))}

                {selected.decision ? (
                  <section className="mt-8 rounded-xl border border-[#C5D4CF] bg-[#E9F0ED] p-5">
                    <div className="flex items-center gap-2 text-[15px] font-semibold text-[#164E5B]"><ShieldCheck className="size-4" />{selected.decision.title}</div>
                    <p className="mt-2 text-[15px] leading-7 text-slate-700">{selected.decision.text}</p>
                  </section>
                ) : null}

                <div className="mt-8 border-t border-[#D6DDD8] pt-5 pb-4 text-[13px] leading-6 text-[#718084]">
                  {zh
                    ? "这个抽屉直接承载该类别的完整来源组、来源角色、处理路径、实现状态与外部链接，所有来源信息留在当前界面。"
                    : "This drawer already contains the complete source groups, roles, processing paths, implementation status and external links for this class."}
                </div>
              </div>
            </ScrollArea>
          </SheetContent>
        ) : null}
      </Sheet>
    </Shell>
  )
}
