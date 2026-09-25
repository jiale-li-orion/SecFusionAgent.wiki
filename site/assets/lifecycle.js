(function () {
  var buttons = Array.from(document.querySelectorAll('.step-button'));
  var panels = Array.from(document.querySelectorAll('.step-panel[data-step]'));
  if (!buttons.length || !panels.length) return;

  var ids = buttons.map(function (button) { return button.dataset.step; });

  function validStep(id) {
    return ids.indexOf(id) !== -1;
  }

  function show(id, options) {
    var next = validStep(id) ? id : ids[0];
    options = options || {};

    buttons.forEach(function (button) {
      var selected = button.dataset.step === next;
      button.setAttribute('aria-current', selected ? 'step' : 'false');
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });

    panels.forEach(function (panel) {
      panel.hidden = panel.dataset.step !== next;
    });

    if (options.updateHash !== false && location.hash !== '#' + next) {
      history.replaceState(null, '', '#' + next);
    }
  }

  buttons.forEach(function (button, index) {
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', 'stage-' + button.dataset.step);
    button.addEventListener('click', function () {
      show(button.dataset.step);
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
      show(buttons[target].dataset.step);
    });
  });

  panels.forEach(function (panel) {
    panel.id = 'stage-' + panel.dataset.step;
    panel.setAttribute('role', 'tabpanel');
  });

  window.addEventListener('hashchange', function () {
    show(location.hash.slice(1), { updateHash: false });
  });

  show(location.hash.slice(1), { updateHash: false });
})();
