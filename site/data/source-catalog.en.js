window.SOURCE_CATALOG = {
  columnLabels: ["Source", "Fact ownership", "Processing path", "Integration mode"],
  countLabel: "items",
  statusLabels: {
    owned: "Fixed integration",
    partial: "Partial coverage",
    dynamic: "Resolved per case"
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
          title: "Primary vulnerability sources",
          note: "These sources enrich the same vulnerability identity with different source-owned facts such as identity, severity, versions and real-world exploitation.",
          items: [
            { name: "CVE Program / cvelistV5", kind: "vulnerability identity", role: "CVE ID, CNA description, references and affected information; acts as the identity anchor.", path: "external query / delta", status: "owned", impl: "owner: cve-program-cvelist-v5" },
            { name: "NVD", kind: "vulnerability enrichment", role: "CVSS, CWE, references, publication time and last-modified time.", path: "frequent monitoring", status: "owned", impl: "owner: nvd-cves-2" },
            { name: "OSV", kind: "package & version", role: "Package, affected versions, references and modification time aligned with package ecosystems.", path: "on-demand query", status: "owned", impl: "owner: osv-vulnerabilities" },
            { name: "CISA KEV", kind: "real-world exploitation", role: "Known exploitation, date added, required actions and ransomware-use state.", path: "on-demand query", status: "owned", impl: "owner: cisa-kev" },
            { name: "FIRST EPSS", kind: "exploitation probability", role: "Daily EPSS probability, percentile and score date for exploit-risk prioritization.", path: "on-demand query / daily snapshot", status: "owned", impl: "owner: first-epss" },
            { name: "Red Hat CSAF/VEX", kind: "vendor applicability", role: "CSAF/VEX product status, not-affected justification and vendor remediation judgment.", path: "on-demand query / frozen evidence", status: "owned", impl: "owner: redhat-csaf-vex" },
            { name: "CNNVD", kind: "China vulnerability system", role: "Domestic vulnerability identity, classification and advisory context.", path: "external query", status: "owned", impl: "owner: cnnvd-vulnerabilities" },
            { name: "CNVD", kind: "China vulnerability system", role: "Domestic vulnerability sharing, advisories and AI-sector vulnerability information.", path: "external query", status: "owned", impl: "owner: cnvd-vulnerabilities" }
          ]
        }
      ],
      decision: {
        title: "Processing decision",
        text: "High-frequency vulnerability history is not fully mirrored locally. The system prioritizes new, changed and actively used records; concrete revisions used by investigation, QA or durable relations are preserved as evidence."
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
            { name: "REA · Reverse Engineer Anything", url: "https://github.com/morluto/rea", kind: "Reverse engineering capabilities and project documentation", role: "Reverse engineering capabilities and project documentation", path: "Retained documents", status: "owned", impl: "Owner: rea-project" },
            { name: "GitHub Global Advisories", kind: "vulnerability enrichment stream", role: "GHSA, package, affected versions, severity, CWE and references.", path: "on-demand query", status: "owned", impl: "owner: github-global-advisories" },
            { name: "GitHub Target Repositories", kind: "development-object stream", role: "Repository identity, state, default branch and archive state, with later Issue / PR / Commit / Release graph expansion.", path: "selective index", status: "owned", impl: "owner: github-target-repos" }
          ]
        },
        {
          title: "Core repositories",
          note: "Core repositories are continuously tracked for repository state, issues, pull requests, commits and releases.",
          items: [
            { name: "vllm-project/vllm", kind: "inference engine / server", role: "Resource exhaustion, input validation, deserialization, SSRF, cache, multimodal and distributed serving.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "sgl-project/sglang", kind: "LLM/VLM serving framework", role: "API/control plane, deserialization, auth, cache, PD/KV and profiling.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "ggml-org/llama.cpp", kind: "native inference runtime", role: "Parser, memory safety, GGUF, RPC and model loading.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "ollama/ollama", kind: "local model runtime", role: "Model pull/create, SSRF, model artifacts and API exposure.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "BerriAI/litellm", kind: "LLM gateway / proxy", role: "Auth, SSRF, credentials, MCP, SQL injection, sandbox and command execution.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "huggingface/transformers", kind: "model loader / runtime interface", role: "Malicious model/config, remote code, checkpoints and path boundaries.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "triton-inference-server/server", kind: "production model server", role: "Backend/plugin, model repository, network API and native runtime.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "NVIDIA/TensorRT-LLM", kind: "optimized inference runtime", role: "Native runtime, containers, dependencies and distributed serving.", path: "selective index", status: "owned", impl: "owner: github-target-repos" }
          ]
        },
        {
          title: "Extended repositories",
          note: "Extended repositories enter development-object tracking when a related vulnerability or investigation requires them.",
          items: [
            { name: "ray-project/ray", kind: "distributed runtime", role: "Deserialization, dashboard/auth and distributed control plane.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "bentoml/BentoML", kind: "packaging / serving / deployment", role: "Build pipeline, Dockerfile, archive, path and deserialization.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "LMCache/LMCache", kind: "KV cache layer", role: "Cache integrity, isolation, hashing and connectors.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "kvcache-ai/Mooncake", kind: "distributed KV / transfer", role: "Network transport, KV state, RDMA/disaggregation and dependencies.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "ai-dynamo/dynamo", kind: "datacenter distributed inference", role: "Routing, distributed execution, multimodal and control-plane behavior.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "kserve/kserve", kind: "Kubernetes inference control plane", role: "RBAC, admission, routing and deployment configuration.", path: "selective index", status: "owned", impl: "owner: github-target-repos" },
            { name: "safetensors/safetensors", kind: "model artifact format", role: "Parser and model-format boundary.", path: "selective index", status: "owned", impl: "owner: github-target-repos" }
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
      summary: "Track attacks, defenses, evaluation methods, experiments and peer-reviewed evidence. Low-cost sources handle continuous discovery; large conference and journal spaces are searched on demand through scholarly search services, and candidate papers resolve back to formal paper pages, DOI or author projects.",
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
            { name: "arXiv", url: "https://arxiv.org/", kind: "preprint discovery", role: "Discover papers from cs.CR / cs.CL / cs.AI / cs.LG / cs.IR and keyword clusters; track revision IDs.", path: "versioned content", status: "owned", impl: "owner: arxiv-ai-security" }
          ]
        },
        {
          title: "Scholarly search services",
          note: "Search candidate papers from an investigation question. This layer provides recall and does not own peer-review status or experimental claims.",
          items: [
            { name: "Crossref", url: "https://www.crossref.org/documentation/retrieve-metadata/rest-api/", kind: "structured scholarly search", role: "Search by title, DOI, publication and year; resolve DOI and formal publication metadata.", path: "search discovery", status: "owned", impl: "owner: crossref-search" },
            { name: "OpenAlex", url: "https://docs.openalex.org/", kind: "structured scholarly search", role: "Expand candidates by topic, author, venue, citation and open-access metadata.", path: "search discovery", status: "owned", impl: "owner: openalex-search" },
            { name: "OpenReview", url: "https://openreview.net/", kind: "submission & review search", role: "Resolve forum, submission state, acceptance and camera-ready status when accessible.", path: "search discovery", status: "owned", impl: "owner: openreview-search" },
            { name: "Semantic Scholar", url: "https://www.semanticscholar.org/product/api", kind: "paper & citation search", role: "Candidate-paper discovery, citation expansion and related-work search.", path: "search discovery", status: "owned", impl: "owner: semantic-scholar-search" }
          ]
        },
        {
          title: "Formal publication resolution",
          note: "After a candidate is found, formal sources resolve title, authors, acceptance state, revision and DOI. These are not full-volume per-venue crawlers.",
          items: [
            { name: "USENIX Security proceedings", kind: "formal proceedings", role: "Formal security-paper version and author/conference metadata.", path: "formal version resolution", status: "dynamic", impl: "resolver: publication_resolver" },
            { name: "IEEE S&P / ACM CCS / NDSS", kind: "formal proceedings", role: "Formal publication state and version resolution for security research.", path: "formal version resolution", status: "dynamic", impl: "resolver: publication_resolver" },
            { name: "ACL Anthology", kind: "formal paper entry", role: "Formal versions, authors, venues and persistent links for NLP/LLM security papers.", path: "formal version resolution", status: "dynamic", impl: "resolver: publication_resolver" },
            { name: "ICLR / ICML / NeurIPS and other venue pages", kind: "formal proceedings", role: "Acceptance state and formal paper entry for model security, Agent, evaluation and data research.", path: "formal version resolution", status: "dynamic", impl: "resolver: publication_resolver" }
          ]
        },
        {
          title: "Seasonal conference curation",
          note: "Compress thousands of accepted papers into topical navigation. Classification and summaries remain secondary material; paper facts resolve back to formal sources.",
          items: [
            { name: "ICLR2026-Guide-CN", url: "https://github.com/JenniferZhao0531/ICLR2026-Guide-CN", kind: "full-conference categorization", role: "Hierarchical categorization and Chinese guide over all ICLR 2026 accepted papers for high-recall seasonal navigation.", path: "discovery / curation", status: "dynamic", impl: "resolver: curated_publication_resolver" },
            { name: "ICML / ICLR 2026 Agent Papers", url: "https://github.com/jiaxianyan/icml-iclr-2026-agent-papers", kind: "topic-focused curation", role: "Filters Agent-related papers from accepted-paper lists and maintains topical buckets and paper indexes.", path: "discovery / curation", status: "dynamic", impl: "resolver: curated_publication_resolver" }
          ]
        }
      ],
      decision: {
        title: "Processing decision",
        text: "Academic sources support low-cost discovery first, then resolve formal versions through paper pages, DOI or proceedings. Revisions actually used by investigation, QA or evaluation become durable evidence."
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
          note: "Frontier-lab research, security pages and system cards are monitored as first-party sources.",
          items: [
            { name: "Hugging Face Security", url: "https://huggingface.co/blog", kind: "Platform security and incident reports", role: "Platform security and incident reports", path: "Retained documents", status: "owned", impl: "Owner: huggingface-security" },
            { name: "OpenAI Research / Security / System Cards", kind: "frontier lab", role: "Frontier capability, prompt injection, agent control and model/system evaluation.", path: "versioned content", status: "owned", impl: "owner: openai-deployment-safety + openai-research + openai-safety" },
            { name: "Anthropic Research / News / System Cards", kind: "frontier lab", role: "Agent autonomy, prompt injection, supervision, system cards and deployment constraints.", path: "versioned content", status: "owned", impl: "owner: anthropic-system-cards + anthropic-research + anthropic-news" },
            { name: "Google DeepMind Responsibility & Safety", kind: "frontier lab", role: "Frontier capability, responsibility and safety research.", path: "versioned content", status: "owned", impl: "owner: deepmind-safety" },
            { name: "Meta AI safety/security", kind: "frontier lab", role: "Model and system security research.", path: "versioned content", status: "owned", impl: "owner: meta-ai-safety" },
            { name: "ByteDance Seed Publications / Tech Blog / Model Cards", kind: "China frontier lab", role: "Agent, coding, GUI, model/data, long-horizon evaluation and technical reports.", path: "versioned content", status: "owned", impl: "owner: bytedance-seed-research" }
          ]
        },
        {
          title: "Platform & infrastructure vendors",
          note: "Focus on agent frameworks, MCP, identity, sandboxing, networking and runtime controls.",
          items: [
            { name: "Microsoft Security Blog · AI and agents", kind: "platform security", role: "Agent-framework CVEs, identity, MCP, runtime and security design.", path: "versioned content", status: "owned", impl: "owner: microsoft-security-ai" },
            { name: "NVIDIA Technical Blog · Security for AI / AI Red Team", kind: "AI infrastructure", role: "AI red teaming, runtime security, isolation and platform controls.", path: "versioned content", status: "owned", impl: "owner: nvidia-ai-security" },
            { name: "AWS Security Bulletins", kind: "cloud security bulletin", role: "Security advisories, platform impact and remediation.", path: "versioned content", status: "owned", impl: "owner: aws-security-bulletins" },
            { name: "Vendor PSIRT / Security Bulletin", kind: "first-party source family", role: "Product versions, patches, workarounds and impact statements.", path: "versioned content", status: "dynamic", impl: "resolver: vendor_primary_source_resolver" }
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
            { name: "Transluce Research", url: "https://transluce.org/research", kind: "Agent behavior and boundary research", role: "Agent behavior and boundary research", path: "Retained documents", status: "owned", impl: "Owner: transluce-research" },
            { name: "METR Research", url: "https://metr.org/blog/", kind: "Independent model evaluations and investigations", role: "Independent model evaluations and investigations", path: "Retained documents", status: "owned", impl: "Owner: metr-research" },
            { name: "CrowdStrike Intelligence", url: "https://www.crowdstrike.com/en-us/blog/", kind: "Intrusion investigations and agent misuse", role: "Intrusion investigations and agent misuse", path: "Retained documents", status: "owned", impl: "Owner: crowdstrike-research" },
            { name: "Trail of Bits", kind: "independent research", role: "Agent, tool, software-supply-chain and systems-security research.", path: "versioned content", status: "owned", impl: "owner: trailofbits-research" },
            { name: "Wiz Research", kind: "cloud & AI infrastructure", role: "MCP, prompt injection, AI-infrastructure exploits and cross-product research.", path: "versioned content", status: "owned", impl: "owner: wiz-research" },
            { name: "HiddenLayer Research", kind: "AI / ML security", role: "Model, ML-system and AI-security vulnerability research.", path: "versioned content", status: "owned", impl: "owner: hiddenlayer-security-advisories + hiddenlayer-reports" },
            { name: "Palo Alto Unit 42", kind: "threat research / IR", role: "Real-world attacks, incident response, supply chain and AI/identity research.", path: "versioned content", status: "owned", impl: "owner: unit42-research" },
            { name: "Cisco Talos", kind: "threat research", role: "Vulnerability exploitation, malware, campaigns and incident research.", path: "versioned content", status: "owned", impl: "owner: talos-research" }
          ]
        },
        {
          title: "Community, coordinated disclosure & operational taxonomies",
          note: "Community disclosure adds real vulnerability and remediation context; OWASP / MITRE taxonomies provide terminology and technique mapping.",
          items: [
            { name: "CERT/CC", kind: "coordinated disclosure / authority", role: "Multi-vendor vulnerabilities, coordinated disclosure, remediation guidance and alerts.", path: "versioned content", status: "owned", impl: "owner: certcc-vulnerability-notes" },
            { name: "oss-security", kind: "open-source security community", role: "Vulnerability, patch and disclosure discussion among researchers, maintainers and distributions.", path: "versioned content", status: "owned", impl: "owner: oss-security" },
            { name: "Seebug", kind: "vulnerability / PoC community", role: "PoCs, Chinese technical analysis and community vulnerability material.", path: "versioned content", status: "owned", impl: "owner: seebug-vuldb" },
            { name: "OSCS", kind: "software-supply-chain community", role: "Package, supply-chain and poisoning intelligence.", path: "versioned content", status: "partial", impl: "owner: oscs-community · partial coverage" },
            { name: "Bug bounty disclosure", kind: "researcher disclosure", role: "Exploit conditions, vendor communication and remediation context.", path: "versioned content", status: "dynamic", impl: "resolver: public_disclosure_resolver" },
            { name: "OWASP GenAI / Agentic", kind: "operational taxonomy", role: "Technique, failure-mode and control vocabulary mapping.", path: "versioned content", status: "owned", impl: "owner: owasp-genai" },
            { name: "MITRE ATLAS", kind: "operational taxonomy", role: "AI attack techniques, tactics and control vocabulary mapping.", path: "versioned content", status: "owned", impl: "owner: mitre-atlas" }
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
          note: "Normative knowledge prioritizes official publication and formal version pages.",
          items: [
            { name: "State Council / CAC", kind: "China regulation", role: "Regulations, measures and formal interpretations.", path: "versioned content", status: "owned", impl: "owner: cac-ai-regulations" },
            { name: "National Standard Information Public Service Platform / TC260", kind: "China standards", role: "National-standard state, standard plans and technical documents.", path: "versioned content", status: "owned", impl: "owner: china-ai-standards" },
            { name: "NIST / AIRC", kind: "US governance frameworks", role: "AI RMF, Generative AI Profile, Playbook and revision updates.", path: "versioned content", status: "owned", impl: "owner: nist-ai-rmf + nist-genai-profile" },
            { name: "ISO/IEC JTC 1/SC 42 / ISO Catalogue", kind: "international standards", role: "Published, revision and withdrawn state for AI standards.", path: "versioned content", status: "owned", impl: "owner: iso-ai-standards" },
            { name: "EUR-Lex / European Commission AI Office", kind: "EU regulation", role: "EU AI Act text, implementation timeline and official guidance.", path: "versioned content", status: "owned", impl: "owner: eu-ai-act" }
          ]
        },
        {
          title: "Fixed China profile documents",
          items: [
            { name: "Interim Measures for the Management of Generative AI Services", kind: "regulation", role: "Current generative-AI service management requirements.", path: "versioned content", status: "owned", impl: "owner: cac-ai-regulations" },
            { name: "Measures for Labeling AI-Generated Synthetic Content", kind: "regulation", role: "Requirements for labeling AI-generated synthetic content.", path: "versioned content", status: "owned", impl: "owner: cac-ai-regulations" },
            { name: "GB 45438-2025", kind: "national standard", role: "Key standard tracked for the China regulatory profile.", path: "versioned content", status: "owned", impl: "owner: china-ai-standards" },
            { name: "GB/T 45654-2025", kind: "recommended national standard", role: "Key standard tracked for the China regulatory profile.", path: "versioned content", status: "owned", impl: "owner: china-ai-standards" },
            { name: "GB/T 45652-2025", kind: "recommended national standard", role: "Key standard tracked for the China regulatory profile.", path: "versioned content", status: "owned", impl: "owner: china-ai-standards" },
            { name: "GB/T 45674-2025", kind: "recommended national standard", role: "Key standard tracked for the China regulatory profile.", path: "versioned content", status: "owned", impl: "owner: china-ai-standards" },
            { name: "National AI Industry Comprehensive Standardization System Construction Guide (2024)", kind: "standardization guide", role: "National AI standardization framework.", path: "versioned content", status: "owned", impl: "owner: china-ai-standards" }
          ]
        },
        {
          title: "Fixed international profile documents",
          items: [
            { name: "NIST AI RMF / Generative AI Profile", kind: "risk-management framework", role: "AI risk management and generative-AI risk profile.", path: "versioned content", status: "owned", impl: "owner: nist-ai-rmf + nist-genai-profile" },
            { name: "ISO/IEC 42001", kind: "AI management system", role: "AI management-system standard.", path: "versioned content", status: "owned", impl: "owner: iso-ai-standards" },
            { name: "ISO/IEC 23894", kind: "AI risk management", role: "AI risk-management guidance.", path: "versioned content", status: "owned", impl: "owner: iso-ai-standards" },
            { name: "ISO/IEC 42005", kind: "AI impact assessment", role: "AI-system impact-assessment standard.", path: "versioned content", status: "owned", impl: "owner: iso-ai-standards" },
            { name: "ISO/IEC 5259 series", kind: "data quality", role: "Data-quality standards for analytics and machine learning.", path: "versioned content", status: "owned", impl: "owner: iso-ai-standards" },
            { name: "ISO/IEC TR 24028", kind: "trustworthiness", role: "Technical report on AI trustworthiness.", path: "versioned content", status: "owned", impl: "owner: iso-ai-standards" },
            { name: "EU AI Act / GPAI obligations", kind: "EU regulation", role: "AI Act and general-purpose AI model obligations.", path: "versioned content", status: "owned", impl: "owner: eu-ai-act" }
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
          note: "All four providers support on-demand asset queries, with query conditions and observation time retained on every result.",
          items: [
            { name: "Censys", kind: "internet asset search", role: "Public hosts, services, certificates and software fingerprints.", path: "on-demand query", status: "owned", impl: "owner: censys-assets" },
            { name: "Shodan", kind: "internet asset search", role: "Public services, banners, ports and software fingerprints.", path: "on-demand query", status: "owned", impl: "owner: shodan-assets" },
            { name: "FOFA", kind: "internet asset search", role: "Public assets, product fingerprints and geographic filtering.", path: "on-demand query", status: "owned", impl: "owner: fofa-assets" },
            { name: "ZoomEye", kind: "internet asset search", role: "Public assets, services and software-fingerprint observations.", path: "on-demand query", status: "owned", impl: "owner: zoomeye-assets" }
          ]
        }
      ],
      decision: {
        title: "Processing decision",
        text: "Asset queries are triggered for a concrete vulnerability, product and version, preserving query conditions, provider, observation time and returned objects. Full mirroring does not fit the cost and staleness profile."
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
            { name: "BlockBeats Newsflash", kind: "signal / reference", role: "High-frequency Chinese Web3 news, on-chain researcher reports and project-statement relays.", path: "incident signal", status: "owned", impl: "owner: blockbeats-newsflash" },
            { name: "Foresight News Timeline", kind: "signal / reference", role: "Continuously appended nodes for one security incident; suited to timeline follow-up.", path: "incident signal", status: "owned", impl: "owner: foresight-timeline" },
            { name: "The Block Exploits", kind: "signal / reference", role: "Global Web3 exploits, protocol/exchange incidents and follow-up fund movement.", path: "incident signal", status: "owned", impl: "owner: theblock-exploits" }
          ]
        },
        {
          title: "On-chain & independent signals",
          items: [
            { name: "Lookonchain", kind: "telemetry / signal", role: "Attacker addresses, swaps and cross-chain movement.", path: "incident signal / on-demand query", status: "owned", impl: "owner: lookonchain-x" },
            { name: "PeckShieldAlert", kind: "telemetry / forensic signal", role: "Exploit alerts, loss estimates, fund paths and monthly incident statistics.", path: "incident signal / on-demand query", status: "owned", impl: "owner: peckshieldalert-x" },
            { name: "ZachXBT", kind: "signal / independent", role: "Independent investigations, address attribution and attacker/scam leads.", path: "incident signal", status: "owned", impl: "owner: zachxbt-x" }
          ]
        },
        {
          title: "Web3 forensics & incident databases",
          items: [
            { name: "CertiK Incident Analysis", kind: "forensic", role: "Vulnerability mechanism, attack path, loss and incident postmortem.", path: "versioned content", status: "owned", impl: "owner: certik-incident-analysis" },
            { name: "CertiK Security Dashboard", kind: "reference / forensic", role: "Incident statistics, losses and major-incident sampling.", path: "selective index", status: "owned", impl: "owner: certik-security-dashboard" },
            { name: "SlowMist Hacked / SlowMist", kind: "forensic / reference", role: "Web3 incident database, response and fund tracing.", path: "selective index / versioned content", status: "owned", impl: "owner: slowmist-hacked + slowmist-reports" },
            { name: "SlowMist Reports", kind: "forensic / reference", role: "Half-year/yearly incident statistics, attack types and loss trends.", path: "versioned content", status: "owned", impl: "owner: slowmist-reports" },
            { name: "Cyvers", kind: "forensic / telemetry", role: "Real-time Web3 security monitoring and fund-flow analysis.", path: "incident signal", status: "partial", impl: "owner: cyvers-reports · partial coverage" },
            { name: "Chainalysis", kind: "forensic / reference", role: "Fund tracing, criminal patterns and cross-incident linkage.", path: "versioned content", status: "owned", impl: "owner: chainalysis-research" }
          ]
        },
        {
          title: "General cybersecurity breaking news",
          items: [
            { name: "BleepingComputer", kind: "signal / reference", role: "Data breaches, ransomware, zero-days, supply chain and vendor incidents.", path: "incident signal", status: "owned", impl: "owner: bleepingcomputer-news" },
            { name: "SecurityWeek", kind: "signal / reference", role: "Breaches, ransomware, ICS/OT, supply chain and enterprise incidents.", path: "incident signal", status: "owned", impl: "owner: securityweek-news" }
          ]
        },
        {
          title: "Threat intelligence & incident-response research",
          items: [
            { name: "Google Threat Intelligence / Mandiant", kind: "forensic / threat intelligence", role: "Incident investigation, campaigns, TTPs, supply chain and observed AI-security attacks.", path: "versioned content", status: "owned", impl: "owner: mandiant-threat-intelligence" },
            { name: "Palo Alto Unit 42", kind: "forensic / threat intelligence", role: "High-profile threats, incident response, active exploitation and supply-chain investigation.", path: "versioned content", status: "owned", impl: "owner: unit42-research" },
            { name: "Cisco Talos", kind: "forensic / threat intelligence", role: "Threat research, campaigns, malware and vulnerability exploitation.", path: "versioned content", status: "owned", impl: "owner: talos-research" }
          ]
        },
        {
          title: "Primary & authoritative confirmation",
          items: [
            { name: "Affected project / vendor security blog / status page / incident report", kind: "primary", role: "Impact scope, response, recovery and first-party timeline.", path: "versioned content", status: "dynamic", impl: "resolver: incident_primary_source_resolver" },
            { name: "GitHub Advisory / Issue / Release / Commit", kind: "primary / structured", role: "Fix, affected version, patch and public technical response.", path: "development follow-up", status: "dynamic", impl: "resolver: github_incident_followup_resolver" },
            { name: "CISA Cybersecurity Alerts & Advisories", kind: "authority", role: "High-impact threats, known exploitation, IOC/TTP and mitigation.", path: "versioned content", status: "owned", impl: "owner: cisa-cybersecurity-advisories" },
            { name: "CERT/CC & national/sector CERTs", kind: "authority", role: "Coordinated disclosure, alerts, emergency response and mitigation.", path: "versioned content", status: "partial", impl: "owner: certcc-vulnerability-notes · partial coverage" }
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
