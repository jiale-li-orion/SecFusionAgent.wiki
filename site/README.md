# SecFusionAgent Web 前端设计说明

这份文档记录 `site/` 当前的前端设计思路、视觉系统、实现边界，以及如何给 Agent 下达可执行的前端优化任务。

它不是组件 API 文档，也不是产品需求文档。它解决的是另一个问题：**为什么这个站现在看起来是这个样子，以及以后应该怎样继续改，才不会重新退化成“信息正确但页面很丑”的技术 demo。**

---

## 1. 当前前端定位

`site/` 是 SecFusionAgent 的公开项目展示与技术文档入口。它承担四类任务：

1. 让第一次进入项目的人快速理解项目定位、当前阶段和主要数据路径。
2. 展示 Requirements / Technical Design，而不是复制 Wiki 正文。
3. 用真实公开案例解释“某类情报如何被系统处理”。测试 fixture、回归样例和设计讨论不进入 website。
4. 让实现边界、未实现能力、证据来源和长期状态之间的关系可视化。

因此它不是 SaaS 营销首页，也不是后台管理系统，更不是把 Markdown 换成 HTML。

当前更接近：

> **技术产品入口 + 高密度文档站 + 数据流解释器**

设计目标是：

- 信息密度高，但不拥挤；
- 技术感明显，但不把内部代码结构直接糊给用户；
- 有产品身份，但不做泛 AI SaaS 模板；
- 页面第一次打开就能感受到完成度；
- 视觉表达服务于信息层级，而不是单纯装饰。

---

## 2. 当前技术结构

目前没有引入 React / Vue / Next.js，也没有必要为了“现代前端”强行迁移。

当前页面结构：

```text
site/
├── index.html / index.en.html
├── lifecycle.html / lifecycle.en.html
├── sources.html / sources.en.html
├── requirements.html / requirements.en.html
├── tech-design.html / tech-design.en.html
├── assets/
│   ├── site.css          # 结构、布局、基础排版
│   ├── ui.css            # 通用 UI primitive
│   ├── experience.css    # 最终视觉层 / art direction
│   ├── site.js
│   ├── ui.js
│   ├── examples.js
│   └── lifecycle.js
├── data/
│   ├── examples.zh.js
│   └── examples.en.js
├── specs/                # Archify 图的源 spec
└── diagrams/             # Archify 生成结果
```

三个 CSS 层的职责必须保持明确：

### `site.css`

负责页面结构，不负责“做漂亮”。

包括：

- 页面宽度；
- grid / flex；
- desktop / tablet / mobile 重排；
- section 基础布局；
- pipeline / rail / table 等结构骨架；
- 基础 typography；
- HTML 结构兼容。

### `ui.css`

负责可复用 UI primitive。

当前包括：

- Button
- Badge
- Surface
- Tabs
- Data Row
- Table
- Code Block
- Callout
- Link Chip

它回答的是：**同一种交互或信息单元应该长得一致。**

### `experience.css`

负责最终视觉方向和质感。

包括：

- 页面视觉身份；
- 色彩语义；
- 光影；
- blur；
- 背景纹理；
- hover / active / motion；
- hero 视觉；
- section rhythm；
- 不同数据类型的弱色彩编码；
- 架构图 iframe 外壳；
- dark mode 的最终表现。

这一层是最重要的“审美层”。

前几轮 UI 不好看的一个重要原因，就是只在 `site.css` 里修 spacing、font-size、border，没有真正建立独立的 presentation layer。

---

## 3. 当前 Visual Direction

现在的视觉方向可以概括为：

> **技术情报系统 × editorial 文档站 × security signal**

参考来源不是照抄某一家，而是组合成熟产品的不同优点：

- **Claude / Anthropic**：大段技术文字的 typography、留白和 editorial 感；
- **Linear**：边界、hover、active state、层级和细节完成度；
- **shadcn/ui**：轻 surface、克制 active state、open-code 组件思想；
- **MUI Timeline**：点 + 线 + 内容的流程表达；
- **Ant Design List**：高密度列表中的稳定行高、主次文本和分隔。

