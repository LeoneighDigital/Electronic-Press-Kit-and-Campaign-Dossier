/* ============================================================
   js/app.js
   Hash router · logo slot hydration · press-pack download
   modal controller (with a dependency-free ZIP writer).
   ============================================================ */

import { CONFIG } from './config.js';
import * as OverviewView from './page-overview.js';
import * as MediaView from './page-media.js';
import * as StillsView from './page-stills.js';
import * as BioView from './page-bio.js';
import * as ContactView from './page-contact.js';

/* ── Route table ───────────────────────────────────────────── */
const ROUTES = {
  overview: { label: 'Overview', module: OverviewView },
  media: { label: 'Media', module: MediaView },
  stills: { label: 'Press Stills', module: StillsView },
  bio: { label: 'Biography', module: BioView },
  contact: { label: 'Contact', module: ContactView },
};
const DEFAULT_ROUTE = 'overview';

const viewport = document.getElementById('app-viewport');
const navLinks = Array.from(document.querySelectorAll('[data-route]'));

/* ══════════════════════════════════════════════════════════
   1. HASH ROUTER
   ══════════════════════════════════════════════════════════ */
function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase().trim();
  return Object.prototype.hasOwnProperty.call(ROUTES, raw) ? raw : DEFAULT_ROUTE;
}

function setActiveNav(key) {
  navLinks.forEach((link) => {
    const isActive = link.dataset.route === key;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function renderRoute() {
  const key = parseHash();
  const route = ROUTES[key];

  viewport.innerHTML = route.module.render();
  setActiveNav(key);

  document.title = `${route.label} — ${CONFIG.brand.name} · EPK`;

  if (typeof route.module.mount === 'function') {
    route.module.mount(viewport);
  }

  window.scrollTo(0, 0);
  viewport.focus({ preventScroll: true });
}

function boot() {
  if (!window.location.hash) {
    window.history.replaceState(null, '', `#/${DEFAULT_ROUTE}`);
  }
  hydrateBrand();
  renderRoute();
  window.addEventListener('hashchange', renderRoute);

  /* Contact view asks the shell to open the pack builder */
  document.addEventListener('epk:presspack', (event) => {
    openPressPack(event.detail?.ids ?? null);
  });

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-presspack-open]');
    if (trigger) openPressPack(null);
  });
}

/* ══════════════════════════════════════════════════════════
   2. BRAND + LOGO SLOT HYDRATION
   ══════════════════════════════════════════════════════════ */
function hydrateBrand() {
  const { brand } = CONFIG;

  document.querySelectorAll('[data-brand-name]').forEach((el) => {
    el.textContent = brand.name;
  });
  document.querySelectorAll('[data-brand-code], [data-footer-code]').forEach((el) => {
    el.textContent = el.dataset.footerCode !== undefined
      ? `${brand.campaignCode} · © ${new Date().getFullYear()}`
      : brand.campaignCode;
  });

  const slot = document.querySelector('[data-logo-slot]');
  if (!slot) return;

  const img = document.createElement('img');
  img.className = 'brand-logo-slot__img';
  img.alt = brand.logo.alt;
  img.decoding = 'async';

  img.addEventListener('error', () => {
    /* Graceful typographic fallback when no wordmark file exists */
    slot.classList.add('is-fallback');
    slot.innerHTML = `<span class="brand-logo-slot__fallback">${brand.name}</span>`;
  });

  slot.replaceChildren(img);
  img.src = brand.logo.src;
}

/* ══════════════════════════════════════════════════════════
   3. DEPENDENCY-FREE ZIP WRITER (store method)
   ══════════════════════════════════════════════════════════ */
const encoder = new TextEncoder();

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ bytes[i]) & 0xff];
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function dosStamp(date = new Date()) {
  const time = ((date.getHours() & 0x1f) << 11) | ((date.getMinutes() & 0x3f) << 5) | ((date.getSeconds() / 2) & 0x1f);
  const day = (((date.getFullYear() - 1980) & 0x7f) << 9) | (((date.getMonth() + 1) & 0x0f) << 5) | (date.getDate() & 0x1f);
  return { time, day };
}

/** files: [{ name: string, data: Uint8Array }] → Blob */
function buildZip(files) {
  const { time, day } = dosStamp();
  const chunks = [];
  const central = [];
  let offset = 0;

  files.forEach((file) => {
    const nameBytes = encoder.encode(file.name);
    const data = file.data;
    const crc = crc32(data);

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);   // UTF-8 names
    lv.setUint16(8, 0, true);        // store
    lv.setUint16(10, time, true);
    lv.setUint16(12, day, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    const cd = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, time, true);
    cv.setUint16(14, day, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cd.set(nameBytes, 46);

    chunks.push(local, data);
    central.push(cd);
    offset += local.length + data.length;
  });

  const centralSize = central.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...chunks, ...central, end], { type: 'application/zip' });
}

/* ══════════════════════════════════════════════════════════
   4. PRESS-PACK MODAL CONTROLLER
   ══════════════════════════════════════════════════════════ */
const modalRoot = document.getElementById('modal-root');
let modalCleanup = null;

