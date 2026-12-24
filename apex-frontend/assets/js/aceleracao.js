'use strict';

// A duração vem do catálogo. A evolução entre 0 e 100 é ilustrativa.
(() => {
  const run = document.getElementById('desempenho');
  const gauge = run.querySelector('.cluster');
  const options = Array.from(run.querySelectorAll('[data-run]'));
  const speed = gauge.querySelector('.speed');
  const clock = gauge.querySelector('.elapsed-time');
  const arc = gauge.querySelector('.meter-fill');
  const needle = gauge.querySelector('.needle');
  const tip = run.querySelector('.run-tip');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = options.find((option) => option.getAttribute('aria-pressed') === 'true');
  let running = 0;
  let viewed = false;

  function display(progress) {
    const fraction = progress * (1.24 - 0.24 * progress);
    const value = progress === 1 ? 100 : Math.min(99, Math.floor(fraction * 100));
    const ms = progress * Number(selected.dataset.duration);
    if (speed.textContent !== String(value)) speed.textContent = String(value);
    clock.textContent = (ms / 1000).toFixed(2).replace('.', ',');
    needle.setAttribute('transform', 'rotate(' + (252 * fraction - 126) + ' 240 230)');
    arc.style.strokeDashoffset = (1 - fraction) * 100;
    selected.style.setProperty('--elapsed', progress);
    gauge.style.setProperty('--charge', fraction);
  }
  function settle() {
    cancelAnimationFrame(running);
    running = 0;
    display(1);
    gauge.classList.remove('accelerating');
  }
  function race(option) {
    viewed = true;
    cancelAnimationFrame(running);
    selected = option;
    options.forEach((row) => {
      row.setAttribute('aria-pressed', row === option);
      row.style.removeProperty('--elapsed');
    });
    if (reduced.matches) return settle();
    const duration = Number(selected.dataset.duration);
    const start = performance.now();
    gauge.classList.add('accelerating');
    display(0);
    function tick(time) {
      const t = Math.max(0, (time - start) / duration);
      if (t >= 1) return settle();
      display(t);
      running = requestAnimationFrame(tick);
    }
    running = requestAnimationFrame(tick);
  }
  function updateTip() {
    tip.textContent = reduced.matches
      ? 'Escolha um modelo para ver seu tempo de fábrica.'
      : 'Escolha um modelo para simular a aceleração no tempo de fábrica.';
    if (reduced.matches) settle();
  }
  options.forEach((row) => {
    row.disabled = false;
    row.addEventListener('click', () => race(row));
  });
  updateTip();
  reduced.addEventListener('change', updateTip);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) settle();
  });
  // O painel começa quando o mostrador está visível, sem prender a rolagem.
  new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio >= 0.65 && !viewed && !reduced.matches) {
        const current = document.querySelector('.scene.current').dataset.scene;
        race(options.find((o) => o.dataset.run === current) || selected);
      } else if (!entry.isIntersecting && running) settle();
    },
    { threshold: [0, 0.65] },
  ).observe(gauge);
})();
