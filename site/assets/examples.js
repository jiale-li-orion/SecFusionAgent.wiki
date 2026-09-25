(function () {
  var data = window.SECFUSION_EXAMPLES || [];
  var nav = document.getElementById('example-list');
  var panel = document.getElementById('example-panel');
  if (!nav || !panel || !data.length) return;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char];
    });
  }

  function render(id) {
    var item = data.find(function (entry) { return entry.id === id; }) || data[0];
    nav.querySelectorAll('button').forEach(function (button) {
      var active = button.dataset.example === item.id;
      button.setAttribute('aria-current', active ? 'true' : 'false');
      button.tabIndex = active ? 0 : -1;
    });
    var facts = item.sourceFacts.map(function (row) {
      return '<tr><th>' + escapeHtml(row[0]) + '</th><td>' + escapeHtml(row[1]) + '</td></tr>';
    }).join('');
    var identities = item.identity.map(function (value) { return '<code>' + escapeHtml(value) + '</code>'; }).join(' ');
    var flow = item.flow.map(function (value) { return '<code>' + escapeHtml(value) + '</code>'; }).join('<span class="arrow">→</span>');
    var checks = item.checks.map(function (value) { return '<li>' + escapeHtml(value) + '</li>'; }).join('');
    var links = item.links.map(function (link) { return '<a href="' + escapeHtml(link[1]) + '">' + escapeHtml(link[0]) + '</a>'; }).join(' · ');
    panel.innerHTML =
      '<p class="example-path"><code>' + escapeHtml(item.path) + '</code> · ' + escapeHtml(item.status) + '</p>' +
      '<h3>' + escapeHtml(item.title) + '</h3>' +
      '<p>' + escapeHtml(item.summary) + '</p>' +
      '<div class="example-identities">' + identities + '</div>' +
      '<div class="pathline example-flow">' + flow + '</div>' +
      '<table class="reference-table"><tbody>' + facts + '</tbody></table>' +
      '<h4>' + (document.documentElement.lang === 'en' ? 'Checks exposed by this sample' : '这个样例暴露的问题') + '</h4>' +
      '<ul class="example-checks">' + checks + '</ul>' +
      '<p class="source-links">' + links + '</p>';
    if (location.hash.indexOf('#example=') === 0) history.replaceState(null, '', '#example=' + item.id);
  }

  nav.innerHTML = data.map(function (item, index) {
    return '<button class="example-button" data-example="' + escapeHtml(item.id) + '"' + (index === 0 ? ' aria-current="true"' : '') + '>' +
      '<code>' + escapeHtml(item.path) + '</code><span>' + escapeHtml(item.title) + '</span></button>';
  }).join('');

  var buttons = Array.from(nav.querySelectorAll('button'));
  buttons.forEach(function (button, index) {
    button.addEventListener('click', function () { history.replaceState(null, '', '#example=' + button.dataset.example); render(button.dataset.example); });
    button.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % buttons.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
      if (next === null) return;
      event.preventDefault();
      buttons[next].focus();
      history.replaceState(null, '', '#example=' + buttons[next].dataset.example);
      render(buttons[next].dataset.example);
    });
  });

  var requested = location.hash.indexOf('#example=') === 0 ? location.hash.slice(9) : data[0].id;
  render(requested);
})();
