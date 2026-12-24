'use strict';

// A curva entre 0 e 100 é ilustrativa. A duração total vem do catálogo.
(() => {
  const run = document.getElementById('desempenho');
  const gauge = run.querySelector('.cluster');
  const options = Array.from(run.querySelectorAll('[data-run]'));
  const speed = gauge.querySelector('.speed');
  const clock = gauge.querySelector('.elapsed-time');
  const arc = gauge.querySelector('.meter-fill');
  const needle = gauge.querySelector('.needle');
  const lights = gauge.querySelectorAll('.shift-lights rect');
  const play = gauge.querySelector('.run-play');
  const scrub = gauge.querySelector('.run-time');
  const tip = run.querySelector('.run-tip');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = options.find((option) => option.getAttribute('aria-pressed') === 'true');
  let duration = Number(selected.dataset.duration);
  let elapsed = duration;
  let viewed = false;
  let running = 0;
  let lastLight = -1;
  let inView = false;

  // A mesma posição no tempo sempre projeta o mesmo trecho do circuito.
  // A distância percorrida é a integral da velocidade mostrada no instrumento.
  const canvas = gauge.querySelector('.circuit');
  const ctx = canvas.getContext('2d');
  let paint;
  let highlight;
  function palette() {
    gauge.dataset.paint = selected.dataset.run;
    const style = getComputedStyle(gauge);
    paint = style.getPropertyValue('--rev-base').trim();
    highlight = style.getPropertyValue('--rev-light').trim();
  }
  function circuit(t, velocity) {
    if (!ctx || !canvas.width || reduced.matches || !inView) return;
    const distance = (duration * t * t * (0.62 - 0.08 * t)) / 1050;
    ctx.clearRect(-500, -500, 1000, 1000);
    const line = (x1, y1, x2, y2, width, color, alpha) => {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    const cool = '#b6ceeb';
    // Faixas laterais e refletores da pista seguem um único ponto de fuga.
    for (const side of [-1, 1]) {
      const x = 520 * side;
      for (const y of [-310, -203, -187, 26, 49, 65, 148, 177, 207, 303, 460, 790]) {
        line(0, 0, x, y, 1, cool, 0.15);
      }
      for (const y of [49, 177, 303]) {
        line(0, 0, x, y, 51, paint, 0.025);
        line(0, 0, x, y, 27, paint, 0.045);
        line(0, 0, x, y, 10, paint, 0.11);
        line(0, 0, x, y, 4, paint, 0.32);
        line(0, 0, x, y, 1, highlight, 0.86);
      }
      // Cada refletor se aproxima em perspectiva e ganha um rastro com a velocidade.
      for (let i = 0; i < 76; i++) {
        const lane = i % 7;
        const y = [-209, -196, 29, 50, 148, 182, 315][lane];
        const depth = (i * 0.382 + distance * 1.5) % 1;
        const near = 0.36 / (1.34 - depth);
        const far = 0.36 / (1.37 - depth + velocity * 0.19);
        const color = lane === 0 || lane === 2 || lane === 4 ? cool : paint;
        if (near < 0.35) continue;
        line(x * far, y * far, x * near, y * near, 14 * near, color, 0.13);
        line(x * far, y * far, x * near, y * near, 4 * near, color, 0.92);
        line(x * far, y * far, x * near, y * near, 1.3 * near, '#fff2df', 0.92);
      }
    }
    // Pórticos projetados nos dois lados da pista.
    for (let i = 0; i < 9; i++) {
      const depth = (i / 9 + distance * 0.68) % 1;
      const scale = 0.42 / (1.34 - depth);
      const x = scale * 446,
        y = scale * 328;
      for (const side of [-1, 1]) {
        const edge = x * side;
        line(edge, -y * 0.7, edge * 0.74, -y, 4 * scale, cool, 0.14);
        line(edge, -y * 0.7, edge * 0.74, -y, 1.6 * scale, cool, 0.67);
        line(edge, -y * 0.7, edge, y * 0.55, 2 * scale, cool, 0.22);
        line(edge, -y * 0.12, edge, y * 0.1, 4 * scale, paint, 0.85);
      }
      line(-x * 0.74, -y, x * 0.74, -y, 14 * scale, cool, 0.035);
      line(-x * 0.74, -y, x * 0.74, -y, 4 * scale, cool, 0.13);
      line(-x * 0.74, -y, x * 0.74, -y, 1.6 * scale, cool, 0.69);
      line(-x * 0.74, -y * 0.98, x * 0.74, -y * 0.98, 1 * scale, cool, 0.18);
      line(-x, y * 0.55, x, y * 0.55, 1 * scale, cool, 0.22);
    }
  }

  function resize() {
    if (!ctx || reduced.matches || !inView) return;
    const density = Math.min(window.devicePixelRatio, 1.5);
    canvas.width = Math.round(canvas.clientWidth * density);
    canvas.height = Math.round(canvas.clientHeight * density);
    const scale = canvas.width / (480 * 2.02);
    ctx.setTransform(
      scale,
      0,
      0,
      scale,
      canvas.width / 2,
      (canvas.height * 0.18) / 1.42 + 230 * scale,
    );
    const t = elapsed / duration;
    circuit(t, t * (1.24 - 0.24 * t));
  }

  function controls(state) {
    play.dataset.state = state;
    const labels = {
      replay: 'Repetir arrancada',
      pause: 'Pausar arrancada',
      play: 'Continuar arrancada',
    };
    play.setAttribute('aria-label', labels[state]);
    play.title = labels[state];
  }

  function display(ms) {
    elapsed = Math.max(0, Math.min(ms, duration));
    const t = elapsed / duration;
    const fraction = t * (1.24 - 0.24 * t);
    const value = t === 1 ? 100 : Math.min(99, Math.floor(fraction * 100));
    const reading = (elapsed / 1000).toFixed(2);
    const time = reading.replace('.', ',');
    if (speed.textContent !== String(value)) speed.textContent = String(value);
    clock.textContent = time;
    needle.setAttribute('transform', 'rotate(' + (252 * fraction - 126) + ' 240 230)');
    arc.style.strokeDashoffset = (1 - fraction) * 100;
    selected.style.setProperty('--elapsed', t);
    if (scrub.value !== reading) scrub.value = reading;
    scrub.style.setProperty('--fill', 100 * t + '%');
    scrub.setAttribute('aria-valuetext', time + ' segundos, ' + value + ' quilômetros por hora');
    const level = Math.floor(fraction * lights.length);
    if (level !== lastLight) {
      lights.forEach((led, i) => led.classList.toggle('lit', i < level));
      lastLight = level;
    }
    circuit(t, fraction);
  }

  function hold() {
    cancelAnimationFrame(running);
    running = 0;
    gauge.classList.remove('accelerating', 'finished');
    controls(elapsed === duration ? 'replay' : 'play');
  }
  function start(from = 0) {
    hold();
    if (reduced.matches) {
      display(duration);
      return;
    }
    const startAt = performance.now() - from;
    gauge.classList.add('accelerating');
    controls('pause');
    display(from);
    function tick(now) {
      display(now - startAt);
      if (elapsed < duration) {
        running = requestAnimationFrame(tick);
      } else {
        hold();
        gauge.classList.add('finished');
      }
    }
    running = requestAnimationFrame(tick);
  }

  function race(option) {
    viewed = true;
    selected = option;
    palette();
    duration = Number(selected.dataset.duration);
    scrub.max = duration / 1000;
    options.forEach((row) => {
      row.setAttribute('aria-pressed', row === option);
      row.style.removeProperty('--elapsed');
    });
    start();
  }

  function preference() {
    tip.textContent = reduced.matches
      ? 'Escolha um modelo e ajuste o tempo para ver a velocidade estimada.'
      : 'Simule a arrancada. Arraste o marcador para ver a velocidade estimada.';
    play.hidden = reduced.matches;
    canvas.hidden = reduced.matches || !ctx;
    scrub.hidden = false;
    scrub.max = duration / 1000;
    hold();
    display(duration);
    controls('replay');
    resize();
  }

  options.forEach((row) => {
    row.disabled = false;
    row.addEventListener('click', () => race(row));
  });
  play.addEventListener('click', () => {
    viewed = true;
    if (running) hold();
    else start(elapsed === duration ? 0 : elapsed);
  });
  scrub.addEventListener('pointerdown', () => {
    viewed = true;
    hold();
  });
  scrub.addEventListener('input', () => {
    viewed = true;
    display(scrub.valueAsNumber * 1000);
    hold();
  });
  palette();
  preference();
  reduced.addEventListener('change', preference);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) hold();
  });

  if (ctx) new ResizeObserver(resize).observe(gauge);
  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting !== inView) {
        inView = entry.isIntersecting;
        if (inView) resize();
        else if (running) hold();
      }
      if (entry.intersectionRatio >= 0.65 && !viewed && !reduced.matches && !document.hidden) {
        const current = document.querySelector('.scene.current').dataset.scene;
        race(options.find((o) => o.dataset.run === current) || selected);
      }
    },
    { threshold: [0, 0.65] },
  ).observe(gauge);
})();
