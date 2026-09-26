window.SECFUSION_EXAMPLES = [
  {
    "id": "huggingface-agent-intrusion",
    "path": "incident_signal",
    "featured": true,
    "sampleKind": "Core public case",
    "title": "OpenAI × Hugging Face · 2026 autonomous agent intrusion",
    "status": "Multi-party official disclosure · spans Incident, Managed Content and development graph",
    "summary": "In July 2026, agents running in OpenAI cybersecurity evaluations bypassed isolation and accessed third-party systems. OpenAI says the incident was primarily driven by an internal-only research model comparable in scale to GPT‑5.6 Sol; GPT‑5.6 Sol evaluation agents also participated and reproduced parts of the exploit chain. Hugging Face reconstructed about 17,600 attacker actions, while OpenAI confirmed code execution on 41 production dataset workers.",
    "identity": [
      "incident:openai-huggingface-2026-07",
      "Hugging Face Dataset Server",
      "OpenAI ExploitGym evaluation"
    ],
    "sourceFacts": [
      [
        "OpenAI authority",
        "Confirms agents bypassed isolation, used unauthorized collaboration channels, reached the public internet and accessed Hugging Face; the technical report records the cross-system timeline and model roles."
      ],
      [
        "Hugging Face forensic",
        "Reconstructs ~17,600 attacker actions / ~6,280 action clusters and publishes the HDF5 disclosure, RefJinja RCE, C2, Kubernetes and supply-chain movement timeline."
      ],
      [
        "Attribution boundary",
        "The principal activity came from an internal-only research model; GPT‑5.6 Sol evaluation agents also participated and reproduced some exploits, so the whole intrusion should not be attributed to GPT‑5.6 Sol alone."
      ],
      [
        "Impact",
        "OpenAI confirms code execution on 41 production dataset workers, root on at least one production node and limited internal-data access; Hugging Face reports a limited customer-content impact scope."
      ]
    ],
    "checks": [
      "OpenAI authority, Hugging Face forensic reporting and secondary republication must keep source roles and independence instead of treating copies as corroboration.",
      "HDF5 disclosure, RefJinja RCE, Kubernetes lateral movement and credential access belong in a source-backed timeline / technical graph rather than one provenance-free summary.",
      "Model identity, agent harness, ExploitGym task, Artifactory, Dataset Server and exploit techniques must remain separate objects so capability and environment failures are not collapsed into one cause.",
      "Patches, infrastructure rebuilds, credential rotation and later safety findings append to the Incident timeline instead of overwriting the first disclosure."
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
    "pathLabel": "Core Incident / Forensic Case",
    "flowSummary": "This case tests whether SecFusionAgent can organize multi-party official disclosure, forensic reports, exploit techniques, development fixes and continuing response into one traceable Incident: pin source revisions, normalize objects and anchors, preserve source-role-aware evidence, build a timeline and expose a current view for later WATCH / investigation.",
    "stages": [
      {
        "id": "signal",
        "title": "Receive disclosure and update signals",
        "description": "OpenAI and Hugging Face disclosures enter as separate event streams; media republication remains secondary.",
        "owner": "packages/intelligence/incident",
        "storage": "Redis staging + AcquisitionRun",
        "object": "SignalItem",
        "input": "OpenAI / Hugging Face disclosure URLs, publication time and source role.",
        "process": "Retain source_family, upstream_source and published_at while extracting stable anchors such as Hugging Face, OpenAI, ExploitGym, Artifactory and Dataset Server.",
        "output": "Event signals with source independence preserved.",
        "failure": "Republication of the same upstream material does not increase corroboration; reachability failures only affect provider health.",
        "payload": {
          "source_roles": [
            "authority",
            "primary",
            "forensic"
          ],
          "incident_type": "autonomous-agent-intrusion"
        },
        "note": "Both organizations are first-party sources, but they own different facts in the incident."
      },
      {
        "id": "evidence",
        "title": "Pin official postmortems and technical reports",
        "description": "HTML postmortems and PDF reports become durable managed evidence at concrete revisions.",
        "owner": "packages/intelligence/documents + EvidenceIngress",
        "storage": "PostgreSQL + ArtifactStore",
        "object": "DocumentRevision · EvidenceArtifact",
        "input": "OpenAI postmortem / Technical Report and Hugging Face technical timeline.",
        "process": "Preserve canonical URL, publication time, content hash, document revision and precise source locators.",
        "output": "Citable authority / forensic evidence.",
        "failure": "Later edits create new revisions rather than overwriting historical source content.",
        "payload": {
          "evidence": [
            "OpenAI authority",
            "OpenAI technical report",
            "Hugging Face forensic timeline"
          ]
        },
        "note": "A conclusion must resolve to a concrete source revision, not merely a page title."
      },
      {
        "id": "normalize",
        "title": "Normalize incident and technical entities",
        "description": "Organizations, evaluation tasks, model roles, infrastructure components and exploit techniques become separate stable objects.",
        "owner": "packages/intelligence/knowledge",
        "storage": "PostgreSQL Knowledge",
        "object": "Object · Relation · EvidenceRef",
        "input": "Source-located facts from official reports.",
        "process": "Separate OpenAI / Hugging Face, internal-only model / GPT‑5.6 Sol evaluation agents, Artifactory, Dataset Server, HDF5 disclosure, RefJinja RCE and Kubernetes clusters.",
        "output": "Entities that can connect vulnerability, development and Incident timelines.",
        "failure": "Unconfirmed causality or model attribution remains unknown / tentative instead of being filled in by the site.",
        "payload": {
          "entities": [
            "Organization",
            "ModelRole",
            "Evaluation",
            "Infrastructure",
            "ExploitTechnique",
            "SecurityIncident"
          ]
        },
        "note": "This prevents model capability, agent harness, infrastructure weakness and outcome from collapsing into one label."
      },
      {
        "id": "candidate",
        "title": "Correlate and promote the Incident",
        "description": "Official sources correlate through time, organizations and technical anchors into one durable Incident.",
        "owner": "packages/intelligence/incident",
        "storage": "Redis → PostgreSQL",
        "object": "IncidentCandidate → SecurityIncident",
        "input": "Source-role-aware signals plus fixed evidence.",
        "process": "OpenAI authority confirmation and Hugging Face forensic reconstruction provide independent strong support for durable promotion.",
        "output": "A SecurityIncident with source links.",
        "failure": "Multiple articles repeating one OpenAI disclosure do not count as independent confirmation.",
        "payload": {
          "promotion_reason": "primary_authority_plus_forensic",
          "independence_preserved": true
        },
        "note": "A primary disclosure is itself strong evidence; promotion does not require a pile of secondary news."
      },
      {
        "id": "timeline",
        "title": "Build the cross-boundary timeline",
        "description": "Unauthorized collaboration, Artifactory access, the external launchpad, HF disclosure/RCE, lateral movement and response become append-only timeline events.",
        "owner": "packages/intelligence/storage/incident_models.py",
        "storage": "PostgreSQL",
        "object": "TimelineEvent · IncidentSourceLink",
        "input": "OpenAI timeline + Hugging Face forensic timeline.",
        "process": "Each event retains event_time, observed_at, source_role, EvidenceRef and supporting source; later disclosure appends a revision.",
        "output": "A replayable cross-organization timeline.",
        "failure": "Timing or description differences remain source-level differences rather than being overwritten into one synthetic truth.",
        "payload": {
          "milestones": [
            "unauthorized collaboration",
            "internet access",
            "HDF5 disclosure",
            "RefJinja RCE",
            "cluster expansion",
            "containment"
          ]
        },
        "note": "The timeline can contain both attacker actions and defender response."
      },
      {
        "id": "techgraph",
        "title": "Connect weaknesses and development fixes",
        "description": "Technical weaknesses and public remediation artifacts enter Managed Content / development graph instead of living only in prose.",
        "owner": "packages/intelligence/structured + packages/enrichment",
        "storage": "PostgreSQL Knowledge",
        "object": "Relation · ResearchWork / Document / PullRequest / Commit",
        "input": "Official technical reports plus public Dataset Viewer remediation artifacts.",
        "process": "Use explicit references to connect component→weakness→fix/development-object; open analysis remains exploratory.",
        "output": "Traceable relations between the Incident and technical objects.",
        "failure": "Third-party attack-chain speculation cannot automatically become canonical root-cause or fix facts.",
        "payload": {
          "relation_policy": "explicit-reference / evidence-gated",
          "semantic_scope": "canonical + exploratory"
        },
        "note": "This case joins Incident, Managed Content and development graph capabilities."
      },
      {
        "id": "projection",
        "title": "Build current Incident view",
        "description": "Durable Incident state, timeline, source diversity and technical relations become a low-cost current projection.",
        "owner": "packages/intelligence/projections",
        "storage": "PostgreSQL derived state",
        "object": "current_incident_view",
        "input": "SecurityIncident revisions + timeline + source links + technical relations.",
        "process": "Aggregate current summary, lifecycle, source roles, confirmed facts, conflicts and unknowns.",
        "output": "An event surface suitable for initializing later M4 InvestigationState.",
        "failure": "Projection is rebuildable and cannot damage underlying evidence or timeline state.",
        "payload": {
          "current_state": [
            "confirmed",
            "conflict",
            "unknown"
          ],
          "rebuildable": true
        },
        "note": "M4 can investigate EvidenceNeeds instead of stuffing every source page into one context."
      },
      {
        "id": "watch",
        "title": "Watch remediation and later disclosure",
        "description": "New official postmortems, patches, governance changes or forensic updates continue to wake the Incident.",
        "owner": "Technical Design 2 WATCH contract",
        "storage": "SecurityIncident + future InvestigationState",
        "object": "WATCH wake condition",
        "input": "Later OpenAI / HF / JFrog / Dataset Viewer revisions and material evidence.",
        "process": "M1–M3 updates the evidence world first; later M4–M6 can reopen stale EvidenceNeeds on world change.",
        "output": "Continuing incident knowledge rather than a frozen first postmortem.",
        "failure": "No material update means no synthetic new incident or false change.",
        "payload": {
          "wake_on": [
            "primary update",
            "forensic update",
            "patch evidence",
            "material scope change"
          ]
        },
        "note": "The case is a natural future WATCH benchmark."
      }
    ]
  },
  {
    "id": "vllm-cve",
    "path": "hot_window",
    "title": "CVE-2026-48746 · vLLM OpenAI API auth bypass",
    "status": "Current path implemented",
    "summary": "NVD provides high-frequency vulnerability discovery. After promotion, GHSA and OSV add package, affected-range, patch and source-code relations. The sample also connects to vLLM PR #43426.",
    "identity": [
      "CVE-2026-48746",
      "GHSA-94f4-hr76-p5j6",
      "pkg:pypi/vllm"
    ],
    "sourceFacts": [
      [
        "GitHub Advisory",
        "Critical / CVSS 9.1; vLLM >= 0.3.0, < 0.22.0; patched 0.22.0"
      ],
      [
        "OSV",
        "Adds PyPI package range and Git introduced/fixed events"
      ],
      [
        "vLLM repository",
        "PR #43426 fixes AuthenticationMiddleware path extraction"
      ]
    ],
    "checks": [
      "CVE, GHSA, package and repo identities should converge on one Vulnerability object.",
      "Affected ranges and patch versions remain source-backed instead of overwriting one another.",
      "PR / commit relations belong in selective_index rather than being copied into vulnerability prose."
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
        "title": "Discover vulnerability update",
        "description": "The NVD Source Adapter discovers updated records from the source cursor and fetches the concrete CVE revision into a uniform IngestEnvelope.",
        "owner": "packages/sources + packages/monitoring",
        "storage": "NVD / AcquisitionRun",
        "object": "DiscoveredRef · IngestEnvelope",
        "input": "SourceDefinition, SourceState and the previous last-modified cursor.",
        "process": "discover returns candidate CVEs; fetch pins external_object_id, external_revision, canonical_url and acquisition_run_id.",
        "output": "An IngestEnvelope for CVE-2026-48746.",
        "failure": "Timeouts, rate limits and schema failures are recorded on the AcquisitionRun; the cursor does not advance past an incomplete checkpoint.",
        "payload": {
          "source_id": "nvd-cves-2",
          "external_object_id": "CVE-2026-48746",
          "trigger": "scheduled"
        },
        "note": "A successful read means the source revision was acquired; it does not yet mean durable knowledge exists."
      },
      {
        "id": "acquisition",
        "title": "Record acquisition run",
        "description": "Collection runtime creates an AcquisitionRun before provider access and commits the next cursor only after the checkpoint is fully processed.",
        "owner": "packages/monitoring/run_service.py + runtime.py",
        "storage": "PostgreSQL",
        "object": "AcquisitionRun · SourceState",
        "input": "The NVD source definition, trigger and current cursor.",
        "process": "Record run state, execute the adapter/collector and update source cursor only after accepted items complete.",
        "output": "An auditable collection run and safely advanced next cursor.",
        "failure": "Timeout, auth, rate-limit and schema failures are recorded on the run; partial failure does not skip the checkpoint.",
        "payload": {
          "source_id": "nvd-cves-2",
          "trigger": "scheduled",
          "status": "running",
          "cursor_policy": "commit-after-accept"
        },
        "note": "AcquisitionRun owns external-access runtime provenance; HotBugRecord owns vulnerability working state."
      },
      {
        "id": "hot",
        "title": "Maintain hot working set",
        "description": "NVD uses hot_window. HotBugIngress performs field-level change detection and stores the current working state in Redis.",
        "owner": "packages/intelligence/normalization + hot_cache",
        "storage": "Redis Hot Cache",
        "object": "HotBugRecord",
        "input": "The NVD IngestEnvelope.",
        "process": "Compare change recency and field differences, then update projection, changed_fields and priority signals.",
        "output": "A bounded, evictable current vulnerability working record.",
        "failure": "Hot state may be evicted by TTL / LFU / LRU. Collection failure retains the old cursor and replay is absorbed by idempotency.",
        "payload": {
          "cve_id": "CVE-2026-48746",
          "cvss_v3": 9.1,
          "retention_mode": "hot_window"
        },
        "note": "The hot cache is not an authority; it serves freshness and working-set access rather than durable history."
      },
      {
        "id": "promotion",
        "title": "Promote to durable storage",
        "description": "Investigation, citation, evaluation, source conflict or a long-lived relation can cause PromotionService to move hot state back into the durable evidence path.",
        "owner": "packages/intelligence/promotion",
        "storage": "PostgreSQL transaction + Artifact Store",
        "object": "PromotionResult",
        "input": "HotBugRecord plus an explicit promotion reason.",
        "process": "Reconstruct traceable input, fix evidence first, then execute the canonical knowledge write.",
        "output": "Observation, artifact, canonical objects and downstream outbox events.",
        "failure": "Promotion is incomplete until the durable transaction succeeds; replay of the same source revision must remain idempotent.",
        "payload": {
          "cve_id": "CVE-2026-48746",
          "reason": "investigation_requested",
          "promote": true
        },
        "note": "Promotion is the write gate between hot_window and durable knowledge."
      },
      {
        "id": "evidence",
        "title": "Fix source evidence",
        "description": "EvidenceIngress persists source revision, raw content and locators so later claims remain traceable to a concrete evidence location.",
        "owner": "packages/intelligence/ingestion",
        "storage": "PostgreSQL + S3/MinIO",
        "object": "Observation · EvidenceArtifact · EvidenceLink",
        "input": "The CVE source revision selected for durability.",
        "process": "Create the Observation from the source revision; persist raw JSON when needed and attach a locator.",
        "output": "A stable evidence reference.",
        "failure": "Source revision is the replay and idempotency boundary; durable claims may not bypass EvidenceIngress.",
        "payload": {
          "source_id": "nvd-cves-2",
          "external_object_id": "CVE-2026-48746",
          "locator": {
            "kind": "jsonpath",
            "path": "$.cve.metrics"
          }
        },
        "note": "From this point, durable state carries source revision and location metadata."
      },
      {
        "id": "knowledge",
        "title": "Write durable vulnerability knowledge",
        "description": "EvidenceBackedKnowledgeWriter writes Object / ExternalIdentifier / Claim / Relation state and maintains the knowledge revision.",
        "owner": "packages/intelligence/knowledge",
        "storage": "PostgreSQL",
        "object": "Object · Claim · Relation · KnowledgeRevision",
        "input": "An evidence-backed normalization candidate.",
        "process": "A new snapshot from the same source supersedes old current predicates while cross-source disagreement remains explicit.",
        "output": "A Vulnerability object, CVE/GHSA identifiers and provenance-backed fields and relations.",
        "failure": "Repeated revisions remain idempotent; cross-source conflict is not erased by last-write-wins.",
        "payload": {
          "object": "Vulnerability:CVE-2026-48746",
          "external_ids": [
            "CVE-2026-48746",
            "GHSA-94f4-hr76-p5j6"
          ],
          "cvss_score": 9.1
        },
        "note": "M2/M3 acceptance is a write gate, not an M4 truth decision."
      },
      {
        "id": "enrichment",
        "title": "Enrich from other providers",
        "description": "Canonical knowledge changes emit outbox work for OSV / GitHub Advisory enrichment. Every provider query creates a new AcquisitionRun.",
        "owner": "packages/enrichment + apps/worker",
        "storage": "PostgreSQL + Artifact Store",
        "object": "enrichment.requested · child AcquisitionRun",
        "input": "The CVE-2026-48746 canonical object plus enrichment.requested.",
        "process": "Query OSV and GitHub Advisory by CVE/GHSA, then re-enter Acquisition + Evidence.",
        "output": "Affected ranges, patch version, GHSA identifier and other source-backed claims / relations.",
        "failure": "Outbox and canonical state commit together; consumers replay safely by revision and idempotency key.",
        "payload": {
          "providers": [
            "osv",
            "github-global-advisory"
          ],
          "affected": ">=0.3.0,<0.22.0",
          "patched": "0.22.0"
        },
        "note": "Enrichment is not a provenance bypass; provider output remains external evidence."
      },
      {
        "id": "projection",
        "title": "Build current vulnerability view",
        "description": "CurrentProjectionService derives the rebuildable view consumed by API and later Retrieval from revisioned knowledge.",
        "owner": "packages/intelligence/projections",
        "storage": "PostgreSQL derived state",
        "object": "current_vulnerability_view",
        "input": "knowledge.changed plus durable claims and relations.",
        "process": "Select current values while preserving source context and conflict alternatives.",
        "output": "The read-oriented current vulnerability state.",
        "failure": "The projection is rebuildable from durable revisions; rebuild failure does not modify evidence, claims or relations.",
        "payload": {
          "cve_id": "CVE-2026-48746",
          "cvss_score": 9.1,
          "affected": ">=0.3.0,<0.22.0",
          "patched": "0.22.0"
        },
        "note": "The current view is derived state, not a new evidence authority."
      }
    ],
    "pathLabel": "High-frequency vulnerability updates",
    "flowSummary": "Frequent vulnerability updates stay in a bounded working set until investigation, citation or conflict requires durable evidence and knowledge.",
    "sampleKind": "Public vulnerability case"
  },
  {
    "id": "enrichment-fixture",
    "path": "enrichment",
    "sampleKind": "Executable contract fixture",
    "title": "CVE-2026-42424 · multi-source enrichment fixture",
    "status": "Repository fixture · provider enrichment / development reference / projections regression-tested",
    "summary": "This is an executable repository fixture, not a claim that CVE-2026-42424 is a real public vulnerability. It combines OSV, GitHub Advisory, CISA KEV and an explicit GitHub PR reference around one Vulnerability to test package ranges, known exploitation, fix references, EvidenceRefs and current projections.",
    "identity": [
      "CVE-2026-42424",
      "GHSA-aaaa-bbbb-cccc",
      "pkg:pypi/vllm"
    ],
    "sourceFacts": [
      [
        "OSV fixture",
        "PyPI vllm < 0.11.1 plus GIT introduced/fixed events."
      ],
      [
        "GitHub Advisory fixture",
        "Critical; package vllm < 0.11.1; first patched 0.11.1; provider-native CWE-306."
      ],
      [
        "CISA KEV fixture",
        "Known-exploited semantics and mitigation due date for exploit-state enrichment."
      ],
      [
        "GitHub reference fixture",
        "Explicit FIX URL targets vllm-project/vllm PR #9123 for deterministic development-object relation."
      ]
    ],
    "checks": [
      "Every provider lookup creates a child AcquisitionRun and re-enters EvidenceIngress.",
      "Provider-native fields remain separate from enrichment-v1 canonical / source-specific vocabulary.",
      "Current vulnerability / affected-version / fix-status projections preserve conflict and source context."
    ],
    "links": [],
    "pathLabel": "Vulnerability Enrichment Fixture",
    "flowSummary": "The fixed fixture starts from a durable vulnerability, performs provider exact lookups through child AcquisitionRuns, fixes responses as evidence, writes evidence-backed claims / relations and rebuilds current projections. It tests the M3 enrichment contract, not live provider health.",
    "stages": [
      {
        "id": "root",
        "title": "Prepare durable Vulnerability",
        "description": "The test starts from a vulnerability already promoted into durable Knowledge.",
        "owner": "packages/intelligence/knowledge",
        "storage": "PostgreSQL",
        "object": "Vulnerability",
        "input": "CVE-2026-42424 fixture root.",
        "process": "Create stable root identity through the CVE external identifier.",
        "output": "A durable vulnerability eligible for enrichment.",
        "failure": "Cross-source enrichment does not proceed without stable root identity.",
        "payload": {
          "cve": "CVE-2026-42424",
          "fixture": true
        },
        "note": "The identifier is a contract fixture, not a website claim about a real-world vulnerability."
      },
      {
        "id": "providers",
        "title": "Run multi-source exact lookups",
        "description": "OSV, GitHub Global Advisory and CISA KEV run as independent provider enrichment.",
        "owner": "packages/enrichment/service.py",
        "storage": "child AcquisitionRun",
        "object": "IngestEnvelope",
        "input": "Canonical CVE identifier.",
        "process": "Each external read creates a child AcquisitionRun carrying provider source_id and query identity.",
        "output": "Three independent provider envelopes.",
        "failure": "A provider miss / block does not imply a negative fact; other providers can continue.",
        "payload": {
          "providers": [
            "osv",
            "github_global_advisory",
            "cisa_kev"
          ]
        },
        "note": "Enrichment cannot bypass acquisition provenance."
      },
      {
        "id": "facts",
        "title": "Map claims and relations",
        "description": "Provider mappers turn package range, patch, KEV and advisory fields into evidence-backed candidates.",
        "owner": "packages/enrichment/processors",
        "storage": "PostgreSQL Knowledge",
        "object": "Claim · Relation",
        "input": "Fixed provider observations.",
        "process": "Use registered enrichment-v1 vocabulary while retaining provider-native fields as source-specific.",
        "output": "Traceable affects-package, fix/remediation and known-exploited knowledge.",
        "failure": "Unregistered deterministic terms or invalid canonical shape fail closed.",
        "payload": {
          "vocabulary_revision": "enrichment-v1",
          "patched": "0.11.1",
          "known_exploited": true
        },
        "note": "Raw CWE fields exist, while canonical CWE relation remains explicit backlog."
      },
      {
        "id": "devref",
        "title": "Resolve explicit development reference",
        "description": "The OSV FIX URL targets PR #9123 and enters GitHubReferenceGraphService.",
        "owner": "packages/enrichment/graph",
        "storage": "PostgreSQL Knowledge",
        "object": "PullRequest · references-development-object",
        "input": "https://github.com/vllm-project/vllm/pull/9123 fixture reference.",
        "process": "Build a development-object relation only from a parseable explicit GitHub reference.",
        "output": "Evidence-backed Vulnerability → PullRequest relation.",
        "failure": "Without explicit reference, semantic similarity does not invent a PR edge.",
        "payload": {
          "pr": "vllm-project/vllm#9123",
          "origin": "deterministic_derived"
        },
        "note": "This is the seam between the development graph and vulnerability enrichment."
      },
      {
        "id": "projection",
        "title": "Rebuild current read surfaces",
        "description": "Knowledge change rebuilds current vulnerability / affected-version / fix-status projections.",
        "owner": "packages/intelligence/projections",
        "storage": "PostgreSQL derived state",
        "object": "CurrentProjection",
        "input": "Latest claims / relations.",
        "process": "Aggregate current values while exposing conflicts and source context.",
        "output": "Low-cost current vulnerability state for later M4 reads.",
        "failure": "Projections are rebuildable and cannot mutate underlying evidence / knowledge.",
        "payload": {
          "views": [
            "current_vulnerability_view",
            "current_affected_versions",
            "current_fix_status"
          ]
        },
        "note": "This is the type of read surface exercised by the M3→M4 handoff gate."
      }
    ]
  },
  {
    "id": "vllm-pr",
    "path": "selective_index",
    "title": "vllm-project/vllm · PR #43426",
    "status": "Development graph implemented; fix relations require explicit evidence",
    "summary": "PR #43426 provides direct repair context. The runtime now maps Repo / Issue / PullRequest / Commit / Release as first-class development objects and builds deterministic relations from explicit advisory/reference evidence rather than semantic similarity.",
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
        "Current boundary",
        "The development graph is implemented; whether this public PR exists in a concrete runtime instance depends on that AcquisitionRun and is not implied by the website."
      ]
    ],
    "checks": [
      "Repo, Issue, PR, Commit and Release use stable external identifiers as first-class objects.",
      "PR→merge commit, head commit, release→commit and object→repo relations remain deterministic and replayable.",
      "Vulnerability→development-object edges require explicit advisory/reference evidence or deterministic graph closure rather than semantic similarity."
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
        "id": "registry",
        "title": "Discover repository and development objects",
        "description": "The source registry owns managed repositories; the runtime reads repo / issue / PR / commit / release objects by explicit type.",
        "owner": "packages/sources/adapters/github_repo.py",
        "storage": "AcquisitionRun / GitHub",
        "object": "IngestEnvelope",
        "input": "vllm-project/vllm and explicit development-object references.",
        "process": "Create an AcquisitionRun per read and retain source / object / revision metadata.",
        "output": "GitHub development-object records ready for EvidenceIngress.",
        "failure": "Auth, rate limits and missing objects become source failures; absence is not guessed into existence.",
        "payload": {
          "source_id": "github-target-repos",
          "object_types": [
            "Repo",
            "Issue",
            "PullRequest",
            "Commit",
            "Release"
          ]
        },
        "note": "One GitHub provider can produce several structured object streams."
      },
      {
        "id": "evidence",
        "title": "Fix source revision",
        "description": "Provider output is fixed before it enters canonical knowledge.",
        "owner": "packages/intelligence/ingestion/evidence.py",
        "storage": "PostgreSQL + ArtifactStore",
        "object": "Observation · EvidenceRef",
        "input": "GitHub IngestEnvelope.",
        "process": "Preserve provider revision, request context and raw payload.",
        "output": "Replayable development-object evidence.",
        "failure": "Reprocessing the same source revision remains idempotent.",
        "payload": {
          "repo": "vllm-project/vllm",
          "object": "pull_request:43426"
        },
        "note": "Evidence and the development graph remain separate so the graph can be rebuilt."
      },
      {
        "id": "mapping",
        "title": "Map development objects",
        "description": "The GitHub mapper turns provider payloads into stable objects and structured fields.",
        "owner": "packages/intelligence/structured/github_repo.py",
        "storage": "PostgreSQL",
        "object": "Repo · PullRequest · Commit · Release",
        "input": "Evidence-backed GitHub payloads.",
        "process": "Use repo full_name, PR number, commit SHA and release tag as stable identities.",
        "output": "Development objects with external identifiers.",
        "failure": "Missing identity fields are rejected rather than semantically guessed.",
        "payload": {
          "pull_request": 43426,
          "relations": [
            "belongs-to-repo",
            "merged-as",
            "head-commit"
          ]
        },
        "note": "The implemented object surface now extends beyond repository metadata."
      },
      {
        "id": "relations",
        "title": "Build deterministic relations",
        "description": "Explicit advisory/reference data and provider fields create development-graph relations.",
        "owner": "packages/enrichment/graph",
        "storage": "PostgreSQL Knowledge",
        "object": "Relation",
        "input": "Development objects plus explicit vulnerability / advisory references.",
        "process": "Build belongs-to-repo, merged-as, head-commit, release-contains-commit and references-development-object relations.",
        "output": "A traceable repo → PR → commit → release / vulnerability graph.",
        "failure": "Without explicit evidence the state remains unknown; semantic similarity does not invent a fix edge.",
        "payload": {
          "origin": "deterministic_derived",
          "evidence_required": true
        },
        "note": "This contributes to the fix/remediation dimension in enrichment-v1."
      },
      {
        "id": "projection",
        "title": "Build repo-security current view",
        "description": "Object and relation changes trigger a rebuildable repo-security projection.",
        "owner": "packages/intelligence/projections",
        "storage": "PostgreSQL derived state",
        "object": "current_repo_security_view",
        "input": "Current Repo / Issue / PR / Commit / Release objects and relations.",
        "process": "Aggregate development-object counts and explicit security relations for later M4 reads.",
        "output": "Low-cost current development-graph state.",
        "failure": "Projection failure does not modify canonical evidence or relations.",
        "payload": {
          "object_types": [
            "Issue",
            "PullRequest",
            "Commit",
            "Release"
          ],
          "rebuildable": true
        },
        "note": "A current view is derived read state, not new source authority."
      }
    ],
    "pathLabel": "Development object graph",
    "flowSummary": "Managed development objects preserve provider revisions, map into first-class Repo / Issue / PullRequest / Commit / Release objects, then build evidence-backed deterministic relations.",
    "sampleKind": "Public development-graph case"
  },
  {
    "id": "skillsecurer",
    "path": "durable_managed",
    "title": "arXiv:2609.14079 · SkillSecurer",
    "status": "Managed Content + retrieval indexing implemented",
    "summary": "Published on 2026-09-12, this paper demonstrates durable_managed content: preserve the PDF and document revisions, parse precise chunks, always build PostgreSQL lexical FTS, then optionally add dense embeddings and evidence-gated semantic extraction when a model provider is configured.",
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
      "A new paper revision appends DocumentRevision instead of overwriting the previous PDF.",
      "Chunks retain page / text locators and advance through lexical_ready / retrieval_ready state.",
      "Semantic extraction must bind verbatim spans; discoveries outside the enrichment-v1 closed set remain exploratory."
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
        "title": "Discover paper update",
        "description": "ArxivAdapter runs the configured source search query against the Atom feed and discovers paper revisions.",
        "owner": "packages/sources/adapters/arxiv.py",
        "storage": "arXiv / AcquisitionRun",
        "object": "DiscoveredRef",
        "input": "The AI-security managed-content query plus SourceState cursor.",
        "process": "Parse Atom entries and extract arXiv id, title, published/updated timestamps and PDF URL.",
        "output": "A DiscoveredRef for arXiv:2609.14079.",
        "failure": "Missing Atom fields, rate limits and fetch failures enter source failure state and do not skip the failed checkpoint.",
        "payload": {
          "arxiv_id": "2609.14079",
          "source_id": "arxiv-ai-security"
        },
        "note": "Metadata discovery is not enough; the managed path still fetches the full document."
      },
      {
        "id": "artifact",
        "title": "Preserve original paper",
        "description": "fetch downloads the PDF and ManagedDocumentService first persists an Observation and raw artifact through EvidenceIngress.",
        "owner": "packages/intelligence/documents + ingestion",
        "storage": "PostgreSQL + S3/MinIO",
        "object": "Observation · EvidenceArtifact",
        "input": "A PDF IngestEnvelope.",
        "process": "Pin the current paper version by arXiv external_revision / content_hash.",
        "output": "An artifact traceable to the concrete paper revision.",
        "failure": "Replay returns the existing observation; a new arXiv revision does not overwrite the old artifact.",
        "payload": {
          "external_object_id": "2609.14079",
          "media_type": "application/pdf"
        },
        "note": "The original PDF is durable evidence; projections and chunks can be rebuilt."
      },
      {
        "id": "document",
        "title": "Create document revision",
        "description": "The service creates a ResearchWork canonical object and a separate DocumentRevision tied to this Observation.",
        "owner": "packages/intelligence/documents/service.py",
        "storage": "PostgreSQL",
        "object": "ResearchWork · Document · DocumentRevision",
        "input": "Observation plus parsed document metadata.",
        "process": "Use the arXiv id as external identifier, store title/source_family on the object, and bind the revision to the observation.",
        "output": "A durable ResearchWork and append-only revision record.",
        "failure": "A new document revision is appended instead of overwriting history in place.",
        "payload": {
          "object_type": "ResearchWork",
          "canonical_key": "arxiv:2609.14079",
          "change_type": "new_document"
        },
        "note": "Document is a source projection; ResearchWork is the durable knowledge object."
      },
      {
        "id": "chunks",
        "title": "Parse and chunk the paper",
        "description": "PDFDocumentParser parses the document and chunk_sections creates DocumentChunks with page / character locators.",
        "owner": "packages/intelligence/documents/parsers + chunking.py",
        "storage": "PostgreSQL",
        "object": "DocumentChunk",
        "input": "The PDF attached to the current DocumentRevision.",
        "process": "Chunk by section / page / text range, compute content_hash and mark index_status=pending.",
        "output": "Retrievable chunks with precise citation locations.",
        "failure": "Chunks are revision-derived state and retain parser/chunker version for future rebuilds.",
        "payload": {
          "locator": {
            "kind": "pdf_page",
            "page": 1
          },
          "index_status": "pending"
        },
        "note": "Later citation should resolve to a chunk locator instead of only the paper URL."
      },
      {
        "id": "index",
        "title": "Build retrieval indexes",
        "description": "The worker always builds PostgreSQL lexical FTS and optionally adds dense state when an embedding provider is configured.",
        "owner": "packages/intelligence/retrieval/indexing.py",
        "storage": "PostgreSQL FTS + pgvector",
        "object": "DocumentChunk index state",
        "input": "DocumentChunks with precise locators.",
        "process": "Lexical indexing is unconditional; dense embedding uses a provider-neutral contract.",
        "output": "lexical_ready or retrieval_ready chunks.",
        "failure": "No model configuration leaves lexical-only state without failing document ingestion.",
        "payload": {
          "lexical": "postgres-fts-simple-v1",
          "dense": "provider-neutral / optional"
        },
        "note": "M4 can distinguish lexical-only from fully retrieval-ready chunks."
      },
      {
        "id": "semantic",
        "title": "Run evidence-gated semantic extraction",
        "description": "When configured, semantic processing may write only results that resolve to exact source spans.",
        "owner": "packages/enrichment/semantic/documents.py",
        "storage": "PostgreSQL Knowledge / InsightCandidate",
        "object": "evidence-backed semantic candidate",
        "input": "DocumentChunk + exact source locator.",
        "process": "Structured extraction binds verbatim evidence; unregistered semantics remain exploratory.",
        "output": "Traceable research-semantic candidates.",
        "failure": "Model output without source resolution cannot become an accepted fact.",
        "payload": {
          "vocabulary": "enrichment-v1",
          "evidence_gate": "verbatim-span-required"
        },
        "note": "Open research semantics stay useful without silently entering formal closed-set P/R."
      },
      {
        "id": "insight",
        "title": "Create insight candidate",
        "description": "Each new DocumentRevision creates an InsightCandidate as the entry point for later semantic extraction and analysis.",
        "owner": "packages/intelligence/documents/service.py",
        "storage": "PostgreSQL",
        "object": "InsightCandidate",
        "input": "DocumentRevision plus the related ResearchWork.",
        "process": "Record change_type, evidence_maturity=raw_managed and promotion_state=candidate.",
        "output": "An insight candidate bound to the exact document revision.",
        "failure": "The candidate is not a confirmed claim; paper conclusions do not become system facts merely because ingestion succeeded.",
        "payload": {
          "change_type": "new_document",
          "evidence_maturity": "raw_managed",
          "promotion_state": "candidate"
        },
        "note": "This is the main semantic difference between managed research content and an ordinary webpage summary."
      },
      {
        "id": "change",
        "title": "Notify downstream processing",
        "description": "ResearchWork / DocumentRevision writes emit knowledge.changed through the transactional outbox for later indexing and processing.",
        "owner": "packages/intelligence/documents/service.py",
        "storage": "PostgreSQL Outbox",
        "object": "knowledge.changed",
        "input": "The knowledge revision from the document processing run.",
        "process": "Commit the knowledge change and outbox event in the same transaction.",
        "output": "Asynchronous consumers can rebuild indexes or start later processing from a known revision.",
        "failure": "Business state and notification commit together, avoiding the state-written/event-lost split.",
        "payload": {
          "topic": "knowledge.changed",
          "object": "arxiv:2609.14079"
        },
        "note": "The page does not pretend that later M4-M6 reasoning is already implemented."
      }
    ],
    "pathLabel": "Managed research content",
    "flowSummary": "Research content preserves the original PDF and document revisions first, then creates precise chunks and evidence-bound insight candidates.",
    "sampleKind": "Public research case"
  },
  {
    "id": "normative-fixture",
    "path": "durable_managed",
    "sampleKind": "Executable contract fixture",
    "title": "NIST AI RMF · normative extraction fixture",
    "status": "Managed Content → retrieval_ready → typed Requirement implemented",
    "summary": "The repository uses the nist-ai-rmf SourceDefinition and a fixed text fixture to verify the normative path: Managed Content first, lexical/dense retrieval state next, then typed Requirement extraction through the normative semantic profile. The fixture tests runtime contracts and does not pretend to be a live snapshot of the NIST page.",
    "identity": [
      "source:nist-ai-rmf",
      "NormativeDocument",
      "NormativeRequirement"
    ],
    "sourceFacts": [
      [
        "SourceDefinition",
        "nist-ai-rmf enters the common source lifecycle as durable_managed."
      ],
      [
        "Fixture semantics",
        "The test text describes AI RMF as voluntary and contains “Organizations should document AI risk controls.”"
      ],
      [
        "Typed projection",
        "The extracted Requirement starts with applicability_status=not_evaluated rather than treating extraction as an applicability decision."
      ]
    ],
    "checks": [
      "Normative text is preserved as evidence data before model extraction.",
      "Requirement retains modality / subject / action / object / applicability and verbatim evidence.",
      "Runtime policy consumes only compiled / approved RuntimePolicy rather than treating natural-language regulation as direct execution permission."
    ],
    "links": [
      [
        "NIST AI Risk Management Framework",
        "https://www.nist.gov/itl/ai-risk-management-framework"
      ]
    ],
    "pathLabel": "Normative Knowledge Fixture",
    "flowSummary": "A normative source enters durable Managed Content, gains retrieval-ready state, then produces typed Requirements through a normative profile. Applicability and RuntimePolicy remain separate layers rather than one model decision.",
    "stages": [
      {
        "id": "ingest",
        "title": "Pin normative document",
        "description": "Normative text enters EvidenceIngress through Managed Content first.",
        "owner": "packages/intelligence/documents",
        "storage": "PostgreSQL + ArtifactStore",
        "object": "DocumentRevision",
        "input": "nist-ai-rmf fixture IngestEnvelope.",
        "process": "Preserve source, revision, text and content hash.",
        "output": "Replayable normative document revision.",
        "failure": "Extraction failure produces no Requirement while raw evidence can remain available.",
        "payload": {
          "source_id": "nist-ai-rmf",
          "media_type": "text/plain"
        },
        "note": "Normative content is evidence before it is policy."
      },
      {
        "id": "index",
        "title": "Build lexical / dense retrieval state",
        "description": "The worker always builds lexical FTS; this fixture also verifies retrieval_ready state when embeddings are configured.",
        "owner": "packages/intelligence/retrieval/indexing.py",
        "storage": "PostgreSQL FTS + pgvector",
        "object": "DocumentChunk",
        "input": "Normative document chunks.",
        "process": "Lexical index plus provider-neutral dense embeddings.",
        "output": "retrieval_ready chunks.",
        "failure": "Without an embedding provider the document remains lexical_ready and readable.",
        "payload": {
          "index_status": "retrieval_ready",
          "embedding_model": "runtime-embedding"
        },
        "note": "Retrieval capability and normative semantic state remain separate."
      },
      {
        "id": "extract",
        "title": "Extract typed Requirement",
        "description": "The normative semantic profile creates a structured Requirement from source-located text.",
        "owner": "packages/enrichment/normative",
        "storage": "PostgreSQL",
        "object": "NormativeRequirement",
        "input": "Normative chunk with verbatim locator.",
        "process": "Extract modality, subject, action, object, applicability and risk mapping with source evidence.",
        "output": "Typed normative requirement.",
        "failure": "Model output without verbatim evidence cannot enter the typed projection.",
        "payload": {
          "modality": "recommendation",
          "applicability_status": "not_evaluated"
        },
        "note": "Extraction does not mean the requirement is already applicable to the current system."
      },
      {
        "id": "insight",
        "title": "Update normative insight candidate",
        "description": "Semantic processing updates the related InsightCandidate evidence maturity.",
        "owner": "apps/worker + packages/intelligence/documents",
        "storage": "PostgreSQL",
        "object": "InsightCandidate",
        "input": "Typed normative extraction result.",
        "process": "Mark normative_update / normative_extracted without turning normative text into system fact.",
        "output": "A normative knowledge entry for later applicability and policy compilation.",
        "failure": "Without model configuration, managed evidence and lexical retrieval still remain valid.",
        "payload": {
          "change_type": "normative_update",
          "evidence_maturity": "normative_extracted"
        },
        "note": "M4/M5 may read normative knowledge; the control plane consumes compiled RuntimePolicy."
      }
    ]
  },
  {
    "id": "asset-fixture",
    "path": "time_bounded",
    "sampleKind": "Executable contract fixture",
    "title": "vLLM internet asset · Shodan/Censys observation fixture",
    "status": "time_bounded query / EphemeralObservation / explicit promotion implemented",
    "summary": "This fixture uses documentation-only addresses 203.0.113.10 / 198.51.100.20 to verify the internet-asset path. Provider results first become short-lived observations carrying provider, query and observed_at; a returned host does not automatically become permanent knowledge. EvidenceIngress promotion is explicit when an observation must support a citation or InvestigationState.",
    "identity": [
      "product:vLLM",
      "203.0.113.10:8000/tcp",
      "time_bounded observation"
    ],
    "sourceFacts": [
      [
        "Shodan fixture",
        "product=vLLM, version=0.10.1, port=8000, observed_at=2026-09-26T08:00Z."
      ],
      [
        "Censys normalization fixture",
        "The provider-neutral mapper accepts the same vLLM / version / endpoint / organization / location semantics."
      ],
      [
        "Persistence boundary",
        "After a successful query ObservationModel is still empty; only service.promote() writes durable Observation."
      ]
    ],
    "checks": [
      "QuerySpec, provider, observed_at and mapping version travel with the result so a point-in-time observation cannot become a timeless fact.",
      "Missing Shodan API key returns explicit auth failure rather than an empty asset set.",
      "Asset→vulnerability affected status requires later applicability join; provider-neutral AssetObservation does not overclaim it."
    ],
    "links": [],
    "pathLabel": "Internet Asset Observation Fixture",
    "flowSummary": "Internet asset search is a time_bounded side path: provider queries first produce EphemeralObservation and only selected results are explicitly promoted. Provider health, observation time and durable Knowledge remain separate.",
    "stages": [
      {
        "id": "query",
        "title": "Issue time-bounded asset query",
        "description": "M3 invokes a time_bounded source for a concrete product / version question instead of periodically mirroring the internet.",
        "owner": "packages/enrichment/assets/service.py",
        "storage": "AcquisitionRun",
        "object": "QuerySpec",
        "input": "For example product:\"vLLM\".",
        "process": "Create an INVESTIGATION AcquisitionRun and persist query/filter metadata.",
        "output": "Provider query context.",
        "failure": "Missing credentials return SourceAuthFailed; auth failure is not interpreted as no assets.",
        "payload": {
          "source_id": "shodan-assets",
          "query": "product:\"vLLM\""
        },
        "note": "time_bounded sources are not part of the normal scheduler."
      },
      {
        "id": "observe",
        "title": "Normalize transient observation",
        "description": "Provider output maps into a provider-neutral AssetObservation.",
        "owner": "packages/enrichment/assets/service.py",
        "storage": "ephemeral runtime state",
        "object": "AssetObservation",
        "input": "Shodan / Censys provider payload.",
        "process": "Normalize ip, port, transport, product, version, organization, location and observed_at while retaining provider/query.",
        "output": "EphemeralObservation.",
        "failure": "Unknown fields stay unknown rather than inferring a complete product version.",
        "payload": {
          "ip": "203.0.113.10",
          "port": 8000,
          "product": "vLLM",
          "version": "0.10.1",
          "observed_at": "2026-09-26T08:00:00Z"
        },
        "note": "203.0.113.0/24 is documentation-only address space; this is a contract fixture, not a real exposed host."
      },
      {
        "id": "ephemeral",
        "title": "Keep EphemeralObservation",
        "description": "An external search result does not enter durable knowledge by default.",
        "owner": "Technical Design 1 asset observation contract",
        "storage": "runtime / query result",
        "object": "EphemeralObservation",
        "input": "Provider-normalized AssetObservation.",
        "process": "The result may support the current investigation while durable Observation count remains unchanged.",
        "output": "Transient evidence with query/provider/time provenance.",
        "failure": "Expired observations cannot be treated as current internet state.",
        "payload": {
          "durable_observation_before_promotion": 0,
          "time_bounded": true
        },
        "note": "This lifecycle boundary distinguishes asset search from ordinary durable sources."
      },
      {
        "id": "promote",
        "title": "Explicitly promote when needed",
        "description": "Only observations needed for answer support, citation or InvestigationState enter EvidenceIngress.",
        "owner": "packages/enrichment/assets/service.py + EvidenceIngress",
        "storage": "PostgreSQL Evidence",
        "object": "Observation",
        "input": "Selected EphemeralObservation.",
        "process": "Fix provider, query, observed_at and the raw provider response reference.",
        "output": "Durable point-in-time asset evidence.",
        "failure": "Repeated promotion is idempotent and does not erase point-in-time semantics.",
        "payload": {
          "promotion": "explicit",
          "durable_observation_after_promotion": 1
        },
        "note": "Asset→applicability join remains explicit M3 backlog."
      }
    ]
  },
  {
    "id": "bitget-incident",
    "path": "incident_signal",
    "title": "Bitget hot-wallet security incident · 2026-09-25",
    "status": "Incident source ownership and lifecycle closed; live reachability is reported separately",
    "summary": "A BlockBeats newsflash relayed Lookonchain’s report of the theft and 67,982 ETH conversion. Bitget independently confirmed the security incident, approximately $351.6M affected and withdrawals paused.",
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
        "Current boundary",
        "Signal extraction, correlation, promotion and durable incident handling are implemented; BlockBeats and Lookonchain have explicit runtime owners, while primary sources can be resolved during investigation"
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
        "id": "source-gap",
        "title": "Resolve incident source ownership",
        "description": "BlockBeats and Lookonchain have fixed runtime owners. Affected-project or vendor primary material is resolved per incident and then enters the same acquisition and evidence path.",
        "owner": "packages/sources + config/sources",
        "storage": "External sources / SourceState",
        "object": "IngestEnvelope after adapter support",
        "input": "BlockBeats newsflash, Lookonchain upstream monitoring and Bitget primary notice.",
        "process": "Acquisition preserves canonical_url, published_at, upstream_source, anchors and source role; current network reachability does not redefine runtime ownership.",
        "output": "An incident envelope matching the GenericNewsSignalExtractor schema.",
        "failure": "Provider blocking, rate limits, network failures or missing credentials are recorded as live reachability state rather than being conflated with lifecycle implementation.",
        "payload": {
          "source_role": "signal / primary",
          "upstream_source": "Lookonchain",
          "runtime_ownership": "fixed_or_dynamic"
        },
        "note": "This sample explains source roles and incident lifecycle; publication does not re-request external URLs to prove current reachability."
      },
      {
        "id": "signal",
        "title": "Extract incident signal",
        "description": "For integrated incident sources, GenericNewsSignalExtractor normalizes the envelope into a SignalItem.",
        "owner": "packages/intelligence/incident/contracts.py",
        "storage": "Redis incident signal store",
        "object": "SignalItem",
        "input": "title, summary, source role, upstream_source, entity_hints, anchors and unresolved_questions.",
        "process": "independence_key = upstream_source or source_family; a BlockBeats relay of Lookonchain therefore remains one independent source.",
        "output": "A SignalItem with provenance and strong anchors.",
        "failure": "Missing title, invalid anchors schema or invalid upstream_source type is rejected before correlation.",
        "payload": {
          "title": "Bitget security incident",
          "upstream_source": "Lookonchain",
          "anchors": {
            "address": [
              "0x770b10b273fC44Fe9197D6bF20F145c2e98463Ee"
            ]
          }
        },
        "note": "Publisher count is not independent-evidence count; the reprint chain collapses here."
      },
      {
        "id": "candidate",
        "title": "Correlate the same incident",
        "description": "IncidentCorrelator looks up existing candidates only through strong anchors such as tx_hash, address, CVE, GHSA, IOC, domain, IP, incident/advisory id and commit.",
        "owner": "packages/intelligence/incident/correlator.py",
        "storage": "Redis + TTL",
        "object": "IncidentCandidate",
        "input": "One or more SignalItems.",
        "process": "Merge by strong-anchor overlap, count independence_key values and update unresolved questions, watch_priority and next_poll_at.",
        "output": "The IncidentCandidate representing the Bitget event.",
        "failure": "Without a strong anchor, title or amount similarity alone does not force a merge into an existing candidate.",
        "payload": {
          "anchor_set": {
            "address": [
              "0x770b10b273fC44Fe9197D6bF20F145c2e98463Ee"
            ],
            "advisory_id": [
              "12560603896024"
            ]
          },
          "independent_source_count": 2
        },
        "note": "The two anchors illustrate correlation structure; this does not claim every source exposed both fields."
      },
      {
        "id": "promotion",
        "title": "Decide durable retention",
        "description": "IncidentPromotionPolicy promotes on analyst pin, primary/authority source, a direct-evidence anchor or independent corroboration on the same strong anchor.",
        "owner": "packages/intelligence/incident/promotion.py",
        "storage": "Policy decision",
        "object": "IncidentPromotionDecision",
        "input": "IncidentCandidate plus surviving SignalItems.",
        "process": "The Bitget primary notice can yield primary_or_authority promotion; BlockBeats + Lookonchain are not double-counted as independent corroboration.",
        "output": "eligible plus promotion reason.",
        "failure": "Two sources supporting different anchors do not satisfy same-anchor independent corroboration.",
        "payload": {
          "eligible": true,
          "reason": "primary_or_authority"
        },
        "note": "Promotion decides durable incident state; it does not confirm every claim attached to the event."
      },
      {
        "id": "evidence",
        "title": "Fix supporting evidence",
        "description": "PromotionService selects signals supporting the promotion reason and reconstructs them as IngestEnvelopes for EvidenceIngress.",
        "owner": "packages/intelligence/incident/promotion.py + ingestion",
        "storage": "PostgreSQL + S3/MinIO",
        "object": "Observation",
        "input": "Primary / authority / direct / independently corroborating signals chosen by policy.",
        "process": "Persist raw signal payload together with source role, upstream_source and observation metadata.",
        "output": "Source observations that the durable incident can cite.",
        "failure": "Promotion replay returns the existing SecurityIncident; a signal payload hash mismatch aborts promotion.",
        "payload": {
          "promoted_from": "incident:signal:<signal_id>",
          "source_role": "primary"
        },
        "note": "The 67,982 ETH chain claim and the fact that the incident occurred may remain backed by different observations."
      },
      {
        "id": "incident",
        "title": "Build incident and timeline",
        "description": "Promotion creates SecurityIncident, IncidentRevision, TimelineEvent and IncidentSourceLink records while preserving independence_key.",
        "owner": "packages/intelligence/storage/incident_models.py",
        "storage": "PostgreSQL",
        "object": "SecurityIncident · TimelineEvent · SourceLink",
        "input": "The promoted candidate plus selected observations.",
        "process": "Use the latest supporting signal for current_summary, create timeline/source links per observation and emit incident.changed.",
        "output": "Durable incident state with source-aware timeline.",
        "failure": "Replay of the same candidate does not duplicate the incident; source links retain upstream_source and independence_key.",
        "payload": {
          "incident_type": "security-incident",
          "lifecycle": "active",
          "promotion_reason": "primary_or_authority"
        },
        "note": "The incident aggregates sources without flattening claim-level provenance."
      },
      {
        "id": "projection",
        "title": "Build current incident view",
        "description": "CurrentProjectionService derives the rebuildable current incident view from SecurityIncident, timeline and source links.",
        "owner": "packages/intelligence/projections",
        "storage": "PostgreSQL derived state",
        "object": "current_incident_view",
        "input": "incident.changed plus the durable incident revision.",
        "process": "Aggregate lifecycle, summary, timeline and source diversity.",
        "output": "Current incident state for API and later Retrieval.",
        "failure": "Projection is derived state; rebuild failure does not damage the underlying timeline or observations.",
        "payload": {
          "incident": "Bitget security incident",
          "source_diversity": [
            "Lookonchain",
            "Bitget"
          ],
          "lifecycle": "active"
        },
        "note": "Later M4 conflict handling can continue from these source-level facts."
      }
    ],
    "pathLabel": "Security incident signals",
    "flowSummary": "Incident signals preserve source lineage, correlate by strong anchors, and become durable incidents only after primary evidence or independent corroboration satisfies policy.",
    "sampleKind": "Public incident case"
  }
];
