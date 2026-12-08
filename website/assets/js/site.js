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
