(function () {
  var steps = [
    {
      id: 'external',
      zh: { title: 'External source', summary: 'NVD 或其他 provider 发布一个新 revision。系统此时只知道“来源这样说”，还没有形成 durable knowledge。', owner: 'packages/sources', storage: 'External provider', contract: 'DiscoveredRef', note: '外部内容始终是不可信输入；source authority 与系统 truth 分开。', payload: '{\n  "external_object_id": "CVE-2026-42424",\n  "external_revision": "2026-09-25T08:30:00Z"\n}' },
      en: { title: 'External source', summary: 'NVD or another provider publishes a new revision. The system knows only what that source asserted; durable knowledge does not exist yet.', owner: 'packages/sources', storage: 'External provider', contract: 'DiscoveredRef', note: 'External content remains untrusted input; source authority is distinct from system truth.', payload: '{\n  "external_object_id": "CVE-2026-42424",\n  "external_revision": "2026-09-25T08:30:00Z"\n}' }
    },
    {
      id: 'acquisition',
      zh: { title: 'AcquisitionRun', summary: 'scheduled 或 on-demand read 先建立 acquisition provenance：谁查的、查什么、cursor 在哪里、成功还是失败。', owner: 'packages/monitoring/acquisition', storage: 'PostgreSQL', contract: 'AcquisitionRun + QuerySpec', note: '后续 enrichment 的 provider query 也必须重新走这一层，不能在 processor 里偷偷 HTTP。', payload: '{\n  "trigger": "scheduled",\n  "source_id": "nvd",\n  "cursor_in": {"last_modified": "..."},\n  "status": "running"\n}' },
      en: { title: 'AcquisitionRun', summary: 'Every scheduled or on-demand read first records acquisition provenance: who queried, what was queried, cursor state and terminal outcome.', owner: 'packages/monitoring/acquisition', storage: 'PostgreSQL', contract: 'AcquisitionRun + QuerySpec', note: 'Provider queries triggered by enrichment re-enter this boundary instead of hiding HTTP inside a processor.', payload: '{\n  "trigger": "scheduled",\n  "source_id": "nvd",\n  "cursor_in": {"last_modified": "..."},\n  "status": "running"\n}' }
    },
    {
      id: 'hot',
      zh: { title: 'Hot Bug working set', summary: '高频漏洞先进入 Redis current projection。这里追求 freshness，不把所有 feed item 都复制成长期 Object / Claim。', owner: 'packages/intelligence/hot_cache', storage: 'Redis Hot Cache', contract: 'HotBugRecord', note: 'Hot state 可淘汰；淘汰不能改变 durable conclusion。', payload: '{\n  "cve_id": "CVE-2026-42424",\n  "changed_fields": ["cvss_score"],\n  "priority": 82,\n  "ttl": "bounded"\n}' },
      en: { title: 'Hot Bug working set', summary: 'High-volume vulnerability updates enter a Redis current projection first. This path optimizes freshness without copying every feed item into durable Object / Claim state.', owner: 'packages/intelligence/hot_cache', storage: 'Redis Hot Cache', contract: 'HotBugRecord', note: 'Hot state is evictable; eviction never changes a durable conclusion.', payload: '{\n  "cve_id": "CVE-2026-42424",\n  "changed_fields": ["cvss_score"],\n  "priority": 82,\n  "ttl": "bounded"\n}' }
    },
    {
      id: 'promotion',
      zh: { title: 'Promotion', summary: '满足调查、引用、benchmark、冲突或长期关系条件后，Hot Bug 才被晋升到 durable path。', owner: 'packages/intelligence/promotion', storage: 'Transaction boundary', contract: 'Promotion decision', note: 'promotion 是 working set 与长期知识之间的写入门。', payload: '{\n  "reason": "investigation_requested",\n  "cve_id": "CVE-2026-42424",\n  "promote": true\n}' },
      en: { title: 'Promotion', summary: 'A Hot Bug enters the durable path only when investigation, citation, benchmark, conflict or long-lived relation criteria require it.', owner: 'packages/intelligence/promotion', storage: 'Transaction boundary', contract: 'Promotion decision', note: 'Promotion is the write gate between a working set and durable knowledge.', payload: '{\n  "reason": "investigation_requested",\n  "cve_id": "CVE-2026-42424",\n  "promote": true\n}' }
    },
    {
      id: 'evidence',
      zh: { title: 'Evidence fixation', summary: '原始 provider revision 被固定为 Observation；需要长期保留的 JSON / HTML / PDF 进入 Artifact Store。', owner: 'packages/intelligence/ingestion', storage: 'PostgreSQL + S3/MinIO', contract: 'Observation + EvidenceArtifact + EvidenceLink', note: '从这一层开始，任何长期 claim 都能回到具体 source revision 与 locator。', payload: '{\n  "observation_id": "obs-...",\n  "artifact_id": "artifact-...",\n  "source_id": "nvd",\n  "locator": {"kind": "jsonpath", "path": "$.cve.metrics"}\n}' },
      en: { title: 'Evidence fixation', summary: 'The provider revision becomes an Observation; durable JSON / HTML / PDF content is stored in the Artifact Store.', owner: 'packages/intelligence/ingestion', storage: 'PostgreSQL + S3/MinIO', contract: 'Observation + EvidenceArtifact + EvidenceLink', note: 'From this boundary onward, every durable claim can return to a concrete source revision and locator.', payload: '{\n  "observation_id": "obs-...",\n  "artifact_id": "artifact-...",\n  "source_id": "nvd",\n  "locator": {"kind": "jsonpath", "path": "$.cve.metrics"}\n}' }
    },
    {
      id: 'knowledge',
      zh: { title: 'Canonical knowledge', summary: '系统建立 Vulnerability Object、ExternalIdentifier 与 source-backed Claim / Relation，并保存 created_revision / superseded_revision。', owner: 'packages/intelligence/knowledge', storage: 'PostgreSQL', contract: 'Object + Claim + Relation', note: '同源新 snapshot supersede 旧 current state；跨来源差异保留给后续 conflict handling。', payload: '{\n  "object": "Vulnerability:CVE-2026-42424",\n  "claim": {"predicate": "cvss_score", "value": 9.1},\n  "created_revision": 42,\n  "superseded_revision": null\n}' },
      en: { title: 'Canonical knowledge', summary: 'The system creates a Vulnerability Object, ExternalIdentifier and source-backed Claim / Relation with revision history.', owner: 'packages/intelligence/knowledge', storage: 'PostgreSQL', contract: 'Object + Claim + Relation', note: 'A new snapshot supersedes old current state from the same source; cross-source disagreement remains explicit.', payload: '{\n  "object": "Vulnerability:CVE-2026-42424",\n  "claim": {"predicate": "cvss_score", "value": 9.1},\n  "created_revision": 42,\n  "superseded_revision": null\n}' }
    },
    {
      id: 'enrichment',
      zh: { title: 'Provider-backed enrichment', summary: '事务性 outbox 触发 OSV、GitHub Advisory、CISA KEV 等富化。每个 provider query 都建立 child AcquisitionRun，再次经过 EvidenceIngress。', owner: 'packages/enrichment + worker', storage: 'PostgreSQL + Artifact Store', contract: 'enrichment.requested', note: '这条回环保证“后续补证据”与首次采集拥有同样的 provenance。', payload: '{\n  "topic": "enrichment.requested",\n  "providers": ["osv", "github-advisory", "cisa-kev"],\n  "parent_run_id": "processing-..."\n}' },
      en: { title: 'Provider-backed enrichment', summary: 'The transactional outbox triggers OSV, GitHub Advisory and CISA KEV enrichment. Every provider query creates a child AcquisitionRun and re-enters EvidenceIngress.', owner: 'packages/enrichment + worker', storage: 'PostgreSQL + Artifact Store', contract: 'enrichment.requested', note: 'This feedback loop gives follow-up evidence the same provenance guarantees as initial collection.', payload: '{\n  "topic": "enrichment.requested",\n  "providers": ["osv", "github-advisory", "cisa-kev"],\n  "parent_run_id": "processing-..."\n}' }
    },
    {
      id: 'projection',
      zh: { title: 'Current Projection', summary: 'API 与后续 Retrieval 默认读取可重建 current view；底层 revisioned claims、relations 与 evidence 继续保留。', owner: 'packages/intelligence/projections', storage: 'PostgreSQL derived state', contract: 'current_vulnerability_view', note: 'projection 可以暴露 conflict + alternatives，但不能删除底层多源事实。', payload: '{\n  "cve_id": "CVE-2026-42424",\n  "cvss_score": {"value": 9.1, "conflict": true},\n  "alternatives": [9.1, 9.8],\n  "upstream_revision": 45\n}' },
      en: { title: 'Current Projection', summary: 'API and later Retrieval read a rebuildable current view by default while revisioned claims, relations and evidence remain below.', owner: 'packages/intelligence/projections', storage: 'PostgreSQL derived state', contract: 'current_vulnerability_view', note: 'A projection may expose conflict + alternatives, but it cannot erase underlying multi-source facts.', payload: '{\n  "cve_id": "CVE-2026-42424",\n  "cvss_score": {"value": 9.1, "conflict": true},\n  "alternatives": [9.1, 9.8],\n  "upstream_revision": 45\n}' }
    }
  ];

  var lang = document.documentElement.lang === 'en' ? 'en' : 'zh';
  var nav = document.getElementById('lifecycle-nav');
  var panel = document.getElementById('lifecycle-panel');
  var active = 'external';

  function renderNav() {
    nav.innerHTML = steps.map(function (step, index) {
      return '<button class="lifecycle-step" data-id="' + step.id + '" aria-current="' + (step.id === active ? 'step' : 'false') + '">' +
        '<span class="index">' + String(index + 1).padStart(2, '0') + '</span><span>' + step[lang].title + '</span></button>';
    }).join('');
    nav.querySelectorAll('button').forEach(function (button) {
      button.addEventListener('click', function () { active = button.dataset.id; render(); });
    });
  }

  function renderPanel() {
    var step = steps.find(function (item) { return item.id === active; });
    var item = step[lang];
    panel.innerHTML = '<span class="card-kicker">' + active + '</span>' +
      '<h2>' + item.title + '</h2>' +
      '<p class="explorer-summary">' + item.summary + '</p>' +
      '<div class="explorer-meta"><div class="meta-box"><label>Owner</label><code>' + item.owner + '</code></div>' +
      '<div class="meta-box"><label>Storage</label><code>' + item.storage + '</code></div>' +
      '<div class="meta-box"><label>Contract</label><code>' + item.contract + '</code></div></div>' +
      '<pre class="payload">' + item.payload.replace(/</g, '&lt;') + '</pre>' +
      '<div class="explorer-note">' + item.note + '</div>';
  }

  function render() { renderNav(); renderPanel(); }
  document.addEventListener('secfusion:language', function (event) { lang = event.detail.lang; render(); });
  render();
})();
