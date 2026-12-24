'use strict';
document.documentElement.classList.add('js');
const header = document.querySelector('.top');
const toggle = document.querySelector('#toggle');
const nav = [...document.querySelectorAll('#nav a')];
const small = matchMedia('(max-width:760px)');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');

function menu(open) {
  header.classList.toggle('expanded', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  if (open) nav[0].focus({ preventScroll: true });
}
toggle.addEventListener('click', () => menu(!header.classList.contains('expanded')));
small.addEventListener('change', () => menu(false));
document.addEventListener('focusin', (e) => {
  if (!header.contains(e.target)) menu(false);
});
document.addEventListener('click', (e) => {
  if (!toggle.contains(e.target)) menu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('expanded')) {
    menu(false);
    toggle.focus();
  }
});
const sections = nav.map((a) => document.querySelector(a.hash));
function locate() {
  header.classList.toggle('solid', scrollY > 24);
  const distance = document.documentElement.scrollHeight - innerHeight;
  header.style.setProperty(
    '--scroll',
    distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0,
  );
  const end = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
  const i = end
    ? nav.length - 1
    : sections.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * 0.36);
  nav.forEach((a, n) => {
    if (n === i) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', locate, { passive: true });
window.addEventListener('resize', locate);
locate();

const hero = document.querySelector('.showcase');
const slides = [...hero.querySelectorAll('[data-slide]')];
const scenes = [...hero.querySelectorAll('[data-scene]')];
const controls = hero.querySelectorAll('[data-step]');
const indexOf = (i) => (i + slides.length) % slides.length;
let position = slides.findIndex((slide) => !slide.hidden);
let transition;

// O relógio da apresentação também desenha o anel do controle. Ao sair
// da vitrine, o navegador pausa o relógio sem acumular trocas pendentes.
const playback = hero.querySelector('.playback');
const ring = playback.querySelector('.countdown');
let automatic = !reduce.matches && !location.search.includes('modelo=');
let inView = true;
let inspecting = false;
let timer;
let counterFrame;
const meters = [...hero.querySelectorAll('.reading')];

function updatePlayback() {
  playback.hidden = reduce.matches;
  playback.classList.toggle('stopped', !automatic);
  const label = automatic ? 'Pausar apresentação' : 'Reproduzir apresentação';
  playback.setAttribute('aria-label', label);
  playback.title = label;
  if (!timer || reduce.matches) return;
  const run =
    automatic &&
    inView &&
    !inspecting &&
    !document.hidden &&
    !document.querySelector('dialog[open]') &&
    !header.classList.contains('expanded');
  if (run) timer.play();
  else timer.pause();
}
function newTimer() {
  timer?.cancel();
  timer = null;
  if (!reduce.matches) {
    timer = ring.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], {
      duration: 7600,
      fill: 'both',
    });
    timer.onfinish = (e) => {
      if (e.target === timer && automatic && inView && !inspecting && !document.hidden)
        selectCar(1, true);
    };
  }
  updatePlayback();
}
function stopAuto() {
  automatic = false;
  updatePlayback();
}
playback.addEventListener('click', () => {
  automatic = !automatic;
  updatePlayback();
});
hero.addEventListener('focusin', (e) => {
  if (e.target !== playback && e.target.matches(':focus-visible')) stopAuto();
});
// Não trocar o carro sob o ponteiro de quem está prestes a abrir uma ficha.
hero.querySelectorAll('.intro a').forEach((link) => {
  link.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    inspecting = true;
    updatePlayback();
  });
  link.addEventListener('pointerleave', () => {
    inspecting = false;
    updatePlayback();
  });
});
document.addEventListener('visibilitychange', updatePlayback);
new IntersectionObserver(
  ([entry]) => {
    inView = entry.intersectionRatio >= 0.66;
    updatePlayback();
  },
  { threshold: [0, 0.66] },
).observe(hero);
new MutationObserver(updatePlayback).observe(header, {
  attributes: true,
  attributeFilter: ['class'],
});

