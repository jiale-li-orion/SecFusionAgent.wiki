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
  }

  window.SecFusionUI = { enhance: enhance };
  enhance(document);
})();
