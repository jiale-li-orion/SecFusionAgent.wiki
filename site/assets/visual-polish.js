(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var selectors = [
    '.product-pipeline .pipeline-step',
    '.source-card-grid-v7 > a',
    '.processing-card-v6',
    '.catalog-category',
    '.featured-case-coverage > div',
    '.stage-facts .ui-data-row'
  ].join(',');

  document.querySelectorAll(selectors).forEach(function (surface) {
    if (surface.querySelector(':scope > .polish-cursor-spotlight')) return;

    var spot = document.createElement('span');
    spot.className = 'polish-cursor-spotlight';
    spot.setAttribute('aria-hidden', 'true');
    surface.appendChild(spot);

    surface.addEventListener('pointermove', function (event) {
      var rect = surface.getBoundingClientRect();
      spot.style.left = (event.clientX - rect.left) + 'px';
      spot.style.top = (event.clientY - rect.top) + 'px';
    });
    surface.addEventListener('pointerenter', function () {
      spot.style.opacity = '1';
    });
    surface.addEventListener('pointerleave', function () {
      spot.style.opacity = '0';
    });
  });
})();
