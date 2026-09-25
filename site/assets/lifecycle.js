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
      list.querySelectorAll('button').forEach(function (button) {
        var selected = button.dataset.stage === activeId;
        button.setAttribute('aria-current', selected ? 'step' : 'false');
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      panel.innerHTML =
        '<h2>' + escapeHtml(stage.title) + '</h2>' +
        '<p>' + escapeHtml(stage.description) + '</p>' +
        '<div class="detail-grid ui-data-list">' +
          row(document.documentElement.lang === 'en' ? 'Owner' : '负责模块', '<code>' + escapeHtml(stage.owner) + '</code>') +
          row(document.documentElement.lang === 'en' ? 'Storage' : '状态位置', '<code>' + escapeHtml(stage.storage) + '</code>') +
          row(document.documentElement.lang === 'en' ? 'Primary object' : '主要对象', '<code>' + escapeHtml(stage.object) + '</code>') +
        '</div>' +
        '<div class="stage-facts ui-data-list">' +
          row(document.documentElement.lang === 'en' ? 'Input' : '输入', escapeHtml(stage.input)) +
          row(document.documentElement.lang === 'en' ? 'Processing' : '处理', escapeHtml(stage.process)) +
          row(document.documentElement.lang === 'en' ? 'Output' : '输出', escapeHtml(stage.output)) +
          row(document.documentElement.lang === 'en' ? 'Failure / replay' : '失败与重放', escapeHtml(stage.failure)) +
        '</div>' +
        '<pre class="payload">' + escapeHtml(JSON.stringify(stage.payload, null, 2)) + '</pre>' +
        '<div class="note">' + escapeHtml(stage.note) + '</div>';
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
        return '<button class="step-button rail-item" role="tab" data-stage="' + escapeHtml(stage.id) + '">' +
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
