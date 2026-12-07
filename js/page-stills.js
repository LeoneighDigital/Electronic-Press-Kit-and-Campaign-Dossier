/* ============================================================
   js/page-stills.js
   View 3 — Filterable press stills gallery + lightbox.
   ============================================================ */

import { CONFIG } from './config.js';

const FILTERS = ['All', 'Portraits', 'BTS', 'Key Art'];

let lightboxTeardown = null;

function stillMarkup(still) {
  return `
  <figure class="still still--ratio-${still.ratio}" data-still data-category="${still.category}" data-id="${still.id}">
    <div class="still__media">
      <img class="still__img" src="${still.src}" alt="${still.title}" loading="lazy" decoding="async" />
      <div class="still__badges">
        <span class="badge badge--solid">${still.dpi}</span>
        <span class="badge">${still.aspect}</span>
      </div>
    </div>
    <figcaption class="still__foot">
      <span class="still__text">
        <span class="still__title">${still.title}</span>
        <span class="still__meta">${still.dims} · ${still.credit}</span>
      </span>
      <a class="still__dl" href="${still.src}" download="${still.file}"
         aria-label="Download ${still.title}">Download ↓</a>
    </figcaption>
  </figure>`;
}

export function render() {
  const stills = CONFIG.stills;

  return `
  <div class="view view--stills">

    <header class="view__head">
      <p class="label">03 / Press Stills</p>
      <h1 class="view__title">Image Library</h1>
      <p class="view__lede">
        High-resolution campaign imagery cleared for editorial use. Credit the
        photographer as listed. Click any frame to open the full-screen viewer.
      </p>
    </header>

    <div class="filter-rail" role="group" aria-label="Filter press stills">
      ${FILTERS.map(
        (f, i) => `
        <button class="filter-btn${i === 0 ? ' is-active' : ''}" type="button"
                data-filter="${f}" aria-pressed="${i === 0 ? 'true' : 'false'}">${f}</button>`
      ).join('')}
      <span class="filter-rail__count" data-still-count>${stills.length} assets</span>
    </div>

    <div class="stills-grid" data-stills-grid>
      ${stills.map(stillMarkup).join('')}
    </div>

    <!-- Full-screen lightbox -->
    <div class="lightbox" data-lightbox hidden role="dialog" aria-modal="true" aria-label="Press still viewer">
      <button class="lightbox__close" type="button" data-lb-close aria-label="Close viewer">✕</button>
      <button class="lightbox__nav lightbox__nav--prev" type="button" data-lb-prev aria-label="Previous still">←</button>

      <figure class="lightbox__figure">
        <img class="lightbox__img" data-lb-img alt="" />
        <figcaption class="lightbox__cap">
          <span class="label" data-lb-meta></span>
          <span class="lightbox__title" data-lb-title></span>
        </figcaption>
      </figure>

      <button class="lightbox__nav lightbox__nav--next" type="button" data-lb-next aria-label="Next still">→</button>
    </div>

  </div>`;
}

export function mount(root) {
  if (typeof lightboxTeardown === 'function') {
    lightboxTeardown();
    lightboxTeardown = null;
  }

  const grid = root.querySelector('[data-stills-grid]');
  const cards = Array.from(root.querySelectorAll('[data-still]'));
  const filterButtons = Array.from(root.querySelectorAll('[data-filter]'));
  const countLabel = root.querySelector('[data-still-count]');

  const lightbox = root.querySelector('[data-lightbox]');
  const lbImg = root.querySelector('[data-lb-img]');
  const lbTitle = root.querySelector('[data-lb-title]');
  const lbMeta = root.querySelector('[data-lb-meta]');

  let visible = cards.slice();
  let index = 0;
  let lastFocused = null;

  /* ── Filtering ───────────────────────────────────────────── */
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((b) => {
        const isActive = b === button;
        b.classList.toggle('is-active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      cards.forEach((card) => {
        const match = filter === 'All' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
      });

      visible = cards.filter((card) => !card.classList.contains('is-hidden'));
      countLabel.textContent = `${visible.length} asset${visible.length === 1 ? '' : 's'}`;
    });
  });

  /* ── Lightbox ────────────────────────────────────────────── */
  const paint = () => {
    const card = visible[index];
    if (!card) return;
    const still = CONFIG.stills.find((s) => s.id === card.dataset.id);
    if (!still) return;

    lbImg.src = still.src;
    lbImg.alt = still.title;
    lbTitle.textContent = still.title;
    lbMeta.textContent = `${still.category} · ${still.dpi} · ${still.aspect} · ${still.dims} · Photo: ${still.credit}`;
  };

  const open = (card) => {
    visible = cards.filter((c) => !c.classList.contains('is-hidden'));
    index = Math.max(0, visible.indexOf(card));
    lastFocused = document.activeElement;
    paint();
    lightbox.hidden = false;
    lightbox.querySelector('[data-lb-close]').focus();
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus({ preventScroll: true });
    }
  };

  const step = (delta) => {
    if (!visible.length) return;
    index = (index + delta + visible.length) % visible.length;
    paint();
  };

  grid.addEventListener('click', (event) => {
    if (event.target.closest('.still__dl')) return; // download clicks bypass viewer
    const card = event.target.closest('[data-still]');
    if (card) open(card);
  });

  root.querySelector('[data-lb-close]').addEventListener('click', close);
  root.querySelector('[data-lb-prev]').addEventListener('click', () => step(-1));
  root.querySelector('[data-lb-next]').addEventListener('click', () => step(1));

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) close();
  });

  const onKeydown = (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
  };
  document.addEventListener('keydown', onKeydown);

  lightboxTeardown = () => {
    document.removeEventListener('keydown', onKeydown);
    document.body.style.overflow = '';
  };
}