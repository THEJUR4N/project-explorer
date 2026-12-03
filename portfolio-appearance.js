(() => {
  const key = 'thejur4n.portfolio.binaryOff';
  const settings = document.querySelector('#portfolio-appearance');
  if (settings) {
    const checkbox = settings.querySelector('input');
    const note = settings.querySelector('[role=status]');
    const read = () => {
      try { checkbox.checked = localStorage.getItem(key) === '1'; }
      catch { /* show an error if saving also fails */ }
    };
    read();
    settings.hidden = false;
    settings.addEventListener('submit', event => {
      event.preventDefault();
      try {
        if (checkbox.checked) localStorage.setItem(key, '1');
        else localStorage.removeItem(key);
        location.assign(new URL('../portfolio.html#cuenta', location.href));
      } catch {
        note.textContent = 'No se pudo guardar la preferencia en este navegador.';
      }
    });
    addEventListener('pageshow', event => { if (event.persisted) read(); });
    return;
  }

  const content = document.querySelector('#portfolio-content');
  if (!content) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const selectors = '.portfolio-hero > *, .portfolio-section-heading, .portfolio-project, .technology-list > span, #comments-list > li, .portfolio-footer';

  if ('IntersectionObserver' in window) {
    const topEdge = 108, bottomEdge = 36;
    const observed = new Set();
    function move(element, direction = '') {
      element.classList.toggle('portfolio-reveal-pending', !!direction);
      element.classList.toggle('portfolio-reveal-above', direction === 'above');
    }
    const observer = new IntersectionObserver(entries => {
      if (reduced.matches) return;
      for (const entry of entries) {
        if (!observed.has(entry.target)) continue;
        const top = entry.rootBounds?.top ?? topEdge;
        move(entry.target, entry.isIntersecting ? '' :
          entry.boundingClientRect.bottom <= top + 1 ? 'above' : 'below');
      }
    }, {rootMargin: '-' + topEdge + 'px 0px -' + bottomEdge + 'px 0px'});
    function observeNew() {
      for (const element of observed) {
        if (!content.contains(element)) {
          observer.unobserve(element);
          observed.delete(element);
        }
      }
      if (content.hidden || reduced.matches) return;
      content.querySelectorAll(selectors).forEach(element => {
        if (observed.has(element)) return;
        const rect = element.getBoundingClientRect();
        move(element, rect.bottom <= topEdge ? 'above' :
          rect.top >= innerHeight - bottomEdge ? 'below' : '');
        element.classList.add('portfolio-reveal');
        observed.add(element);
        observer.observe(element);
      });
    }
    reduced.addEventListener('change', () => {
      if (!reduced.matches) { observeNew(); return; }
      observer.disconnect();
      for (const element of observed) move(element);
      observed.clear();
    });
    const changes = new MutationObserver(observeNew);
    changes.observe(content, {attributes: true, attributeFilter: ['hidden']});
    const feed = document.querySelector('#comments-list');
    if (feed) changes.observe(feed, {childList: true});
    observeNew();
  }

  let canvas, ctx, timer = null;
  let width = 0, height = 0, columns = [], last = 0;
  const font = 14, shades = ['#65e0fd', '#327580', '#22535f', '#173b48', '#112735'];
  function reset() {
    width = canvas.width = innerWidth;
    height = canvas.height = innerHeight;
    ctx.font = '600 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const count = Math.max(1, Math.min(56, Math.ceil(width / 24)));
    columns = Array.from({length: count}, (_, i) => ({
      x: (i + 0.5) * width / count, y: Math.random() * (height + 120) - 120,
      speed: 44 + Math.random() * 55, length: 6 + Math.floor(Math.random() * 9),
      bits: Array.from({length: 14}, () => Math.random() < 0.5 ? 0 : 1),
    }));
  }
  function paint() {
    if (width !== innerWidth || height !== innerHeight) reset();
    const now = performance.now();
    const dt = Math.min(0.15, Math.max(0, (now - last) / 1000));
    last = now;
    ctx.clearRect(0, 0, width, height);
    for (const column of columns) {
      column.y += column.speed * dt;
      if (column.y > height + column.length * font) column.y = -Math.random() * 190;
      column.bits[Math.floor(Math.random() * column.length)] ^= 1;
      for (let j = 0; j < column.length; j++) {
        const y = column.y - j * font;
        if (y < -font || y > height) continue;
        ctx.fillStyle = shades[Math.min(shades.length - 1, Math.ceil(j / 3))];
        ctx.fillText(column.bits[j], column.x, y);
      }
    }
  }
  function updateBackground() {
    let off = false;
    try { off = localStorage.getItem(key) === '1'; } catch { /* use default */ }
    if (off || reduced.matches || content.hidden || document.hidden) {
      if (timer !== null) clearInterval(timer);
      timer = null;
      if (canvas) {
        canvas.remove();
        canvas = ctx = null;
        width = height = 0;
        columns = [];
      }
      return;
    }
    if (timer !== null) return;
    canvas = document.createElement('canvas');
    ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'portfolio-binary';
    canvas.setAttribute('aria-hidden', 'true');
    content.prepend(canvas);
    last = performance.now();
    paint();
    timer = setInterval(paint, 70);
  }
  new MutationObserver(updateBackground).observe(content, {attributes: true, attributeFilter: ['hidden']});
  reduced.addEventListener('change', updateBackground);
  document.addEventListener('visibilitychange', updateBackground);
  addEventListener('storage', event => { if (event.key === key || event.key === null) updateBackground(); });
  addEventListener('pageshow', updateBackground);
  updateBackground();
})();

