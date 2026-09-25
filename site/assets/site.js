(function () {
  fetch('project-status.json', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('status unavailable');
      return response.json();
    })
    .then(function (status) {
      var lang = document.documentElement.lang === 'en' ? 'en' : 'zh';
      var values = {
        'metric-phase': lang === 'en' ? status.phase_en : status.phase_zh,
        'metric-sources': status.source_definitions,
        'metric-migrations': status.migrations === null || status.migrations === undefined ? null : String(status.migrations).padStart(4, '0'),
        'metric-commit': status.main_sha
      };
      Object.keys(values).forEach(function (id) {
        var node = document.getElementById(id);
        if (node && values[id] !== null && values[id] !== undefined) {
          node.textContent = values[id];
        }
      });
      var build = document.getElementById('build-meta');
      if (build && status.main_sha && status.wiki_sha) {
        build.textContent = 'main ' + status.main_sha + ' · wiki ' + status.wiki_sha;
      }
    })
    .catch(function () {});
})();
