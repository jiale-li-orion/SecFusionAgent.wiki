import { ExternalLink, FileCheck2, Layers3, ListChecks, Users } from "lucide-react"
import { Shell } from "../components/Shell"
import { RequirementMatrix } from "../components/visuals"
import { Badge, ButtonLink, SectionHeading, WorkspaceHeader } from "../components/ui"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  CheckRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/primitives"

export function Requirements({ lang }) {
  const zh = lang === "zh"
  const prefix = window.location.pathname.includes("/next/") ? "../" : ""
  const frame = prefix + "diagrams/requirements." + (zh ? "zh" : "en") + ".html?v=20260930"

  const objectRows = zh
    ? [
        ["Document", "Document 保存系统获取到的外部原文或规范文档，并把内容本身与后续结构化对象分开管理。", "系统需要保留来源身份、发布时间、具体 revision 和可恢复的原文内容。"],
        ["Evidence", "Evidence 表示已经被固定、能够直接引用的具体来源版本，它是调查结论与外部事实之间的可追溯边界。", "系统需要保留 source role、provenance、content location，以及能够定位到原文的引用信息。"],
        ["Knowledge", "Knowledge 把 Evidence 中的实体和关系规范化为可查询状态，同时允许多个来源对同一对象给出不同事实。", "系统需要保留 identity、relation、conflict 和 history，使归并后的知识不会丢失来源差异。"],
        ["Case", "Case 保存一次调查当前已经知道什么、还不知道什么，以及哪些证据正在被继续追查。", "系统需要保留 known facts、unknown、EvidenceNeed 和 revision，使后续执行能够从同一调查状态继续。"],
        ["EvidenceNeed", "EvidenceNeed 把调查中的缺证项显式化，并说明为什么需要这条证据以及下一步要验证什么。", "系统需要保留 target、reason、status 和 continuation，使 Agent 的动作能够对应一个明确缺口。"],
        ["Revision", "Revision 记录来源内容或调查状态发生过的具体变化，使历史时刻能够被恢复和比较。", "系统需要保留 timestamp、parent、diff 和 replay 所需的信息，避免新状态覆盖旧状态。"],
      ]
    : [
        ["Document", "Document stores external source text or normative material while keeping raw content separate from later structured objects.", "The system preserves source identity, publication time, the concrete revision and recoverable source text."],
        ["Evidence", "Evidence represents a frozen, directly citable source revision and forms the traceable boundary between investigation claims and external facts.", "The system preserves source role, provenance, content location and references that resolve back to source text."],
        ["Knowledge", "Knowledge normalizes entities and relations from Evidence into queryable state while allowing different sources to disagree about the same object.", "The system preserves identity, relation, conflict and history so normalization does not erase source differences."],
        ["Case", "Case stores what an investigation currently knows, what remains unknown and which missing evidence is still being pursued.", "The system preserves known facts, unknowns, EvidenceNeed items and revisions so later execution continues from the same investigation state."],
        ["EvidenceNeed", "EvidenceNeed makes a missing-evidence requirement explicit and records why it matters and what the investigation must verify next.", "The system preserves target, reason, status and continuation so an Agent action corresponds to a concrete evidence gap."],
        ["Revision", "Revision records concrete changes to source content or investigation state so historical points can be reconstructed and compared.", "The system preserves timestamp, parent, diff and replay information so new state never overwrites old state."],
      ]

  const acceptance = zh
    ? [
        "关键事实可以定位到来源与具体 revision。",
        "历史 snapshot 可以恢复当时的 Case 状态。",
        "新增证据追加到同一 Case，不覆盖历史状态。",
        "冲突、unknown 和弱关系不会被摘要吞掉。",
        "监测、富化、调查和问答都有 case-level measurement。",
        "无法证明的关系保持 unresolved，并转成 EvidenceNeed。",
      ]
    : [
        "Important facts resolve to a source and concrete revision.",
        "Historical snapshots recover the Case state at that time.",
        "New evidence appends to the same Case without overwriting history.",
        "Conflicts, unknowns and weak relations survive summarization.",
        "Monitoring, enrichment, investigation and QA expose case-level measurements.",
        "Unsupported relations remain unresolved and become EvidenceNeed.",
      ]

  return (
    <Shell lang={lang} page="requirements">
      <WorkspaceHeader
        eyebrow={zh ? "产品约束" : "Product contract"}
        title={zh ? "需求与验收" : "Requirements & acceptance"}
        description={zh
          ? "需求层定义谁对事实负责、系统必须保存哪些对象、什么证据能够支撑结论，以及产品最终如何被验收。技术设计只能实现这些已经确认的边界，不能用实现细节反过来改写需求语义。"
          : "The requirement layer defines who owns facts, which objects the system must preserve, what evidence may support a conclusion, and how the product is accepted. Technical design may implement those confirmed boundaries, but implementation details do not get to rewrite requirement semantics."}
        actions={
          <ButtonLink href={prefix + (zh ? "Requirements-SPEC-v0.1.md" : "Requirements-SPEC-v0.1.md")} variant="secondary">
            {zh ? "打开规范" : "Open spec"} <ExternalLink className="size-4" />
          </ButtonLink>
        }
      />

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-5 lg:px-7 lg:py-8">
        <Tabs defaultValue="scope">
          <TabsList className="mb-5">
            <TabsTrigger value="scope"><Users className="mr-2 inline size-4" />{zh ? "边界" : "Scope"}</TabsTrigger>
            <TabsTrigger value="objects"><Layers3 className="mr-2 inline size-4" />{zh ? "对象" : "Objects"}</TabsTrigger>
            <TabsTrigger value="acceptance"><ListChecks className="mr-2 inline size-4" />{zh ? "验收" : "Acceptance"}</TabsTrigger>
            <TabsTrigger value="spec"><FileCheck2 className="mr-2 inline size-4" />Spec</TabsTrigger>
          </TabsList>

          <TabsContent value="scope" className="outline-none">
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(360px,.65fr)]">
              <div className="overflow-hidden rounded-xl border border-[#D1D9E6] bg-white shadow-sm">
                <div className="border-b border-[#D1D9E6] px-5 py-4">
                  <SectionHeading
                    title={zh ? "责任 → 对象 → 证据 → 验收" : "Responsibility → objects → evidence → acceptance"}
                    description={zh ? "四组约束连续成立，需求才能进入实现。" : "All four constraint groups must hold before implementation."}
                  />
                </div>
                <RequirementMatrix lang={lang} />
              </div>

              <div className="rounded-xl border border-[#D1D9E6] bg-white px-5 shadow-sm">
                <Accordion type="single" defaultValue="roles" collapsible>
                  <AccordionItem value="roles">
                    <AccordionTrigger>{zh ? "角色责任" : "Role ownership"}</AccordionTrigger>
                    <AccordionContent>
                      {zh
                        ? "用户负责调查目标与确认；数据源负责外部事实；Agent 负责补证动作；系统负责保存证据、状态和执行记录。"
                        : "Users own investigation goals and confirmation; sources own external facts; the Agent owns evidence-gathering actions; the system preserves evidence, state and execution records."}
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="objects">
                    <AccordionTrigger>{zh ? "对象边界" : "Object boundary"}</AccordionTrigger>
                    <AccordionContent>
                      {zh
                        ? "系统把外部原文保存为 Document，把可引用版本固定为 Evidence，再把实体与关系组织进 Knowledge；一次调查由 Case 承载，缺失证据由 EvidenceNeed 显式记录，所有重要变化通过 Revision 保留历史。"
                        : "The system stores external text as Document, freezes citable versions as Evidence, organizes entities and relations in Knowledge, carries each investigation in Case, represents missing evidence as EvidenceNeed, and preserves important changes through Revision."}
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="evidence">
                    <AccordionTrigger>{zh ? "证据约束" : "Evidence constraints"}</AccordionTrigger>
                    <AccordionContent>
                      {zh
                        ? "结论必须能回到具体来源与 revision；冲突、unknown 和关系强度单独保存。"
                        : "Claims resolve to concrete sources and revisions; conflicts, unknowns and relation strength are preserved separately."}
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="acceptance">
                    <AccordionTrigger>{zh ? "验收语义" : "Acceptance semantics"}</AccordionTrigger>
                    <AccordionContent>
                      {zh
                        ? "真实 Case、回放、Benchmark 与 Regression 共同验证能力；无法证明的关系保持 unresolved。"
                        : "Real cases, replay, Benchmark and Regression jointly verify capability; unsupported relations remain unresolved."}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="objects" className="outline-none">
            <div className="overflow-hidden rounded-xl border border-[#D1D9E6] bg-white shadow-sm">
              <div className="border-b border-[#D1D9E6] px-5 py-4">
                <SectionHeading title={zh ? "核心对象" : "Core objects"} description={zh ? "每个需求必须落到这些对象的可观察变化。" : "Each requirement maps to observable changes on these objects."} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[880px] border-collapse text-left">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="w-[180px] px-5 py-3 text-[14px] font-semibold text-slate-700">{zh ? "对象" : "Object"}</th>
                      <th className="px-5 py-3 text-[14px] font-semibold text-slate-700">{zh ? "职责" : "Responsibility"}</th>
                      <th className="px-5 py-3 text-[14px] font-semibold text-slate-700">{zh ? "必须保留" : "Must preserve"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {objectRows.map(([name, role, fields]) => (
                      <tr key={name} className="border-t border-[#D1D9E6]">
                        <td className="px-5 py-4"><Badge tone="blue">{name}</Badge></td>
                        <td className="px-5 py-4 text-[14px] leading-6 text-slate-700">{role}</td>
                        <td className="px-5 py-4 text-[14px] leading-6 text-slate-700">{fields}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="acceptance" className="outline-none">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
              <div className="rounded-xl border border-[#D1D9E6] bg-white p-5 shadow-sm">
                <SectionHeading title={zh ? "验收清单" : "Acceptance checklist"} description={zh ? "这些条件直接进入测试和评测。" : "These conditions map directly to tests and evaluation."} />
                <div className="mt-5 divide-y divide-[#D1D9E6]">
                  {acceptance.map((item) => <CheckRow key={item}>{item}</CheckRow>)}
                </div>
              </div>
              <div className="rounded-xl border border-[#C7D7FE] bg-[#EAF0FF] p-5 text-slate-900 shadow-sm">
                <div className="text-[16px] font-semibold text-slate-950">{zh ? "当前验收面" : "Current acceptance surface"}</div>
                <p className="mt-2 text-[14px] leading-6 text-slate-700">
                  {zh
                    ? "当前验收已经覆盖真实 Case、历史回放、Benchmark 和 Regression 四个层面；这些对象分别回答“功能是否成立、历史是否可恢复、不同方案是否可比较、版本升级是否破坏既有能力”。"
                    : "Current acceptance covers real Cases, historical replay, Benchmark and Regression. Together they answer whether the behavior works, whether historical state is recoverable, whether alternatives are comparable and whether a new version breaks established capability."}
                </p>
                <div className="mt-5 space-y-4">
                  {[
                    [zh ? "真实 Case" : "Real cases", "8", "green"],
                    ["Replay", "R0", "cyan"],
                    ["Benchmark", "suite", "blue"],
                    ["Regression", "active", "amber"],
                  ].map(([label, value, tone]) => (
                    <div key={label} className="flex items-center justify-between border-b border-[#C7D7FE] pb-4">
                      <span className="text-[14px] text-slate-700">{label}</span>
                      <Badge tone={tone}>{value}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="spec" className="outline-none">
            <div className="overflow-hidden rounded-xl border border-[#D1D9E6] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#D1D9E6] px-5 py-4">
                <div>
                  <div className="text-[15px] font-semibold text-slate-900">{zh ? "完整需求视图" : "Full requirement view"}</div>
                  <div className="mt-0.5 text-[14px] text-slate-600">Requirements-SPEC / Wiki</div>
                </div>
                <Badge tone="cyan">{zh ? "权威来源" : "authoritative"}</Badge>
              </div>
              <iframe title={zh ? "需求视图" : "Requirements view"} src={frame} className="block h-[900px] w-full border-0 bg-white" />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Shell>
  )
}