// Só a camada visual conta. O texto lido e os valores da ficha são sempre os finais.
function countSpecs() {
  cancelAnimationFrame(counterFrame);
  meters.forEach((el) => el.removeAttribute('data-counter'));
  if (reduce.matches) return;
  const digits = [...slides[position].querySelectorAll('.reading')].map((el) => {
    const value = el.textContent;
    el.dataset.counter = value.includes(',') ? '0,0' : '0';
    return {
      el,
      target: Number(value.replace('>', '').replace(',', '.')),
      decimal: value.includes(','),
      prefix: value.startsWith('>') ? '>' : '',
    };
  });
  const start = performance.now() + (hero.classList.contains('shifted') ? 265 : 580);
  function tick(now) {
    digits.forEach(({ el, target, decimal, prefix }, n) => {
      const t = Math.min(1, Math.max(0, (now - start - n * 90) / 1060));
      if (t === 1) el.removeAttribute('data-counter');
      else
        el.dataset.counter =
          prefix + (target * (1 - (1 - t) ** 2.6)).toFixed(decimal ? 1 : 0).replace('.', ',');
    });
    if (now - start < 1260) counterFrame = requestAnimationFrame(tick);
  }
  counterFrame = requestAnimationFrame(tick);
}
newTimer();
countSpecs();

function selectCar(step, auto = false) {
  if (!auto) automatic = false;
  inspecting = false;
  hero.classList.add('shifted');
  const previous = position;
  position = indexOf(position + step);
  transition?.cancel();
  hero.querySelectorAll('.shutter').forEach((line) => line.remove());
  const current = scenes[position];
  scenes.forEach((scene, i) => {
    scene.classList.toggle('current', i === position);
    scene.setAttribute('aria-hidden', i !== position);
    scene.classList.toggle('previous', !reduce.matches && i === previous);
    slides[i].hidden = i !== position;
  });
  if (!reduce.matches) {
    const outgoing = scenes[previous];
    // A abertura se expande a partir de uma faixa inclinada da carroceria.
    // O gesto invertido começa na face oposta, mantendo a leitura das setas.
    current.style.setProperty('--approach', step > 0 ? '9%' : '-8%');
    const timing = { duration: 720, easing: 'cubic-bezier(.58,.02,.18,1)' };
    const pivot = step > 0 ? 79 : 27;
    for (const left of [true, false]) {
      const line = document.createElement('span');
      line.className = 'shutter';
      hero.querySelector('.landscape').append(line);
      const edge = line.animate(
        [
          { left: pivot + '%', opacity: 0 },
          { opacity: 1, offset: 0.28 },
          { opacity: 0.9, offset: 0.56 },
          { left: left ? '-8%' : '108%', opacity: 0 },
        ],
        timing,
      );
      edge.onfinish = edge.oncancel = () => line.remove();
    }
    transition = current.animate(
      [
        {
          clipPath:
            'polygon(' +
            (pivot + 7.5) +
            '% 0,' +
            (pivot + 7.5) +
            '% 0,' +
            (pivot - 7.5) +
            '% 100%,' +
            (pivot - 7.5) +
            '% 100%)',
        },
        { clipPath: 'polygon(-.5% 0,115.5% 0,100.5% 100%,-15.5% 100%)' },
      ],
      timing,
    );
    const activeTransition = transition;
    transition.onfinish = () => {
      if (transition === activeTransition) outgoing.classList.remove('previous');
    };
  }
  controls.forEach((control) => {
    const target = slides[indexOf(position + Number(control.dataset.step))];
    control.href = '?modelo=' + target.dataset.slide + '#inicio';
  });
  hero.querySelector('.counter b').textContent = String(position + 1).padStart(2, '0');
  hero.querySelector('.track').style.setProperty('--i', position);
  hero.dispatchEvent(new Event('modelo'));
  countSpecs();
  newTimer();
  const item = slides[position];
  // A troca automática não interrompe a leitura de outros trechos da página.
  if (auto) return;
  hero.querySelector('[role=status]').textContent = [
    item.ariaLabel,
    position + 1 + ' de ' + slides.length,
    ...Array.from(item.querySelectorAll('dd'), (d) => d.textContent),
  ].join(', ');
}
function modified(e) {
  return e.ctrlKey || e.altKey || e.shiftKey || e.metaKey || e.button > 0;
}
controls.forEach((control) =>
  control.addEventListener('click', (e) => {
    if (modified(e)) return;
    e.preventDefault();
    selectCar(Number(control.dataset.step));
  }),
);
hero.addEventListener('keydown', (e) => {
  if (e.target.matches('input')) return;
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  const focusTarget = e.target.closest('.design-toggle') ? '.design-toggle' : 'a';
  const moveFocus = !!e.target.closest('.intro');
  selectCar(e.key === 'ArrowLeft' ? -1 : 1);
  if (moveFocus) slides[position].querySelector(focusTarget).focus({ preventScroll: true });
});
let swipe;
hero.addEventListener(
  'touchstart',
  (e) => {
    swipe = e.touches.length === 1 && !e.target.closest('a,button,input') ? e.touches[0] : null;
  },
  { passive: true },
);
hero.addEventListener(
  'touchend',
  (e) => {
    if (!swipe) return;
    const dx = e.changedTouches[0].clientX - swipe.clientX;
    const dy = e.changedTouches[0].clientY - swipe.clientY;
    swipe = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.8) selectCar(dx < 0 ? 1 : -1);
  },
  { passive: true },
);
hero.addEventListener('touchcancel', () => (swipe = null));
reduce.addEventListener('change', () => {
  transition?.finish();
  automatic = false;
  newTimer();
  if (reduce.matches) countSpecs();
});
document.querySelectorAll('img:not(.logo img)').forEach((img) => {
  const fallback = () => img.classList.add('unavailable');
  if (img.complete && !img.naturalWidth) fallback();
  img.addEventListener('error', fallback);
});

