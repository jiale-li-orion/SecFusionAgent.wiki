(function () {
  var params = new URLSearchParams(location.search);
  var stored = null;
  try { stored = localStorage.getItem('secfusion-lang'); } catch (_) {}
  var lang = params.get('lang') === 'en' || stored === 'en' ? 'en' : 'zh';
  var frame = document.getElementById('diagram');
  var base = frame.getAttribute('data-base');

  function apply(next, updateUrl) {
    lang = next === 'en' ? 'en' : 'zh';
    frame.src = base + '.' + lang + '.html';
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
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
  }

  document.querySelectorAll('.lang button').forEach(function (button) {
    button.addEventListener('click', function () { apply(button.dataset.lang, true); });
  });
  apply(lang, false);
})();
