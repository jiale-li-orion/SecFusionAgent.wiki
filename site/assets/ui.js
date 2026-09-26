(function () {
  var copyIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
  var checkIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m20 6-11 11-5-5"/></svg>';
  var infoIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';

  function enhance(root) {
    root = root || document;
    root.querySelectorAll('pre.payload').forEach(function (pre) {
      if (pre.closest('.ui-codeblock')) return;
      var wrapper = document.createElement('div');
      wrapper.className = 'ui-codeblock';
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);
      pre.classList.remove('payload');

      var button = document.createElement('button');
      button.className = 'ui-copy';
      button.type = 'button';
      button.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Copy code' : '复制代码');
      button.innerHTML = copyIcon;
      button.addEventListener('click', function () {
        var text = pre.textContent || '';
        var promise = navigator.clipboard && navigator.clipboard.writeText
          ? navigator.clipboard.writeText(text)
          : Promise.reject(new Error('clipboard unavailable'));
        promise.then(function () {
          button.innerHTML = checkIcon;
          setTimeout(function () { button.innerHTML = copyIcon; }, 1200);
        }).catch(function () {});
      });
      wrapper.appendChild(button);
    });

    root.querySelectorAll('.note').forEach(function (note) {
      if (note.classList.contains('ui-callout')) return;
      note.classList.add('ui-callout');
      var icon = document.createElement('span');
      icon.innerHTML = infoIcon;
      note.insertBefore(icon, note.firstChild);
    });
    bindSpotlight(root);
  }

  function reveal(element) {
    if (!element || !element.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    element.animate([
      { opacity: .55, transform: 'translateY(7px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 230, easing: 'cubic-bezier(.22,.8,.24,1)' });
  }

  function bindSpotlight(root) {
    root = root || document;
    root.querySelectorAll('.summary.ui-surface, .panel.ui-surface, .nav-card, .example-panel.ui-surface, .step-panel.ui-surface, .source-class-card, .processing-mode-grid article, .access-mode-card, .incident-role-panel, .incident-flow-panel, .coverage-category, .plane-node').forEach(function (node) {
      node.classList.add('spotlight-surface');
      if (node.dataset.spotlightBound === 'true') return;
      node.dataset.spotlightBound = 'true';
      node.addEventListener('pointermove', function (event) {
        var rect = node.getBoundingClientRect();
        node.style.setProperty('--spot-x', (event.clientX - rect.left) + 'px');
        node.style.setProperty('--spot-y', (event.clientY - rect.top) + 'px');
      });
    });
  }

  function bindScrollProgress() {
    if (document.querySelector('.scroll-progress')) return;
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;
    function update() {
      var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      var progress = Math.min(1, Math.max(0, scrollY / max));
      bar.style.transform = 'scaleX(' + progress + ')';
      var topbar = document.querySelector('.topbar');
      if (topbar) topbar.classList.toggle('is-scrolled', scrollY > 10);
      ticking = false;
    }
    addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
    addEventListener('resize', update, { passive: true });
    update();
  }

  function bindDiagramSwitcher() {
    document.querySelectorAll('.diagram-switcher').forEach(function (switcher) {
      var links = Array.from(switcher.querySelectorAll('a[target]'));
      links.forEach(function (link) {
        link.addEventListener('click', function () {
          links.forEach(function (item) { item.removeAttribute('aria-current'); });
          link.setAttribute('aria-current', 'page');
        });
      });
    });
  }

  window.SecFusionUI = { enhance: enhance, reveal: reveal, bindSpotlight: bindSpotlight };
  enhance(document);
  bindSpotlight(document);
  bindScrollProgress();
  bindDiagramSwitcher();
})();