// Os links continuam abrindo as fichas e a visita sem JavaScript.
document.getElementById('site').inert = false;
const panels = [...document.querySelectorAll('dialog')];
const visit = document.getElementById('visita');
const date = visit.querySelector('[name=data]');
const help = document.getElementById('date-note');
let returnTo;

function openPanel(id, model, origin) {
  const panel = document.getElementById(id);
  const last = panels.find((p) => p.open);
  if (last) last.close();
  else returnTo = origin;
  if (id === 'ficha') {
    panel.querySelectorAll('[data-detail]').forEach((article) => {
      article.hidden = article.dataset.detail !== model;
    });
    panel.setAttribute('aria-labelledby', 'nome-' + model);
  }
  if (id === 'visita') {
    visit.querySelector('[name=modelo]').value = model || slides[position].dataset.slide;
  }
  stopAuto();
  panel.showModal();
  panel.scrollTop = 0;
  const inner = panel.querySelector('[data-detail]:not([hidden]) .detail-scroll');
  if (inner) inner.scrollTop = 0;
}

// O enquadramento do cartão cresce até o cabeçalho da ficha e volta à
// mesma posição. Uma ação rápida pode dispensar a transição em curso.
let journey;
function fromStock(link, change, returning = false) {
  if (journey) journey.skipTransition();
  const frame = link?.querySelector('.frame');
  if (!frame || !document.startViewTransition || reduce.matches || journey) {
    change();
    return;
  }
  const root = document.documentElement;
  const detail = document.querySelector('[data-detail="' + link.dataset.modelo + '"] .detail-head');
  const [from, to] = returning ? [detail, frame] : [frame, detail];
  root.classList.add('transferring');
  from.style.viewTransitionName = 'apex-modelo';
  const move = document.startViewTransition(() => {
    from.style.removeProperty('view-transition-name');
    change();
    to.style.viewTransitionName = 'apex-modelo';
  });
  journey = move;
  move.ready.catch(() => {
    /* Interromper mantém a mudança de estado. */
  });
  move.finished.finally(() => {
    to.style.removeProperty('view-transition-name');
    root.classList.remove('transferring');
    journey = null;
  });
}
reduce.addEventListener('change', () => {
  if (reduce.matches) journey?.skipTransition();
});

function closePanel(panel) {
  const origin = returnTo;
  fromStock(
    panel.id === 'ficha' ? origin : null,
    () => {
      panel.close();
      origin?.focus({ preventScroll: true });
      returnTo = null;
    },
    true,
  );
}

