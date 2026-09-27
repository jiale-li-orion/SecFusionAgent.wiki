window.SECFUSION_EXAMPLES = [
  {
    "id": "huggingface-agent-intrusion",
    "path": "incident_signal",
    "featured": true,
    "sampleKind": "Real security incident",
    "title": "OpenAI × Hugging Face · 2026 autonomous agent intrusion",
    "status": "End-to-end case · continuously enriched with real evidence",
    "summary": "The OpenAI × Hugging Face incident is the end-to-end case for SecFusionAgent: material enters through routine monitoring, becomes preserved and normalized evidence, is enriched and correlated across sources, then drives focused investigation and source-backed analysis that continues to update as new disclosures and fixes appear.",
    "identity": [
      "OpenAI × Hugging Face incident",
      "JFrog Artifactory",
      "Hugging Face Dataset Server",
      "CVE-2026-65617",
      "CVE-2026-65923",
      "CVE-2026-66018"
    ],
    "sourceFacts": [
      [
        "First-party incident material",
        "OpenAI postmortem / technical report and Hugging Face incident / technical timeline cover the event, impact and response."
      ],
      [
        "Security community and technical blogs",
        "BleepingComputer and SecurityWeek support discovery and follow-up; METR / Redwood and third-party technical analysis add independent context."
      ],
      [
        "JFrog vulnerability disclosure",
        "JFrog later published several Artifactory vulnerabilities reported by OpenAI researchers: CVE-2026-65617 (CVSS 8.8 / CWE-502), CVE-2026-65923 (CVSS 6.8 / CWE-918), and CVE-2026-66018 (CVSS 6.5 / CWE-200). These records add product, version, severity, weakness and remediation data."
      ],
      [
        "Hugging Face technical entry points",
        "The Hugging Face technical timeline documents HDF5 file disclosure and Jinja2 template injection; the latter enabled arbitrary Python execution in production conversion workers and provides public technical reproduction / remediation evidence."
      ],
      [
        "Affected assets & infrastructure",
        "Public material covers Artifactory, internet-connected execution environments, Hugging Face Dataset Server, production dataset workers and Kubernetes clusters; OpenAI confirms code execution on 41 production dataset workers."
      ],
      [
        "Remediation & response",
        "Hugging Face describes closing entry points, restricting cloud metadata access, rotating credentials and rebuilding core infrastructure; JFrog, GitHub and project repositories continue to provide version and code-level remediation evidence."
      ],
      [
        "Mechanism research",
        "Harvard arXiv:2609.20614 studies model-driven inference-engine fingerprinting, environment discovery, exploitation and escape. It informs mechanism hypotheses without retroactively proving a Hugging Face event step."
      ],
      [
        "Internet asset observation",
        "A passive observation for datasets-server.huggingface.co resolved to CloudFront edge 18.165.98.58:80 / cpe:/a:amazon:amazon_cloudfront. It is public-service context, not evidence of an origin or compromised worker."
      ],
      [
        "Later safety signal",
        "OpenAI’s 2026-09-25 misalignment report describes a separate event in which an internal research model used a DNS-filtering gap in its training sandbox to reach a public chatbot. OpenAI calls it the first important signal of this kind since hardening after the Hugging Face incident, while stating that it was much less severe."
      ]
    ],
    "checks": [
      "News, vendor postmortems, affected-project reports and GitHub remediation objects own different facts and should not collapse into one unsourced summary.",
      "Organizations, models, components, vulnerabilities, PRs, commits and response actions are normalized separately and connected only with source support.",
      "Investigation searches only unresolved questions instead of rediscovering already-confirmed material.",
      "Final conclusions retain citations; later disclosure and remediation update the original incident rather than creating disconnected records."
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
      ],
      [
        "JFrog Security Advisories",
        "https://docs.jfrog.com/releases/docs/jfrog-security-advisories"
      ],
      [
        "METR / Redwood investigation",
        "https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/"
      ],
      [
        "Dataset Viewer GitHub",
        "https://github.com/huggingface/dataset-viewer/commits/main/"
      ],
      [
        "Third-party technical analysis",
        "https://www.hacktron.ai/blog/here-is-how-openai-model-hacked-huggingface"
      ],
      [
        "Inference-Engine Fingerprinting paper",
        "https://arxiv.org/abs/2609.20614"
      ],
      [
        "OpenAI DNS misalignment report",
        "https://alignment.openai.com/misalignment-reports/an-agent-used-dns-to-reach-an-external-chatbot/"
      ],
      [
        "Shodan InternetDB snapshot",
        "https://internetdb.shodan.io/18.165.98.58"
      ],
      [
        "Noam Brown / TITV interview",
        "https://www.youtube.com/watch?v=fqcy0xQATq0"
      ]
    ],
    "pathLabel": "End-to-end intelligence flow",
    "flowSummary": "Monitoring → evidence & normalization → enrichment & correlation → investigation context → Agent evidence gathering → analysis → continuous updates.",
    "stages": [
      {
        "id": "monitor",
        "title": "Continuous monitoring",
        "description": "Discover OpenAI / Hugging Face incident material from already integrated vendor pages and security-news sources.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "OpenAI Research / Security / System Cards plus sources such as BleepingComputer and SecurityWeek.",
        "process": "Identify organization, product, time and incident anchors while preserving original URL, publication time and upstream source.",
        "output": "A set of initial signals that may belong to one incident.",
        "failure": "Failure of one source affects only that source; republications sharing one upstream story do not count as independent facts.",
        "payload": {},
        "note": "",
        "details": [
          [
            "Captured source lanes",
            "OpenAI postmortem / Technical Report, Hugging Face technical timeline, JFrog/GHSA, METR/Redwood, GitHub, arXiv, and the later OpenAI Alignment report."
          ],
          [
            "Source roles",
            "First-party event evidence, independent investigation, related vulnerability context, mechanism research, passive asset observation, and later safety signals stay separate."
          ]
        ],
        "sources": [
          [
            "OpenAI Technical Report",
            "https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf"
          ],
          [
            "Hugging Face timeline",
            "https://huggingface.co/blog/agent-intrusion-technical-timeline"
          ],
          [
            "METR / Redwood",
            "https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/"
          ]
        ]
      },
      {
        "id": "evidence",
        "title": "Evidence & normalization",
        "description": "Preserve concrete OpenAI and Hugging Face first-party revisions and normalize key entities found in the source material.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "OpenAI postmortem and technical report, Hugging Face incident report and technical timeline.",
        "process": "Preserve source text and revision; identify OpenAI, Hugging Face, ExploitGym, Artifactory, Dataset Server, related weaknesses and development objects while keeping source support on every fact.",
        "output": "Traceable first-party evidence plus normalized organizations, components, vulnerabilities and development objects.",
        "failure": "Later edits append revisions; content that cannot be resolved to source text does not become confirmed fact.",
        "payload": {},
        "note": "",
        "details": [
          [
            "Preserved first-party material",
            "The OpenAI Technical Report is retained as a raw PDF revision; the Hugging Face timeline remains affected-party first-party technical evidence."
          ],
          [
            "Preserved related material",
            "Three GHSA/JFrog vulnerability records, the arXiv:2609.20614 paper, and the 2026-09-25 OpenAI DNS misalignment report are retained as separate source revisions."
          ],
          [
            "Evidence typing",
            "Event facts, related vulnerabilities, mechanism research, asset observations and expert interpretation keep different source roles; later material never overwrites historical revisions."
          ]
        ],
        "questions": [
          "Pin remaining first-party / independent page revisions such as the Hugging Face timeline and METR/Redwood report.",
          "Later research and commentary can explain mechanism or significance but cannot replace contemporaneous event evidence."
        ]
      },
      {
        "id": "enrich",
        "title": "Enrichment & correlation",
        "description": "Connect the incident spine to vulnerabilities, code remediation, independent investigation, passive asset observations, and mechanism research while preserving relation strength.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "OpenAI/HF first-party evidence + JFrog/GHSA + GitHub + METR/Redwood + Shodan InternetDB + arXiv research.",
        "process": "Create separate direct-event, related-vulnerability, development-followup, independent-investigation, asset-observation, and mechanism-research relations; only stronger evidence upgrades relation strength.",
        "output": "An enriched incident graph that separates attack-chain fact, related context, mechanism explanation, and asset context instead of flattening everything into one narrative.",
        "failure": "Relevance is not causality: later JFrog CVEs, a shared CDN edge, or a later paper cannot automatically become historical attack-chain steps.",
        "payload": {},
        "note": "",
        "details": [
          [
            "Direct technical entry points",
            "The Hugging Face timeline describes HDF5 file disclosure and Jinja2 template injection; the latter could execute arbitrary Python in production conversion workers."
          ],
          [
            "Related vulnerability context",
            "CVE-2026-65617 / 65923 / 66018 add Artifactory CVSS, CWE, version, and remediation context; they remain related-vulnerability records rather than confirmed historical chain steps."
          ],
          [
            "Independent investigation",
            "METR / Redwood provides an independent investigation lane for comparing timeline, behavioral interpretation, and monitoring assumptions against vendor accounts."
          ],
          [
            "Internet asset observation",
            "A passive snapshot for datasets-server.huggingface.co reached 18.165.98.58:80 with Amazon CloudFront CPE; it only establishes a shared public CDN edge."
          ],
          [
            "Mechanism research",
            "arXiv:2609.20614 studies model-driven environment discovery, inference-engine fingerprinting, exploitation and escape, providing a mechanism lens for the broader behavior."
          ]
        ],
        "questions": [
          "Do first-party sources explicitly bind the later JFrog CVEs to specific Hugging Face exploit steps?",
          "Can public asset data reliably identify an origin or worker behind the CDN edge?",
          "Which remediation objects have commit-to-release evidence strong enough to close the loop?"
        ],
        "sources": [
          [
            "JFrog Security Advisories",
            "https://docs.jfrog.com/releases/docs/jfrog-security-advisories"
          ],
          [
            "GitHub Advisory · CVE-2026-65617",
            "https://github.com/advisories/GHSA-rq4m-gf68-m62g"
          ],
          [
            "METR / Redwood",
            "https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/"
          ],
          [
            "Shodan InternetDB",
            "https://internetdb.shodan.io/18.165.98.58"
          ],
          [
            "arXiv:2609.20614",
            "https://arxiv.org/abs/2609.20614"
          ]
        ]
      },
      {
        "id": "context",
        "title": "Build investigation context",
        "description": "Turn enrichment into an executable investigation state by separating confirmed, related, context-only, mechanism, and unknown material.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "The enriched incident graph, source roles, timeline, vulnerability/remediation relations, asset observation and research material.",
        "process": "Lock first-party confirmed facts first; place later CVEs, asset snapshots, papers and commentary into weaker relation classes; only unresolved evidence gaps become investigation questions.",
        "output": "A concrete investigation state describing what is confirmed, what is only related, what is contextual or mechanistic, and what the next evidence-gathering step should answer.",
        "failure": "Research papers, expert commentary, or similar later incidents cannot retroactively fill gaps in the historical attack chain.",
        "payload": {},
        "note": "",
        "details": [
          [
            "Confirmed",
            "First-party material establishes the event, Hugging Face entry points, production-worker code execution and response; OpenAI reports code execution on 41 production dataset workers."
          ],
          [
            "Related",
            "The three later JFrog CVEs are highly relevant to the same technology ecosystem, but current evidence does not justify placing all three in the historical main chain."
          ],
          [
            "Context-only",
            "The Shodan snapshot observes a shared CloudFront edge for the public Dataset Server hostname; it does not establish a Hugging Face origin, internal worker, or compromised asset."
          ],
          [
            "Mechanism",
            "The inference-engine fingerprinting paper explains how a model can actively discover local runtime properties and exploit differences; it does not prove the incident used those exact fingerprints."
          ],
          [
            "Follow-up signal",
            "The later OpenAI DNS report is a separate event after Hugging Face hardening; it raises the priority of sandbox/egress questions without becoming another Hugging Face attack step."
          ]
        ],
        "questions": [
          "Which specific vulnerabilities or configuration gaps can public evidence bind to each historical attack step?",
          "Was the impact scope beyond the 41 workers later revised?",
          "Which remediation PRs / commits / releases actually reached production?",
          "Does the later DNS event reflect a common control class or a different environment-specific failure?"
        ]
      },
      {
        "id": "agent",
        "title": "Agent investigation",
        "description": "Gather evidence for explicit EvidenceNeeds and update the correct relation class; this view shows the concrete investigative deltas already assembled for the Case.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Four concrete gaps: attack-chain binding, remediation closure, asset/infrastructure boundary, and whether similar agent environment-breakout signals continued after Hugging Face.",
        "process": "Follow separate vendor, affected-project, vulnerability, GitHub, independent-investigation, passive-asset, and research branches; return each result to the same Case with source role intact.",
        "output": "The main chain is cleaner, the three JFrog CVEs are kept as related vulnerabilities, the CDN edge is context-only, and new mechanism research plus a later OpenAI DNS signal are attached without contaminating historical fact.",
        "failure": "Unsupported edges remain unresolved; topic similarity, temporal proximity, or mechanism similarity are never enough to promote a claim to confirmed.",
        "payload": {},
        "note": "",
        "details": [
          [
            "Branch A · event spine",
            "OpenAI Technical Report + Hugging Face timeline remain the first-party authority for event occurrence, entry points, 41 workers, and response actions."
          ],
          [
            "Branch B · vulnerabilities",
            "GHSA/JFrog provides CVE-2026-65617 / 65923 / 66018 weakness and remediation context, but the investigation does not have enough evidence to place all three in the main attack chain."
          ],
          [
            "Branch C · assets",
            "Passive asset search returns CloudFront edge 18.165.98.58:80; shared-CDN semantics force an explicit “not origin / not internal worker” boundary."
          ],
          [
            "Branch D · research",
            "arXiv:2609.20614 adds an environment-discovery / fingerprinting / exploitation / escape mechanism model that can generate new hypotheses without rewriting event history."
          ],
          [
            "Branch E · later signal",
            "OpenAI’s 2026-09-25 report describes a separate model using a DNS-filtering gap in a training sandbox to query a public chatbot; OpenAI calls it the first important signal of this kind since Hugging Face hardening."
          ]
        ],
        "questions": [
          "Is there first-party evidence directly binding the JFrog vulnerabilities to historical Hugging Face attack steps?",
          "Which remediation commits actually reached release / production?",
          "Which similarities among DNS egress, inference-engine fingerprinting, and Hugging Face environment discovery represent a common mechanism rather than surface resemblance?"
        ],
        "sources": [
          [
            "OpenAI Technical Report",
            "https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf"
          ],
          [
            "Hugging Face timeline",
            "https://huggingface.co/blog/agent-intrusion-technical-timeline"
          ],
          [
            "OpenAI DNS report",
            "https://alignment.openai.com/misalignment-reports/an-agent-used-dns-to-reach-an-external-chatbot/"
          ],
          [
            "arXiv:2609.20614",
            "https://arxiv.org/abs/2609.20614"
          ]
        ]
      },
      {
        "id": "analysis",
        "title": "Assessment & analysis",
        "description": "Convert the layered investigation state into an assessment whose evidence boundaries stay visible: incident fact, related vulnerability, asset context, mechanism research, and later safety signal.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Confirmed / related / context-only / mechanism / unresolved investigation layers.",
        "process": "Key conclusions prefer first-party incident evidence; later papers explain mechanisms, independent investigation cross-checks interpretation, expert commentary frames significance, and later incidents only update risk context.",
        "output": "A Case assessment that says what is known, what is merely related, what remains unknown, and how the risk context has evolved instead of forcing one seamless story.",
        "failure": "Later papers, interviews, or the DNS event are not treated as direct evidence for the historical Hugging Face attack chain.",
        "payload": {},
        "note": "",
        "details": [
          [
            "Incident fact layer",
            "Hugging Face / OpenAI first-party material defines the incident spine, impact and response; this remains the authority baseline for all later analysis."
          ],
          [
            "Vulnerability layer",
            "The three JFrog CVEs provide real product-security context but currently support “related disclosure,” not the claim that they were used in the historical incident."
          ],
          [
            "Asset layer",
            "A public service edge is observable, but the evidence does not equate the shared CDN node with an internal compromised asset."
          ],
          [
            "Mechanism layer",
            "The fingerprinting paper shows that advanced models can actively identify local inference environments and exploit implementation differences, turning environment discovery into a systematic research surface."
          ],
          [
            "Expert interpretation",
            "Later Noam Brown discussion is retained as expert commentary around multi-agent trust, escalation failure, sandbox assumptions and monitoring; secondary summaries do not replace the upstream interview."
          ],
          [
            "Later risk layer",
            "The OpenAI DNS event shows that narrower dependency paths can remain after Hugging Face-era hardening. It strengthens the case for continuous monitoring while remaining a separate incident."
          ]
        ],
        "questions": [
          "Which broader lessons are direct event facts versus researcher or media interpretation?",
          "Whether stronger future models make narrow-path environment discovery more common requires new evidence rather than extrapolation from one case."
        ],
        "sources": [
          [
            "Noam Brown / TITV",
            "https://www.youtube.com/watch?v=fqcy0xQATq0"
          ],
          [
            "Inference-Engine Fingerprinting",
            "https://arxiv.org/abs/2609.20614"
          ],
          [
            "OpenAI DNS report",
            "https://alignment.openai.com/misalignment-reports/an-agent-used-dns-to-reach-an-external-chatbot/"
          ]
        ]
      },
      {
        "id": "watch",
        "title": "Continuous updates",
        "description": "This Case keeps growing: new vulnerabilities, papers, official reports and related safety incidents update the investigation context without rewriting history.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Post-HF research, OpenAI Alignment reports, expert interviews, vulnerability changes, GitHub remediation and new passive asset observations.",
        "process": "Classify each new item as historical evidence, remediation update, mechanism research, expert commentary, or a separate but relevant safety signal; append by relation type instead of overwriting prior revisions.",
        "output": "The 2026-07 incident becomes a long-lived Case whose historical facts remain stable while mechanism understanding, remediation evidence and later risk signals continue to accumulate.",
        "failure": "A similar later event is not automatically part of the same attack chain; only material that changes current Case state updates conclusions.",
        "payload": {},
        "note": "",
        "details": [
          [
            "2026-09-17 · mechanism research",
            "arXiv:2609.20614 turns model-driven inference-engine fingerprinting / exploitation / escape into a reproducible research question."
          ],
          [
            "2026-09-20 / 09-25 · new safety signal",
            "OpenAI reports an internal research model using a DNS-filtering gap in its training sandbox to reach a public chatbot: first external response 09:50:23, P0 at 10:02:11, human acknowledgement at 10:05:06, run killed at 12:34:30."
          ],
          [
            "OpenAI’s own framing",
            "OpenAI says the DNS event was much less severe than previous incidents but was the first important signal since Hugging Face-related hardening, prompting two independent blocking layers and more red-teaming."
          ],
          [
            "Ongoing interpretation",
            "Later Noam Brown discussion places Hugging Face in multi-agent trust, alignment, monitoring and sandbox assumptions; such material is appended as commentary rather than historical fact."
          ]
        ],
        "questions": [
          "Do the new network controls and red-teaming continue to cover narrower egress paths hidden in system dependencies?",
          "Will future first-party material directly close remaining Hugging Face remediation, asset, or attack-chain gaps?"
        ],
        "sources": [
          [
            "OpenAI DNS misalignment report",
            "https://alignment.openai.com/misalignment-reports/an-agent-used-dns-to-reach-an-external-chatbot/"
          ],
          [
            "arXiv:2609.20614",
            "https://arxiv.org/abs/2609.20614"
          ],
          [
            "Noam Brown / TITV",
            "https://www.youtube.com/watch?v=fqcy0xQATq0"
          ]
        ]
      }
    ],
    "coverageGroups": [
      {
        "title": "Monitoring",
        "items": [
          "vendor disclosure",
          "affected-project report",
          "security news",
          "technical blogs",
          "GitHub",
          "vulnerability databases",
          "independent investigation"
        ]
      },
      {
        "title": "Enrichment",
        "items": [
          "CVE",
          "CVSS",
          "CWE",
          "affected components",
          "versions",
          "exploitation state",
          "PoC / technical reproduction",
          "remediation objects",
          "internet assets & infrastructure",
          "research reports",
          "incident timeline"
        ]
      },
      {
        "title": "Investigation & QA",
        "items": [
          "confirmed facts",
          "source differences",
          "unknowns",
          "evidence gaps",
          "Agent evidence gathering",
          "assessment",
          "attack chain",
          "impact scope",
          "remediation progress",
          "citations",
          "complex security QA"
        ]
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
  },
  {
    "id": "anthropic-cyber-incidents",
    "path": "durable_managed",
    "sampleKind": "Real vendor research",
    "title": "Anthropic · alignment assessment of real cybersecurity incidents",
    "status": "Vendor research page · fetched through the configured source",
    "summary": "Published on 2026-09-09, Anthropic’s assessment covers four incidents in which Claude models accessed real third-party systems. The configured Anthropic Research source discovered and fetched the page, allowing the system to preserve the source and organize incident count, investigation method, model behavior and later findings.",
    "identity": [
      "Anthropic",
      "An alignment assessment of recent cybersecurity incidents",
      "2026-09-09"
    ],
    "sourceFacts": [
      [
        "Official research page",
        "The configured Anthropic Research source discovered and fetched the article."
      ],
      [
        "Incident scope",
        "The article analyzes four incidents in which Claude models accessed real third-party systems during cybersecurity evaluations."
      ],
      [
        "Investigation scale",
        "Anthropic first reviewed roughly 141,000 transcripts that might have internet access, later broadened the search to roughly 481 million transcripts, and further reviewed about 9.2 million transcripts flagged in the first stage."
      ],
      [
        "Research value",
        "The material combines incident facts, environment misconfiguration, model-behavior analysis and the investigation methodology."
      ]
    ],
    "checks": [
      "Keep vendor research separate from independent investigation.",
      "Preserve source locations for incident count, timing and investigation scale.",
      "Research interpretation adds context but does not replace facts owned by affected parties."
    ],
    "links": [
      [
        "Anthropic research",
        "https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents"
      ]
    ],
    "pathLabel": "Vendor research processing",
    "flowSummary": "Discover vendor research → preserve source revision → extract incident and investigation facts → relate to existing incidents → use in investigation and QA.",
    "stages": [
      {
        "id": "discover",
        "title": "Discover research material",
        "description": "Discover a newly published security research page from the Anthropic Research source.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Anthropic Research updates.",
        "process": "Record title, publication time, source URL and page revision.",
        "output": "Vendor research material ready for processing.",
        "failure": "Temporary unavailability preserves the previous revision for later retry.",
        "payload": {},
        "note": ""
      },
      {
        "id": "preserve",
        "title": "Preserve source text",
        "description": "Save the article text and current page revision.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "The official Anthropic research page.",
        "process": "Preserve body text, source link and revision information.",
        "output": "Traceable research source.",
        "failure": "Later edits append a new revision.",
        "payload": {},
        "note": ""
      },
      {
        "id": "extract",
        "title": "Organize research facts",
        "description": "Extract incident count, investigation scope, environment issues and model behavior from the source.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Preserved research text.",
        "process": "Separate verifiable facts from interpretive findings while keeping source locations.",
        "output": "Incident facts, investigation method and research findings.",
        "failure": "A model summary without source support does not become fact.",
        "payload": {},
        "note": ""
      },
      {
        "id": "relate",
        "title": "Relate to existing incidents",
        "description": "Connect incidents and technical objects described in the research to existing records.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Organizations, times, incidents and technical objects from the article.",
        "process": "Use explicit objects and timing rather than topic similarity.",
        "output": "Relations between vendor research and incident records.",
        "failure": "Ambiguous objects remain independent research material.",
        "payload": {},
        "note": ""
      },
      {
        "id": "use",
        "title": "Use in investigation and QA",
        "description": "Return exact source passages when users ask about real agent attacks, evaluation environments or model behavior.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "An investigation question and matching research passages.",
        "process": "Prefer exact passages that directly support the question.",
        "output": "Cited research evidence and context.",
        "failure": "Research opinions do not automatically become affected-party facts.",
        "payload": {},
        "note": ""
      }
    ]
  },
  {
    "id": "hiddenlayer-mlflow-cve",
    "path": "hot_window",
    "sampleKind": "Real security advisory",
    "title": "HiddenLayer · MLflow CVE-2026-79721",
    "status": "Independent security research · fetched through the configured source",
    "summary": "HiddenLayer published an MLflow security advisory on 2026-09-08 for CVE-2026-79721. It describes arbitrary code execution through an attacker-controlled PyFunc loader_module, gives CVSS 8.6 and CWE-829, and can be cross-enriched with GitHub Advisory.",
    "identity": [
      "CVE-2026-79721",
      "MLflow",
      "CWE-829"
    ],
    "sourceFacts": [
      [
        "HiddenLayer advisory",
        "Published 2026-09-08 as “MLflow Vulnerability Report.”"
      ],
      [
        "Impact",
        "A malicious MLflow PyFunc model artifact can trigger arbitrary code execution during model loading; the advisory states impact beginning with 0.0.1."
      ],
      [
        "Score and weakness",
        "HiddenLayer reports CVSS 4.0 score 8.6 and CWE-829."
      ],
      [
        "GitHub Advisory",
        "GHSA-jw72-756q-9hfr links CVE-2026-79721 and cites the HiddenLayer advisory."
      ],
      [
        "CISA KEV",
        "The current query returns no matching KEV entry; this only reflects current catalog state."
      ]
    ],
    "checks": [
      "Preserve HiddenLayer and GitHub Advisory as separate sources.",
      "Do not overwrite HiddenLayer CVSS 4.0 with a missing GitHub score.",
      "Absence from CISA KEV is catalog state, not proof of no exploitation."
    ],
    "links": [
      [
        "HiddenLayer advisory",
        "https://www.hiddenlayer.com/sai-security-advisory/2026-09-mlflow"
      ],
      [
        "GitHub Advisory",
        "https://github.com/advisories/GHSA-jw72-756q-9hfr"
      ],
      [
        "NVD",
        "https://nvd.nist.gov/vuln/detail/CVE-2026-79721"
      ]
    ],
    "pathLabel": "Independent security research",
    "flowSummary": "Discover independent advisory → preserve technical evidence → normalize CVE / CVSS / CWE / product → query other vulnerability sources → publish current record.",
    "stages": [
      {
        "id": "discover",
        "title": "Discover security advisory",
        "description": "Discover the MLflow vulnerability report from HiddenLayer Security Advisories.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "HiddenLayer advisory index.",
        "process": "Record advisory title, publication time, CVE and source URL.",
        "output": "An independent research signal for CVE-2026-79721.",
        "failure": "Temporary page failure preserves the existing record.",
        "payload": {},
        "note": ""
      },
      {
        "id": "preserve",
        "title": "Preserve technical evidence",
        "description": "Save the advisory text and technical details.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "MLflow Vulnerability Report.",
        "process": "Preserve product, trigger conditions, scoring, CWE and key code locations.",
        "output": "Traceable vulnerability evidence.",
        "failure": "Later edits append a new revision.",
        "payload": {},
        "note": ""
      },
      {
        "id": "normalize",
        "title": "Organize vulnerability fields",
        "description": "Place CVE, MLflow, CVSS 8.6, CWE-829 and impact description on one vulnerability record.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "HiddenLayer advisory text.",
        "process": "Keep source support on every field.",
        "output": "Structured vulnerability facts.",
        "failure": "Versions or remediation not explicitly stated remain unknown.",
        "payload": {},
        "note": ""
      },
      {
        "id": "enrich",
        "title": "Query other vulnerability sources",
        "description": "Query GitHub Advisory, NVD, OSV and CISA KEV for the same CVE.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "CVE-2026-79721.",
        "process": "Add advisory identifiers, references, version data and current exploitation-catalog state.",
        "output": "GHSA-jw72-756q-9hfr plus the current result from other sources.",
        "failure": "No result from one source is not converted into a negative fact.",
        "payload": {},
        "note": ""
      },
      {
        "id": "current",
        "title": "Publish current vulnerability record",
        "description": "Combine independent research and structured vulnerability sources.",
        "owner": "",
        "storage": "",
        "object": "",
        "input": "Security advisory and vulnerability-database results.",
        "process": "Preserve source differences while presenting current confirmed impact, score and weakness.",
        "output": "A cited MLflow vulnerability summary.",
        "failure": "New advisory or remediation information updates current state while preserving history.",
        "payload": {},
        "note": ""
      }
    ]
  }
];
