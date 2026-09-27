(function () {
  var root = document.getElementById('investigation-replay');
  var data = (window.SECFUSION_EXAMPLES || []).find(function (item) {
    return item.featured;
  });
  var replay = window.SECFUSION_REPLAY || (data && data.replay);
  if (!root || !data || !replay) return;

  var lang = document.documentElement.lang === 'en' ? 'en' : 'zh';
  var events = replay.events || [];
  var nodes = replay.nodes || [];
  var edges = replay.edges || [];
  var active = 0;
  var speed = 1;
  var timer = null;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char];
    });
  }

  function icon(name) {
    if (name === 'pause') return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
    if (name === 'reset') return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2.3 5.7"/><path d="M4 4v7h7"/></svg>';
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7Z"/></svg>';
  }

  function nodeMarkup(node) {
    return '<button class="ir-node ir-node--' + esc(node.kind || 'evidence') + '" data-ir-node="' + esc(node.id) + '"' +
      ' style="--node-x:' + Number(node.x) + '%;--node-y:' + Number(node.y) + '%" type="button">' +
      '<span class="ir-node-dot"></span><strong>' + esc(node.label) + '</strong><small>' + esc(node.meta || '') + '</small></button>';
  }

  function edgeMarkup(edge) {
    var from = nodes.find(function (n) { return n.id === edge.from; });
    var to = nodes.find(function (n) { return n.id === edge.to; });
    if (!from || !to) return '';
    return '<line data-ir-edge="' + esc(edge.id) + '" data-kind="' + esc(edge.kind) + '"' +
      ' x1="' + Number(from.x) + '%" y1="' + Number(from.y) + '%" x2="' + Number(to.x) + '%" y2="' + Number(to.y) + '%"></line>';
  }

  function renderShell() {
    var markerButtons = events.map(function (event, index) {
      return '<button type="button" class="ir-marker" data-ir-index="' + index + '" style="--marker-pos:' +
        (events.length > 1 ? (index / (events.length - 1)) * 100 : 0) + '%" aria-label="' + esc(event.at) + '">' +
        '<span></span><small>' + esc(event.shortAt || event.at) + '</small></button>';
    }).join('');

    var speedButtons = [0.5, 1, 2, 4].map(function (value) {
      return '<button type="button" class="ir-speed' + (value === 1 ? ' is-active' : '') + '" data-ir-speed="' + value + '">' + value + '×</button>';
    }).join('');

    root.innerHTML =
      '<div class="ir-shell">' +
        '<header class="ir-header">' +
          '<div><span class="ir-kicker">' + esc(replay.kicker) + '</span><h2>' + esc(replay.title) + '</h2><p>' + esc(replay.intro) + '</p></div>' +
          '<div class="ir-header-badge"><span></span>' + esc(replay.badge) + '</div>' +
        '</header>' +
        '<div class="ir-controls">' +
          '<button class="ir-control ir-control--primary" type="button" data-ir-play aria-label="' + (lang === 'en' ? 'Play replay' : '播放调查') + '">' + icon('play') + '<span>' + (lang === 'en' ? 'Play' : '播放') + '</span></button>' +
          '<button class="ir-control" type="button" data-ir-reset aria-label="' + (lang === 'en' ? 'Replay from start' : '从头重播') + '">' + icon('reset') + '<span>' + (lang === 'en' ? 'From start' : '重播') + '</span></button>' +
          '<div class="ir-speed-group" aria-label="' + (lang === 'en' ? 'Replay speed' : '播放速度') + '">' + speedButtons + '</div>' +
          '<div class="ir-now"><strong data-ir-date></strong><span data-ir-stage></span></div>' +
        '</div>' +
        '<div class="ir-track-wrap"><div class="ir-track"><div class="ir-track-fill" data-ir-fill></div>' + markerButtons + '</div></div>' +
        '<div class="ir-metrics">' +
          '<div><strong data-ir-step>0</strong><span>' + esc(replay.metricLabels.step) + '</span></div>' +
          '<div><strong data-ir-lanes>0</strong><span>' + esc(replay.metricLabels.lanes) + '</span></div>' +
          '<div><strong data-ir-relations>0</strong><span>' + esc(replay.metricLabels.relations) + '</span></div>' +
          '<div><strong data-ir-questions>0</strong><span>' + esc(replay.metricLabels.questions) + '</span></div>' +
        '</div>' +
        '<div class="ir-main">' +
          '<section class="ir-graph-panel">' +
            '<div class="ir-panel-head"><div><span>' + esc(replay.graphEyebrow) + '</span><h3>' + esc(replay.graphTitle) + '</h3></div><small>' + esc(replay.graphHint) + '</small></div>' +
            '<div class="ir-graph" data-ir-graph><svg class="ir-edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + edges.map(edgeMarkup).join('') + '</svg>' +
              nodes.map(nodeMarkup).join('') + '<div class="ir-scanline"></div></div>' +
            '<div class="ir-legend">' + (replay.legend || []).map(function (item) {
              return '<span data-kind="' + esc(item[0]) + '"><i></i>' + esc(item[1]) + '</span>';
            }).join('') + '</div>' +
          '</section>' +
          '<aside class="ir-state-panel">' +
            '<div class="ir-state-top"><span data-ir-state-type></span><strong data-ir-event-title></strong><p data-ir-event-summary></p></div>' +
            '<div class="ir-state-change"><span>' + esc(replay.changeLabel) + '</span><p data-ir-change></p></div>' +
            '<div class="ir-evidence-need"><span>' + esc(replay.questionLabel) + '</span><p data-ir-open></p></div>' +
            '<a class="ir-stage-link" data-ir-stage-link href="#example=' + esc(data.id) + '">' + esc(replay.stageLinkLabel) + ' <span>↗</span></a>' +
          '</aside>' +
        '</div>' +
        '<div class="ir-stream-wrap">' +
          '<div class="ir-stream-head"><div><span>' + esc(replay.streamEyebrow) + '</span><h3>' + esc(replay.streamTitle) + '</h3></div><small>' + esc(replay.streamHint) + '</small></div>' +
          '<div class="ir-stream" data-ir-stream></div>' +
        '</div>' +
      '</div>';

    bind();
    update(0, false);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    var button = root.querySelector('[data-ir-play]');
    if (button) {
      button.classList.remove('is-playing');
      button.innerHTML = icon('play') + '<span>' + (lang === 'en' ? 'Play' : '播放') + '</span>';
    }
  }

  function start() {
    stop();
    var button = root.querySelector('[data-ir-play]');
    if (button) {
      button.classList.add('is-playing');
      button.innerHTML = icon('pause') + '<span>' + (lang === 'en' ? 'Pause' : '暂停') + '</span>';
    }
    timer = setInterval(function () {
      if (active >= events.length - 1) {
        stop();
        return;
      }
      update(active + 1, true);
    }, 1800 / speed);
  }

  function bind() {
    root.querySelector('[data-ir-play]').addEventListener('click', function () {
      if (timer) stop(); else start();
    });
    root.querySelector('[data-ir-reset]').addEventListener('click', function () {
      stop();
      update(0, false);
    });
    root.querySelectorAll('[data-ir-speed]').forEach(function (button) {
      button.addEventListener('click', function () {
        speed = Number(button.dataset.irSpeed || 1);
        root.querySelectorAll('[data-ir-speed]').forEach(function (b) { b.classList.toggle('is-active', b === button); });
        if (timer) start();
      });
    });
    root.querySelectorAll('[data-ir-index]').forEach(function (button) {
      button.addEventListener('click', function () {
        stop();
        update(Number(button.dataset.irIndex), false);
      });
    });
  }

  function update(index, animated) {
    active = Math.max(0, Math.min(events.length - 1, index));
    var event = events[active];
    if (!event) return;

    root.querySelector('[data-ir-date]').textContent = event.at;
    root.querySelector('[data-ir-stage]').textContent = event.stageLabel;
    root.querySelector('[data-ir-step]').textContent = String(active + 1).padStart(2, '0') + ' / ' + String(events.length).padStart(2, '0');
    root.querySelector('[data-ir-lanes]').textContent = event.lanes;
    root.querySelector('[data-ir-relations]').textContent = event.relations;
    root.querySelector('[data-ir-questions]').textContent = event.questions;
    root.querySelector('[data-ir-state-type]').textContent = event.typeLabel;
    root.querySelector('[data-ir-event-title]').textContent = event.title;
    root.querySelector('[data-ir-event-summary]').textContent = event.summary;
    root.querySelector('[data-ir-change]').textContent = event.change;
    root.querySelector('[data-ir-open]').textContent = event.open;
    root.querySelector('[data-ir-fill]').style.width = (events.length > 1 ? active / (events.length - 1) * 100 : 100) + '%';

    var stageLink = root.querySelector('[data-ir-stage-link]');
    stageLink.href = '#example=' + encodeURIComponent(data.id) + '&stage=' + encodeURIComponent(event.stage);

    root.querySelectorAll('[data-ir-index]').forEach(function (button, idx) {
      button.classList.toggle('is-active', idx === active);
      button.classList.toggle('is-past', idx < active);
      button.setAttribute('aria-current', idx === active ? 'step' : 'false');
    });

    nodes.forEach(function (node) {
      var el = root.querySelector('[data-ir-node="' + node.id + '"]');
      if (!el) return;
      var visible = Number(node.reveal || 0) <= active;
      el.classList.toggle('is-visible', visible);
      el.classList.toggle('is-new', visible && Number(node.reveal || 0) === active);
    });
    edges.forEach(function (edge) {
      var el = root.querySelector('[data-ir-edge="' + edge.id + '"]');
      if (!el) return;
      var visible = Number(edge.reveal || 0) <= active;
      el.classList.toggle('is-visible', visible);
      el.classList.toggle('is-new', visible && Number(edge.reveal || 0) === active);
    });

    var stream = events.slice(0, active + 1).reverse().slice(0, 5).map(function (item, idx) {
      return '<article class="ir-stream-item' + (idx === 0 ? ' is-current' : '') + '">' +
        '<span class="ir-stream-time">' + esc(item.shortAt || item.at) + '</span>' +
        '<div><strong>' + esc(item.streamTitle || item.title) + '</strong><p>' + esc(item.streamText || item.change) + '</p></div>' +
        '<em data-kind="' + esc(item.kind || 'confirmed') + '">' + esc(item.typeLabel) + '</em></article>';
    }).join('');
    root.querySelector('[data-ir-stream]').innerHTML = stream;

    root.classList.toggle('is-animating', !!animated);
    if (animated) {
      window.setTimeout(function () { root.classList.remove('is-animating'); }, 620);
    }
  }

  renderShell();
})();
