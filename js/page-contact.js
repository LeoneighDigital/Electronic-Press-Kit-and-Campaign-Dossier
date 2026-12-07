/* ============================================================
   js/page-contact.js
   View 5 — Press pack builder checklist + inquiry routing.
   ============================================================ */

import { CONFIG } from './config.js';

const ROUTE_KEYS = ['press', 'booking', 'sync'];

function mailto(route) {
  const body = encodeURIComponent(
    `Hi Leoneigh team,\n\n[Your outlet / project]\n[Your deadline]\n\n`
  );
  return `mailto:${route.email}?subject=${encodeURIComponent(route.subject)}&body=${body}`;
}

function routeCard(key, route, index) {
  return `
  <article class="route-card">
    <div class="route-card__head">
      <h3 class="route-card__title">${route.title}</h3>
      <span class="route-card__index">0${index + 1}</span>
    </div>
    <p class="route-card__desc">${route.desc}</p>
    <a class="route-card__email" href="${mailto(route)}">
      <span>${route.email}</span>
      <span aria-hidden="true">↗</span>
    </a>
    <p class="route-card__sla">${route.sla}</p>
  </article>`;
}

export function render() {
  const { routing, pressPack } = CONFIG;

  return `
  <div class="view view--contact">

    <header class="view__head">
      <p class="label">05 / Contact</p>
      <h1 class="view__title">Direct Routing</h1>
      <p class="view__lede">
        No intermediaries. Select the desk that matches your request — every
        enquiry is read and answered by the studio.
      </p>
    </header>

    <div class="routing-grid">
      ${ROUTE_KEYS.map((key, i) => routeCard(key, routing[key], i)).join('')}
    </div>

    <section class="section" aria-labelledby="pack-title">
      <div class="section__head">
        <h2 class="section__title" id="pack-title">Build a Custom Press Pack</h2>
        <p class="label">${pressPack.fileName}</p>
      </div>

      <div class="pack">
        <ul class="pack__list">
          ${pressPack.items
            .map(
              (item) => `
            <li class="pack__item">
              <label class="pack__label">
                <input type="checkbox" value="${item.id}" data-pack-item checked />
                <span class="pack__check" aria-hidden="true"></span>
                <span class="pack__text">
                  <span class="pack__title">${item.label}</span>
                  <span class="pack__note">${item.note}</span>
                </span>
              </label>
            </li>`
            )
            .join('')}
        </ul>

        <div class="pack__foot">
          <p class="label" data-pack-count>${pressPack.items.length} of ${pressPack.items.length} modules selected</p>
          <button class="btn btn--solid" type="button" data-pack-build>
            <span class="btn__dot" aria-hidden="true"></span>
            Build .ZIP
          </button>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="license-title">
      <div class="section__head">
        <h2 class="section__title" id="license-title">Usage &amp; Clearance</h2>
        <p class="label">Standard terms</p>
      </div>
      <div class="grid grid--2">
        <div class="card" style="padding:24px">
          <p class="label" style="margin-bottom:10px">Editorial use</p>
          <p class="muted">All press stills and audio previews in this dossier are cleared
          for editorial use in connection with the campaign. Credit the photographer
          as listed on each frame. Do not crop or recolour key art.</p>
        </div>
        <div class="card" style="padding:24px">
          <p class="label" style="margin-bottom:10px">Commercial / sync</p>
          <p class="muted">Commercial use requires a written licence. Stems,
          instrumentals, cue sheets and clearance documentation are available
          from the sync desk on request.</p>
        </div>
      </div>
    </section>

  </div>`;
}

export function mount(root) {
  const items = Array.from(root.querySelectorAll('[data-pack-item]'));
  const countLabel = root.querySelector('[data-pack-count]');
  const buildBtn = root.querySelector('[data-pack-build]');

  const refresh = () => {
    const selected = items.filter((i) => i.checked).length;
    countLabel.textContent = `${selected} of ${items.length} modules selected`;
    buildBtn.disabled = selected === 0;
    buildBtn.style.opacity = selected === 0 ? '0.45' : '';
  };

  items.forEach((item) => item.addEventListener('change', refresh));
  refresh();

  buildBtn.addEventListener('click', () => {
    const ids = items.filter((i) => i.checked).map((i) => i.value);
    if (!ids.length) return;
    /* Hand off to the shell-owned press-pack controller in app.js */
    document.dispatchEvent(new CustomEvent('epk:presspack', { detail: { ids } }));
  });
}