这里最重要的经验是：

**不要只读 UI 库的理念，要实际打开它们的页面看。**

“shadcn 很克制”“MUI 有 Timeline”“Ant 适合高密度”都只是抽象结论。真正影响视觉质量的是：

- 点到底多大；
- 线有多弱；
- active state 到底改变多少；
- item 有没有外框；
- padding 是多少；
- title / metadata 的字重差多少；
- hover 有没有位移；
- surface 阴影有多轻。

Agent 如果不看真实视觉参考，很容易只学会“概念”，做出来仍然是平均意义上的 AI 页面。

---

## 4. 统一视觉语法

整个网站不能每块各自好看，而应该像同一个设计系统生成的。

当前约定如下。

### 4.1 流程 / 生命周期

统一使用：

> **点 + 线 + 内容**

适用于：

- 首页数据处理路径；
- 数据样例选择；
- 样例处理阶段。

不要再使用：

- 长串 badge + 箭头；
- 多行折行流程图；
- 每个节点一个 card；
- 大面积背景块表示 active。

流程本身应该能被一眼扫完。

### 4.2 可点击对象

可点击对象允许：

- hover 位移；
- border 变化；
- shadow；
- active color；
- pointer cursor。

纯信息对象不要模拟按钮。

规则：

> **浮起 = 可以点；平面 = 纯信息。**

### 4.3 Surface

Surface 只用于真正需要承载信息边界的地方：

- 当前状态摘要；
- 样例详情；
- 阶段详情；
- 实现范围；
- 架构图 iframe。

不要把每个 section、每一行、每个列表项都套 card。

这也是 shadcn / Radix 体系里值得学习的一点：很多好看的 UI，其实没有容器。

### 4.4 颜色

颜色不只是装饰，还承担语义。

当前数据路径：

- 高频漏洞：蓝色；
- 重点仓库：紫色；
- 研究内容：琥珀色；
- 安全事件：红色。

选中样例后，对应颜色会统一传递到：

- rail node；
- hero status；
- summary；
- detail panel；
- table tint；
- callout；
- link hover。

这叫 **semantic color propagation**。

不要一块蓝、一块紫、另一块还是默认灰。

### 4.5 Code / Payload

代码和原始 payload 与正文属于不同阅读模式。

因此统一使用深色 code surface：

- 与正文形成明确视觉切换；
- copy 控件放在代码区内部；
- 不让 JSON 看起来像普通段落。

### 4.6 状态

状态适合：

- 小圆点；
- 弱色彩；
- badge；
- 行内元信息。

不要用一整个大色块表达状态。

---

### 4.7 导航与出口去重

站内信息架构遵循“一个职责一个稳定入口”：

- 品牌名负责返回项目概览，不再额外保留“首页”导航项；
- 顶栏只保留站内核心视图：技术设计、需求视图、数据流样例；
- GitHub 与 Wiki 属于外部项目出口，只在项目概览首屏出现一次；
- footer 只承担构建状态或来源说明，不再重复导航；
- 首页流程节点如果只是解释系统结构，不伪装成可点击按钮。

完整产品主链和当前实现进度必须分开表达：M1–M6 描述 Requirements 定义的产品流，M7/M8 与 C1–C3 作为横切支撑；当前实现状态另外标注，不能因为某个演示页存在就暗示整条链路已经完成。

### 4.8 数据源页面：先解释来源空间，再解释 workload

数据源页面以 Requirements、01–05、Technical Design 和真实 source definition 为依据。分类与处理的设计理由在 `本地wiki/tech design cache01.md` 中已经形成，不在 Website 阶段重新发明 taxonomy。

当初决定数据生命周期的四个问题是：

1. **谁持有 canonical / first-party / independent / normative fact**；
2. **数据怎样变化**：高频 mutable record、稳定对象关系、文档 revision、事件追加、短时观测；
3. **重新获取成本与时效**；
4. **本地长期保存能否形成新增价值**。

这套判断最终形成 workload-aware data plane：

