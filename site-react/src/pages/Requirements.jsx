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
        ["Document", "外部原文或规范文档", "来源身份、发布时间、revision、原文"],
        ["Evidence", "被固定、可引用的具体来源版本", "source role、provenance、content location"],
        ["Knowledge", "规范化后的对象与关系", "identity、relation、conflict、history"],
        ["Case", "当前调查状态", "known facts、unknown、EvidenceNeed、revision"],
        ["EvidenceNeed", "显式缺证项", "target、reason、status、continuation"],
        ["Revision", "历史状态或来源版本", "timestamp、parent、diff、replay"],
      ]
    : [
        ["Document", "External source or normative document", "source identity, publication time, revision, source text"],
        ["Evidence", "Fixed and citable source revision", "source role, provenance, content location"],
        ["Knowledge", "Normalized objects and relations", "identity, relation, conflict, history"],
        ["Case", "Current investigation state", "known facts, unknown, EvidenceNeed, revision"],
        ["EvidenceNeed", "Explicit missing evidence", "target, reason, status, continuation"],
        ["Revision", "Historical state or source version", "timestamp, parent, diff, replay"],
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
          ? "需求层只定义角色、对象、证据约束和验收条件；技术设计只能实现这些已确认的边界。"
          : "The requirement layer defines roles, objects, evidence constraints and acceptance conditions. Technical design implements those confirmed boundaries."}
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
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-5 py-4">
                  <SectionHeading
                    title={zh ? "责任 → 对象 → 证据 → 验收" : "Responsibility → objects → evidence → acceptance"}
                    description={zh ? "四组约束连续成立，需求才能进入实现。" : "All four constraint groups must hold before implementation."}
                  />
                </div>
                <RequirementMatrix lang={lang} />
              </div>

              <div className="rounded-xl border border-slate-200 bg-white px-5 shadow-sm">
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
                      Document / Evidence / Knowledge / Relation / Case / EvidenceNeed / Revision.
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
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-5 py-4">
                <SectionHeading title={zh ? "核心对象" : "Core objects"} description={zh ? "每个需求必须落到这些对象的可观察变化。" : "Each requirement maps to observable changes on these objects."} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[880px] border-collapse text-left">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="w-[180px] px-5 py-3 text-[14px] font-semibold text-slate-600">{zh ? "对象" : "Object"}</th>
                      <th className="px-5 py-3 text-[14px] font-semibold text-slate-600">{zh ? "职责" : "Responsibility"}</th>
                      <th className="px-5 py-3 text-[14px] font-semibold text-slate-600">{zh ? "必须保留" : "Must preserve"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {objectRows.map(([name, role, fields]) => (
                      <tr key={name} className="border-t border-slate-200">
                        <td className="px-5 py-4"><Badge tone="blue">{name}</Badge></td>
                        <td className="px-5 py-4 text-[14px] leading-6 text-slate-700">{role}</td>
                        <td className="px-5 py-4 text-[14px] leading-6 text-slate-600">{fields}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="acceptance" className="outline-none">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <SectionHeading title={zh ? "验收清单" : "Acceptance checklist"} description={zh ? "这些条件直接进入测试和评测。" : "These conditions map directly to tests and evaluation."} />
                <div className="mt-5 divide-y divide-slate-200">
                  {acceptance.map((item) => <CheckRow key={item}>{item}</CheckRow>)}
                </div>
              </div>
              <div className="rounded-xl border border-[#C7D7FE] bg-[#EEF4FF] p-5 text-slate-900 shadow-sm">
                <div className="text-[16px] font-semibold text-slate-950">{zh ? "当前验收面" : "Current acceptance surface"}</div>
                <div className="mt-5 space-y-4">
                  {[
                    [zh ? "真实 Case" : "Real cases", "8", "green"],
                    ["Replay", "R0", "cyan"],
                    ["Benchmark", "suite", "blue"],
                    ["Regression", "active", "amber"],
                  ].map(([label, value, tone]) => (
                    <div key={label} className="flex items-center justify-between border-b border-[#C7D7FE] pb-4">
                      <span className="text-[14px] text-slate-600">{label}</span>
                      <Badge tone={tone}>{value}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="spec" className="outline-none">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <div className="text-[15px] font-semibold text-slate-900">{zh ? "完整需求视图" : "Full requirement view"}</div>
                  <div className="mt-0.5 text-[14px] text-slate-500">Requirements-SPEC / Wiki</div>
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
