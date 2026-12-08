// Theme toggle. The initial theme is applied by an inline script in <head> to avoid a flash.
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('[data-theme-toggle]');
  if (!btn) return;
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  function current() {
    return root.dataset.theme || (media.matches ? 'dark' : 'light');
  }
  function sync() {
    btn.setAttribute('aria-pressed', current() === 'dark' ? 'true' : 'false');
  }

  btn.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch (e) {
      /* storage blocked: the choice lasts for this page only */
    }
    sync();
  });
  if (media.addEventListener) media.addEventListener('change', sync);
  sync();
})();

// Screenshot strip: prev/next buttons and a progress bar. Without JS it is a plain scrollable list.
(function () {
  var list = document.querySelector('.shots');
  var controls = document.querySelector('.shots-controls');
  if (!list || !controls) return;
  var prev = controls.querySelector('[data-shots-prev]');
  var next = controls.querySelector('[data-shots-next]');
  var bar = controls.querySelector('.shots-progress span');

  function step() {
    var item = list.querySelector('li');
    var gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    var one = item ? item.getBoundingClientRect().width + gap : 240;
    return Math.max(one, Math.floor(list.clientWidth / one - 1) * one);
  }
  function update() {
    var max = list.scrollWidth - list.clientWidth;
    controls.hidden = max <= 2;
    prev.disabled = list.scrollLeft <= 2;
    next.disabled = list.scrollLeft >= max - 2;
    var shown = list.clientWidth / list.scrollWidth;
    var pos = max > 0 ? list.scrollLeft / max : 0;
    bar.style.width = Math.min(100, (shown + (1 - shown) * pos) * 100) + '%';
  }
  prev.addEventListener('click', function () {
    list.scrollBy({ left: -step() });
  });
  next.addEventListener('click', function () {
    list.scrollBy({ left: step() });
  });
  list.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
})();
