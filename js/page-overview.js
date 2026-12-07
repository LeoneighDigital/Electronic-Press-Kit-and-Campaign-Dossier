/* ============================================================
   js/page-overview.js
   View 1 — Split hero, pull quotes, section cards.
   ============================================================ */

import { CONFIG } from './config.js';

const SECTION_CARDS = [
  { n: '02', route: '#/media', title: 'Media', copy: 'Lossless audio showcase, film embed slot and the complete track index.' },
  { n: '03', route: '#/stills', title: 'Press Stills', copy: 'High-resolution portraits, BTS and key art with DPI and aspect metadata.' },
  { n: '04', route: '#/bio', title: 'Biography', copy: 'One-click 50 / 150 / full press bios and the structured credits matrix.' },
  { n: '05', route: '#/contact', title: 'Contact', copy: 'Direct routing for press, booking and sync, plus the press-pack builder.' },
];

export function render() {
  const { hero, quotes, platforms } = CONFIG;

  return `
  <div class="view view--overview">

    <section class="hero" aria-labelledby="hero-title">
      <div class="hero__art">
        <figure class="hero__figure">
          <img class="hero__img" src="${hero.artwork}" alt="${hero.artworkAlt}" />
          <figcaption class="hero__caption label">${hero.artworkCaption}</figcaption>
        </figure>
        <div class="hero__badges">
          <span class="badge badge--solid">Key Art</span>
          <span class="badge">300 DPI</span>
          <span class="badge">4 : 5</span>
        </div>
      </div>

      <div class="hero__body">
        <p class="label hero__kicker">${hero.kicker}</p>
        <h1 class="hero__title" id="hero-title">${hero.title}</h1>
        <p class="hero__subtitle">${hero.subtitle}</p>
        <p class="hero__statement">${hero.statement}</p>

        <dl class="meta-grid">
          ${hero.meta
            .map(
              (m) => `
            <div class="meta-grid__cell">
              <dt class="label">${m.label}</dt>
              <dd class="meta-grid__value">${m.value}</dd>
            </div>`
            )
            .join('')}
        </dl>

        <div class="platform-links" aria-label="Listen and follow">
          ${platforms
            .map(
              (p) =>
                `<a class="platform-link" href="${p.url}" target="_blank" rel="noopener noreferrer">${p.label}</a>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="quote-strip" aria-labelledby="quotes-title">
      <div class="quote-strip__head">
        <h2 class="section__title" id="quotes-title">Press Pull-Quotes</h2>
        <p class="label">${quotes.length} verified · 2024–2025</p>
      </div>
      <div class="quote-strip__rail">
        ${quotes
          .map(
            (q) => `
          <blockquote class="quote">
            <span class="quote__mark" aria-hidden="true">“</span>
            <p class="quote__text">${q.text}</p>
            <footer class="quote__source"><span class="label">${q.source}</span></footer>
          </blockquote>`
          )
          .join('')}
      </div>
    </section>

    <section class="section" aria-labelledby="dossier-title">
      <div class="section__head">
        <h2 class="section__title" id="dossier-title">Campaign Dossier</h2>
        <p class="label">04 modules</p>
      </div>
      <div class="card-grid">
        ${SECTION_CARDS.map(
          (card) => `
          <a class="card-link" href="${card.route}">
            <span class="card-link__index">${card.n} /</span>
            <span class="card-link__body">
              <span class="card-link__title">${card.title}<span aria-hidden="true">→</span></span>
              <span class="card-link__copy">${card.copy}</span>
            </span>
          </a>`
        ).join('')}
      </div>
    </section>

  </div>`;
}

export function mount() {
  /* Overview is presentational — the router handles all interaction. */
}