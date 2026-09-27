(function () {
  var data = window.SECFUSION_EXAMPLES || [];
  var nav = document.getElementById('example-list');
  var panel = document.getElementById('example-panel');
  var flowTitle = document.getElementById('sample-flow-title');
  var flowIntro = document.getElementById('sample-flow-intro');
  var stageList = document.getElementById('sample-stage-list');
  var stagePanel = document.getElementById('sample-stage-panel');
  if (!nav || !panel || !stageList || !stagePanel || !data.length || !window.SecFusionLifecycle) return;

  var activeExampleId = null;
  var lifecycle = window.SecFusionLifecycle.create({
    list: stageList,
    panel: stagePanel,
    onStageChange: function (stageId) {
      updateHash(activeExampleId, stageId);
    }
  });

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char];
    });
  }

  function parseHash() {
    var raw = location.hash.replace(/^#/, '');
    if (!raw) return {};
    if (raw.indexOf('example=') === 0) {
      var params = new URLSearchParams(raw);
      return { example: params.get('example'), stage: params.get('stage') };
    }
    // Backward compatibility for older direct stage links.
    return { example: 'vllm-cve', stage: raw };
  }

  function updateHash(exampleId, stageId) {
    if (!exampleId) return;
    var params = new URLSearchParams();
    params.set('example', exampleId);
    if (stageId) params.set('stage', stageId);
    var next = '#' + params.toString();
    if (location.hash !== next) history.replaceState(null, '', next);
  }

  function findExample(id) {
    return data.find(function (entry) { return entry.id === id; }) || data[0];
  }

  function renderSamplePanel(item) {
    panel.dataset.example = item.id;
    var facts = item.sourceFacts.map(function (row) {
      return '<tr><th>' + escapeHtml(row[0]) + '</th><td>' + escapeHtml(row[1]) + '</td></tr>';
    }).join('');
    var identities = item.identity.map(function (value) {
      return '<span class="ui-badge ui-badge--soft"><code>' + escapeHtml(value) + '</code></span>';
    }).join('');
    var checks = item.checks.map(function (value) { return '<li>' + escapeHtml(value) + '</li>'; }).join('');
    var links = item.links.map(function (link) {
      return '<a class="ui-link-chip" href="' + escapeHtml(link[1]) + '" target="_blank" rel="noreferrer">' + escapeHtml(link[0]) +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg></a>';
    }).join('');
    var coverage = (item.coverageGroups || []).map(function (group) {
      var chips = (group.items || []).map(function (value) {
        return '<span>' + escapeHtml(value) + '</span>';
      }).join('');
      return '<div class="example-coverage-row"><strong>' + escapeHtml(group.title) + '</strong><div>' + chips + '</div></div>';
    }).join('');

    panel.innerHTML =
      '<div class="example-path"><span class="ui-badge ui-badge--primary">' + escapeHtml(item.pathLabel || item.path) + '</span>' +
      (item.sampleKind ? '<span class="ui-badge example-kind-badge">' + escapeHtml(item.sampleKind) + '</span>' : '') +
      '<span class="ui-badge ui-badge-dot">' + escapeHtml(item.status) + '</span></div>' +
      '<h3>' + escapeHtml(item.title) + '</h3>' +
      '<p>' + escapeHtml(item.summary) + '</p>' +
      '<div class="example-identities">' + identities + '</div>' +
      '<p class="example-route-summary">' + escapeHtml(item.flowSummary || '') + '</p>' +
      (coverage ? '<div class="example-coverage">' + coverage + '</div>' : '') +
      '<table class="reference-table ui-table"><tbody>' + facts + '</tbody></table>' +
      '<h4>' + (document.documentElement.lang === 'en' ? 'Processing focus' : '处理重点') + '</h4>' +
      '<ul class="example-checks">' + checks + '</ul>' +
      '<div class="source-links ui-link-row">' + links + '</div>';
  }

  function renderFlowHeader(item) {
    if (flowTitle) {
      flowTitle.textContent = document.documentElement.lang === 'en'
        ? (item.pathLabel || 'Processing') + ' stages'
        : (item.pathLabel || '数据') + '处理阶段';
    }
    if (flowIntro) {
      flowIntro.textContent = item.flowSummary || '';
    }
  }

  function render(id, requestedStage, options) {
    options = options || {};
    var item = findExample(id);
    activeExampleId = item.id;
    document.body.dataset.sample = item.id;

    nav.querySelectorAll('button').forEach(function (button) {
      var active = button.dataset.example === item.id;
      button.setAttribute('aria-current', active ? 'true' : 'false');
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });

    renderSamplePanel(item);
    renderFlowHeader(item);
    lifecycle.setStages(item.stages, requestedStage);
    if (window.SecFusionUI) {
      window.SecFusionUI.enhance(panel);
      window.SecFusionUI.reveal(panel);
    }

    if (options.updateHash !== false) updateHash(item.id, lifecycle.activeId());
  }

  nav.innerHTML = data.map(function (item, index) {
    return '<button class="example-button rail-item example-button--' + escapeHtml(item.id) + '" role="tab" data-example="' + escapeHtml(item.id) + '"' + (index === 0 ? ' aria-current="true" aria-selected="true"' : ' aria-selected="false"') + '>' +
      '<span class="example-seq">' + String(index + 1).padStart(2, '0') + '</span>' +
      '<span class="example-kind">' + escapeHtml(item.pathLabel || item.path) + '</span>' +
      (item.sampleKind ? '<span class="example-origin">' + escapeHtml(item.sampleKind) + '</span>' : '') +
      '<span class="example-title">' + escapeHtml(item.title) + '</span></button>';
  }).join('');

  var buttons = Array.from(nav.querySelectorAll('button'));
  buttons.forEach(function (button, index) {
    button.addEventListener('click', function () {
      render(button.dataset.example, null, { updateHash: true });
    });
    button.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % buttons.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = buttons.length - 1;
      if (next === null) return;
      event.preventDefault();
      buttons[next].focus();
      render(buttons[next].dataset.example, null, { updateHash: true });
    });
  });

  window.addEventListener('hashchange', function () {
    var state = parseHash();
    render(state.example, state.stage, { updateHash: false });
  });

  var initial = parseHash();
  render(initial.example, initial.stage, { updateHash: !location.hash });
})();