```text
Bug Stream
  high-write / high-change / short-lived
  -> Redis hot working set + selective promotion

Structured Development Index
  stable object identity / deterministic relations
  -> selective_index

Insight Corpus
  low-write / long-lived / semantic-heavy
  -> durable_managed + retrieval index

Incident Watch
  high-tempo / progressively completed evidence
  -> incident_signal -> durable incident timeline

Internet Asset Observation
  expensive / volatile / query-scoped
  -> time_bounded -> M2 re-entry
```

Website 先展示 8 类外部来源，再展示它们为什么合并到这些 workload。合并的是 processing / retention 机制，source authority、evidence maturity、applicability 和 provenance 始终分别保存。

同一个 Provider 可以产生多个 source stream。当前代码中的 GitHub 已经体现这一点：Global Advisories 属于 vulnerability enrichment，target repo 元数据属于 `selective_index`。因此页面不能按 Provider 品牌直接推导处理路径。

页面主链最终落到 `M1 -> M2 -> M3 -> M4 Investigation Context`。Redis、S3/MinIO、PostgreSQL 和 Celery 属于承载层，不应成为用户理解数据源设计的第一层信息。

## 5. Typography

好看的技术站，很多质感来自排版，不是组件。

需要稳定维护以下层级：

```text
Display / H1
Section title / H2
Component title / H3
Body
Metadata
Code / Mono
```

注意的不只是字号，还包括：

- font-weight；
- line-height；
- letter-spacing；
- max-width；
- paragraph rhythm；
- 中文与英文的差异。

当前原则：

- H1 可以大胆，但不能吞掉整个首屏；
- 正文 line-height 偏宽松，适合技术阅读；
- metadata 不靠“缩到很小”制造层级；
- mono 只用于真正的代码 / ID / path；
- 中文标题尽量使用人类语义，不直接使用类名或内部对象名。

错误例子：

```text
incident_signal 处理阶段
SignalItem 提取
SecurityIncident 与时间线
```

正确方向：

```text
安全事件信号处理阶段
提取事件信号
建立事件与时间线
```

实现名可以继续存在于：

- 负责模块；
- 主要对象；
- package path；
- payload；
- code block。

**代码结构属于技术细节，不应该自动升级成页面标题。**

---

## 6. Spacing Rhythm

不要用“哪里挤就加 margin”的方式设计页面。

Spacing 应该形成稳定节奏。

可以理解成下面几个常见层级：

```text
4 / 8      局部 icon / inline
12 / 16    item 内部
20 / 24    小组件之间
32 / 40    内容块之间
48 / 64    section 内部
72+        大 section 之间
```

实际数值可以变化，但层级关系要稳定。

Agent 做前端时，最容易犯的错误之一就是每个组件自己决定 padding，最后每块都“差不多”，但整页没有节奏。

---

## 7. 如何给 Agent 下达前端任务

### 7.1 不要只说“好看一点”

这种 prompt：

```text
帮我把这个页面优化一下，好看一点。
```

自由度太大。

Agent 会自动靠近训练语料中的平均网页：

- 大 hero；
- 渐变；
- 卡片墙；
- 夸张留白；
- 一堆无意义小字；
- SaaS 营销页。

### 7.2 先约束信息结构

例如：

```text
保持现有 information architecture、domain model 和业务流程不变。
不要删除信息，不重写产品语义。
只重构 presentation layer。
```

这样可以避免 Agent 为了“好看”把产品逻辑一起改掉。

### 7.3 明确你在优化哪个自由度

前端优化可以拆成：

#### 视觉

```text
优化 typography hierarchy、spacing rhythm、color hierarchy、density、alignment、surface hierarchy。
```

#### 交互

```text
统一 hover / active / focus / loading / empty / error state。
```

#### 响应式

```text
针对 375 / 768 / 1440 三档重新组织信息优先级，不允许只缩小桌面版。
```

#### 工程

```text
统一 design token，减少重复 CSS，抽取稳定 component primitive。
```

#### 性能

```text
检查 bundle、font、image、hydration、request waterfall、LCP / INP / CLS。
```

#### 数据

