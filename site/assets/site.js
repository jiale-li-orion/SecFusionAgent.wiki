(function () {
  fetch('project-status.json', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('status unavailable');
      return response.json();
    })
    .then(function (status) {
      var values = {
        'metric-sources': status.source_definitions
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
