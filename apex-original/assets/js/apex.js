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

function selectCar(step) {
  const previous = position;
  position = indexOf(position + step);
  transition?.cancel();
  const current = scenes[position];
  scenes.forEach((scene, i) => {
    scene.classList.toggle('current', i === position);
    scene.setAttribute('aria-hidden', i !== position);
    scene.classList.toggle('previous', !reduce.matches && i === previous);
    slides[i].hidden = i !== position;
  });
  if (!reduce.matches) {
    const outgoing = scenes[previous];
    transition = current.animate(
      [
        {
          clipPath:
            step > 0
              ? 'polygon(100% 0,115% 0,100% 100%,100% 100%)'
              : 'polygon(0 0,0 0,-15% 100%,0 100%)',
        },
        { clipPath: 'polygon(0 0,115% 0,100% 100%,-15% 100%)' },
      ],
      { duration: 660, easing: 'cubic-bezier(.55,.05,.15,1)' },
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
  const item = slides[position];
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
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  const moveFocus = !!e.target.closest('.intro');
  selectCar(e.key === 'ArrowLeft' ? -1 : 1);
  if (moveFocus) slides[position].querySelector('a').focus({ preventScroll: true });
});
let swipe;
hero.addEventListener(
  'touchstart',
  (e) => {
    swipe = e.touches.length === 1 && !e.target.closest('a') ? e.touches[0] : null;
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
reduce.addEventListener('change', () => transition?.finish());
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
  panel.showModal();
  panel.scrollTop = 0;
  const inner = panel.querySelector('[data-detail]:not([hidden]) .detail-scroll');
  if (inner) inner.scrollTop = 0;
}

function closePanel(panel) {
  panel.close();
  returnTo?.focus({ preventScroll: true });
  returnTo = null;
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
    openPanel(link.dataset.open, link.dataset.modelo, link);
  });
});
date.addEventListener('input', () => {
  const sunday = date.valueAsDate?.getUTCDay() === 0;
  const error = sunday ? 'A loja fecha aos domingos. Escolha outra data.' : '';
  date.setCustomValidity(error);
  help.classList.toggle('error', sunday);
  help.textContent = error || 'Escolha uma data a partir de amanhã, em até 90 dias.';
});
