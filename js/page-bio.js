/* ============================================================
   js/page-bio.js
   View 4 — Copy-to-clipboard press bios + credits matrix.
   ============================================================ */

import { CONFIG } from './config.js';

const TAB_ORDER = ['short', 'medium', 'full'];

let activeTab = 'short';

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function render() {
  const { bios, credits } = CONFIG;
  const current = bios[activeTab] ?? bios.short;

  return `
  <div class="view view--bio">

    <header class="view__head">
      <p class="label">04 / Biography</p>
      <h1 class="view__title">Press Biography</h1>
      <p class="view__lede">
        Three approved lengths, maintained by the studio. Copy directly into
        your piece — no edits required, no embargo.
      </p>
    </header>

    <div class="bio-tabs" role="tablist" aria-label="Bio lengths">
      ${TAB_ORDER.map((key) => {
        const entry = bios[key];
        const isActive = key === activeTab;
        return `
        <button class="bio-tab${isActive ? ' is-active' : ''}" type="button"
                role="tab" id="tab-${key}" aria-selected="${isActive}"
                aria-controls="bio-panel" data-bio-tab="${key}">
          <span class="bio-tab__label">${entry.label}</span>
          <span class="bio-tab__count">${wordCount(entry.text)} words</span>
        </button>`;
      }).join('')}
    </div>

    <div class="bio-panel" id="bio-panel" role="tabpanel"
         aria-labelledby="tab-${activeTab}" tabindex="0">
      <div class="bio-panel__bar">
        <p class="label" data-bio-meta>
          ${current.label} · ${wordCount(current.text)} words · approved
        </p>
        <button class="copy-btn" type="button" data-copy-bio>
          Copy text <span aria-hidden="true">⧉</span>
        </button>
      </div>
      <p class="bio-panel__text" data-len="${activeTab}" data-bio-text>${current.text}</p>
    </div>

    <section class="section" aria-labelledby="credits-title">
      <div class="section__head">
        <h2 class="section__title" id="credits-title">Production Credits</h2>
        <p class="label">${credits.length} entries · LD-004</p>
      </div>
      <div class="credits">
        <div class="credits__row credits__head">
          <span>Role</span><span>Name</span><span>Detail</span>
        </div>
        ${credits
          .map(
            (c) => `
          <div class="credits__row">
            <span class="credits__role">${c.role}</span>
            <span class="credits__name">${c.name}</span>
            <span class="credits__detail">${c.detail}</span>
          </div>`
          )
          .join('')}
      </div>
    </section>

  </div>`;
}

export function mount(root) {
  const tabs = Array.from(root.querySelectorAll('[data-bio-tab]'));
  const panel = root.querySelector('#bio-panel');
  const textEl = root.querySelector('[data-bio-text]');
  const metaEl = root.querySelector('[data-bio-meta]');
  const copyBtn = root.querySelector('[data-copy-bio]');

  let copyTimer = null;

  const select = (key) => {
    const entry = CONFIG.bios[key];
    if (!entry) return;
    activeTab = key;

    tabs.forEach((tab) => {
      const isActive = tab.dataset.bioTab === key;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });

    textEl.dataset.len = key;
    textEl.textContent = entry.text;
    metaEl.textContent = `${entry.label} · ${wordCount(entry.text)} words · approved`;
    panel.setAttribute('aria-labelledby', `tab-${key}`);
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => select(tab.dataset.bioTab));
    tab.addEventListener('keydown', (event) => {
      const i = tabs.indexOf(tab);
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        const next = tabs[(i + 1) % tabs.length];
        next.focus();
        select(next.dataset.bioTab);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prev = tabs[(i - 1 + tabs.length) % tabs.length];
        prev.focus();
        select(prev.dataset.bioTab);
      }
    });
  });

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      /* fall through to legacy path */
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch {
      return false;
    }
  };

  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(CONFIG.bios[activeTab].text);
    copyBtn.classList.toggle('is-copied', ok);
    copyBtn.firstChild.textContent = ok ? 'Copied ' : 'Copy failed ';

    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyBtn.classList.remove('is-copied');
      copyBtn.firstChild.textContent = 'Copy text ';
    }, 1800);
  });
}