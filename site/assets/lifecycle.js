(function () {
  var buttons = Array.from(document.querySelectorAll('.step-button'));
  var panels = Array.from(document.querySelectorAll('.step-panel[data-step]'));
  if (!buttons.length || !panels.length) return;

  function show(id) {
    buttons.forEach(function (button) {
      button.setAttribute('aria-current', button.dataset.step === id ? 'step' : 'false');
    });
    panels.forEach(function (panel) {
      panel.hidden = panel.dataset.step !== id;
    });
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () { show(button.dataset.step); });
  });
  show(buttons[0].dataset.step);
})();