```text
区分远程状态、页面局部状态、缓存状态和派生状态。
```

### 7.4 如果你要的是“质感升级”，要明确授权

Agent 很容易把“克制”理解成“不做设计”。

可以直接说：

```text
不要只做 font-size / spacing / border 的局部 polish。
允许明显的视觉介入。
可以使用阴影、渐变、blur、弱纹理、语义色、motion，但每一种效果必须承担层级或信息职责。
目标不是“正常能用”，而是页面第一次打开就能感受到完成度和产品身份。
```

这句话对本项目很重要。

---

## 8. 推荐的 Agent Prompt 模板

以后让 Agent 做一轮完整 UI 升级，可以直接用下面这个模板：

```text
当前项目是一个高信息密度的技术产品 / 文档站。
保持现有 information architecture、domain semantics、数据模型和业务流程不变，不删除已有有效信息。

先完整浏览当前网站，从首页开始逐个检查所有可点击 UI、子页面、交互状态和移动端布局，再进行修改。
不要看到一处问题只修一处；先识别全站 design system，再保证所有页面使用同一视觉语言。

本轮目标不是“修到正常”，而是进行一次明确的 visual experience upgrade。

请从以下维度同时审计：
- typography hierarchy
- spacing rhythm
- color semantics
- surface hierarchy
- navigation / selection pattern
- hover / active / focus feedback
- responsive layout
- dark mode
- motion
- code / data presentation

允许使用 gradient、shadow、blur、texture、semantic color 和 motion，但不能没有职责地装饰。
避免 generic AI SaaS hero、card soup、大片无意义留白、长串 badge + arrow、过量小灰字。

导航和流程优先参考成熟产品实际视觉：
- Claude / Anthropic：editorial typography
- Linear：精细交互与层级
- shadcn/ui：轻 surface 与 active state
- MUI Timeline：点 + 线 + 内容
- Ant Design List：高密度信息组织

不要只复述这些设计理念；实际打开参考页面观察视觉区别，再实现。

实现后必须使用真实浏览器逐页 review：
- 375px
- 768px
- 1440px
- light mode
- dark mode

检查：
- horizontal overflow
- broken layout
- visual hierarchy
- density
- interaction consistency
- keyboard focus
- semantic HTML
- content readability
- UI style consistency

如果某个局部设计变好了，但全站风格不一致，继续修改，不要交付。
```

---

## 9. 一个更高效的工作流

推荐 Agent 前端任务按这个顺序做。

### Step 1：先看，不改

先遍历：

- 首页；
- 所有导航入口；
- 所有可点击控件；
- 所有子页面；
- 375 / 768 / 1440；
- light / dark。

同时截图。

### Step 2：找系统性问题

不要输出：

```text
按钮有点丑。
这里间距有点小。
```

应该找：

```text
全站存在三套 active state；
导航列表和阶段列表使用不同视觉语法；
内部代码名直接泄漏到 human-facing title；
surface 使用过量；
spacing 没有统一节奏；
颜色只承担 decoration，没有语义。
```

### Step 3：定 Visual Direction

先确定：

> 这个产品应该给人什么感觉？

再写 CSS。

本项目目前答案是：

> 技术情报系统 + editorial 文档 + security signal。

### Step 4：统一 primitive

不要一页一个实现。

例如：

```text
rail-list / rail-item
button
badge
surface
data-row
table
codeblock
callout
link-chip
```

### Step 5：建立 presentation layer

结构层稳定后，再建立视觉层。

本项目就是：

```text
site.css       -> structure
ui.css         -> primitive
experience.css -> visual direction
```

### Step 6：真实浏览器验证

必须跑浏览器，不要只看源码。

至少检查：

```text
375 × 812
768 × 1024
1440 × 1050
```

并检查：

- overflow；
- hidden content；
- button target；
- iframe；
- hover；
- active；
- keyboard；
- dark mode；
- reduced motion。

### Step 7：截图复审

浏览器测试“没有 bug”不代表“好看”。

必须再看截图。

这是工程验证和视觉审查的区别。

---

## 10. 当前项目的反例记录

