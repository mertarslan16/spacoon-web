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
  // Mouse drag with a little fling. Touch and trackpads already scroll natively.
  var drag = null;
  var settleTimer = 0;
  var pad = function (side) {
    return parseFloat(getComputedStyle(list)['scrollPadding' + side]) || 0;
  };
  // scrollLeft that centres the item nearest to `at` (matches scroll-snap-align: center)
  function snapTarget(at) {
    var max = list.scrollWidth - list.clientWidth;
    var l = pad('Left');
    var box = list.getBoundingClientRect();
    var centre = box.left + l + (list.clientWidth - l - pad('Right')) / 2;
    var best = at;
    var bestDist = Infinity;
    Array.prototype.forEach.call(list.children, function (li) {
      var r = li.getBoundingClientRect();
      var pos = list.scrollLeft + (r.left + r.width / 2 - centre);
      if (Math.abs(pos - at) < bestDist) {
        bestDist = Math.abs(pos - at);
        best = pos;
      }
    });
    return Math.max(0, Math.min(max, best));
  }
  function settle(target) {
    list.classList.add('is-settling');
    list.scrollTo({ left: target, behavior: 'smooth' });
    clearTimeout(settleTimer);
    var done = function () {
      clearTimeout(settleTimer);
      list.removeEventListener('scrollend', done);
      list.classList.remove('is-settling');
    };
    list.addEventListener('scrollend', done);
    settleTimer = setTimeout(done, 700);
  }
  list.classList.add('is-draggable');
  list.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, left: list.scrollLeft, moved: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
  });
  list.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 5) return;
      drag.moved = true;
      list.setPointerCapture(e.pointerId);
      list.classList.add('is-dragging');
    }
    list.scrollLeft = drag.left - dx;
    var dt = e.timeStamp - drag.lastT;
    if (dt > 0) drag.v = 0.8 * ((drag.lastX - e.clientX) / dt) + 0.2 * drag.v; // px per ms
    drag.lastX = e.clientX;
    drag.lastT = e.timeStamp;
  });
  function endDrag(e) {
    if (!drag) return;
    var d = drag;
    drag = null;
    if (!d.moved) return;
    if (list.hasPointerCapture(e.pointerId)) list.releasePointerCapture(e.pointerId);
    list.classList.remove('is-dragging');
    var v = e.timeStamp - d.lastT > 100 ? 0 : d.v; // paused before release: no fling
    settle(snapTarget(list.scrollLeft + v * 250));
    // swallow the click that follows a drag
    var stop = function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
    };
    list.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(function () {
      list.removeEventListener('click', stop, true);
    }, 0);
  }
  list.addEventListener('pointerup', endDrag);
  list.addEventListener('pointercancel', endDrag);

  list.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
})();