for (const panel of panels) {
  panel.querySelector('[data-close]').addEventListener('click', (e) => {
    e.preventDefault();
    closePanel(panel);
  });
  panel.addEventListener('cancel', (e) => {
    e.preventDefault();
    closePanel(panel);
  });
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      closePanel(panel);
  });
  if (panel.open) {
    panel.close();
    history.replaceState(null, '', '?modelo=' + slides[position].dataset.slide);
    openPanel(panel.id, slides[position].dataset.slide, slides[position].querySelector('a'));
  }
}
document.querySelectorAll('[data-open]').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (modified(e)) return;
    e.preventDefault();
    const show = () => openPanel(link.dataset.open, link.dataset.modelo, link);
    if (link.matches('.car')) fromStock(link, show);
    else show();
  });
});
date.addEventListener('input', () => {
  const sunday = date.valueAsDate?.getUTCDay() === 0;
  const error = sunday ? 'A loja fecha aos domingos. Escolha outra data.' : '';
  date.setCustomValidity(error);
  help.classList.toggle('error', sunday);
  help.textContent = error || 'Escolha uma data a partir de amanhã, em até 90 dias.';
});

// Entrada acionada pela visibilidade. O conteúdo nunca depende do observador
// para existir, inclusive ao seguir uma âncora ou desativar as animações.
for (const group of document.querySelectorAll('.facts, dialog tbody')) {
  [...group.children].forEach((row, i) => row.style.setProperty('--item', i));
}

const reveals = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const el = entry.target;
      if (!entry.isIntersecting || el.getBoundingClientRect().bottom < 0) continue;
      reveals.unobserve(el);
      if (reduce.matches || el.matches(':focus-within')) continue;
      const group = [...el.parentElement.children];
      const index = Math.max(0, group.indexOf(el));
      const stagger = small.matches ? 55 : 125;
      const delay = el.matches('article,details,.about-copy > *') ? index * stagger : 0;
      const easing = 'cubic-bezier(.19,.8,.16,1)';
      const start = el.matches('article') ? '0 61px' : '0 44px';
      const animate = (node, keys, duration = 840) => {
        const effect = node.animate(keys, { duration, delay, easing, fill: 'backwards' });
        effect.id = 'entrada';
      };
      animate(el, [
        { opacity: 0, translate: start },
        { opacity: 1, translate: '0 0' },
      ]);
      const image = el.querySelector('.frame');
      if (image) {
        const photo = image.querySelector('img');
        const plate = image.querySelector('.negative');
        animate(
          image,
          [
            {
              clipPath: 'inset(48% 0 48% 0 round 4px)',
              transform: 'perspective(900px) rotateX(26deg)',
            },
            { clipPath: 'inset(0 round 6px)', transform: 'perspective(900px) rotateX(0deg)' },
          ],
          1080,
        );
        if (plate) {
          // O desenho e a foto pertencem ao mesmo recorte. A exposição segue
          // a ordem de leitura e só começa depois que o cartão já ganhou altura.
          const exposure = plate.animate(
            [
              { clipPath: 'polygon(-28% 0,100% 0,100% 100%,-56% 100%)' },
              { clipPath: 'polygon(128% 0,128% 0,100% 100%,100% 100%)' },
            ],
            {
              delay: delay + 390,
              duration: 1080,
              easing: 'cubic-bezier(.55,0,.15,1)',
              fill: 'backwards',
            },
          );
          exposure.id = 'entrada';
          exposure.onfinish = exposure.oncancel = () => plate.remove();
        } else animate(photo, [{ scale: 1.2 }, { scale: 1 }], 1200);
      }
      if (el.matches('.heading'))
        animate(el, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 -8% 0)' }], 960);
      const heart = el.querySelector('.footer-heart');
      if (heart) {
        const effect = heart.animate(
          [{ scale: 1 }, { scale: 1.45 }, { scale: 1 }, { scale: 1.2 }, { scale: 1 }],
          { duration: 780, delay: 500, iterations: 2 },
        );
        effect.id = 'entrada';
      }
    }
  },
  { threshold: 0.09, rootMargin: '0px 0px -5% 0px' },
);
document
  .querySelectorAll(
    '.block .heading,.run-info .heading,.section-head .compare,.stock article,.about-copy > *,details,.foot',
  )
  .forEach((el) => reveals.observe(el));
document.addEventListener('focusin', (e) => {
  for (const effect of document.getAnimations()) {
    if (effect.id === 'entrada' && effect.effect.target.contains(e.target)) effect.finish();
  }
});
reduce.addEventListener('change', () => {
  if (reduce.matches) {
    for (const effect of document.getAnimations()) if (effect.id === 'entrada') effect.finish();
    hero.querySelectorAll('.shutter').forEach((el) => el.remove());
  }
});
