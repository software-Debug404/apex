'use strict';

// As duas camadas têm o mesmo tamanho da fotografia, inclusive no recorte móvel.
// A régua percorre apenas a parte do quadro ocupada pela carroceria.
(() => {
  const tools = slides.map((slide) => slide.querySelector('.design-toggle'));
  let open = false;
  let value = 43;
  let running = [];
  const split = () => 34 + value * 0.625;
  const reveal = (scene, from, to, delay, duration, draw = false) => {
    if (reduce.matches) return;
    const cover = scene.querySelector('.blueprint');
    const line = scene.querySelector('.develop');
    scene.classList.add('scanning');
    if (draw) scene.classList.add('exposing');
    const timing = { duration, delay, easing: 'cubic-bezier(.59,0,.21,1)', fill: 'both' };
    // A máscara corre em uma direção e a arte compensa no sentido contrário.
    // A luz está na própria borda, mesmo se o navegador descartar um quadro.
    const frames = (sign) =>
      [from, to].map((x) => ({ transform: 'translateX(' + sign * x + '%)' }));
    const wipe = cover.parentElement.animate(frames(1), timing);
    const align = cover.animate(frames(-1), timing);
    const scan = line.animate(
      [
        { opacity: open ? 1 : 0 },
        { opacity: 1, offset: 0.18 },
        { opacity: 1, offset: 0.84 },
        { opacity: open ? 1 : 0 },
      ],
      timing,
    );
    running = [wipe, align, scan];
    wipe.onfinish = () => {
      if (running[0] === wipe) stop();
    };
  };
  function stop() {
    for (const a of running) a.cancel();
    running = [];
    scenes.forEach((scene) => scene.classList.remove('exposing', 'scanning'));
  }
  function apply(scene) {
    const input = scene.querySelector('.plotter input');
    input.value = value;
    input.setAttribute('aria-valuetext', value + '% de foto e ' + (100 - value) + '% de desenho');
    scene.style.setProperty('--split', split() + '%');
    scene.style.setProperty('--handle', value + '%');
  }
  function update() {
    hero.classList.toggle('inspecting', open);
    scenes.forEach((scene, i) => {
      const on = open && position === i;
      scene.querySelector('.plotter').hidden = !on;
      tools[i].setAttribute('aria-expanded', on);
      tools[i].querySelector('span').textContent = on ? 'Ver foto' : 'Ver desenho';
    });
    if (open) apply(scenes[position]);
  }
  function inspect(on, keyboard = false) {
    const scene = scenes[position];
    const cover = scene.querySelector('.blueprint');
    const from = running.length
      ? (new DOMMatrix(getComputedStyle(cover.parentElement).transform).m41 / cover.offsetWidth) *
        100
      : open
        ? split()
        : 100;
    stop();
    stopAuto();
    open = on;
    if (open && (value >= 98 || value <= 2)) value = 43;
    update();
    reveal(scene, from, open ? split() : 100, 0, 680);
    if (keyboard)
      (open ? scene.querySelector('input') : tools[position]).focus({ preventScroll: true });
  }
  function start() {
    stop();
    update();
    const scene = scenes[position];
    if (
      open ||
      !inView ||
      reduce.matches ||
      document.querySelector('dialog[open]') ||
      scene.querySelector('.unavailable')
    )
      return;
    const quick = hero.classList.contains('shifted');
    reveal(scene, 0, 100, quick ? 560 : 1280, quick ? 1190 : 1700, true);
  }
  for (const [i, scene] of scenes.entries()) {
    const line = document.createElement('span');
    line.className = 'develop';
    line.append(document.createElement('i'));
    line.ariaHidden = 'true';
    const paper = scene.querySelector('.blueprint');
    const frame = document.createElement('div');
    frame.className = 'window';
    paper.before(frame);
    frame.append(paper, line);
    const card = document.querySelector('.car[data-modelo="' + scene.dataset.scene + '"]');
    const slot = card.querySelector('.frame');
    if (!reduce.matches) {
      // O traço da vitrine é reaproveitado em tamanho de catálogo.
      const plate = paper.querySelector('.drawing').cloneNode(true);
      plate.classList.add('negative');
      plate.setAttribute('aria-hidden', 'true');
      slot.append(plate);
    }
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || reduce.matches) return;
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.x) / box.width - 0.5;
      const y = (e.clientY - box.y) / box.height - 0.5;
      slot.style.setProperty('--bank', (x * 10).toFixed(2) + 'deg');
      slot.style.setProperty('--pitch', (-y * 9).toFixed(2) + 'deg');
      slot.style.setProperty('--aim', (70 + x * 42).toFixed(2) + '%');
    });
    card.addEventListener('pointerleave', () => {
      for (const p of ['--bank', '--pitch', '--aim']) slot.style.removeProperty(p);
    });
    const input = scene.querySelector('.plotter input');
    tools[i].addEventListener('click', (e) => inspect(!open, e.detail === 0));
    input.addEventListener('input', () => {
      stop();
      value = input.valueAsNumber;
      apply(scene);
    });
    input.id = 'overlay-' + scene.dataset.scene;
    tools[i].setAttribute('aria-controls', input.id);
    const title = slides[i].querySelector('h2');
    title.setAttribute('aria-label', title.textContent);
    let digit = 0;
    for (const word of title.children) {
      word.setAttribute('aria-hidden', 'true');
      word.replaceChildren(
        ...Array.from(word.textContent, (char) => {
          const glyph = document.createElement('em');
          glyph.textContent = char;
          glyph.style.setProperty('--digit', digit++);
          return glyph;
        }),
      );
    }
  }
  hero.addEventListener('keydown', (e) => {
    if (open && e.key === 'Escape') {
      e.preventDefault();
      inspect(false, true);
    }
  });
  // Retomar a apresentação também fecha a comparação manual.
  playback.addEventListener(
    'click',
    () => {
      if (open) inspect(false);
    },
    true,
  );
  hero.addEventListener('modelo', start);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop();
  }).observe(hero);
  reduce.addEventListener('change', () => {
    stop();
    if (reduce.matches) document.querySelectorAll('.negative').forEach((node) => node.remove());
  });
  hero.classList.add('has-trace');
  start();
})();
