window.SECFUSION_EXAMPLES = [
  {
    "id": "huggingface-agent-intrusion",
    "path": "incident_signal",
    "featured": true,
    "sampleKind": "Real security incident",
    "title": "OpenAI × Hugging Face · 2026 autonomous agent intrusion",
    "status": "Multi-source incident tracking",
    "summary": "This case shows how a security incident is discovered and progressively completed through the existing source system: fixed monitoring sources provide early material, first-party incident reports confirm scope and timeline, GitHub follow-up adds remediation, and all material is correlated into one incident record.",
    "identity": [
      "incident:openai-huggingface-2026-07",
      "Hugging Face Dataset Server",
      "OpenAI ExploitGym evaluation"
    ],
    "sourceFacts": [
      [
        "Fixed monitoring",
        "OpenAI Research / Security / System Cards are fixed monitoring sources for continuous vendor security and research updates."
      ],
      [
        "Incident signals",
        "BleepingComputer and SecurityWeek are integrated incident-signal sources for discovery and follow-up."
      ],
      [
        "First-party confirmation",
        "Affected-project / vendor Security Blog, Status Page and Incident Report are resolved per case through incident_primary_source_resolver."
      ],
      [
        "Development follow-up",
        "GitHub Advisory / Issue / PR / Release / Commit are resolved through github_incident_followup_resolver for remediation and technical response."
      ]
    ],
    "checks": [
      "Republication of one upstream story must not count as independent confirmation; first-party and secondary sources remain distinct.",
      "OpenAI and Hugging Face own different facts, so source role and revision must remain attached to each claim.",
      "GitHub remediation objects are linked through explicit references rather than semantic similarity.",
      "Later postmortems, patches and scope changes append to the original incident instead of creating a new news item."
    ],
    "links": [
      [
        "OpenAI postmortem",
        "https://openai.com/index/hugging-face-incident-and-the-road-ahead/"
      ],
      [
        "OpenAI Technical Report",
        "https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf"
      ],
      [
        "Hugging Face technical timeline",
        "https://huggingface.co/blog/agent-intrusion-technical-timeline"
      ]
    ],
    "pathLabel": "Incident processing",
    "flowSummary": "Fixed monitoring sources discover relevant material; first-party incident reports add scope and technical timeline; GitHub follow-up adds remediation; all evidence is correlated into one incident and continuously updated.",
    "stages": [
      {
        "id": "discover",
        "title": "Discover incident material",
        "description": "Identify OpenAI / Hugging Face incident material through fixed monitoring and security-news sources.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "OpenAI Research / Security / System Cards plus relevant entries from general security-news sources.",
        "process": "Use organization, time, product and incident anchors while preserving source and publication time.",
        "output": "Incident signals with source context.",
        "failure": "Temporary failure of one source affects only that source and is not treated as evidence that the incident does not exist.",
        "payload": {},
        "note": ""
      },
      {
        "id": "primary",
        "title": "Add first-party confirmation",
        "description": "Resolve affected-project and vendor incident reports after the event is discovered.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "OpenAI official postmortem and Hugging Face incident / technical timeline material.",
        "process": "Preserve concrete revisions, publication time and source text while keeping each organization’s fact ownership separate.",
        "output": "First-party evidence for scope, timeline, technical details and response.",
        "failure": "Later edits create new revisions instead of overwriting earlier material.",
        "payload": {},
        "note": ""
      },
      {
        "id": "correlate",
        "title": "Correlate one incident",
        "description": "Link vendor, affected-project and security-news material to the same security incident.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Multi-source signals and first-party evidence.",
        "process": "Use organization, time, affected systems and technical anchors while collapsing republications that share one upstream source.",
        "output": "One incident record with an independent-source list.",
        "failure": "Insufficient evidence or conflicting timelines remain unresolved instead of being forcibly merged.",
        "payload": {},
        "note": ""
      },
      {
        "id": "timeline",
        "title": "Build attack and response timeline",
        "description": "Organize attack actions, detection, containment and recovery across source timelines.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "OpenAI and Hugging Face public timelines and later statements.",
        "process": "Keep source and citation on every timeline point so disagreements remain traceable.",
        "output": "An append-only incident timeline.",
        "failure": "Conflicting times are retained side by side rather than overwritten into an unsourced synthetic time.",
        "payload": {},
        "note": ""
      },
      {
        "id": "github",
        "title": "Link GitHub remediation objects",
        "description": "Follow public PRs, commits, releases or advisories for affected components such as Dataset Viewer.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "GitHub remediation objects explicitly tied to the incident.",
        "process": "Connect incident, component, remediation PR / commit and release through explicit references.",
        "output": "Traceable incident-to-development remediation relations.",
        "failure": "Without an explicit reference, similar code changes are not labeled as incident fixes.",
        "payload": {},
        "note": ""
      },
      {
        "id": "current",
        "title": "Publish current incident state",
        "description": "Combine the latest first-party evidence, timeline and remediation relations into the current incident view.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Incident sources, timeline, technical objects and remediation updates.",
        "process": "Separate confirmed facts, source differences and unresolved questions.",
        "output": "Current summary, impact scope, key technical milestones, remediation progress and citations.",
        "failure": "New evidence updates current state while preserving historical revisions.",
        "payload": {},
        "note": ""
      }
    ]
  },
  {
    "id": "vllm-cve",
    "path": "hot_window",
    "title": "CVE-2026-48746 · vLLM OpenAI API auth bypass",
    "status": "Multi-source vulnerability record",
    "summary": "CVE-2026-48746 is a real high-severity vLLM vulnerability. The system discovers it from vulnerability sources, then uses OSV, GitHub Advisory and the repository to add affected versions, remediation and the repair PR while keeping every source separate.",
    "identity": [
      "CVE-2026-48746",
      "GHSA-94f4-hr76-p5j6",
      "pkg:pypi/vllm"
    ],
    "sourceFacts": [
      [
        "GitHub Advisory (live query)",
        "GHSA-94f4-hr76-p5j6, Critical; pip package vllm is affected for >= 0.3.0 and < 0.22.0, with first patched version 0.22.0; CWE-444 and CWE-501."
      ],
      [
        "OSV (live query)",
        "CVE-2026-48746 aliases GHSA-94f4-hr76-p5j6 and PYSEC-2026-226; OSV reports Git introduced commit 1af090b57d0e… and fixed commit 0b3ba88f1659… plus the affected version history."
      ],
      [
        "CISA KEV (live query)",
        "As of the 2026-09-26 query, CISA KEV returns no matching record. This means the current KEV catalog does not list the CVE; it does not prove absence of exploitation."
      ],
      [
        "vLLM repository",
        "The GitHub Advisory explicitly references vllm-project/vllm PR #43426, providing an explicit remediation relation."
      ]
    ],
    "checks": [
      "CVE, GHSA, PYSEC, PyPI package and GitHub repository identities should converge on one vulnerability record.",
      "OSV and GitHub Advisory both contribute version and remediation facts while keeping their source context.",
      "Absence from CISA KEV represents current catalog state rather than a negative exploitation claim.",
      "The repair PR relation requires an explicit advisory reference rather than text similarity."
    ],
    "links": [
      [
        "GitHub Advisory",
        "https://github.com/advisories/GHSA-94f4-hr76-p5j6"
      ],
      [
        "OSV",
        "https://osv.dev/vulnerability/GHSA-94f4-hr76-p5j6"
      ],
      [
        "NVD",
        "https://nvd.nist.gov/vuln/detail/CVE-2026-48746"
      ],
      [
        "vLLM PR #43426",
        "https://github.com/vllm-project/vllm/pull/43426"
      ]
    ],
    "stages": [
      {
        "id": "discover",
        "title": "Discover vulnerability",
        "description": "Detect a new or changed CVE-2026-48746 record from routine vulnerability monitoring.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "CVE-2026-48746 from NVD and related vulnerability sources.",
        "process": "Record CVE identity, source, update time and original URL.",
        "output": "A vulnerability record ready for enrichment.",
        "failure": "Temporary source failure preserves existing state and is retried later.",
        "payload": {},
        "note": ""
      },
      {
        "id": "preserve",
        "title": "Preserve source evidence",
        "description": "Save the concrete source revision so later fields can resolve back to original material.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "The current vulnerability-source record.",
        "process": "Preserve raw content, source revision and observation time.",
        "output": "Traceable vulnerability evidence.",
        "failure": "Later updates append new revisions instead of overwriting history.",
        "payload": {},
        "note": ""
      },
      {
        "id": "enrich",
        "title": "Query additional vulnerability sources",
        "description": "Query OSV, GitHub Advisory and CISA KEV for the same CVE.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "CVE-2026-48746.",
        "process": "OSV adds aliases, Git history and version ranges; GitHub Advisory adds severity, CWE, affected versions and remediation references; CISA KEV adds current catalog membership.",
        "output": "Affected range >=0.3.0,<0.22.0, patched 0.22.0, GHSA / PYSEC identifiers and CWE-444 / CWE-501.",
        "failure": "No current result from one source remains “no current result” rather than becoming a negative fact.",
        "payload": {},
        "note": ""
      },
      {
        "id": "repair",
        "title": "Link repair code",
        "description": "Use the explicit advisory reference to connect the vulnerability to vLLM PR #43426.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "The PR #43426 reference in the GitHub Advisory.",
        "process": "Read the PR, related commits and release information while preserving the explicit reference.",
        "output": "CVE-2026-48746 → PR #43426 → patched release 0.22.0.",
        "failure": "Without an explicit reference, code or title similarity does not create a repair relation.",
        "payload": {},
        "note": ""
      },
      {
        "id": "current",
        "title": "Publish current vulnerability record",
        "description": "Combine current multi-source results into the read view.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Identity, affected range, severity, remediation and source records.",
        "process": "Retain source differences while presenting current usable information.",
        "output": "Summary, affected versions, patched version, advisories and repair code.",
        "failure": "New source revisions update current state while history remains available.",
        "payload": {},
        "note": ""
      }
    ],
    "pathLabel": "Vulnerability processing",
    "flowSummary": "Discover vulnerability → preserve source revision → query additional sources → link repair PR → publish current record.",
    "sampleKind": "Real vulnerability case"
  },
  {
    "id": "vllm-pr",
    "path": "selective_index",
    "title": "vllm-project/vllm · PR #43426",
    "status": "Real remediation object",
    "summary": "PR #43426 is the real remediation PR for CVE-2026-48746. The system keeps repository, PR, commit and release as separate development objects and links them to the vulnerability only through explicit advisory references.",
    "identity": [
      "repo:vllm-project/vllm",
      "pull_request:43426",
      "GHSA-94f4-hr76-p5j6"
    ],
    "sourceFacts": [
      [
        "Repository",
        "vllm-project/vllm is in the managed target-repository registry."
      ],
      [
        "Repair PR",
        "PR #43426 was merged on 2026-05-22 and explicitly references GHSA-94f4-hr76-p5j6."
      ],
      [
        "Processing boundary",
        "The public PR illustrates development-object relations; whether it has already been collected depends on the current source record."
      ]
    ],
    "checks": [
      "PR, Commit and Release use stable GitHub identifiers rather than title text.",
      "The vulnerability-to-PR relation comes from an explicit advisory reference.",
      "Later releases append to the development history instead of overwriting it."
    ],
    "links": [
      [
        "vLLM repository",
        "https://github.com/vllm-project/vllm"
      ],
      [
        "vLLM PR #43426",
        "https://github.com/vllm-project/vllm/pull/43426"
      ],
      [
        "vLLM Security Advisory",
        "https://github.com/vllm-project/vllm/security/advisories/GHSA-94f4-hr76-p5j6"
      ]
    ],
    "stages": [
      {
        "id": "reference",
        "title": "Find remediation reference",
        "description": "Identify the explicit link to vLLM PR #43426 from the vulnerability advisory.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "The GitHub PR reference in GHSA-94f4-hr76-p5j6.",
        "process": "Confirm repository, PR number and source of the reference.",
        "output": "A remediation PR to follow.",
        "failure": "Vague text without an explicit development-object link does not create a relation.",
        "payload": {},
        "note": ""
      },
      {
        "id": "fetch",
        "title": "Read development objects",
        "description": "Read the PR, related commits and repository information.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "vllm-project/vllm PR #43426.",
        "process": "Preserve PR number, status, commit identifiers and repository identity.",
        "output": "Queryable PR and Commit objects.",
        "failure": "Temporary unavailability keeps the existing reference for later retry.",
        "payload": {},
        "note": ""
      },
      {
        "id": "relate",
        "title": "Connect vulnerability and repair",
        "description": "Use advisory evidence to connect the vulnerability to PR / Commit objects.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "The vulnerability advisory and GitHub development objects.",
        "process": "Create only relations directly supported by source evidence.",
        "output": "The remediation relation between CVE-2026-48746 and PR #43426.",
        "failure": "Code or title similarity alone is not enough.",
        "payload": {},
        "note": ""
      },
      {
        "id": "release",
        "title": "Track patched release",
        "description": "Follow which release contains the remediation commit.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "The remediation commit and later Releases.",
        "process": "Connect Commit and Release while preserving release time.",
        "output": "A vulnerability → PR → Commit → Release chain.",
        "failure": "If no release exists yet, keep the release unresolved.",
        "payload": {},
        "note": ""
      }
    ],
    "pathLabel": "Code remediation tracking",
    "flowSummary": "Find remediation reference → read PR and commits → establish explicit vulnerability-to-code relation → track the release containing the fix.",
    "sampleKind": "Real development-object case"
  },
  {
    "id": "skillsecurer",
    "path": "durable_managed",
    "title": "arXiv:2609.14079 · SkillSecurer",
    "status": "Real research paper",
    "summary": "SkillSecurer is a real public paper. The system preserves paper revisions and source text, turns the document into searchable passages, and allows later vulnerability or incident investigations to cite exact paper content.",
    "identity": [
      "arXiv:2609.14079",
      "ResearchWork",
      "DocumentRevision"
    ],
    "sourceFacts": [
      [
        "Title",
        "SkillSecurer: Detecting and Patching Prompt-Injection Vulnerabilities in AI Agent Skills"
      ],
      [
        "Authors",
        "Donato Mecca, Alberto Verna, Youness Bouchari, Nikhil Jha, Marco Mellia"
      ],
      [
        "Evidence semantics",
        "Experimental conclusions remain paper-backed candidates rather than automatically confirmed system facts"
      ]
    ],
    "checks": [
      "New paper revisions append instead of overwriting older PDFs.",
      "Research findings remain linked to exact pages or text spans.",
      "Model summaries without source support do not become confirmed facts."
    ],
    "links": [
      [
        "arXiv",
        "https://arxiv.org/abs/2609.14079"
      ]
    ],
    "stages": [
      {
        "id": "discover",
        "title": "Discover paper",
        "description": "Discover the public SkillSecurer paper record.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Paper title, authors, public page and revision information.",
        "process": "Confirm paper identity and formal public link.",
        "output": "Research material ready for archiving.",
        "failure": "Republished copies do not become separate papers.",
        "payload": {},
        "note": ""
      },
      {
        "id": "preserve",
        "title": "Preserve paper revision",
        "description": "Save the PDF or formal source text with its revision and publication time.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "The paper source.",
        "process": "Preserve the original file, source URL and revision metadata.",
        "output": "A traceable paper revision.",
        "failure": "New revisions append instead of overwriting older ones.",
        "payload": {},
        "note": ""
      },
      {
        "id": "parse",
        "title": "Parse paper text",
        "description": "Split the paper by section and page while retaining source locations.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "The preserved PDF / source text.",
        "process": "Extract title, abstract, sections and passages.",
        "output": "Searchable text with page and section locations.",
        "failure": "Pages that fail parsing keep the original file for later retry.",
        "payload": {},
        "note": ""
      },
      {
        "id": "index",
        "title": "Build research retrieval",
        "description": "Build full-text retrieval and optional semantic retrieval over the paper.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Source-located paper passages.",
        "process": "Index passages while retaining their exact paper locations.",
        "output": "Research material searchable by vulnerability, attack and defense topics.",
        "failure": "Full-text retrieval remains available if semantic retrieval is unavailable.",
        "payload": {},
        "note": ""
      },
      {
        "id": "use",
        "title": "Use in investigation",
        "description": "Return exact paper passages when a vulnerability or incident needs research evidence.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "An investigation question and matching paper passages.",
        "process": "Use only content that resolves back to the paper.",
        "output": "Research evidence with paper citations.",
        "failure": "Model summaries without source location stay unconfirmed.",
        "payload": {},
        "note": ""
      }
    ],
    "pathLabel": "Research material processing",
    "flowSummary": "Discover paper → preserve source revision → parse document → build retrieval → cite exact passages in investigation.",
    "sampleKind": "Real research case"
  },
  {
    "id": "nist-ai-rmf",
    "path": "durable_managed",
    "sampleKind": "Real normative document",
    "title": "NIST AI Risk Management Framework",
    "status": "Official normative source · page fetched through the live source adapter",
    "summary": "The existing NIST source adapter successfully discovered and fetched the official AI Risk Management Framework page. The current NIST page describes AI RMF as intended for voluntary use to help organizations incorporate trustworthiness considerations into the design, development, use and evaluation of AI products, services and systems.",
    "identity": [
      "NIST AI Risk Management Framework",
      "https://www.nist.gov/itl/ai-risk-management-framework"
    ],
    "sourceFacts": [
      [
        "Official page",
        "The NIST AI RMF page is published on nist.gov and was successfully discovered and fetched by the configured source adapter."
      ],
      [
        "Framework position",
        "The page states that AI RMF is intended for voluntary use and supports trustworthiness considerations across AI products, services and systems."
      ],
      [
        "Release date",
        "The official page states that the Framework was released on January 26, 2023 and developed through an open, transparent, collaborative process."
      ],
      [
        "Current fetched revision",
        "The 2026-09-26 live fetch returned text/html with Last-Modified: Sat, 26 Sep 2026 10:01:06 GMT."
      ]
    ],
    "checks": [
      "Later changes to the official page should create a new revision while preserving historical content.",
      "Framework statements and guidance retain exact source location so interpretive text is not turned into mandatory obligations.",
      "Retrieval and structured extraction support later questions without changing NIST source authority."
    ],
    "links": [
      [
        "NIST AI Risk Management Framework",
        "https://www.nist.gov/itl/ai-risk-management-framework"
      ]
    ],
    "pathLabel": "Normative document processing",
    "flowSummary": "The system discovers the AI RMF page from NIST’s official index, preserves the concrete page revision and text, then builds retrieval and structured requirements for later risk and compliance questions.",
    "stages": [
      {
        "id": "discover",
        "title": "Discover official page",
        "description": "Discover the AI Risk Management Framework page from NIST’s official AI index.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "https://www.nist.gov/artificial-intelligence official index.",
        "process": "Accept only configured formal links under nist.gov.",
        "output": "The official AI RMF page URL.",
        "failure": "Index changes or temporary unavailability are source errors; search results do not replace the official page.",
        "payload": {},
        "note": ""
      },
      {
        "id": "fetch",
        "title": "Preserve official page revision",
        "description": "Fetch the AI RMF page and preserve the current content and revision metadata.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "https://www.nist.gov/itl/ai-risk-management-framework",
        "process": "Store page text, final URL, content hash and HTTP revision metadata.",
        "output": "A traceable NIST AI RMF page revision.",
        "failure": "Later page updates create new revisions instead of overwriting earlier content.",
        "payload": {},
        "note": ""
      },
      {
        "id": "parse",
        "title": "Parse document structure",
        "description": "Extract framework position, release information, related resources and content paragraphs from the official page.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "The preserved NIST AI RMF page.",
        "process": "Retain source locations while removing navigation and script noise.",
        "output": "Searchable normative text.",
        "failure": "Content that cannot be resolved to source text is not added to the structured result.",
        "payload": {},
        "note": ""
      },
      {
        "id": "index",
        "title": "Build normative retrieval",
        "description": "Build full-text retrieval over the normative text and optional semantic retrieval when embeddings are configured.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Source-located normative text.",
        "process": "Chunk by document structure and index the resulting text.",
        "output": "Queryable material for governance, risk and trustworthiness topics.",
        "failure": "Without embeddings, full-text retrieval and direct source access remain available.",
        "payload": {},
        "note": ""
      },
      {
        "id": "requirements",
        "title": "Organize normative requirements",
        "description": "Organize framework position, subject, action and applicability from source text while retaining citations.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Retrieved NIST AI RMF source passages.",
        "process": "Only source-resolved statements enter structured results, and voluntary guidance remains distinct from mandatory regulation.",
        "output": "Structured requirements with source citations.",
        "failure": "Model interpretation cannot become a mandatory requirement without source support.",
        "payload": {},
        "note": ""
      }
    ]
  },
  {
    "id": "bitget-incident",
    "path": "incident_signal",
    "title": "Bitget hot-wallet security incident · 2026-09-25",
    "status": "Real security incident",
    "summary": "The Bitget case shows how event intelligence moves from security-news and on-chain signals into one incident, then gains first-party confirmation, timeline structure and continuing response updates.",
    "identity": [
      "Bitget notice 12560603896024",
      "0x770b10b273fC44Fe9197D6bF20F145c2e98463Ee",
      "upstream:Lookonchain"
    ],
    "sourceFacts": [
      [
        "BlockBeats / Lookonchain",
        "67,982 ETH / about $183M; BlockBeats explicitly attributes the claim to Lookonchain, so the two are not independent corroboration"
      ],
      [
        "Bitget official",
        "Detected abnormal transfers at 18:31 UTC; about $351.6M affected; cold wallets unaffected; withdrawals paused"
      ],
      [
        "Processing status",
        "BlockBeats and Lookonchain can enter incident processing directly; affected-project or vendor first-party material is added when the event is investigated."
      ]
    ],
    "checks": [
      "Reprints must collapse through upstream_source; BlockBeats + Lookonchain are not two independent sources.",
      "Strong anchors such as address / advisory_id drive correlation; approximate amount alone must not merge incidents.",
      "Bitget as a primary source can trigger promotion without automatically confirming Lookonchain’s 67,982 ETH claim.",
      "Release acceptance checks source ownership, lifecycle and evidence semantics; live reachability, anti-bot behavior, rate limits and credentials are tracked in a separate manual snapshot."
    ],
    "links": [
      [
        "BlockBeats Newsflash",
        "https://www.theblockbeats.info/newsflash/"
      ],
      [
        "Lookonchain",
        "https://lookonchain.com/feeds/74094"
      ],
      [
        "Bitget official notice",
        "https://www.bitget.com/support/articles/12560603896024"
      ]
    ],
    "stages": [
      {
        "id": "signal",
        "title": "Discover incident signal",
        "description": "Find Bitget-related anomalies from security-news and on-chain sources.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Sources such as BlockBeats and Lookonchain.",
        "process": "Record event time, organization, original URL and upstream source.",
        "output": "An incident signal awaiting confirmation.",
        "failure": "Republication of the same upstream story does not count as independent confirmation.",
        "payload": {},
        "note": ""
      },
      {
        "id": "primary",
        "title": "Add first-party material",
        "description": "Look for project statements, status pages or incident reports.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "First-party project or vendor material related to the incident.",
        "process": "Preserve concrete revisions and keep project statements separate from external observations.",
        "output": "First-party evidence for scope, timing and response.",
        "failure": "Without first-party material, the state remains unconfirmed rather than being replaced by secondary reporting.",
        "payload": {},
        "note": ""
      },
      {
        "id": "correlate",
        "title": "Correlate one incident",
        "description": "Decide whether different sources describe the same event and collapse republications that share one upstream source.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Multiple event signals and first-party material.",
        "process": "Compare organization, time, assets, transactions and technical anchors.",
        "output": "One incident record with independent-source list.",
        "failure": "Conflicting facts remain source-specific.",
        "payload": {},
        "note": ""
      },
      {
        "id": "timeline",
        "title": "Build incident timeline",
        "description": "Organize discovery, impact, response and recovery by event time.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Confirmed incident material.",
        "process": "Retain the supporting source for each timeline point.",
        "output": "An append-only incident timeline.",
        "failure": "Conflicting times remain visible rather than being overwritten.",
        "payload": {},
        "note": ""
      },
      {
        "id": "followup",
        "title": "Track later updates",
        "description": "Continue collecting follow-up statements, recovery progress and new independent evidence.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Later incident updates.",
        "process": "Attach new material to the original incident.",
        "output": "Current incident status plus history.",
        "failure": "No material update means no duplicate incident.",
        "payload": {},
        "note": ""
      }
    ],
    "pathLabel": "Incident processing",
    "flowSummary": "Discover event signal → add first-party confirmation → merge independent sources → build timeline → follow later response.",
    "sampleKind": "Real security incident"
  }
];
