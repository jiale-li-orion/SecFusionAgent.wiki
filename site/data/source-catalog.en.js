window.SOURCE_CATALOG = {
  columnLabels: ["Source", "Evidence role", "Processing", "Integration"],
  countLabel: "items",
  statusLabels: {
    implemented: "Implemented",
    planned: "Pending",
    probe: "Probe required",
    dynamic: "Discovered per case"
  },
  categories: [
    {
      id: "vulnerability",
      no: "01",
      title: "Vulnerability databases",
      summary: "Maintain vulnerability identity, severity, weakness, affected versions, remediation and known exploitation. External databases retain long-term records; SecFusionAgent keeps a time-sensitive working set and preserves revisions actually consumed by downstream work.",
      meta: [
        { label: "Fact ownership", value: "identity / severity / versions / exploitation" },
        { label: "Update pattern", value: "incremental + mutable records" },
        { label: "Retention", value: "hot working set + on-demand query + promotion" }
      ],
      groups: [
        {
          title: "Fixed sources",
          note: "Document 01 groups these sources as canonical vulnerability databases. They enrich the same vulnerability identity with different source-owned facts.",
          items: [
            { name: "CVE Program / cvelistV5", kind: "vulnerability identity", role: "CVE ID, CNA description, references and affected information; acts as the identity anchor.", path: "external query / delta", status: "planned", impl: "Fixed in 01; no source definition yet" },
            { name: "NVD", kind: "vulnerability enrichment", role: "CVSS, CWE, references, publication time and last-modified time.", path: "hot_window", status: "implemented", impl: "nvd-cves-2" },
            { name: "OSV", kind: "package & version", role: "Package, affected versions, references and modification time aligned with package ecosystems.", path: "time_bounded", status: "implemented", impl: "osv-vulnerabilities" },
            { name: "CISA KEV", kind: "real-world exploitation", role: "Known exploitation, date added, required actions and ransomware-use state.", path: "time_bounded", status: "implemented", impl: "cisa-kev" },
            { name: "CNNVD", kind: "China vulnerability system", role: "Domestic vulnerability identity, classification and advisory context.", path: "external query", status: "planned", impl: "Fixed in 01; no source definition yet" },
            { name: "CNVD", kind: "China vulnerability system", role: "Domestic vulnerability sharing, advisories and AI-sector vulnerability information.", path: "external query", status: "planned", impl: "Fixed in 01; no source definition yet" }
          ]
        }
      ],
      decision: {
        title: "Processing decision",
        text: "High-frequency vulnerability streams are not fully mirrored locally. Recently created, recently modified, frequently accessed and active-workflow objects occupy the Redis working set. Revisions used by investigation, QA, evaluation, durable relations or source-conflict handling are promoted to durable evidence."
      }
    },
    {
      id: "development",
      no: "02",
      title: "Code & development platforms",
      summary: "Build stable object and relation graphs around repositories, advisories, issues, PRs, commits, releases and packages. One GitHub provider can expose both vulnerability-enrichment streams and target-repository index streams.",
      meta: [
        { label: "Fact ownership", value: "development objects / fix boundary / release relations" },
        { label: "Update pattern", value: "stable identity + continuous mutation" },
        { label: "Retention", value: "selective structured index" }
      ],
      groups: [
        {
          title: "GitHub source streams",
          note: "The same platform enters different paths according to object semantics.",
          items: [
            { name: "GitHub Global Advisories", kind: "vulnerability enrichment stream", role: "GHSA, package, affected versions, severity, CWE and references.", path: "time_bounded", status: "implemented", impl: "github-global-advisories" },
            { name: "GitHub Target Repositories", kind: "development-object stream", role: "Repository identity, state, default branch and archive state, with later Issue / PR / Commit / Release graph expansion.", path: "selective_index", status: "implemented", impl: "github-target-repos" }
          ]
        },
        {
          title: "Core repositories",
          note: "Document 01 fixes these as Core; all eight are already present in github-target-repos.",
          items: [
            { name: "vllm-project/vllm", kind: "inference engine / server", role: "Resource exhaustion, input validation, deserialization, SSRF, cache, multimodal and distributed serving.", path: "selective_index", status: "implemented", impl: "github-target-repos" },
            { name: "sgl-project/sglang", kind: "LLM/VLM serving framework", role: "API/control plane, deserialization, auth, cache, PD/KV and profiling.", path: "selective_index", status: "implemented", impl: "github-target-repos" },
            { name: "ggml-org/llama.cpp", kind: "native inference runtime", role: "Parser, memory safety, GGUF, RPC and model loading.", path: "selective_index", status: "implemented", impl: "github-target-repos" },
            { name: "ollama/ollama", kind: "local model runtime", role: "Model pull/create, SSRF, model artifacts and API exposure.", path: "selective_index", status: "implemented", impl: "github-target-repos" },
            { name: "BerriAI/litellm", kind: "LLM gateway / proxy", role: "Auth, SSRF, credentials, MCP, SQL injection, sandbox and command execution.", path: "selective_index", status: "implemented", impl: "github-target-repos" },
            { name: "huggingface/transformers", kind: "model loader / runtime interface", role: "Malicious model/config, remote code, checkpoints and path boundaries.", path: "selective_index", status: "implemented", impl: "github-target-repos" },
            { name: "triton-inference-server/server", kind: "production model server", role: "Backend/plugin, model repository, network API and native runtime.", path: "selective_index", status: "implemented", impl: "github-target-repos" },
            { name: "NVIDIA/TensorRT-LLM", kind: "optimized inference runtime", role: "Native runtime, containers, dependencies and distributed serving.", path: "selective_index", status: "implemented", impl: "github-target-repos" }
          ]
        },
        {
          title: "Extended repositories",
          note: "Document 01 fixes these as Extended; they are not yet present in the current source configuration.",
          items: [
            { name: "ray-project/ray", kind: "distributed runtime", role: "Deserialization, dashboard/auth and distributed control plane.", path: "selective_index", status: "planned", impl: "Not yet in github-target-repos" },
            { name: "bentoml/BentoML", kind: "packaging / serving / deployment", role: "Build pipeline, Dockerfile, archive, path and deserialization.", path: "selective_index", status: "planned", impl: "Not yet in github-target-repos" },
            { name: "LMCache/LMCache", kind: "KV cache layer", role: "Cache integrity, isolation, hashing and connectors.", path: "selective_index", status: "planned", impl: "Not yet in github-target-repos" },
            { name: "kvcache-ai/Mooncake", kind: "distributed KV / transfer", role: "Network transport, KV state, RDMA/disaggregation and dependencies.", path: "selective_index", status: "planned", impl: "Not yet in github-target-repos" },
            { name: "ai-dynamo/dynamo", kind: "datacenter distributed inference", role: "Routing, distributed execution, multimodal and control-plane behavior.", path: "selective_index", status: "planned", impl: "Not yet in github-target-repos" },
            { name: "kserve/kserve", kind: "Kubernetes inference control plane", role: "RBAC, admission, routing and deployment configuration.", path: "selective_index", status: "planned", impl: "Not yet in github-target-repos" },
            { name: "safetensors/safetensors", kind: "model artifact format", role: "Parser and model-format boundary.", path: "selective_index", status: "planned", impl: "Not yet in github-target-repos" }
          ]
        }
      ],
      decision: {
        title: "Processing decision",
        text: "Development objects retain stable IDs, versions and relations for deterministic questions such as which PR fixed an issue and which release contains a commit. Content and expensive objects are fetched when needed. Hugging Face TGI remains historical context and is not part of the current Core watchlist."
      }
    },
    {
      id: "academic",
      no: "03",
      title: "Academic research",
      summary: "Track attacks, defenses, evaluation methods, experiments and peer-reviewed evidence. Low-cost sources handle continuous discovery; large conference and journal spaces are searched on demand through agent_search, and candidate papers resolve back to formal paper pages, DOI or author projects.",
      meta: [
        { label: "Fact ownership", value: "methods / experiments / evaluations / peer review" },
        { label: "Discovery", value: "low-cost watch + investigation search + seasonal curation" },
        { label: "Retention", value: "paper revisions actually consumed + retrieval index" }
      ],
      groups: [
        {
          title: "Continuous discovery",
          note: "Continuous monitoring stays small and low-cost, providing high-recall discovery and revision tracking.",
          items: [
            { name: "arXiv", url: "https://arxiv.org/", kind: "preprint discovery", role: "Discover papers from cs.CR / cs.CL / cs.AI / cs.LG / cs.IR and keyword clusters; track revision IDs.", path: "durable_managed", status: "implemented", impl: "arxiv-ai-security" }
          ]
        },
        {
          title: "agent_search scholarly search",
          note: "Search candidate papers from an investigation question. This layer provides recall and does not own peer-review status or experimental claims.",
          items: [
            { name: "Crossref", url: "https://www.crossref.org/documentation/retrieve-metadata/rest-api/", kind: "structured scholarly search", role: "Search by title, DOI, publication and year; resolve DOI and formal publication metadata.", path: "agent_search", status: "probe", impl: "Lightweight probe returned structured results consistently in the current environment" },
            { name: "OpenAlex", url: "https://docs.openalex.org/", kind: "structured scholarly search", role: "Expand candidates by topic, author, venue, citation and open-access metadata.", path: "agent_search", status: "probe", impl: "Usable in the current environment; one connection timeout requires retry/cache" },
            { name: "OpenReview", url: "https://openreview.net/", kind: "submission & review search", role: "Resolve forum, submission state, acceptance and camera-ready status when accessible.", path: "agent_search", status: "probe", impl: "Current server environment triggers a challenge; access policy is later implementation work" },
            { name: "Semantic Scholar", url: "https://www.semanticscholar.org/product/api", kind: "paper & citation search", role: "Candidate-paper discovery, citation expansion and related-work search.", path: "agent_search", status: "probe", impl: "Unauthenticated probe is rate-limited; evaluate API-key use later" }
          ]
        },
        {
          title: "Formal publication resolution",
          note: "After a candidate is found, formal sources resolve title, authors, acceptance state, revision and DOI. These are not full-volume per-venue crawlers.",
          items: [
            { name: "USENIX Security proceedings", kind: "formal proceedings", role: "Formal security-paper version and author/conference metadata.", path: "publication_resolution", status: "dynamic", impl: "Resolve on demand after a candidate is found" },
            { name: "IEEE S&P / ACM CCS / NDSS", kind: "formal proceedings", role: "Formal publication state and version resolution for security research.", path: "publication_resolution", status: "dynamic", impl: "Resolve on demand after a candidate is found" },
            { name: "ACL Anthology", kind: "formal paper entry", role: "Formal versions, authors, venues and persistent links for NLP/LLM security papers.", path: "publication_resolution", status: "dynamic", impl: "Resolve on demand after a candidate is found" },
            { name: "ICLR / ICML / NeurIPS and other venue pages", kind: "formal proceedings", role: "Acceptance state and formal paper entry for model security, Agent, evaluation and data research.", path: "publication_resolution", status: "dynamic", impl: "Part of the agent_search space; no per-venue full mirror" }
          ]
        },
        {
          title: "Seasonal conference curation",
          note: "Compress thousands of accepted papers into topical navigation. Classification and summaries remain secondary material; paper facts resolve back to formal sources.",
          items: [
            { name: "ICLR2026-Guide-CN", url: "https://github.com/JenniferZhao0531/ICLR2026-Guide-CN", kind: "full-conference categorization", role: "Hierarchical categorization and Chinese guide over all ICLR 2026 accepted papers for high-recall seasonal navigation.", path: "discovery / curation", status: "dynamic", impl: "GitHub REST is currently readable reliably" },
            { name: "ICML / ICLR 2026 Agent Papers", url: "https://github.com/jiaxianyan/icml-iclr-2026-agent-papers", kind: "topic-focused curation", role: "Filters Agent-related papers from accepted-paper lists and maintains topical buckets and paper indexes.", path: "discovery / curation", status: "dynamic", impl: "GitHub REST is currently readable reliably" }
          ]
        }
      ],
      decision: {
        title: "Processing decision",
        text: "Academic search is not implemented as one continuous crawler per venue or journal. M1 keeps low-cost discovery; M4/M5 search the broader paper space through agent_search; seasonal curation narrows the candidate set; paper revisions actually used by investigation, QA or evaluation then enter durable evidence. Anti-bot challenges, rate limits, API keys and browser fallback are later provider-implementation concerns."
      }
    },
    {
      id: "vendor",
      no: "04",
      title: "Vendor technical material & project advisories",
      summary: "Often the earliest source for product impact, patches, mitigations, production failures and system capability boundaries. First-party status stays attached to the evidence; cross-product validity still requires external reproduction.",
      meta: [
        { label: "Fact ownership", value: "product impact / remediation / system capability / first-party incidents" },
        { label: "Update pattern", value: "official indexes, blogs, cards and incident updates" },
        { label: "Retention", value: "managed content + versioned evidence" }
      ],
      groups: [
        {
          title: "Frontier labs",
          note: "Document 04 fixes these as regular M1 monitoring sources and prefers first-party pages over search-engine rediscovery.",
          items: [
            { name: "OpenAI Research / Security / System Cards", kind: "frontier lab", role: "Frontier capability, prompt injection, agent control and model/system evaluation.", path: "durable_managed", status: "planned", impl: "Fixed in 04; no source definition yet" },
            { name: "Anthropic Research / News / System Cards", kind: "frontier lab", role: "Agent autonomy, prompt injection, supervision, system cards and deployment constraints.", path: "durable_managed", status: "planned", impl: "Fixed in 04" },
            { name: "Google DeepMind Responsibility & Safety", kind: "frontier lab", role: "Frontier capability, responsibility and safety research.", path: "durable_managed", status: "planned", impl: "Fixed in 04" },
            { name: "Meta AI safety/security", kind: "frontier lab", role: "Model and system security research.", path: "durable_managed", status: "planned", impl: "Fixed in 04" },
            { name: "ByteDance Seed Publications / Tech Blog / Model Cards", kind: "China frontier lab", role: "Agent, coding, GUI, model/data, long-horizon evaluation and technical reports.", path: "durable_managed", status: "planned", impl: "Fixed in 04" }
          ]
        },
        {
          title: "Platform & infrastructure vendors",
          note: "Focus on agent frameworks, MCP, identity, sandboxing, networking and runtime controls.",
          items: [
            { name: "Microsoft Security Blog · AI and agents", kind: "platform security", role: "Agent-framework CVEs, identity, MCP, runtime and security design.", path: "durable_managed", status: "planned", impl: "Fixed in 04" },
            { name: "NVIDIA Technical Blog · Security for AI / AI Red Team", kind: "AI infrastructure", role: "AI red teaming, runtime security, isolation and platform controls.", path: "durable_managed", status: "planned", impl: "Fixed in 04" },
            { name: "AWS Security Bulletins", kind: "cloud security bulletin", role: "Security advisories, platform impact and remediation.", path: "durable_managed", status: "planned", impl: "Fixed in 04" },
            { name: "Vendor PSIRT / Security Bulletin", kind: "first-party source family", role: "Product versions, patches, workarounds and impact statements.", path: "durable_managed", status: "dynamic", impl: "Added to the source registry per product/event" }
          ]
        }
      ],
      decision: {
        title: "Processing decision",
        text: "Vendor articles, system cards and incident reports retain first-party status. Technical claims and experiments can become Insight Candidates, while product marketing does not. Incident material can simultaneously serve as a primary source in Incident Watch."
      }
    },
    {
      id: "independent",
      no: "05",
      title: "Independent security research & community",
      summary: "Provide external reproduction, PoCs, attack paths, telemetry and cross-product research. They validate vendor claims and often expose new attack surfaces before formal publication.",
      meta: [
        { label: "Fact ownership", value: "independent reproduction / PoC / attack path / telemetry" },
        { label: "Update pattern", value: "disclosure, follow-up, vendor response, remediation" },
        { label: "Retention", value: "managed content; incident material may enter Incident Watch" }
      ],
      groups: [
        {
          title: "Independent research",
          note: "The initial Independent security research portfolio fixed in document 04.",
          items: [
            { name: "Trail of Bits", kind: "independent research", role: "Agent, tool, software-supply-chain and systems-security research.", path: "durable_managed", status: "planned", impl: "Fixed in 04" },
            { name: "Wiz Research", kind: "cloud & AI infrastructure", role: "MCP, prompt injection, AI-infrastructure exploits and cross-product research.", path: "durable_managed", status: "planned", impl: "Fixed in 04" },
            { name: "HiddenLayer Research", kind: "AI / ML security", role: "Model, ML-system and AI-security vulnerability research.", path: "durable_managed", status: "planned", impl: "Fixed in 04" },
            { name: "Palo Alto Unit 42", kind: "threat research / IR", role: "Real-world attacks, incident response, supply chain and AI/identity research.", path: "durable_managed", status: "planned", impl: "Fixed in 04 / 05" },
            { name: "Cisco Talos", kind: "threat research", role: "Vulnerability exploitation, malware, campaigns and incident research.", path: "durable_managed", status: "planned", impl: "Fixed in 04 / 05" }
          ]
        },
        {
          title: "Community, coordinated disclosure & operational taxonomies",
          note: "Document 01 also fixes community disclosure and operational taxonomy sources; they carry different evidence roles.",
          items: [
            { name: "CERT/CC", kind: "coordinated disclosure / authority", role: "Multi-vendor vulnerabilities, coordinated disclosure, remediation guidance and alerts.", path: "durable_managed", status: "planned", impl: "Fixed in 01 / 05" },
            { name: "oss-security", kind: "open-source security community", role: "Vulnerability, patch and disclosure discussion among researchers, maintainers and distributions.", path: "durable_managed", status: "planned", impl: "Fixed in 01" },
            { name: "Seebug", kind: "vulnerability / PoC community", role: "PoCs, Chinese technical analysis and community vulnerability material.", path: "durable_managed", status: "planned", impl: "Fixed in 01" },
            { name: "OSCS", kind: "software-supply-chain community", role: "Package, supply-chain and poisoning intelligence.", path: "durable_managed", status: "planned", impl: "Fixed in 01" },
            { name: "Bug bounty disclosure", kind: "researcher disclosure", role: "Exploit conditions, vendor communication and remediation context.", path: "durable_managed", status: "dynamic", impl: "Discovered when public disclosure exists" },
            { name: "OWASP GenAI / Agentic", kind: "operational taxonomy", role: "Technique, failure-mode and control vocabulary mapping.", path: "durable_managed", status: "planned", impl: "Fixed in 04" },
            { name: "MITRE ATLAS", kind: "operational taxonomy", role: "AI attack techniques, tactics and control vocabulary mapping.", path: "durable_managed", status: "planned", impl: "Fixed in 04" }
          ]
        }
      ],
      decision: {
        title: "Processing decision",
        text: "Independent research can validate or contradict vendor claims. OWASP and MITRE ATLAS provide taxonomy vocabulary rather than direct proof of attack feasibility or defense effectiveness. Disclosure timelines and vendor responses remain separate observations."
      }
    },
    {
      id: "normative",
      no: "06",
      title: "Regulations, standards & governance",
      summary: "Normative knowledge tracks authoritative revisions, jurisdiction, binding status, applicability and supersession. Official source text is evidence; Requirement and Control are normalized objects.",
      meta: [
        { label: "Fact ownership", value: "regulatory status / clauses / requirements / controls / applicability" },
        { label: "Update pattern", value: "low-frequency authoritative publication + state changes" },
        { label: "Retention", value: "durable revisions + clause-level normative knowledge" }
      ],
      groups: [
        {
          title: "Initial source registry",
          note: "Document 03 fixes these authoritative publication sources.",
          items: [
            { name: "State Council / CAC", kind: "China regulation", role: "Regulations, measures and formal interpretations.", path: "durable_managed", status: "planned", impl: "Fixed in 03" },
            { name: "National Standard Information Public Service Platform / TC260", kind: "China standards", role: "National-standard state, standard plans and technical documents.", path: "durable_managed", status: "planned", impl: "Fixed in 03" },
            { name: "NIST / AIRC", kind: "US governance frameworks", role: "AI RMF, Generative AI Profile, Playbook and revision updates.", path: "durable_managed", status: "planned", impl: "Fixed in 03" },
            { name: "ISO/IEC JTC 1/SC 42 / ISO Catalogue", kind: "international standards", role: "Published, revision and withdrawn state for AI standards.", path: "durable_managed", status: "planned", impl: "Fixed in 03" },
            { name: "EUR-Lex / European Commission AI Office", kind: "EU regulation", role: "EU AI Act text, implementation timeline and official guidance.", path: "durable_managed", status: "planned", impl: "Fixed in 03" }
          ]
        },
        {
          title: "Fixed China profile documents",
          items: [
            { name: "Interim Measures for the Management of Generative AI Services", kind: "regulation", role: "Current generative-AI service management requirements.", path: "durable_managed", status: "planned", impl: "Official CAC source" },
            { name: "Measures for Labeling AI-Generated Synthetic Content", kind: "regulation", role: "Requirements for labeling AI-generated synthetic content.", path: "durable_managed", status: "planned", impl: "Official CAC source" },
            { name: "GB 45438-2025", kind: "national standard", role: "Fixed in the China profile.", path: "durable_managed", status: "planned", impl: "National standards platform" },
            { name: "GB/T 45654-2025", kind: "recommended national standard", role: "Fixed in the China profile.", path: "durable_managed", status: "planned", impl: "National standards platform" },
            { name: "GB/T 45652-2025", kind: "recommended national standard", role: "Fixed in the China profile.", path: "durable_managed", status: "planned", impl: "National standards platform" },
            { name: "GB/T 45674-2025", kind: "recommended national standard", role: "Fixed in the China profile.", path: "durable_managed", status: "planned", impl: "National standards platform" },
            { name: "National AI Industry Comprehensive Standardization System Construction Guide (2024)", kind: "standardization guide", role: "National AI standardization framework.", path: "durable_managed", status: "planned", impl: "Official MIIT source" }
          ]
        },
        {
          title: "Fixed international profile documents",
          items: [
            { name: "NIST AI RMF / Generative AI Profile", kind: "risk-management framework", role: "AI risk management and generative-AI risk profile.", path: "durable_managed", status: "planned", impl: "NIST / AIRC" },
            { name: "ISO/IEC 42001", kind: "AI management system", role: "AI management-system standard.", path: "durable_managed", status: "planned", impl: "ISO official catalogue" },
            { name: "ISO/IEC 23894", kind: "AI risk management", role: "AI risk-management guidance.", path: "durable_managed", status: "planned", impl: "ISO official catalogue" },
            { name: "ISO/IEC 42005", kind: "AI impact assessment", role: "AI-system impact-assessment standard.", path: "durable_managed", status: "planned", impl: "ISO official catalogue" },
            { name: "ISO/IEC 5259 series", kind: "data quality", role: "Data-quality standards for analytics and machine learning.", path: "durable_managed", status: "planned", impl: "ISO official catalogue" },
            { name: "ISO/IEC TR 24028", kind: "trustworthiness", role: "Technical report on AI trustworthiness.", path: "durable_managed", status: "planned", impl: "ISO official catalogue" },
            { name: "EU AI Act / GPAI obligations", kind: "EU regulation", role: "AI Act and general-purpose AI model obligations.", path: "durable_managed", status: "planned", impl: "EUR-Lex / European Commission AI Office" }
          ]
        }
      ],
      decision: {
        title: "Processing decision",
        text: "Normative knowledge watches published, effective, amended, superseded, withdrawn and draft→final transitions. Standards with licensing restrictions retain legally accessible content and official metadata. Runtime enforcement consumes only constraints that have passed provenance, applicability and policy compilation."
      }
    },
    {
      id: "assets",
      no: "07",
      title: "Internet asset intelligence",
      summary: "Map products and versions to candidate internet-exposed assets using public-service, certificate and software-fingerprint observations. Queries are time-bound, expensive and quickly stale, so they are triggered by a concrete vulnerability or investigation.",
      meta: [
        { label: "Fact ownership", value: "hosts / services / certificates / fingerprints / observation time" },
        { label: "Update pattern", value: "high-tempo query observations" },
        { label: "Retention", value: "on-demand time-bounded observations" }
      ],
      groups: [
        {
          title: "Fixed provider types",
          note: "Requirements fixes these four provider types; concrete queries, fingerprint mapping and geographic filters remain M3 probe work.",
          items: [
            { name: "Censys", kind: "internet asset search", role: "Public hosts, services, certificates and software fingerprints.", path: "time_bounded", status: "probe", impl: "Provider type fixed; query probe not complete" },
            { name: "Shodan", kind: "internet asset search", role: "Public services, banners, ports and software fingerprints.", path: "time_bounded", status: "probe", impl: "Provider type fixed; query probe not complete" },
            { name: "FOFA", kind: "internet asset search", role: "Public assets, product fingerprints and geographic filtering.", path: "time_bounded", status: "probe", impl: "Provider type fixed; query probe not complete" },
            { name: "ZoomEye", kind: "internet asset search", role: "Public assets, services and software-fingerprint observations.", path: "time_bounded", status: "probe", impl: "Provider type fixed; query probe not complete" }
          ]
        }
      ],
      decision: {
        title: "Processing decision",
        text: "M3 triggers a query for a concrete vulnerability/product/version and preserves query conditions, provider, observation time, returned objects and validation results before re-entering M2 evidence and normalization. Full mirroring would not fit the cost and staleness profile."
      }
    },
    {
      id: "incidents",
      no: "08",
      title: "Incident & news signals",
      summary: "Discover and follow real-world security incidents as they evolve. Signal, Telemetry, Primary, Forensic, Authority and Reference sources play distinct roles in discovery, state observation, confirmation, root-cause analysis and context.",
      meta: [
        { label: "Fact ownership", value: "event discovery / timeline / confirmation / forensics" },
        { label: "Update pattern", value: "high-tempo append; evidence matures over time" },
        { label: "Retention", value: "short-TTL signals → durable incidents after promotion" }
      ],
      groups: [
        {
          title: "Web3 breaking news & timelines",
          items: [
            { name: "BlockBeats Newsflash", kind: "signal / reference", role: "High-frequency Chinese Web3 news, on-chain researcher reports and project-statement relays.", path: "incident_signal", status: "planned", impl: "First-round priority; HTML/list adapter pending" },
            { name: "Foresight News Timeline", kind: "signal / reference", role: "Continuously appended nodes for one security incident; suited to timeline follow-up.", path: "incident_signal", status: "planned", impl: "First-round priority; Timeline adapter pending" },
            { name: "The Block Exploits", kind: "signal / reference", role: "Global Web3 exploits, protocol/exchange incidents and follow-up fund movement.", path: "incident_signal", status: "planned", impl: "Second-round expansion" }
          ]
        },
        {
          title: "On-chain & independent signals",
          items: [
            { name: "Lookonchain", kind: "telemetry / signal", role: "Attacker addresses, swaps and cross-chain movement.", path: "incident_signal / time_bounded", status: "probe", impl: "Stable automated access requires probe" },
            { name: "PeckShieldAlert", kind: "telemetry / forensic signal", role: "Exploit alerts, loss estimates, fund paths and monthly incident statistics.", path: "incident_signal / time_bounded", status: "probe", impl: "Stable automated access requires probe" },
            { name: "ZachXBT", kind: "signal / independent", role: "Independent investigations, address attribution and attacker/scam leads.", path: "incident_signal", status: "probe", impl: "Stable automated access requires probe" }
          ]
        },
        {
          title: "Web3 forensics & incident databases",
          items: [
            { name: "CertiK Incident Analysis", kind: "forensic", role: "Vulnerability mechanism, attack path, loss and incident postmortem.", path: "durable_managed", status: "planned", impl: "First-round priority" },
            { name: "CertiK Security Dashboard", kind: "reference / forensic", role: "Incident statistics, losses and major-incident sampling.", path: "selective_index", status: "planned", impl: "Fixed in 05" },
            { name: "SlowMist Hacked / SlowMist", kind: "forensic / reference", role: "Web3 incident database, response and fund tracing.", path: "selective_index / durable_managed", status: "probe", impl: "Acquisition interface requires probe" },
            { name: "SlowMist Reports", kind: "forensic / reference", role: "Half-year/yearly incident statistics, attack types and loss trends.", path: "durable_managed", status: "planned", impl: "Second-round expansion" },
            { name: "Cyvers", kind: "forensic / telemetry", role: "Real-time Web3 security monitoring and fund-flow analysis.", path: "incident_signal", status: "probe", impl: "Public/commercial capability requires probe" },
            { name: "Chainalysis", kind: "forensic / reference", role: "Fund tracing, criminal patterns and cross-incident linkage.", path: "durable_managed", status: "planned", impl: "Public research first; commercial capability evaluated separately" }
          ]
        },
        {
          title: "General cybersecurity breaking news",
          items: [
            { name: "BleepingComputer", kind: "signal / reference", role: "Data breaches, ransomware, zero-days, supply chain and vendor incidents.", path: "incident_signal", status: "implemented", impl: "bleepingcomputer-news" },
            { name: "SecurityWeek", kind: "signal / reference", role: "Breaches, ransomware, ICS/OT, supply chain and enterprise incidents.", path: "incident_signal", status: "planned", impl: "Fixed in 05" }
          ]
        },
        {
          title: "Threat intelligence & incident-response research",
          items: [
            { name: "Google Threat Intelligence / Mandiant", kind: "forensic / threat intelligence", role: "Incident investigation, campaigns, TTPs, supply chain and observed AI-security attacks.", path: "durable_managed", status: "planned", impl: "Second-round expansion" },
            { name: "Palo Alto Unit 42", kind: "forensic / threat intelligence", role: "High-profile threats, incident response, active exploitation and supply-chain investigation.", path: "durable_managed", status: "planned", impl: "Second-round expansion" },
            { name: "Cisco Talos", kind: "forensic / threat intelligence", role: "Threat research, campaigns, malware and vulnerability exploitation.", path: "durable_managed", status: "planned", impl: "Second-round expansion" }
          ]
        },
        {
          title: "Primary & authoritative confirmation",
          items: [
            { name: "Affected project / vendor security blog / status page / incident report", kind: "primary", role: "Impact scope, response, recovery and first-party timeline.", path: "durable_managed", status: "dynamic", impl: "Target discovered when an incident occurs" },
            { name: "GitHub Advisory / Issue / Release / Commit", kind: "primary / structured", role: "Fix, affected version, patch and public technical response.", path: "selective_index + evidence promotion", status: "dynamic", impl: "Reuse current GitHub adapters; incident follow-up path still incomplete" },
            { name: "CISA Cybersecurity Alerts & Advisories", kind: "authority", role: "High-impact threats, known exploitation, IOC/TTP and mitigation.", path: "durable_managed", status: "planned", impl: "First-round priority; distinct from current CISA KEV source" },
            { name: "CERT/CC & national/sector CERTs", kind: "authority", role: "Coordinated disclosure, alerts, emergency response and mitigation.", path: "durable_managed", status: "planned", impl: "Fixed in 05" }
          ]
        }
      ],
      decision: {
        title: "Processing decision",
        text: "Short-TTL SignalItems are clustered into IncidentCandidates by strong anchors. First-party/authority confirmation, corroboration from independent sources on the same verifiable anchor, direct transaction/IOC/patch evidence, or continuing investigation needs trigger promotion. Promoted timelines and supporting evidence become durable Incident state, and postmortems later connect to Insight and Experience."
      }
    }
  ]
};
