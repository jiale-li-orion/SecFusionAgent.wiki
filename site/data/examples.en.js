window.SECFUSION_EXAMPLES = [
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
    "flowSummary": "Frequent vulnerability updates stay in a bounded working set until investigation, citation or conflict requires durable evidence and knowledge."
  },
  {
    "id": "vllm-pr",
    "path": "selective_index",
    "title": "vllm-project/vllm · PR #43426",
    "status": "Repo metadata implemented; PR / commit graph pending",
    "summary": "PR #43426 provides direct repair context for the vulnerability. The current selective_index path persists target-repository metadata and source evidence, while PR / issue / commit graph ingestion is not implemented yet.",
    "identity": [
      "repo:vllm-project/vllm",
      "pull_request:43426",
      "GHSA-94f4-hr76-p5j6"
    ],
    "sourceFacts": [
      [
        "Repository",
        "vllm-project/vllm is already in the target-repo registry"
      ],
      [
        "Pull request",
        "Merged 2026-05-22 and explicitly references GHSA-94f4-hr76-p5j6"
      ],
      [
        "Current boundary",
        "The mapper currently handles repository payloads only; PR / commit objects are not part of the graph yet"
      ]
    ],
    "checks": [
      "repo full_name, provider id and node_id already work as stable external identifiers.",
      "Mutable repository fields use replace_predicates to close old same-source current state.",
      "PR #43426 cannot yet be ingested as a first-class object; the PR / commit graph is an explicit source-expansion gap."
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
        "title": "Discover target repository",
        "description": "The GitHub repo source reads managed repositories from the registry and maintains the collection cursor from repository update timestamps.",
        "owner": "config/sources + packages/sources/adapters/github_repo.py",
        "storage": "SourceState / AcquisitionRun",
        "object": "DiscoveredRef",
        "input": "The configured vllm-project/vllm target repository.",
        "process": "discover identifies the current repository metadata revision and fetch calls the GitHub repository API.",
        "output": "A repository IngestEnvelope.",
        "failure": "GitHub auth, rate limit and schema errors are recorded on AcquisitionRun and do not advance the cursor.",
        "payload": {
          "source_id": "github-target-repos",
          "repo_full_name": "vllm-project/vllm"
        },
        "note": "The current source contract operates at repository granularity, not PR granularity."
      },
      {
        "id": "evidence",
        "title": "Fix repository snapshot",
        "description": "StructuredIndexService calls EvidenceIngress before mapping, fixing the repository API snapshot as an Observation.",
        "owner": "packages/intelligence/structured/service.py",
        "storage": "PostgreSQL + S3/MinIO",
        "object": "Observation",
        "input": "The GitHub repository IngestEnvelope.",
        "process": "Persist the raw provider payload and source revision before entering the mapper.",
        "output": "A replayable repository observation.",
        "failure": "Replay of the same observation does not create duplicate durable state.",
        "payload": {
          "full_name": "vllm-project/vllm",
          "object_type": "repository"
        },
        "note": "selective_index still fixes evidence first; it is not merely a search index."
      },
      {
        "id": "mapping",
        "title": "Extract repository fields",
        "description": "GitHubRepoMapper converts the provider payload into a Repo object, stable identifiers and repository claims.",
        "owner": "packages/intelligence/structured/github_repo.py",
        "storage": "Normalization candidate",
        "object": "Repo · ClaimCandidate",
        "input": "Raw repository JSON tied to the Observation.",
        "process": "Extract full_name, provider id, node_id, default branch, visibility, stars, forks, language, license and timestamps.",
        "output": "A Repo root object, repository claims and replace_predicates.",
        "failure": "Missing full_name violates the schema contract and is rejected rather than guessed.",
        "payload": {
          "canonical_key": "github:vllm-project/vllm",
          "identifiers": [
            "github_repo",
            "github_repo_id",
            "github_node_id"
          ]
        },
        "note": "New same-source repository snapshots close old mutable current claims."
      },
      {
        "id": "knowledge",
        "title": "Write durable repository state",
        "description": "EvidenceBackedKnowledgeWriter commits the Repo candidate to canonical knowledge and creates a knowledge revision.",
        "owner": "packages/intelligence/knowledge",
        "storage": "PostgreSQL",
        "object": "Repo · Claim · KnowledgeRevision",
        "input": "The GitHubRepoMapper candidate.",
        "process": "Write the Repo object and claims through the evidence-backed writer.",
        "output": "Traceable current and historical repository fields.",
        "failure": "Repeated snapshots are idempotent by source revision; removed same-source fields are closed through replace_predicates.",
        "payload": {
          "repo": "vllm-project/vllm",
          "claims": [
            "github_default_branch",
            "github_language",
            "github_pushed_at"
          ]
        },
        "note": "The implemented path stops here; PR #43426 is not yet a first-class Object / Relation."
      },
      {
        "id": "gap",
        "title": "Expand code-change relations",
        "description": "PR #43426 demonstrates why repo-level metadata is insufficient to represent which change repaired a vulnerability. It is a concrete acceptance target for source expansion.",
        "owner": "Not implemented",
        "storage": "To be designed",
        "object": "PullRequest · Commit · fixes Relation",
        "input": "PR #43426, its merge commit and GHSA-94f4-hr76-p5j6.",
        "process": "A future adapter must ingest PR / commit objects and use the explicit Fixes GHSA relation to connect them to the vulnerability.",
        "output": "A traceable repo → PR → commit → vulnerability graph.",
        "failure": "Until that adapter exists, the website must not present the PR as an object already ingested by runtime.",
        "payload": {
          "planned_object": "PullRequest:43426",
          "planned_relation": "fixes -> GHSA-94f4-hr76-p5j6"
        },
        "note": "This stage is an explicit implementation gap rather than part of the completed path."
      }
    ],
    "pathLabel": "Target repository indexing",
    "flowSummary": "The implemented path persists repository snapshots and durable repository state; PR #43426 is the acceptance target for later PR/commit graph expansion."
  },
  {
    "id": "skillsecurer",
    "path": "durable_managed",
    "title": "arXiv:2609.14079 · SkillSecurer",
    "status": "Current path implemented",
    "summary": "Published on 2026-09-12, this paper studies prompt-injection risks in AI agent skills. The durable_managed path stores document revisions, the raw PDF, chunks and an InsightCandidate.",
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
      "A paper update creates a new DocumentRevision instead of replacing the previous PDF.",
      "Chunk locators preserve page / text range so later citations can return to source text.",
      "InsightCandidate currently uses evidence_maturity=raw_managed and still requires later semantic processing."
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
    "flowSummary": "Research content preserves the original PDF and document revisions first, then creates precise chunks and evidence-bound insight candidates."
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
    "flowSummary": "Incident signals preserve source lineage, correlate by strong anchors, and become durable incidents only after primary evidence or independent corroboration satisfies policy."
  }
];
