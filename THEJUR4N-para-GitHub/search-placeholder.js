(() => {
  const hints = [
    'Intenta con «contacto»',
    'Intenta con «portafolio»',
    'Intenta con «proyectos»',
    'Intenta con «tecnologías»',
    'Intenta con «GitHub»',
  ];
  const input = document.querySelector('#search-input, #results-search-input');
  if (!input) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let next = 0;
  let timer;
  input.placeholder = hints[next];
  function sync() {
    clearInterval(timer);
    if (document.hidden || reduced.matches || input.value || document.activeElement === input) return;
    timer = setInterval(() => {
      if (document.hidden || reduced.matches || input.value || document.activeElement === input) return;
      next = (next + 1) % hints.length;
      input.placeholder = hints[next];
    }, 3600);
  }
  document.addEventListener('visibilitychange', sync);
  input.addEventListener('focus', sync);
  input.addEventListener('blur', () => setTimeout(sync, 0));
  input.addEventListener('input', sync);
  reduced.addEventListener('change', sync);
  sync();
})();