function openPressPack(preselected = null) {
  closePressPack();

  const items = CONFIG.pressPack.items;
  const selected = new Set(
    Array.isArray(preselected) && preselected.length
      ? preselected
      : items.map((item) => item.id)
  );

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'presspack-title');
  modal.innerHTML = `
    <div class="modal__scrim" data-pp-close></div>
    <div class="modal__panel">
      <header class="modal__head">
        <div>
          <p class="label">Press pack builder</p>
          <h2 class="modal__title" id="presspack-title">Download Press Kit</h2>
        </div>
        <button class="modal__close" type="button" data-pp-close aria-label="Close">✕</button>
      </header>

      <div class="modal__body">
        <p class="label" style="margin-bottom:16px">
          ${CONFIG.brand.campaignCode} · ${CONFIG.brand.name} · Select the assets to include
        </p>
        <ul class="modal__list">
          ${items
            .map(
              (item) => `
            <li>
              <label class="modal__item">
                <input type="checkbox" value="${item.id}" ${selected.has(item.id) ? 'checked' : ''} />
                <span class="modal__item-text">
                  <span class="modal__item-title">${item.label}</span>
                  <span class="modal__item-note">${item.note}</span>
                </span>
              </label>
            </li>`
            )
            .join('')}
        </ul>
      </div>

      <footer class="modal__foot">
        <p class="modal__status" data-pp-status>Ready · 0 files</p>
        <div class="modal__actions">
          <button class="btn btn--ghost btn--sm" type="button" data-pp-close>Cancel</button>
          <button class="btn btn--solid btn--sm" type="button" data-pp-generate>Generate .ZIP</button>
        </div>
      </footer>
    </div>
  `;

  modalRoot.appendChild(modal);

  const checkboxes = Array.from(modal.querySelectorAll('input[type="checkbox"]'));
  const status = modal.querySelector('[data-pp-status]');
  const generateBtn = modal.querySelector('[data-pp-generate]');

  const refreshStatus = () => {
    const count = checkboxes.filter((c) => c.checked).length;
    status.classList.remove('is-ok', 'is-busy');
    status.textContent = count ? `Ready · ${count} module${count === 1 ? '' : 's'} selected` : 'Select at least one module';
    generateBtn.disabled = count === 0;
  };
  refreshStatus();

  checkboxes.forEach((cb) => cb.addEventListener('change', refreshStatus));

  const onKeydown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePressPack();
    }
  };
  document.addEventListener('keydown', onKeydown);

  const onGenerate = async () => {
    const ids = checkboxes.filter((c) => c.checked).map((c) => c.value);
    if (!ids.length) return;

    generateBtn.disabled = true;
    status.classList.remove('is-ok');
    status.classList.add('is-busy');
    status.textContent = 'Packaging archive…';

    try {
      const files = await assemblePack(ids);
      const blob = buildZip(files);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = CONFIG.pressPack.fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);

      const kb = Math.max(1, Math.round(blob.size / 1024));
      status.classList.remove('is-busy');
      status.classList.add('is-ok');
      status.textContent = `Packaged · ${files.length} files · ${kb} KB`;
    } catch (error) {
      status.classList.remove('is-busy');
      status.textContent = 'Package failed — try again';
      // eslint-disable-next-line no-console
      console.error('[EPK] press pack build failed', error);
    } finally {
      generateBtn.disabled = false;
    }
  };

  generateBtn.addEventListener('click', onGenerate);

  modal.querySelectorAll('[data-pp-close]').forEach((el) => {
    el.addEventListener('click', closePressPack);
  });

  modalCleanup = () => document.removeEventListener('keydown', onKeydown);

  /* Focus management */
  const firstCheckbox = modal.querySelector('input[type="checkbox"]');
  if (firstCheckbox) firstCheckbox.focus({ preventScroll: true });
}

function closePressPack() {
  if (typeof modalCleanup === 'function') {
    modalCleanup();
    modalCleanup = null;
  }
  modalRoot.replaceChildren();
}

/* ── Assemble the selected modules into ZIP entries ────────── */
async function assemblePack(ids) {
  const files = [];
  const push = (name, text) => files.push({ name, data: encoder.encode(text) });

  const selectedItems = CONFIG.pressPack.items.filter((item) => ids.includes(item.id));
  push(
    'README.txt',
    [
      `${CONFIG.brand.name} — ELECTRONIC PRESS KIT`,
      `Campaign: ${CONFIG.brand.campaignCode}`,
      `Engineered by ${CONFIG.brand.studio}`,
      `Generated: ${new Date().toISOString()}`,
      '',
      'CONTENTS',
      ...selectedItems.map((item) => `- ${item.label}`),
      '',
      'USAGE',
      'All assets supplied for editorial, booking and licensing',
      'purposes. Please credit photography as listed in the stills',
      'index. Do not crop or recolour key art.',
      '',
      'CONTACT',
      ...Object.values(CONFIG.routing).map((r) => `${r.title}: ${r.email}`),
    ].join('\n')
  );

  for (const item of CONFIG.pressPack.items) {
    if (!ids.includes(item.id)) continue;

    if (item.type === 'text') {
      push(item.path, item.content());
      continue;
    }

    if (item.type === 'asset' && Array.isArray(item.assets)) {
      for (const asset of item.assets) {
        try {
          const response = await fetch(asset.src);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const buffer = new Uint8Array(await response.arrayBuffer());
          files.push({ name: `${item.path}${asset.name}`, data: buffer });
        } catch {
          /* Non-fatal: an unreachable asset is simply skipped */
        }
      }
    }
  }

  return files;
}

/* ── Go ────────────────────────────────────────────────────── */
boot();