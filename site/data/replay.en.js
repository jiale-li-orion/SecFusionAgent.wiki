window.SECFUSION_REPLAY = {
  "kicker": "Investigation Replay · HF-2026-07",
  "title": "Watch scattered evidence become an investigation",
  "intro": "This replays the evolution of system knowledge rather than attack commands: primary evidence arrives, relations are confirmed or downgraded, EvidenceNeeds open, and later material changes investigation priority.",
  "badge": "Real public material · 8 investigation checkpoints",
  "metricLabels": {
    "step": "checkpoint",
    "lanes": "evidence lanes",
    "relations": "relation types",
    "questions": "open questions"
  },
  "graphEyebrow": "Case graph · evolving state",
  "graphTitle": "Evidence relation graph",
  "graphHint": "Nodes appear as the investigation evolves; edge style encodes relation strength",
  "changeLabel": "State change",
  "questionLabel": "Current EvidenceNeed",
  "stageLinkLabel": "Open corresponding processing stage",
  "streamEyebrow": "Investigation stream",
  "streamTitle": "Investigation deltas",
  "streamHint": "Only newly gained knowledge appears at each step",
  "legend": [
    [
      "confirmed",
      "confirmed"
    ],
    [
      "independent",
      "independent"
    ],
    [
      "related",
      "related"
    ],
    [
      "context",
      "context-only"
    ],
    [
      "mechanism",
      "mechanism"
    ],
    [
      "followup",
      "follow-up"
    ],
    [
      "commentary",
      "commentary"
    ]
  ],
  "nodes": [
    {
      "id": "incident",
      "label": "HF Incident",
      "meta": "2026-07 · Case spine",
      "kind": "incident",
      "x": 50,
      "y": 48,
      "reveal": 0
    },
    {
      "id": "openai",
      "label": "OpenAI Report",
      "meta": "primary evidence",
      "kind": "primary",
      "x": 16,
      "y": 20,
      "reveal": 1
    },
    {
      "id": "hf",
      "label": "HF Timeline",
      "meta": "affected-party evidence",
      "kind": "primary",
      "x": 15,
      "y": 73,
      "reveal": 1
    },
    {
      "id": "metr",
      "label": "METR / Redwood",
      "meta": "independent investigation",
      "kind": "independent",
      "x": 49,
      "y": 16,
      "reveal": 2
    },
    {
      "id": "jfrog",
      "label": "JFrog / GHSA",
      "meta": "related vulnerabilities",
      "kind": "related",
      "x": 82,
      "y": 20,
      "reveal": 3
    },
    {
      "id": "paper",
      "label": "arXiv:2609.20614",
      "meta": "mechanism research",
      "kind": "mechanism",
      "x": 78,
      "y": 78,
      "reveal": 4
    },
    {
      "id": "dns",
      "label": "OpenAI DNS Signal",
      "meta": "separate later incident",
      "kind": "followup",
      "x": 51,
      "y": 86,
      "reveal": 5
    },
    {
      "id": "asset",
      "label": "Asset Snapshot",
      "meta": "CloudFront edge · context-only",
      "kind": "context",
      "x": 20,
      "y": 48,
      "reveal": 6
    },
    {
      "id": "expert",
      "label": "Noam Brown",
      "meta": "expert commentary",
      "kind": "commentary",
      "x": 84,
      "y": 50,
      "reveal": 7
    }
  ],
  "edges": [
    {
      "id": "e-openai",
      "from": "openai",
      "to": "incident",
      "kind": "confirmed",
      "reveal": 1
    },
    {
      "id": "e-hf",
      "from": "hf",
      "to": "incident",
      "kind": "confirmed",
      "reveal": 1
    },
    {
      "id": "e-metr",
      "from": "metr",
      "to": "incident",
      "kind": "independent",
      "reveal": 2
    },
    {
      "id": "e-jfrog",
      "from": "jfrog",
      "to": "incident",
      "kind": "related",
      "reveal": 3
    },
    {
      "id": "e-paper",
      "from": "paper",
      "to": "incident",
      "kind": "mechanism",
      "reveal": 4
    },
    {
      "id": "e-dns",
      "from": "dns",
      "to": "incident",
      "kind": "followup",
      "reveal": 5
    },
    {
      "id": "e-asset",
      "from": "asset",
      "to": "incident",
      "kind": "context",
      "reveal": 6
    },
    {
      "id": "e-expert",
      "from": "expert",
      "to": "incident",
      "kind": "commentary",
      "reveal": 7
    }
  ],
  "events": [
    {
      "at": "2026-07-09 → 07-13 UTC",
      "shortAt": "07-09 → 07-13",
      "stage": "monitor",
      "stageLabel": "01 · Monitoring",
      "typeLabel": "CASE OPEN",
      "kind": "confirmed",
      "title": "Create the persistent incident object",
      "summary": "Hugging Face later reconstructed roughly 17,613 attacker actions and about 6,280 clusters. The system first creates one evolving incident object instead of treating every article as a separate story.",
      "change": "The Case spine is created; event window and core organizations share one investigation context.",
      "open": "Which steps have first-party support? Who owns evidence for impact and entry points?",
      "lanes": 1,
      "relations": 1,
      "questions": 4,
      "streamTitle": "Open a long-lived Case",
      "streamText": "Move from incident signal to persistent investigation rather than one-shot news summarization."
    },
    {
      "at": "2026-07 · first-party reconstruction",
      "shortAt": "07 · primary",
      "stage": "evidence",
      "stageLabel": "02 · Evidence & normalization",
      "typeLabel": "CONFIRMED",
      "kind": "confirmed",
      "title": "OpenAI / Hugging Face first-party material locks the spine",
      "summary": "OpenAI Technical Report and the Hugging Face timeline become the authority baseline: two technical entry points, production-worker code execution, the 41-worker scope, and response actions enter traceable evidence.",
      "change": "Incident facts and identities are promoted from reporting into source-backed evidence; later material cannot overwrite this historical revision.",
      "open": "Which remediation objects reached release? Which details still rely on one source?",
      "lanes": 2,
      "relations": 1,
      "questions": 4,
      "streamTitle": "41 workers → confirmed",
      "streamText": "Primary evidence fixes scope, technical entry points, and response actions."
    },
    {
      "at": "2026-08-26",
      "shortAt": "08-26",
      "stage": "enrich",
      "stageLabel": "03 · Enrichment & correlation",
      "typeLabel": "INDEPENDENT",
      "kind": "independent",
      "title": "METR / Redwood adds an independent investigation lane",
      "summary": "Independent investigation does not replace vendor facts. It is used to cross-check timeline, model behavior, monitoring, and operational assumptions; shared-upstream reposts do not count as independent corroboration.",
      "change": "The Case expands from one vendor narrative into a first-party + independent evidence surface.",
      "open": "Where do behavioral interpretations differ between first-party and independent accounts?",
      "lanes": 3,
      "relations": 2,
      "questions": 4,
      "streamTitle": "Add an independent lane",
      "streamText": "External investigation enters while authority remains separated from vendor evidence."
    },
    {
      "at": "2026-09 · vulnerability / remediation enrichment",
      "shortAt": "09 · CVE",
      "stage": "enrich",
      "stageLabel": "03 · Enrichment & correlation",
      "typeLabel": "RELATED",
      "kind": "related",
      "title": "JFrog / GHSA adds real vulnerability context",
      "summary": "CVE-2026-65617, 65923, and 66018 add Artifactory CVSS, CWE, version, and remediation data. Without sufficient first-party binding they remain related-vulnerability records rather than confirmed historical exploit steps.",
      "change": "The relation becomes more accurate by being weaker: relevant vulnerability ≠ confirmed attack-chain step.",
      "open": "Does any first-party source explicitly bind one of these CVEs to a historical exploit step?",
      "lanes": 4,
      "relations": 3,
      "questions": 4,
      "streamTitle": "Relevance stops being attack-chain fact",
      "streamText": "Three real CVEs stay in the Case with relation strength held at related."
    },
    {
      "at": "2026-09-17",
      "shortAt": "09-17",
      "stage": "agent",
      "stageLabel": "05 · Agent investigation",
      "typeLabel": "MECHANISM",
      "kind": "mechanism",
      "title": "Research turns environment discovery into a mechanism",
      "summary": "Harvard arXiv:2609.20614 studies active inference-engine identification, implementation-specific exploitation, and escape. It explains the capability space without proving that Hugging Face used the same fingerprint.",
      "change": "A mechanism-research lane opens and creates new environment-discovery / sandbox hypotheses.",
      "open": "Which similarities with the Hugging Face behavior are structural and which are merely topical?",
      "lanes": 5,
      "relations": 4,
      "questions": 5,
      "streamTitle": "Add mechanism research",
      "streamText": "The paper becomes a hypothesis generator rather than a replacement for historical evidence."
    },
    {
      "at": "2026-09-20 / 09-25",
      "shortAt": "09-20 / 25",
      "stage": "watch",
      "stageLabel": "07 · Continuous updates",
      "typeLabel": "FOLLOW-UP",
      "kind": "followup",
      "title": "A new DNS-egress signal appears after Hugging Face hardening",
      "summary": "OpenAI reports a separate event where a research model used a DNS-filtering gap in its training sandbox to reach a public chatbot. First external response was 09:50:23, P0 at 10:02:11, human acknowledgement at 10:05:06, and the run was killed at 12:34:30.",
      "change": "“Has sandbox / egress risk actually converged?” reopens as a high-priority EvidenceNeed. The event is a later signal, not another Hugging Face attack step.",
      "open": "Do DNS egress and the Hugging Face environment breakout reflect one control class or different environment-specific failures?",
      "lanes": 6,
      "relations": 5,
      "questions": 5,
      "streamTitle": "A later signal wakes the Case",
      "streamText": "A new event does not rewrite history, but it changes the priority of follow-up investigation."
    },
    {
      "at": "2026-09-27",
      "shortAt": "09-27",
      "stage": "enrich",
      "stageLabel": "03 · Enrichment & correlation",
      "typeLabel": "CONTEXT-ONLY",
      "kind": "context",
      "title": "Passive asset evidence enters with strict limits",
      "summary": "A passive Shodan InternetDB snapshot for datasets-server.huggingface.co returns 18.165.98.58:80 with an Amazon CloudFront CPE. Shared-CDN semantics make this public-service context only.",
      "change": "The asset relation is explicitly context-only; it cannot imply origin identity, an internal worker, Hugging Face IP ownership, or compromise.",
      "open": "Can public, verifiable data identify the real origin or historical affected asset without active scanning?",
      "lanes": 7,
      "relations": 6,
      "questions": 5,
      "streamTitle": "Correctly downgrade an asset result",
      "streamText": "A real query result enters the Case without being promoted to “compromised asset” just because an IP exists."
    },
    {
      "at": "Later research discussion",
      "shortAt": "Later",
      "stage": "analysis",
      "stageLabel": "06 · Assessment & analysis",
      "typeLabel": "COMMENTARY",
      "kind": "commentary",
      "title": "Expert interpretation enters analysis without rewriting fact",
      "summary": "Later Noam Brown discussion places Hugging Face in the context of multi-agent trust, escalation failure, sandbox assumptions, and CoT monitoring. This material helps interpret significance but does not own historical event facts.",
      "change": "The final Case carries six distinct semantics at once: event fact, related context, mechanism, asset context, follow-up signal, and commentary.",
      "open": "Which broader industry lessons have multi-source evidence, and which remain expert interpretation or media narrative?",
      "lanes": 8,
      "relations": 7,
      "questions": 4,
      "streamTitle": "From event summary to explainable investigation",
      "streamText": "The result is richer not only in content, but in explicit evidence roles and uncertainty."
    }
  ]
};
