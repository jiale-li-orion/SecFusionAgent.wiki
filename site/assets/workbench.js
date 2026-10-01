(function () {
  var isEn = document.documentElement.lang === 'en';
  function tr(zh, en) { return isEn ? en : zh; }
  var state = {
    apiBase: localStorage.getItem('secfusion-api-base') || 'http://127.0.0.1:8000',
    overview: null,
    knowledge: null,
    caseId: null,
    taskId: null
  };

  function $(id) { return document.getElementById(id); }
  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char];
    });
  }
  function pretty(value) { return JSON.stringify(value, null, 2); }
  function trimBase(value) { return String(value || '').trim().replace(/\/$/, ''); }
  function time(value) {
    if (!value) return '—';
    var date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
  }
  function statusClass(value) {
    if (['completed', 'resolved', 'active'].indexOf(value) >= 0) return 'is-ok';
    if (['failed', 'blocked', 'cancelled', 'timed_out'].indexOf(value) >= 0) return 'is-bad';
    return 'is-live';
  }
  function pill(value) {
    return '<span class="workbench-status ' + statusClass(value) + '">' + escapeHtml(value) + '</span>';
  }
  function errorText(error) {
    return error && error.message ? error.message : String(error);
  }

  async function api(path, options) {
    var response = await fetch(state.apiBase + path, Object.assign({
      headers: {'Content-Type': 'application/json'}
    }, options || {}));
    var text = await response.text();
    var payload = text ? safeJson(text) : null;
    if (!response.ok) {
      var detail = payload && payload.detail ? payload.detail : text || response.statusText;
      throw new Error(response.status + ' · ' + (typeof detail === 'string' ? detail : pretty(detail)));
    }
    return payload;
  }
  function safeJson(value) {
    try { return JSON.parse(value); } catch (_) { return value; }
  }

  function setConnection(kind, text) {
    var el = $('connection-state');
    el.className = 'workbench-connection-state ' + kind;
    el.innerHTML = '<span></span>' + escapeHtml(text);
  }

  async function loadOverview() {
    var value = await api('/api/v1/workbench/overview');
    state.overview = value;
    $('metric-revision').textContent = String(value.latest_knowledge_revision);
    $('metric-sources').textContent = value.source_count + (value.source_failure_count ? ' / ' + value.source_failure_count + ' fail' : '');
    $('metric-objects').textContent = String(value.object_count);
    $('metric-cases').textContent = value.case_count + ' / ' + value.active_case_count;
    $('metric-tasks').textContent = value.task_count + ' / ' + value.running_task_count;
    $('metric-model').textContent = value.model_configured ? 'configured' : 'offline';
    $('decision-hint').textContent = value.model_configured
      ? tr('模型已配置；M6 会基于当前 M4 state 生成 final 或 continuation。', 'Model configured; M6 will produce final or continuation from the current M4 state.')
      : tr('当前后端没有配置模型，M6 按钮会返回 503。', 'No model is configured on the backend; M6 will return 503.');
    setConnection('is-ok', value.environment + ' · API connected');
  }

  async function loadCoverage() {
    var value = await api('/api/v1/workbench/evaluation/source-coverage');
    var supported = value.supported_source_categories || [];
    $('coverage-strip').innerHTML =
      '<strong>' + supported.length + '/8 executable source categories</strong>' +
      supported.map(function (item) { return '<span>' + escapeHtml(item) + '</span>'; }).join('');
  }

  async function loadSources() {
    var rows = await api('/api/v1/workbench/sources?limit=300');
    $('source-rows').innerHTML = rows.map(function (item) {
      var failures = item.consecutive_failures || 0;
      return '<tr>' +
        '<td><strong>' + escapeHtml(item.source_id) + '</strong></td>' +
        '<td>' + escapeHtml(item.source_class) + '<small>' + escapeHtml(item.source_role) + '</small></td>' +
        '<td><code>' + escapeHtml(item.retention_mode) + '</code><small>' + escapeHtml(item.access_mode) + '</small></td>' +
        '<td>' + time(item.last_success_at) + '</td>' +
        '<td>' + (failures ? '<span class="workbench-status is-bad">' + failures + '</span>' : '<span class="workbench-status is-ok">0</span>') + '</td>' +
        '<td>' + time(item.next_due_at) + '</td></tr>';
    }).join('') || '<tr><td colspan="6" class="workbench-empty">' + tr('数据库中尚无同步 source。', 'No synchronized sources in the database.') + '</td></tr>';
  }

  function evidenceCount(item) {
    return (item.evidence || []).length;
  }
  function renderKnowledge(value) {
    var claims = value.claims || [];
    var relations = value.relations || [];
    var identifiers = Object.keys(value.external_identifiers || {}).map(function (key) {
      return '<span class="ui-badge ui-badge--soft">' + escapeHtml(key) + ': ' + escapeHtml((value.external_identifiers[key] || []).join(', ')) + '</span>';
    }).join('');
    var claimRows = claims.map(function (item) {
      return '<div class="workbench-record"><div><strong>' + escapeHtml(item.predicate) + '</strong><span>' + escapeHtml(pretty(item.value)) + '</span></div><small>rev ' + item.created_revision + ' · ' + evidenceCount(item) + ' evidence</small></div>';
    }).join('');
    var relationRows = relations.map(function (item) {
      return '<div class="workbench-record"><div><strong>' + escapeHtml(item.relation_type) + '</strong><span>' + escapeHtml(item.target.canonical_key) + '</span></div><small>rev ' + item.created_revision + ' · ' + evidenceCount(item) + ' evidence</small></div>';
    }).join('');
    $('knowledge-panel').classList.remove('workbench-empty');
    $('knowledge-panel').innerHTML =
      '<div class="workbench-detail-head"><div><span class="workbench-kicker">' + escapeHtml(value.object_type) + '</span><h3>' + escapeHtml(value.canonical_key) + '</h3></div><code>' + escapeHtml(value.object_id) + '</code></div>' +
      '<div class="workbench-badges">' + identifiers + '</div>' +
      '<div class="workbench-two-up"><section><h4>Claims <span>' + claims.length + '</span></h4>' + (claimRows || '<p class="workbench-muted">' + tr('暂无 claim。', 'No claims.') + '</p>') + '</section>' +
      '<section><h4>Relations <span>' + relations.length + '</span></h4>' + (relationRows || '<p class="workbench-muted">' + tr('暂无 relation。', 'No relations.') + '</p>') + '</section></div>';
  }

  async function lookupCve() {
    var cve = $('cve-query').value.trim().toUpperCase();
    if (!cve) return;
    $('knowledge-panel').textContent = tr('读取中…', 'Loading…');
    try {
      var value = await api('/api/v1/vulnerabilities/' + encodeURIComponent(cve));
      state.knowledge = value;
      $('enrich-cve').disabled = false;
      $('case-cve').value = cve;
      renderKnowledge(value);
    } catch (error) {
      state.knowledge = null;
      $('enrich-cve').disabled = true;
      $('knowledge-panel').classList.add('workbench-empty');
      $('knowledge-panel').textContent = errorText(error);
    }
  }

  async function enrichCve() {
    if (!state.knowledge) return;
    var cve = $('cve-query').value.trim().toUpperCase();
    var button = $('enrich-cve');
    button.disabled = true;
    button.textContent = tr('已提交…', 'Submitted…');
    try {
      var result = await api('/api/v1/workbench/enrichment', {
        method: 'POST',
        body: JSON.stringify({cve_id: cve, object_id: state.knowledge.object_id})
      });
      button.textContent = tr('已进入 worker queue', 'Queued for worker');
      setTimeout(function () { button.textContent = tr('触发富化', 'Trigger enrichment'); button.disabled = false; loadTasks(); }, 1200);
      $('decision-output').textContent = pretty(result);
    } catch (error) {
      button.textContent = tr('触发富化', 'Trigger enrichment');
      button.disabled = false;
      $('decision-output').textContent = errorText(error);
    }
  }

  async function loadCases() {
    var items = await api('/api/v1/workbench/cases?limit=100');
    $('case-list').innerHTML = items.map(function (item) {
      return '<button class="workbench-list-item' + (state.caseId === item.case_id ? ' is-selected' : '') + '" data-case-id="' + escapeHtml(item.case_id) + '">' +
        '<div><strong>' + escapeHtml(item.goal) + '</strong><span>' + escapeHtml(item.task_signature) + '</span></div>' +
        '<div>' + pill(item.status) + '<small>rev ' + item.current_revision + '</small></div></button>';
    }).join('') || '<div class="workbench-empty">' + tr('暂无 Case。', 'No Cases.') + '</div>';
    $('case-list').querySelectorAll('[data-case-id]').forEach(function (button) {
      button.addEventListener('click', function () { selectCase(button.dataset.caseId); });
    });
  }

  function stateBucket(title, items) {
    return '<section class="workbench-state-bucket"><h4>' + title + ' <span>' + items.length + '</span></h4>' +
      (items.length ? items.map(function (item) {
        return '<div class="workbench-state-item"><strong>' + escapeHtml(item.proposition) + '</strong><small>' + (item.evidence_refs || []).length + ' evidence · rev ' + item.updated_revision + '</small></div>';
      }).join('') : '<p class="workbench-muted">—</p>') + '</section>';
  }

  async function selectCase(caseId) {
    state.caseId = caseId;
    $('run-decision').disabled = false;
    await loadCases();
    var value = await api('/api/v1/workbench/cases/' + encodeURIComponent(caseId));
    var s = value.state;
    var needs = value.evidence_needs || [];
    var trajectories = value.trajectories || [];
    var snapshots = value.snapshots || [];
    $('case-detail').classList.remove('workbench-empty');
    $('case-detail').innerHTML =
      '<div class="workbench-detail-head"><div><span class="workbench-kicker">' + escapeHtml(value.case.status) + ' · rev ' + s.case_revision + '</span><h3>' + escapeHtml(value.case.goal) + '</h3></div><code>' + escapeHtml(caseId) + '</code></div>' +
      '<div class="workbench-state-grid">' + stateBucket('Confirmed', s.confirmed || []) + stateBucket('Conflicts', s.conflicts || []) + stateBucket('Unknowns', s.unknowns || []) + stateBucket('Hypotheses', s.hypotheses || []) + '</div>' +
      '<section class="workbench-needs"><div class="workbench-subhead"><h4>EvidenceNeed</h4><div class="workbench-run-controls"><select id="case-task-kind" class="workbench-input workbench-select"><option value="investigate_relation">investigate_relation</option><option value="verify_version_fix">verify_version_fix</option><option value="resolve_conflict">resolve_conflict</option><option value="investigate_incident">investigate_incident</option><option value="watch_incident">watch_incident</option><option value="assess_normative_applicability">assess_normative_applicability</option><option value="observe_live_asset">observe_live_asset</option></select><button id="start-case-run" class="ui-button ui-button--primary ui-button--sm"' + (needs.length ? '' : ' disabled') + '>' + tr('启动 Investigation Task', 'Start Investigation Task') + '</button></div></div>' +
      (needs.map(function (need) { return '<div class="workbench-record"><div><strong>' + escapeHtml(need.proposition_or_question) + '</strong><span>' + escapeHtml(need.purpose) + '</span></div><div>' + pill(need.status) + '<small>P' + need.priority + '</small></div></div>'; }).join('') || '<p class="workbench-muted">' + tr('没有 EvidenceNeed。', 'No EvidenceNeeds.') + '</p>') + '</section>' +
      '<section><h4>Current decision</h4><pre class="workbench-code workbench-code--inner">' + escapeHtml(pretty(s.current_decision)) + '</pre></section>' +
      '<section class="workbench-replay"><h4>M7 replay coordinates</h4>' +
      '<div class="workbench-two-up"><div><strong class="workbench-mini-title">Trajectory</strong>' + (trajectories.map(function (item) { return '<div class="workbench-record"><div><strong>' + escapeHtml(item.trajectory_id) + '</strong><span>' + escapeHtml(item.outcome || item.status) + '</span></div><small>' + item.tool_calls + ' tools</small></div>'; }).join('') || '<p class="workbench-muted">—</p>') + '</div>' +
      '<div><strong class="workbench-mini-title">Snapshot</strong>' + (snapshots.map(function (item) { return '<div class="workbench-record"><div><strong>' + escapeHtml(item.snapshot_id) + '</strong><span>case rev ' + item.case_revision + ' · world ' + (item.knowledge_revision == null ? '—' : item.knowledge_revision) + '</span></div><small>' + escapeHtml(item.policy_revision) + '</small></div>'; }).join('') || '<p class="workbench-muted">—</p>') + '</div></div></section>';
    var runButton = $('start-case-run');
    if (runButton) runButton.addEventListener('click', function () { startCaseRun(caseId, needs); });
  }

  async function createCase(event) {
    event.preventDefault();
    var cve = $('case-cve').value.trim().toUpperCase();
    var goal = $('case-goal').value.trim();
    var question = $('case-question').value.trim();
    if (!cve || !goal || !question) return;
    try {
      var result = await api('/api/v1/workbench/cases', {
        method: 'POST',
        body: JSON.stringify({cve_id: cve, goal: goal, evidence_question: question})
      });
      await loadCases();
      await selectCase(result.case.case_id);
    } catch (error) {
      $('case-detail').textContent = errorText(error);
    }
  }

  async function startCaseRun(caseId, needs) {
    var open = needs.filter(function (item) { return item.status === 'open' || item.status === 'blocked'; });
    var kindControl = $('case-task-kind');
    var taskKind = kindControl ? kindControl.value : 'investigate_relation';
    try {
      var result = await api('/api/v1/workbench/cases/' + encodeURIComponent(caseId) + '/runs', {
        method: 'POST',
        body: JSON.stringify({task_kind: taskKind, required_need_ids: open.map(function (item) { return item.need_id; })})
      });
      await loadTasks();
      await selectTask(result.run.run_id);
    } catch (error) {
      $('task-detail').classList.remove('workbench-empty');
      $('task-detail').textContent = errorText(error);
    }
  }

  async function loadTasks() {
    var items = await api('/api/v1/workbench/tasks?limit=100');
    $('task-list').innerHTML = items.map(function (item) {
      return '<button class="workbench-list-item' + (state.taskId === item.run_id ? ' is-selected' : '') + '" data-task-id="' + escapeHtml(item.run_id) + '">' +
        '<div><strong>' + escapeHtml(item.task_kind) + '</strong><span>' + escapeHtml(item.role_id) + (item.case_id ? ' · case ' + escapeHtml(item.case_id.slice(0, 8)) : '') + '</span></div>' +
        '<div>' + pill(item.status) + '<small>' + time(item.updated_at) + '</small></div></button>';
    }).join('') || '<div class="workbench-empty">' + tr('暂无 TaskRun。', 'No TaskRuns.') + '</div>';
    $('task-list').querySelectorAll('[data-task-id]').forEach(function (button) {
      button.addEventListener('click', function () { selectTask(button.dataset.taskId); });
    });
  }

  async function selectTask(taskId) {
    state.taskId = taskId;
    await loadTasks();
    var value = await api('/api/v1/workbench/tasks/' + encodeURIComponent(taskId));
    var events = value.events || [];
    $('task-detail').classList.remove('workbench-empty');
    $('task-detail').innerHTML =
      '<div class="workbench-detail-head"><div><span class="workbench-kicker">' + escapeHtml(value.run.status) + '</span><h3>' + escapeHtml(value.contract.task_kind) + '</h3></div><code>' + escapeHtml(taskId) + '</code></div>' +
      '<div class="workbench-task-meta"><span>role <strong>' + escapeHtml(value.run.role_id) + '</strong></span><span>context <strong>' + escapeHtml(value.context.context_id) + '@' + value.context.context_revision + '</strong></span><span>policy <strong>' + escapeHtml(value.contract.policy_revision) + '</strong></span></div>' +
      '<section class="workbench-event-list"><h4>TaskEvent</h4>' + events.map(function (event) {
        return '<div class="workbench-event"><span>' + String(event.seq).padStart(2, '0') + '</span><div><strong>' + escapeHtml(event.event_type) + '</strong><small>' + escapeHtml(event.producer) + ' · ' + time(event.emitted_at) + '</small></div><code>' + escapeHtml(event.payload_ref) + '</code></div>';
      }).join('') + '</section>' +
      '<details><summary>TaskContract</summary><pre class="workbench-code workbench-code--inner">' + escapeHtml(pretty(value.contract)) + '</pre></details>' +
      '<details><summary>ContextManifest</summary><pre class="workbench-code workbench-code--inner">' + escapeHtml(pretty(value.context)) + '</pre></details>';
  }

  async function runDecision() {
    if (!state.caseId) return;
    $('run-decision').disabled = true;
    $('decision-output').textContent = 'M6 running…';
    try {
      var value = await api('/api/v1/workbench/cases/' + encodeURIComponent(state.caseId) + '/decision', {method: 'POST'});
      $('decision-output').textContent = pretty(value);
      await selectCase(state.caseId);
    } catch (error) {
      $('decision-output').textContent = errorText(error);
    } finally {
      $('run-decision').disabled = false;
    }
  }

  async function connect() {
    state.apiBase = trimBase($('api-base').value);
    localStorage.setItem('secfusion-api-base', state.apiBase);
    setConnection('is-live', tr('连接中…', 'Connecting…'));
    try {
      await Promise.all([loadOverview(), loadCoverage(), loadSources(), loadCases(), loadTasks()]);
    } catch (error) {
      setConnection('is-bad', errorText(error));
    }
  }

  $('api-base').value = state.apiBase;
  $('connect-api').addEventListener('click', connect);
  $('lookup-cve').addEventListener('click', lookupCve);
  $('cve-query').addEventListener('keydown', function (event) { if (event.key === 'Enter') lookupCve(); });
  $('enrich-cve').addEventListener('click', enrichCve);
  $('case-create-form').addEventListener('submit', createCase);
  $('run-decision').addEventListener('click', runDecision);
  document.querySelectorAll('[data-refresh]').forEach(function (button) {
    button.addEventListener('click', function () {
      var kind = button.dataset.refresh;
      if (kind === 'sources') Promise.all([loadOverview(), loadCoverage(), loadSources()]).catch(function (e) { setConnection('is-bad', errorText(e)); });
      if (kind === 'cases') loadCases().catch(function (e) { setConnection('is-bad', errorText(e)); });
      if (kind === 'tasks') loadTasks().catch(function (e) { setConnection('is-bad', errorText(e)); });
    });
  });
  connect();
})();
