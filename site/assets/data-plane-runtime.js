(function () {
  'use strict';

  var data = window.DATA_PLANE_RUNTIME;
  var root = document.querySelector('[data-dp-runtime]');
  if (!data || !root) return;

  var lang = root.getAttribute('data-dp-lang') || 'zh';
  var categoryNames = lang === 'zh' ? {
    vulnerability: '漏洞', development: '开发', academic: '学术', vendor: '厂商',
    independent: '独立研究', normative: '规范', assets: '资产', incidents: '事件'
  } : {
    vulnerability: 'Vulnerability', development: 'Development', academic: 'Academic', vendor: 'Vendor',
    independent: 'Independent', normative: 'Normative', assets: 'Assets', incidents: 'Incidents'
  };

  function pct(value) { return value == null ? '—' : (value * 100).toFixed(1) + '%'; }
  function duration(value) {
    if (value == null) return '—';
    if (value >= 3600) return (value / 3600).toFixed(2) + 'h';
    if (value >= 60) return (value / 60).toFixed(1) + 'm';
    return value.toFixed(1) + 's';
  }
  function bytes(value) {
    value = Number(value || 0);
    if (value >= 1073741824) return (value / 1073741824).toFixed(2) + ' GiB';
    if (value >= 1048576) return (value / 1048576).toFixed(2) + ' MiB';
    if (value >= 1024) return (value / 1024).toFixed(1) + ' KiB';
    return value + ' B';
  }
  function set(name, value) {
    var el = root.querySelector('[data-dp="' + name + '"]');
    if (el) el.textContent = value;
  }

  function renderHealth() {
    var counts = data.source_health.counts || {};
    var total = data.taxonomy.scheduled_monitors || 1;
    ['healthy', 'degraded', 'blocked', 'warming'].forEach(function (state) {
      var row = root.querySelector('[data-dp-health="' + state + '"]');
      if (!row) return;
      var count = counts[state] || 0;
      row.querySelector('strong').textContent = count;
      row.querySelector('i').style.width = Math.max(0, Math.min(100, count / total * 100)) + '%';
    });
    set('health-rate', pct((counts.healthy || 0) / total));
  }

  function points(values, width, height, maxValue) {
    if (!values.length) return '';
    if (values.length === 1) return (width / 2) + ',' + (height - (values[0] / maxValue * height));
    return values.map(function (value, index) {
      var x = index / (values.length - 1) * width;
      var y = height - (value / maxValue * height);
      return x.toFixed(2) + ',' + y.toFixed(2);
    }).join(' ');
  }

  function renderTrend(windowKey) {
    var hours = Number(windowKey.replace('h', ''));
    var end = new Date(data.generated_at).getTime();
    var cutoff = end - hours * 3600000;
    var series = (data.hourly_series || []).filter(function (item) {
      return new Date(item.hour_start).getTime() >= cutoff;
    });
    var fresh = series.map(function (item) { return item.fresh_external_changes || 0; });
    var backfill = series.map(function (item) { return item.backfill_observations || 0; });
    var maxValue = Math.max(1, Math.max.apply(null, fresh.concat(backfill).concat([0])));
    var svg = root.querySelector('[data-dp-trend]');
    if (!svg) return;
    var w = 640, h = 150;
    svg.innerHTML =
      '<line class="dp-trend-grid" x1="0" y1="' + h + '" x2="' + w + '" y2="' + h + '"></line>' +
      '<line class="dp-trend-grid" x1="0" y1="' + (h / 2) + '" x2="' + w + '" y2="' + (h / 2) + '"></line>' +
      '<polyline class="dp-trend-backfill" points="' + points(backfill, w, h, maxValue) + '"></polyline>' +
      '<polyline class="dp-trend-fresh" points="' + points(fresh, w, h, maxValue) + '"></polyline>';
    if (fresh.length === 1) {
      var y = h - fresh[0] / maxValue * h;
      svg.innerHTML += '<circle class="dp-trend-dot" cx="' + (w / 2) + '" cy="' + y + '" r="3"></circle>';
    }
    set('trend-scale', 'max ' + maxValue + '/h');
  }

  function renderCategories(windowKey) {
    var rows = data.rolling_windows[windowKey].categories;
    var body = root.querySelector('[data-dp-categories]');
    if (!body) return;
    body.innerHTML = Object.keys(data.taxonomy.categories).map(function (category) {
      var cfg = data.taxonomy.categories[category];
      var flow = rows[category];
      return '<tr>' +
        '<td><span class="dp-category-name"><i></i>' + categoryNames[category] + '</span></td>' +
        '<td>' + cfg.scheduled_monitors + '</td>' +
        '<td>' + flow.fresh_external_changes + '</td>' +
        '<td>' + flow.backfill_observations + '</td>' +
        '<td>' + flow.canonical_writes + '</td>' +
        '<td>' + bytes(flow.document_text_bytes) + '</td>' +
        '<td>' + pct(flow.scheduled_run_success_rate) + '</td>' +
        '<td>' + pct(flow.provider_boundary_failure_rate) + '</td>' +
        '<td>' + pct(flow.runtime_owned_failure_rate) + '</td>' +
      '</tr>';
    }).join('');
  }

  function renderSources(windowKey) {
    var sourceMap = data.rolling_windows[windowKey].sources || {};
    var body = root.querySelector('[data-dp-sources]');
    if (!body) return;
    var rows = Object.keys(sourceMap).map(function (sourceId) {
      return { id: sourceId, flow: sourceMap[sourceId] };
    }).filter(function (item) {
      return (item.flow.scheduled_runs || 0) > 0 ||
        (item.flow.observations || 0) > 0 ||
        (item.flow.canonical_writes || 0) > 0;
    }).sort(function (a, b) {
      return (b.flow.fresh_external_changes || 0) - (a.flow.fresh_external_changes || 0) ||
        (b.flow.observations || 0) - (a.flow.observations || 0) ||
        (b.flow.canonical_writes || 0) - (a.flow.canonical_writes || 0) ||
        (b.flow.scheduled_runs || 0) - (a.flow.scheduled_runs || 0) ||
        a.id.localeCompare(b.id);
    }).slice(0, 12);
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="7" class="dp-empty">' +
        (lang === 'zh' ? '当前窗口尚无 scheduled run' : 'No scheduled runs in this window') +
        '</td></tr>';
      return;
    }
    body.innerHTML = rows.map(function (item) {
      var flow = item.flow;
      return '<tr>' +
        '<td><code>' + item.id + '</code></td>' +
        '<td>' + (categoryNames[flow.measurement_category] || flow.measurement_category || '—') + '</td>' +
        '<td>' + (flow.fresh_external_changes || 0) + '</td>' +
        '<td>' + (flow.observations || 0) + '</td>' +
        '<td>' + (flow.canonical_writes || 0) + '</td>' +
        '<td>' + bytes(flow.evidence_physical_bytes) + '</td>' +
        '<td>' + pct(flow.scheduled_run_success_rate) + '</td>' +
        '<td>' + pct(flow.provider_boundary_failure_rate) + '</td>' +
        '<td>' + pct(flow.runtime_owned_failure_rate) + '</td>' +
      '</tr>';
    }).join('');
  }

  function renderWindow(windowKey) {
    var current = data.rolling_windows[windowKey].scheduled_monitoring;
    set('window-label', windowKey);
    set('fresh', current.fresh_external_changes);
    set('fresh-breadth', current.fresh_contributing_sources + '/' + current.fresh_contributing_categories);
    set('run-ok', pct(current.scheduled_run_success_rate));
    set('provider-fail', pct(current.provider_boundary_failure_rate));
    set('runtime-fail', pct(current.runtime_owned_failure_rate));
    set('queue-p95', duration(current.queue_delay_p95_seconds));
    set('exec-p95', duration(current.execution_p95_seconds));
    set('knowledge-p95', duration(current.fresh_knowledge_latency_p95_seconds));
    set('writes-per-obs', current.canonical_writes_per_observation == null ? '—' : current.canonical_writes_per_observation.toFixed(2));
    set('backfill', current.backfill_observations);
    set('top1', pct(current.fresh_top1_source_share));
    renderTrend(windowKey);
    renderCategories(windowKey);
    renderSources(windowKey);
    root.querySelectorAll('[data-dp-window]').forEach(function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-dp-window') === windowKey ? 'true' : 'false');
    });
  }

  var artifact = data.storage.artifact_store || {};
  var epochIntegrity = artifact.public_epoch ? artifact.public_epoch.integrity_rate : null;
  set('portfolio', data.taxonomy.catalog_entries + ' → ' + data.taxonomy.executable_sources + ' → ' + data.taxonomy.scheduled_monitors);
  set('categories', data.taxonomy.scheduled_categories + '/8');
  set('epoch', data.public_monitoring_epoch_local.replace('T', ' ').replace('+08:00', ' UTC+8'));
  set('integrity', pct(epochIntegrity));
  set('database', bytes(data.storage.postgres_database_bytes));
  set('generated', new Date(data.generated_at).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US'));
  renderHealth();
  renderWindow('1h');

  root.querySelectorAll('[data-dp-window]').forEach(function (button) {
    button.addEventListener('click', function () { renderWindow(button.getAttribute('data-dp-window')); });
  });
})();
