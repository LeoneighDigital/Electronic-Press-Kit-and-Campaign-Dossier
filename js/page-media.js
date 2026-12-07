/* ============================================================
   js/page-media.js
   View 2 — Inline lossless audio player, film showcase,
   and the track / filmography index.
   ============================================================ */

import { CONFIG } from './config.js';

/* Single source of truth so only one player sounds at a time */
let activePlayer = null;

/* ── Deterministic waveform bars from a track id ───────────── */
function barHeights(seed, count = 64) {
  let state = 0;
  for (let i = 0; i < seed.length; i += 1) {
    state = (state * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const bars = [];
  for (let i = 0; i < count; i += 1) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const random = state / 4294967295;
    const envelope = Math.sin((i / count) * Math.PI) * 0.62 + 0.38;
    bars.push(Math.round(16 + random * envelope * 84));
  }
  return bars;
}

function waveMarkup(track) {
  const bars = barHeights(track.id)
    .map((h) => `<i style="height:${h}%"></i>`)
    .join('');
  return `
    <div class="wave wave--base" aria-hidden="true">${bars}</div>
    <div class="wave wave--active" data-active aria-hidden="true">${bars}</div>`;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/* ── Markup ────────────────────────────────────────────────── */
function audioPlayerMarkup(track) {
  return `
  <article class="player" data-audio-player data-id="${track.id}">
    <button class="player__toggle" type="button" data-toggle aria-label="Play ${track.title}">
      <svg class="icon-play" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 0.8 11 6 2 11.2Z"/></svg>
      <svg class="icon-pause" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 0.8h3.2v10.4H1.5zM7.3 0.8h3.2v10.4H7.3z"/></svg>
    </button>

    <div class="player__info">
      <p class="player__title">${track.title}</p>
      <p class="player__meta">${track.format} · ${track.bpm} BPM · ${track.isrc}</p>
    </div>

    <div class="player__wave" data-seek role="slider" tabindex="0"
         aria-label="Seek within ${track.title}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
      ${waveMarkup(track)}
    </div>

    <span class="player__time" data-time>${track.duration}</span>

    <audio preload="metadata" src="${track.src}"></audio>
  </article>`;
}

function filmMarkup(film) {
  const hasSource = Boolean(film.src);
  return `
  <article class="film">
    <div class="film__frame">
      ${
        hasSource
          ? `<video controls preload="none" poster="${film.poster}" src="${film.src}"></video>`
          : `<img src="${film.poster}" alt="${film.title} poster" />
             <div class="film__pending">
               <p class="film__pending-title">Source pending</p>
               <p class="film__pending-note">Attach an MP4 or embed ID in js/config.js → media.video</p>
             </div>`
      }
    </div>
    <div class="film__body">
      <p class="film__title">${film.title}</p>
      <p class="label">${film.meta}</p>
      <p class="label">${film.format}</p>
    </div>
  </article>`;
}

export function render() {
  const { audio, video } = CONFIG.media;

  return `
  <div class="view view--media">

    <header class="view__head">
      <p class="label">02 / Media</p>
      <h1 class="view__title">Listening Room</h1>
      <p class="view__lede">
        High-bitrate previews, film embeds and the complete metadata index.
        All masters are available at 24-bit / 48 kHz on request via the press pack.
      </p>
    </header>

    <section aria-labelledby="audio-title">
      <div class="section__head">
        <h2 class="section__title" id="audio-title">Audio Showcase</h2>
        <p class="label">${audio.length} tracks · lossless preview</p>
      </div>
      <div class="player-stack">
        ${audio.map(audioPlayerMarkup).join('')}
      </div>
    </section>

    <section class="section" aria-labelledby="film-title">
      <div class="section__head">
        <h2 class="section__title" id="film-title">Film</h2>
        <p class="label">${video.length} pieces · A/V suite</p>
      </div>
      <div class="film-grid">
        ${video.map(filmMarkup).join('')}
      </div>
    </section>

    <section class="section" aria-labelledby="index-title">
      <div class="section__head">
        <h2 class="section__title" id="index-title">Track &amp; Filmography Index</h2>
        <p class="label">Metadata for press &amp; sync</p>
      </div>
      <div class="index-table">
        <div class="index-table__row index-table__head">
          <span>No.</span><span>Title</span><span>Release</span>
          <span>BPM</span><span>ISRC</span><span>Time</span>
        </div>
        ${audio
          .map(
            (t, i) => `
          <div class="index-table__row">
            <span class="index-table__cell">${String(i + 1).padStart(2, '0')}</span>
            <span class="index-table__cell index-table__cell--title">${t.title}</span>
            <span class="index-table__cell">${t.meta}</span>
            <span class="index-table__cell">${t.bpm}</span>
            <span class="index-table__cell">${t.isrc}</span>
            <span class="index-table__cell">${t.duration}</span>
          </div>`
          )
          .join('')}
      </div>
    </section>

  </div>`;
}

/* ── Mount: wire every player ──────────────────────────────── */
export function mount(root) {
  activePlayer = null;

  root.querySelectorAll('[data-audio-player]').forEach((el) => {
    const audio = el.querySelector('audio');
    const toggle = el.querySelector('[data-toggle]');
    const seek = el.querySelector('[data-seek]');
    const activeWave = el.querySelector('[data-active]');
    const timeLabel = el.querySelector('[data-time]');
    const fallbackDuration = el.querySelector('[data-time]').textContent;

    const instance = { el, audio, toggle, seek, activeWave, timeLabel, fallbackDuration };

    const paint = () => {
      const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
      const progress = duration ? (audio.currentTime / duration) * 100 : 0;
      seek.style.setProperty('--progress', `${progress.toFixed(2)}%`);
      seek.setAttribute('aria-valuenow', String(Math.round(progress)));
      timeLabel.textContent = duration
        ? `${formatTime(audio.currentTime)} / ${formatTime(duration)}`
        : instance.fallbackDuration;
    };

    const pause = () => {
      audio.pause();
      el.classList.remove('is-playing');
      toggle.setAttribute('aria-label', `Play ${el.dataset.id}`);
    };

    instance.pause = pause;

    toggle.addEventListener('click', () => {
      if (activePlayer && activePlayer !== instance) activePlayer.pause();

      if (audio.paused) {
        const attempt = audio.play();
        if (attempt && typeof attempt.catch === 'function') {
          attempt.catch(() => {
            el.classList.add('is-pending');
            timeLabel.textContent = 'SOURCE —';
          });
        }
        el.classList.add('is-playing');
        toggle.setAttribute('aria-label', `Pause ${el.dataset.id}`);
        activePlayer = instance;
      } else {
        pause();
        activePlayer = null;
      }
    });

    const seekToPointer = (event) => {
      const rect = seek.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = ratio * audio.duration;
        paint();
      }
    };

    seek.addEventListener('pointerdown', (event) => {
      seekToPointer(event);
      seek.setPointerCapture(event.pointerId);
    });
    seek.addEventListener('pointermove', (event) => {
      if (seek.hasPointerCapture(event.pointerId)) seekToPointer(event);
    });
    seek.addEventListener('pointerup', (event) => {
      if (seek.hasPointerCapture(event.pointerId)) seek.releasePointerCapture(event.pointerId);
    });

    seek.addEventListener('keydown', (event) => {
      if (!Number.isFinite(audio.duration)) return;
      const step = 5;
      if (event.key === 'ArrowRight') {
        audio.currentTime = Math.min(audio.duration, audio.currentTime + step);
        event.preventDefault();
      } else if (event.key === 'ArrowLeft') {
        audio.currentTime = Math.max(0, audio.currentTime - step);
        event.preventDefault();
      } else if (event.key === ' ' || event.key === 'Enter') {
        toggle.click();
        event.preventDefault();
      }
      paint();
    });

    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('loadedmetadata', paint);
    audio.addEventListener('ended', () => {
      el.classList.remove('is-playing');
      audio.currentTime = 0;
      paint();
      if (activePlayer === instance) activePlayer = null;
    });
    audio.addEventListener('error', () => {
      el.classList.add('is-pending');
      toggle.disabled = true;
      toggle.setAttribute('aria-label', 'Preview unavailable');
      timeLabel.textContent = 'SOURCE —';
    });

    paint();
  });
}