这些问题已经在本项目真实发生过，后续不要重复。

### 10.1 只优化信息结构，不优化视觉

结果：

- 信息量够；
- 排布合理；
- 但是仍然丑。

原因：只做了 UI correctness，没有做 visual direction。

### 10.2 只修改一个局部组件

结果：

- 样例列表像新网站；
- 阶段导航像旧网站；
- 首页又是第三套语言。

正确做法：识别共性 primitive，全站一起改。

### 10.3 把“克制”理解成“什么都不做”

结果：

- 灰白；
- 细线；
- 无阴影；
- 无视觉身份；
- 像合格 GitHub 文档，但没有产品质感。

克制的正确含义是：

> 每个效果有职责，而不是没有效果。

### 10.4 长串 badge + arrow

类似：

```text
News → SignalItem → Candidate → Promotion → Observation → SecurityIncident → Projection
```

在窄布局里极易折行，视觉上也像 debug UI。

如果已经有阶段导航，就不要重复画一条伪流程图。

### 10.5 直接把实现名当标题

错误：

```text
incident_signal
GenericNewsSignalExtractor
SignalItem
IncidentCandidate
```

这是代码视角，不是用户视角。

### 10.6 中英混杂

中文页面应该是完整中文表达。

保留英文的位置：

- 标准技术名；
- API / package path；
- class / object name；
- payload；
- code block；
- 官方产品名。

不要写：

```text
对已接入的 incident source，GenericNewsSignalExtractor 把统一 envelope 规范成 SignalItem。
```

应该写：

```text
对已经接入的数据源，系统把标题、摘要、来源关系和关联信息整理成统一事件信号。
```

然后在“负责模块”中再写：

```text
packages/intelligence/incident/contracts.py
```

---

## 11. 什么时候应该引入 React / Next.js

当前静态站没有必要因为“现代前端”而迁移。

继续使用 vanilla HTML / CSS / JS 的条件：

- 页面数量少；
- 主要内容静态；
- 数据在构建时确定；
- 交互局部；
- 没有复杂远程状态；
- 没有用户账户与权限；
- 没有大量组件复用需求。

如果未来增加这些功能：

- source browser；
- query playground；
- benchmark explorer；
- runtime dashboard；
- 用户认证；
- 大量动态 API 数据；
- 多层 server state；
- 实时更新；

再考虑 React / Next.js / TanStack Query 等工具。

不要为了组件库而先引框架。

---

## 12. 前端验收标准

每次前端修改完成后，至少检查以下内容。

### 功能

- 所有内部链接有效；
- 所有按钮可点击；
- deep link 正常；
- 中英文互链正确；
- iframe 正常；
- JS 无 runtime error。

### Responsive

- 375px 无横向 overflow；
- 768px 无横向 overflow；
- 1440px 布局不过度拉宽；
- 移动端重新组织信息，而不是简单缩小。

### Visual

- 标题层级明确；
- 正文行宽合理；
- section rhythm 稳定；
- active state 一致；
- 同类组件长相一致；
- 不存在 card soup；
- 不存在无意义小字；
- 内部实现名没有泄漏到主标题；
- 色彩有职责；
- motion 有反馈意义。

### Accessibility

- semantic HTML；
- keyboard navigation；
- `:focus-visible`；
- 对比度；
- reduced-motion；
- button target 足够大。

### Visual Review

最后必须截图再看一次。

**自动测试只能证明页面没有坏，截图 review 才能判断页面是否好看。**

---

## 13. 最后一个原则

前端设计不是“把内容包成组件”。

更接近：

> **先确定信息层级，再确定视觉语法，然后让组件、颜色、空间、交互共同表达这个层级。**

当 Agent 只会改按钮、卡片和 margin 时，它在做局部 UI。

当 Agent 能回答：

- 这个产品的视觉方向是什么；
- 什么东西应该浮起来；
- 什么东西应该保持平面；
- 哪些颜色表达什么语义；
- 哪些信息应该第一眼看到；
- 哪些实现细节应该降级；
- 为什么整个网站看起来属于同一个系统；

它才开始真正做产品前端。

