(function () {
  var params = new URLSearchParams(location.search);
  var lang = params.get('lang') === 'en' ? 'en' : 'zh';
  var frame = document.getElementById('diagram');
  var base = frame.getAttribute('data-base');
  function apply(next, push) {
    lang = next === 'en' ? 'en' : 'zh';
    frame.src = base + '.' + lang + '.html';
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
    if (push) {
      var url = new URL(location.href);
      if (lang === 'en') { url.searchParams.set('lang', 'en'); } else { url.searchParams.delete('lang'); }
      history.replaceState(null, '', url);
    }
  }
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { apply(b.dataset.lang, true); });
  });
  apply(lang, false);
})();
