(function () {
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char];
    });
  }

  function row(key, value) {
    return '<div class="ui-data-row"><span class="ui-data-key">' + escapeHtml(key) + '</span><span class="ui-data-value">' + value + '</span></div>';
  }

  function create(options) {
    var list = options.list;
    var panel = options.panel;
    var onStageChange = options.onStageChange || function () {};
    var stages = [];
    var activeId = null;

    function findStage(id) {
      return stages.find(function (stage) { return stage.id === id; }) || stages[0];
    }

    function renderPanel(stage) {
      if (!stage) {
        panel.innerHTML = '';
        return;
      }
      activeId = stage.id;
      var stageIndex = Math.max(0, stages.indexOf(stage));
      panel.dataset.stage = stage.id;
      panel.style.setProperty('--stage-index', String(stageIndex + 1));
      list.dataset.activeStage = stage.id;
      document.body.dataset.stage = stage.id;
      list.querySelectorAll('button').forEach(function (button) {
        var selected = button.dataset.stage === activeId;
        button.setAttribute('aria-current', selected ? 'step' : 'false');
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      var details = (stage.details || []).map(function (item) {
        return row(item[0], escapeHtml(item[1]));
      }).join('');
      var questions = (stage.questions || []).map(function (item) {
        return '<li>' + escapeHtml(item) + '</li>';
      }).join('');
      var sources = (stage.sources || []).map(function (item) {
        return '<a class="ui-link-chip" href="' + escapeHtml(item[1]) + '" target="_blank" rel="noreferrer">' +
          escapeHtml(item[0]) +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg></a>';
      }).join('');
      panel.innerHTML =
        '<header class="stage-panel-head">' +
          '<span class="stage-panel-no">' + String(stageIndex + 1).padStart(2, '0') + '</span>' +
          '<div><span class="stage-panel-eyebrow">' +
            (document.documentElement.lang === 'en' ? 'Processing stage' : '处理阶段') +
          '</span><h2>' + escapeHtml(stage.title) + '</h2><p>' + escapeHtml(stage.description) + '</p></div>' +
        '</header>' +
        '<div class="stage-facts ui-data-list">' +
          row(document.documentElement.lang === 'en' ? 'Input' : '输入', escapeHtml(stage.input)) +
          row(document.documentElement.lang === 'en' ? 'Processing' : '处理', escapeHtml(stage.process)) +
          row(document.documentElement.lang === 'en' ? 'Output' : '输出', escapeHtml(stage.output)) +
          row(document.documentElement.lang === 'en' ? 'Boundary / exception' : '边界与异常', escapeHtml(stage.failure)) +
        '</div>' +
        (details ? '<section class="stage-evidence-block stage-evidence-block--results"><h3>' +
          (document.documentElement.lang === 'en' ? 'Stage results' : '阶段结果') +
          '</h3><div class="stage-detail-list ui-data-list">' + details + '</div></section>' : '') +
        (questions ? '<section class="stage-evidence-block stage-evidence-block--questions"><h3>' +
          (document.documentElement.lang === 'en' ? 'Open questions' : '未决问题') +
          '</h3><ul class="stage-question-list">' + questions + '</ul></section>' : '') +
        (sources ? '<section class="stage-evidence-block stage-evidence-block--sources"><h3>' +
          (document.documentElement.lang === 'en' ? 'Evidence sources' : '证据来源') +
          '</h3><div class="stage-source-links ui-link-row">' + sources + '</div></section>' : '');
      if (window.SecFusionUI) {
        window.SecFusionUI.enhance(panel);
        window.SecFusionUI.reveal(panel);
      }
    }

    function bindButtons() {
      var buttons = Array.from(list.querySelectorAll('button'));
      buttons.forEach(function (button, index) {
        button.addEventListener('click', function () {
          var stage = findStage(button.dataset.stage);
          renderPanel(stage);
          onStageChange(stage.id);
        });
        button.addEventListener('keydown', function (event) {
          var target = null;
          if (event.key === 'ArrowDown' || event.key === 'ArrowRight') target = (index + 1) % buttons.length;
          if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') target = (index - 1 + buttons.length) % buttons.length;
          if (event.key === 'Home') target = 0;
          if (event.key === 'End') target = buttons.length - 1;
          if (target === null) return;
          event.preventDefault();
          buttons[target].focus();
          var stage = findStage(buttons[target].dataset.stage);
          renderPanel(stage);
          onStageChange(stage.id);
        });
      });
    }

    function setStages(nextStages, requestedId) {
      stages = Array.isArray(nextStages) ? nextStages : [];
      list.innerHTML = stages.map(function (stage, index) {
        return '<button class="step-button rail-item step-button--' + escapeHtml(stage.id) + '" role="tab" data-stage="' + escapeHtml(stage.id) + '">' +
          '<span class="step-no">' + String(index + 1).padStart(2, '0') + '</span><span>' + escapeHtml(stage.title) + '</span></button>';
      }).join('');
      bindButtons();
      renderPanel(findStage(requestedId));
    }

    return {
      setStages: setStages,
      show: function (id) { renderPanel(findStage(id)); },
      activeId: function () { return activeId; }
    };
  }

  window.SecFusionLifecycle = { create: create };
})();