---

## 来源目录：高密度信息的组件化表达

来源目录这轮确定了一套适合“很多条目 + 很多解释 + 需要跳转”的页面结构：

```text
左侧 rail
  -> 当前类别高亮

右侧 category panel
  -> 类别标题与简介
  -> 三项分类元信息
  -> group title + item count
  -> column header
  -> dense source rows
  -> decision callout
```

这里不要走两个极端：

- 裸表格：信息虽然齐，但扫描成本高，状态、解释和路径挤在一起；
- 卡片墙：每个 source 一个 card，会把几十条来源变成大量无意义容器。

更合适的是“panel 管类别，row 管具体 source”。Panel 负责建立大的信息边界；row 负责密集比较。列头必须明确告诉用户每列在回答什么，状态 badge 只表达状态，正文保持正常字号。

详情页的深链也属于 UI contract。`sources.html#...` / `source-catalog.html#academic` 这类入口必须实际落到目标区块，并避开 sticky topbar；动态渲染页面不能依赖浏览器默认 hash 时序。滚动目录还要同步 `aria-current`，让视觉 active state、键盘/辅助技术语义和 URL 状态保持一致。

学术来源还暴露出另一个产品表达原则：搜索入口、二次整理源和事实权威不能画成同一层。Web 上应明确区分：

```text
持续发现
-> agent_search 搜索提供方
-> 正式论文/DOI 版本确认
-> 会议季 community curation
```

社区整理仓库可以大幅提高 discovery 体验，但不承担论文录用状态和实验结论的事实权威。UI 如果把它们都画成“数据源”，必须用角色和处理路径把差异解释出来。

### Public surface 与技术文档的边界

公开站点负责解释产品能够处理什么信息、信息从哪里来、经过什么处理、最后形成什么结果。以下内容默认不进入首页、数据源页和案例页：

- release gate、测试数量、migration、commit SHA；
- storage/read handoff、semantic contract、backlog 等阶段性工程判断；
- SourceDefinition、AcquisitionRun、EvidenceRef、package path、数据库表和 resolver ID；
- Wiki / local design cache 中形成决策时的讨论语言。

这些内容可以继续存在于 Technical Design、Wiki 与工程构建记录中。public surface 只有在用户理解功能确实需要时才引用技术术语。

首页状态卡改为产品覆盖视图：

    来源类别       8
    来源条目       99
    固定来源       63
    真实案例       8
    当前重点       调查状态 / 自动取证 / 情报问答

来源目录对外只展示：来源 / 负责事实 / 处理路径 / 接入方式。内部 source_id 与 resolver ownership 不显示；固定接入、部分覆盖、按事件解析足以表达用户可理解的状态。

### 数据流样例：ownership 是“系统如何处理这类情报”

样例页只使用真实公开对象和真实事件。当前为 **8 个真实案例**；fixture、文档保留 IP、虚构 CVE 和仅用于测试的固定文本全部留在 repo/tests，不进入 public surface。

样例详情只回答：

    来源 / 输入
    → 系统如何处理
    → 形成什么对象或结果
    → 哪些边界和异常需要保留

模块 owner、storage、内部类名、JSON payload 不进入公开案例 renderer。

2026 年 7 月 OpenAI × Hugging Face 事件作为贯穿案例，直接展示：持续监测 → 证据与规范化 → 富化与关联 → 调查上下文 → Agent 调查 → 研判分析 / 问答 → 持续更新。案例同时覆盖厂商公告、安全社区、技术博客、GitHub、漏洞库、独立调查，以及 CVE / CVSS / CWE、版本、PoC / 技术复现、修复对象、互联网资产 / 基础设施和研究报告等富化维度。事件与 CVE 的关系只按来源能够支持的粒度表达，不为了“覆盖维度”强行挂接。

### Public website review checklist

这轮网站迭代形成的标准以后默认作为 hard rule。目标不是“把最新工程状态搬上 Web”，而是把真实系统能力翻译成人类能快速理解的产品体验。

**内容 ownership**

