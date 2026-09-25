(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  var stored = null;
  try { stored = localStorage.getItem('secfusion-lang'); } catch (_) {}
  var lang = params.get('lang') === 'en' || stored === 'en' ? 'en' : 'zh';

  function applyLanguage(next, updateUrl) {
    lang = next === 'en' ? 'en' : 'zh';
    root.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.querySelectorAll('[data-zh][data-en]').forEach(function (node) {
      node.textContent = node.getAttribute('data-' + lang) || '';
    });
    document.querySelectorAll('.lang button').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
    });
    try { localStorage.setItem('secfusion-lang', lang); } catch (_) {}
    if (updateUrl) {
      var url = new URL(location.href);
      if (lang === 'en') url.searchParams.set('lang', 'en');
      else url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    document.dispatchEvent(new CustomEvent('secfusion:language', { detail: { lang: lang } }));
  }

  document.querySelectorAll('.lang button').forEach(function (button) {
    button.addEventListener('click', function () { applyLanguage(button.dataset.lang, true); });
  });
  applyLanguage(lang, false);

  var walkthrough = {
    source: {
      zh: ['01 · Source', '外部来源只提供“它观察到什么”，不直接成为系统事实。', ['SourceDefinition', 'SourceAdapter', 'DiscoveredRef'], 'packages/sources · config/sources'],
      en: ['01 · Source', 'External providers state what they observed; that is not yet a system fact.', ['SourceDefinition', 'SourceAdapter', 'DiscoveredRef'], 'packages/sources · config/sources']
    },
    acquisition: {
      zh: ['02 · Acquisition', '每次 scheduled / on-demand 读取先建立 AcquisitionRun，固定 query、parent run、cursor 与 failure。', ['AcquisitionRun', 'QuerySpec', 'IngestEnvelope'], 'packages/monitoring/acquisition'],
      en: ['02 · Acquisition', 'Every scheduled or on-demand read gets an AcquisitionRun that records query, parent run, cursor and failure.', ['AcquisitionRun', 'QuerySpec', 'IngestEnvelope'], 'packages/monitoring/acquisition']
    },
    retention: {
      zh: ['03 · Retention', 'retention_mode 决定数据进入有界 hot working set、incident staging、managed corpus 或 structured index。', ['hot_window', 'incident_signal', 'durable_managed', 'selective_index'], 'packages/monitoring'],
      en: ['03 · Retention', 'retention_mode selects a bounded hot set, incident staging, managed corpus or structured index.', ['hot_window', 'incident_signal', 'durable_managed', 'selective_index'], 'packages/monitoring']
    },
    evidence: {
      zh: ['04 · Evidence', '进入 durable state 前先固定 source revision。Observation 与 Artifact 保留原始来源，EvidenceLink 把知识重新指回证据。', ['Observation', 'EvidenceArtifact', 'EvidenceLink'], 'packages/intelligence/ingestion'],
      en: ['04 · Evidence', 'Before durable state, the source revision is pinned. Observation and Artifact preserve origin; EvidenceLink points knowledge back to evidence.', ['Observation', 'EvidenceArtifact', 'EvidenceLink'], 'packages/intelligence/ingestion']
    },
    durable: {
      zh: ['05 · Durable State', '长期状态保存 revisioned Object / Claim / Relation / Incident；projection 与 index 可重建，跨源冲突继续显式存在。', ['Object', 'Claim', 'Relation', 'SecurityIncident'], 'packages/intelligence/knowledge · projections'],
      en: ['05 · Durable State', 'Durable state keeps revisioned Object / Claim / Relation / Incident; projections and indexes are rebuildable and cross-source conflicts remain explicit.', ['Object', 'Claim', 'Relation', 'SecurityIncident'], 'packages/intelligence/knowledge · projections']
    }
  };

  function renderWalkthrough(key) {
    var panel = document.getElementById('walkthrough-panel');
    if (!panel || !walkthrough[key]) return;
    document.querySelectorAll('.walkthrough-button').forEach(function (button) {
      button.setAttribute('aria-selected', String(button.dataset.step === key));
    });
    var item = walkthrough[key][lang];
    panel.innerHTML = '<h3>' + item[0] + '</h3>' +
      '<p>' + item[1] + '</p>' +
      '<div class="contract-row">' + item[2].map(function (value) { return '<span class="contract-chip">' + value + '</span>'; }).join('') + '</div>' +
      '<div class="code-path">' + item[3] + '</div>';
  }
  document.querySelectorAll('.walkthrough-button').forEach(function (button) {
    button.addEventListener('click', function () { renderWalkthrough(button.dataset.step); });
  });
  if (document.getElementById('walkthrough-panel')) {
    renderWalkthrough('source');
    document.addEventListener('secfusion:language', function () {
      var active = document.querySelector('.walkthrough-button[aria-selected="true"]');
      renderWalkthrough(active ? active.dataset.step : 'source');
    });
  }

  fetch('project-status.json', { cache: 'no-store' }).then(function (response) {
    if (!response.ok) throw new Error('status unavailable');
    return response.json();
  }).then(function (status) {
    var values = {
      'metric-phase': status.phase,
      'metric-sources': status.source_definitions,
      'metric-migrations': status.migrations,
      'metric-commit': status.main_sha
    };
    Object.keys(values).forEach(function (id) {
      var node = document.getElementById(id);
      if (node && values[id] !== null && values[id] !== undefined) node.textContent = values[id];
    });
    var build = document.getElementById('build-meta');
    if (build) build.textContent = 'main ' + status.main_sha + ' · wiki ' + status.wiki_sha;
  }).catch(function () {
    var dot = document.querySelector('.status-dot');
    if (dot) dot.title = 'Live build metadata is injected by GitHub Actions';
  });
})();