- 每个页面先回答访客问题。首页回答“这是做什么的”；来源页回答“数据从哪里来、如何处理”；案例页回答“系统如何处理一类真实情报”；Technical Design 再回答“底层如何实现”。
- 案例的 ownership 是展示系统行为，不是验证实现、投影架构、证明 benchmark 或复述内部设计过程。
- Public surface 默认采用：来源 / 输入 → 系统处理 → 输出结果 → 边界与异常。需要展示完整系统能力时，再扩展到：监测 → 证据与规范化 → 富化与关联 → 调查上下文 → Agent 调查 → 研判 / 问答 → 持续更新。
- 内部复杂度留在 Technical Design / Wiki / tests。不要把 chat、设计 cache、验收记录直接翻译成网页文案。

**真实数据与案例**

- 数据源已经接通时，优先实际调用现有 adapter 获取真实对象；不要手写一个看起来“像真实数据”的 demo。
- Website 样例只使用真实公开对象 / 真实事件。fixture、保留地址、虚构 CVE、固定测试文本全部留在 repo/tests。
- 不能为了覆盖 CVE、PoC、资产、论文等评分维度而强行建立事实关系。关系强度必须与来源证据一致；不确定就保持未知，或只表达“相关披露”。
- 空结果也是数据。例如 KEV 当前未收录某 CVE，只表示当前目录状态，不能改写成“没有现实利用”。
- 主案例优先选择影响面足够大的真实对象，使一个案例能够覆盖监测、富化、调查和问答，而不是把每个能力拆成互不相干的小 demo。

**Public copy**

- 禁止把内部阶段词当产品语言，例如 semantic contract、storage/read handoff、backlog、runtime owner、closed-set、Technical Review。
- 禁止把内部对象名直接暴露给普通访客，例如 SourceDefinition、AcquisitionRun、EvidenceRef、package path、数据库表、resolver ID、JSON payload。
- 中文页避免无意义中英混杂。品牌、标准标识、CVE、CVSS、CWE、GitHub 等专有名词保留；能用正常中文描述的工程词不要留英文。
- 少写作者自我说明和防御性口径，例如“网站不把……”“这里仅展示……”“归因口径……”“不冒充线上实采……”。事实边界应通过来源、结构和措辞本身表达。
- 不把 release gate、测试数量、migration、commit SHA 当作首页价值。公开首页优先展示来源覆盖、真实案例、能力和实际产出。
- 高信息密度来自真实信息和清晰结构，不来自术语堆砌。

**案例设计**

- 一个好案例至少要让访客看到：它从哪些来源进入、系统识别了哪些对象、补充了哪些富化维度、形成了什么结果、还缺什么证据。
- 安全事件主案例应尽可能同时覆盖：
  - 监测：厂商公告、受影响项目、安全社区、博客、GitHub、漏洞库、独立调查；
  - 富化：CVE、CVSS、CWE、产品 / 版本、利用状态、PoC / 技术复现、修复对象、互联网资产 / 基础设施、研究材料、事件时间线；
  - 调查与问答：已确认事实、来源差异、未知项、证据缺口、Agent 补证、攻击链、影响范围、修复进展、引用和复杂安全问答。
- Source role 必须保留：厂商、受影响方、独立研究、安全媒体、代码仓库承担的事实责任不同，不能在 UI 中被压成一个没有出处的“大总结”。

**UI review**

- 每次较大页面改动必须做真实浏览器渲染检查，不只看 HTML/CSS 和 validator。
- 特别检查：整块链接是否退化成浏览器默认样式、tag 是否被错误布局成一行一个、sticky / hash 是否遮挡目标、移动端是否溢出、CSS/JS 缓存是否导致线上继续使用旧资源。
- 新增复杂信息时，优先做矩阵、流程、rail、table 等清晰结构；不要继续加解释性段落。
- 如果“代码正确但截图难看”，按 UI bug 处理，不把它合理化成内容太复杂。

最后一个判断标准：**访客不需要理解我们的内部开发过程，也应该能仅凭网站回答“SecFusionAgent 从哪里拿情报、怎么处理、最后能给我什么”。**
