/* ============================================================
   js/config.js
   Single source of truth for the entire EPK.
   Swap the values below — no other file needs editing.
   ============================================================ */

/* ── Tiny helpers ──────────────────────────────────────────── */
const XML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => XML_ESCAPES[c]);
const dataUri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/**
 * Procedural editorial artwork plate.
 * Placeholder for key art / stills / video posters so the kit
 * renders perfectly with zero external assets. Replace any
 * `src` in this file with a real file path when ready.
 */
function plate({
  w = 1600,
  h = 2000,
  base = '#161616',
  glow = '#2C2C2C',
  accent = '#F5F5F5',
  label = '',
  sub = '',
} = {}) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.55" y2="1">
      <stop offset="0" stop-color="${base}"/><stop offset="1" stop-color="#0A0A0A"/>
    </linearGradient>
    <radialGradient id="gl" cx="0.72" cy="0.22" r="0.78">
      <stop offset="0" stop-color="${glow}" stop-opacity="0.92"/>
      <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
    <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.86" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#gl)"/>
  <g fill="none" stroke="${accent}" stroke-opacity="0.1">
    <circle cx="${(w * 0.74).toFixed(0)}" cy="${(h * 0.3).toFixed(0)}" r="${(w * 0.3).toFixed(0)}"/>
    <circle cx="${(w * 0.74).toFixed(0)}" cy="${(h * 0.3).toFixed(0)}" r="${(w * 0.19).toFixed(0)}"/>
    <line x1="0" y1="${(h * 0.62).toFixed(0)}" x2="${w}" y2="${(h * 0.62).toFixed(0)}" stroke-opacity="0.07"/>
    <line x1="0" y1="${(h * 0.935).toFixed(0)}" x2="${w}" y2="${(h * 0.935).toFixed(0)}" stroke-opacity="0.07"/>
  </g>
  <rect width="${w}" height="${h}" filter="url(#gr)" opacity="0.05"/>
  <text x="${(w * 0.045).toFixed(0)}" y="${(h - w * 0.055).toFixed(0)}" font-family="ui-monospace, monospace" font-size="${(w * 0.019).toFixed(0)}" letter-spacing="${(w * 0.005).toFixed(0)}" fill="#9A9A9A">${esc(label)}</text>
  <text x="${(w * 0.045).toFixed(0)}" y="${(h - w * 0.026).toFixed(0)}" font-family="ui-monospace, monospace" font-size="${(w * 0.027).toFixed(0)}" letter-spacing="${(w * 0.002).toFixed(0)}" fill="#F5F5F5">${esc(sub)}</text>
</svg>`;
  return dataUri(svg);
}

/**
 * Generates a short ambient WAV as an object URL so the inline
 * player is fully functional with zero external assets.
 * Replace `src` on each track with your master file to go live.
 */
function demoAudio({ seconds = 10, root = 196, sampleRate = 16000 } = {}) {
  try {
    const frames = Math.floor(seconds * sampleRate);
    const buffer = new ArrayBuffer(44 + frames * 2);
    const view = new DataView(buffer);
    const str = (off, s) => {
      for (let i = 0; i < s.length; i += 1) view.setUint8(off + i, s.charCodeAt(i));
    };
    str(0, 'RIFF');
    view.setUint32(4, 36 + frames * 2, true);
    str(8, 'WAVE');
    str(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);            // PCM
    view.setUint16(22, 1, true);            // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    str(36, 'data');
    view.setUint32(40, frames * 2, true);

    const partials = [1, 1.5, 2, 3];
    for (let i = 0; i < frames; i += 1) {
      const t = i / sampleRate;
      const attack = Math.min(1, t / 1.1);
      const release = Math.min(1, (seconds - t) / 1.6);
      let sample = 0;
      for (let k = 0; k < partials.length; k += 1) {
        sample += Math.sin(2 * Math.PI * root * partials[k] * t) * (0.5 / (k + 1));
      }
      sample *= attack * release * 0.16;
      sample = Math.max(-1, Math.min(1, sample));
      view.setInt16(44 + i * 2, sample * 0x7fff, true);
    }
    return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
  } catch {
    return '';
  }
}

/* ── Campaign copy ─────────────────────────────────────────── */
const BIOS = {
  short:
    'Leoneigh is a Johannesburg-based producer and sound designer creating relaxed R&B and pop with a cinematic edge. Warm low end, measured rhythms, thoughtful melodies and atmospheric textures give the music an intimate, spacious feel—made for late nights, quiet rooms and long drives. The songs invite listeners to pause and reflect.',
  medium:
    'Leoneigh is a Johannesburg-based producer and sound designer making relaxed R&B and pop with a cinematic sensibility. Their music pairs warm low end and unhurried rhythms with vivid melodies and carefully layered textures. The arrangements leave room to breathe, balancing intimacy with a spacious, filmic sound.\n\nSince 2019, Leoneigh has released three EPs through Leoneigh Digital, composed music for two short films and toured a live audiovisual set across southern Africa and northern Europe. The project brings the same attention to atmosphere to the studio and the stage, shaping each performance from electronic instruments, recorded sounds and visual elements. Press, booking and sync enquiries are handled directly by the studio.\n\nEach arrangement gives melodies and recorded sounds room to unfold, while considered production keeps the songs cohesive, intimate and clear. The result is music with a strong sense of place and an inviting, unhurried character from the first note onward.',
  full:
    'Leoneigh is a Johannesburg-based producer, sound designer and label operator creating relaxed R&B and pop shaped by cinematic sound design. The project began in 2019 as a personal archive of field recordings made on overnight bus routes: engine hum, platform announcements and rain on corrugated steel. Those sounds became part of a distinctive production style built around warm low end, unhurried rhythms, vivid melodies and carefully layered atmosphere.\n\nEach release is accompanied by a visual dossier of original stills and short-form film, produced in-house under the Leoneigh Digital imprint. The discography includes three EPs — "Concrete Lullabies" (2021), "Night Shift" (2023) and "Obsidian Tapes" (2025) — alongside music composed for two short films and a commissioned installation for the Market Theatre foyer programme.\n\nOn stage, Leoneigh performs a hybrid audiovisual set using electronic instruments, tape and projected imagery. The performance carries the music’s intimate, spacious character into a live setting, drawing on recorded sounds and carefully shaped arrangements. Press, booking and sync enquiries are handled directly by the studio.',
};

const CREDITS = [
  { role: 'Artist / Producer', name: 'Leoneigh', detail: 'Composition, arrangement, mixing, modular synthesis, field recording' },
  { role: 'Executive Producer', name: 'N. Mokoena', detail: 'Leoneigh Digital — release strategy, A&R direction' },
  { role: 'Mastering', name: 'Studio Halbmond, Berlin', detail: '24-bit / 48 kHz masters, vinyl cut for LD-004' },
  { role: 'Art Direction', name: 'Leoneigh Digital', detail: 'Key art, press stills, type system, dossier layout' },
  { role: 'Photography', name: 'K. Adeyemi', detail: 'Portrait and BTS sets, 2024–2025 campaign' },
  { role: 'Film', name: 'S. Brandt', detail: 'Direction and edit — "Obsidian Tapes" visual suite' },
  { role: 'Live A/V', name: 'Leoneigh & S. Brandt', detail: 'Hybrid modular / tape / 16mm projection set' },
  { role: 'Label Services', name: 'Leoneigh Digital', detail: 'Distribution, press, sync clearance, licensing' },
];

const TRACKS = [
  { id: 'ld-001', title: 'Concrete Lullaby', meta: 'Obsidian Tapes EP · 2025', format: 'Demo WAV · 16-bit / 16 kHz', bpm: '118', isrc: 'ZALD12500001', duration: '06:12', root: 174.61 },
  { id: 'ld-002', title: 'Night Shift (Edit)', meta: 'Obsidian Tapes EP · 2025', format: 'Demo WAV · 16-bit / 16 kHz', bpm: '124', isrc: 'ZALD12500002', duration: '04:48', root: 196.0 },
  { id: 'ld-003', title: 'Platform 9, 04:40', meta: 'Concrete Lullabies · 2021', format: 'Demo WAV · 16-bit / 16 kHz', bpm: '—', isrc: 'ZALD12100007', duration: '08:31', root: 146.83 },
];

const STILLS = [
  { id: 'still-01', title: 'Campaign Portrait 01', category: 'Portraits', ratio: '2-3', aspect: '2:3', dpi: 'SVG preview', dims: '1400 × 2100 px', credit: 'K. Adeyemi', art: { base: '#1B1B1B', glow: '#333333', label: 'PORTRAIT 01', sub: 'OBSIDIAN TAPES' } },
  { id: 'still-02', title: 'Campaign Portrait 02', category: 'Portraits', ratio: '2-3', aspect: '2:3', dpi: 'SVG preview', dims: '1400 × 2100 px', credit: 'K. Adeyemi', art: { base: '#141414', glow: '#2A2A2A', label: 'PORTRAIT 02', sub: 'NIGHT SHIFT' } },
  { id: 'still-03', title: 'Studio Floor / BTS', category: 'BTS', ratio: '3-2', aspect: '3:2', dpi: 'SVG preview', dims: '1400 × 933 px', credit: 'K. Adeyemi', art: { base: '#191919', glow: '#2E2E2E', label: 'BTS 01', sub: 'STUDIO FLOOR' } },
  { id: 'still-04', title: 'Modular Case Detail', category: 'BTS', ratio: '3-2', aspect: '3:2', dpi: 'SVG preview', dims: '1400 × 933 px', credit: 'Leoneigh Digital', art: { base: '#101010', glow: '#282828', label: 'BTS 02', sub: 'MODULAR DETAIL' } },
  { id: 'still-05', title: 'Key Art — Obsidian Tapes', category: 'Key Art', ratio: '1-1', aspect: '1:1', dpi: 'SVG preview', dims: '1400 × 1400 px', credit: 'Leoneigh Digital', art: { base: '#0F0F0F', glow: '#2F2F2F', label: 'KEY ART', sub: 'OBSIDIAN TAPES' } },
  { id: 'still-06', title: 'Key Art — Night Shift', category: 'Key Art', ratio: '1-1', aspect: '1:1', dpi: 'SVG preview', dims: '1400 × 1400 px', credit: 'Leoneigh Digital', art: { base: '#151515', glow: '#343434', label: 'KEY ART', sub: 'NIGHT SHIFT' } },
  { id: 'still-07', title: 'Live A/V — Wide', category: 'BTS', ratio: '16-9', aspect: '16:9', dpi: 'SVG preview', dims: '1920 × 1080 px', credit: 'S. Brandt', art: { base: '#121212', glow: '#2B2B2B', label: 'LIVE A/V', sub: 'WIDE 4K' } },
  { id: 'still-08', title: 'Editorial Portrait 03', category: 'Portraits', ratio: '2-3', aspect: '2:3', dpi: 'SVG preview', dims: '1400 × 2100 px', credit: 'K. Adeyemi', art: { base: '#171717', glow: '#303030', label: 'PORTRAIT 03', sub: 'PRESS SET' } },
];

/* ✅ Precompute the still records ONCE, before CONFIG exists.
   Both the gallery and the press pack read from here. */
const STILL_RECORDS = STILLS.map((s) => {
  const w = s.ratio === '16-9' ? 1920 : 1400;
  const h =
    s.ratio === '16-9' ? 1080 :
    s.ratio === '3-2' ? 933 :
    s.ratio === '2-3' ? 2100 :
    1400;
  return {
    ...s,
    src: plate({ w, h, ...s.art }),
    file: `${s.id}-${s.category.toLowerCase().replace(/\s+/g, '-')}.svg`,
  };
});

/* ── Text builders used by the pack builder (called lazily) ── */
const creditsText = () =>
  CREDITS.map((c) => `${c.role}\n  ${c.name}\n  ${c.detail}\n`).join('\n');

const tracklistText = () =>
  TRACKS.map(
    (t, i) =>
      `${String(i + 1).padStart(2, '0')}. ${t.title}\n    ${t.meta}\n    Format: ${t.format} · BPM: ${t.bpm} · ISRC: ${t.isrc} · ${t.duration}\n`
  ).join('\n');

const contactText = () =>
  ['press', 'booking', 'sync']
    .map((k) => {
      const r = CONFIG.routing[k];
      return `${r.title}\n  ${r.email}\n  ${r.desc}\n`;
    })
    .join('\n');

/* ══════════════════════════════════════════════════════════
   THE CONFIG OBJECT
   ══════════════════════════════════════════════════════════ */
export const CONFIG = {
  brand: {
    name: 'LEONEIGH',
    studio: 'Leoneigh Digital',
    campaignCode: 'LD-EPK-2025-07',
    /* Drop your artist/studio SVG or PNG wordmark here. */
    logo: { src: 'assets/Profile.jpg?v=2', alt: 'Leoneigh — LD monogram' },
  },

  hero: {
    kicker: 'Electronic Press Kit · Artist Profile',
    title: 'Leoneigh',
    subtitle: 'Relaxed R&B · Cinematic Pop',
    statement:
      'Leoneigh is a Johannesburg-based producer and sound designer creating relaxed R&B and pop with a cinematic edge. Warm low end, measured rhythms, thoughtful melodies and atmospheric textures give the music an intimate, spacious feel. This dossier brings together the artist’s music, biography, visuals and contact details for press, booking and licensing.',
    artwork: plate({ w: 1400, h: 1750, base: '#171717', glow: '#333333', label: 'KEY ART / LD-004', sub: 'OBSIDIAN TAPES' }),
    artworkAlt: 'Obsidian Tapes campaign key art',
    artworkCaption: 'Artwork preview — “Obsidian Tapes” EP · LD-004',
    meta: [
      { label: 'Based', value: 'Johannesburg' },
      { label: 'Genre', value: 'Relaxed R&B · Pop' },
      { label: 'Featured release', value: 'Obsidian Tapes EP · 2025' },
      { label: 'Imprint', value: 'Leoneigh Digital' },
    ],
  },

  platforms: [
    { label: 'Spotify', url: 'https://open.spotify.com' },
    { label: 'Bandcamp', url: 'https://bandcamp.com' },
    { label: 'Apple Music', url: 'https://music.apple.com' },
    { label: 'SoundCloud', url: 'https://soundcloud.com' },
    { label: 'Instagram', url: 'https://instagram.com' },
  ],

  quotes: [
    { text: 'Leoneigh makes records that behave like architecture — you walk around inside them long before you notice the walls.', source: 'Resident Advisor' },
    { text: 'A rare case where restraint reads as ambition. “Obsidian Tapes” is the most confident thing the project has released.', source: 'The Quietus' },
    { text: 'Deep, patient, and quietly enormous. One of the year’s most convincing ambient techno statements.', source: 'Bandcamp Daily' },
    { text: 'The live A/V set is the real event — a single projector, a modular case, and a room that forgets to breathe.', source: 'Platform Magazine' },
  ],

  media: {
    audio: TRACKS.map((t) => ({
      ...t,
      src: demoAudio({ root: t.root, seconds: 10 }),
      note: '10-second generated preview; replace src in js/config.js with the master',
    })),
    video: [
      {
        id: 'film-01',
        title: 'Obsidian Tapes — Visual Suite',
        meta: 'Dir. S. Brandt · 2025 · 04:12',
        format: 'ProRes 422 · 1920 × 1080 · 25 fps',
        poster: plate({ w: 1920, h: 1080, base: '#141414', glow: '#333333', label: 'FILM 01', sub: 'VISUAL SUITE' }),
        src: '', // e.g. 'assets/video/obsidian-suite.mp4'
      },
      {
        id: 'film-02',
        title: 'Night Shift — Live A/V Excerpt',
        meta: 'Recorded at Platform, Berlin · 2024 · 03:05',
        format: 'H.264 · 1920 × 1080 · 25 fps',
        poster: plate({ w: 1920, h: 1080, base: '#101010', glow: '#2B2B2B', label: 'FILM 02', sub: 'LIVE A/V' }),
        src: '', // e.g. 'assets/video/night-shift-live.mp4'
      },
    ],
  },

  stills: STILL_RECORDS,

  bios: {
    short: { label: '50 words', text: BIOS.short },
    medium: { label: '150 words', text: BIOS.medium },
    full: { label: 'Full bio', text: BIOS.full },
  },

  credits: CREDITS,

  routing: {
    press: {
      title: 'Press & Editorial',
      email: 'press@leoneigh.digital',
      desc: 'Interviews, features, review copies, guest-list requests and embargo coordination.',
      sla: 'Response within 48 hours',
      subject: 'Press enquiry — Leoneigh / LD-004',
    },
    booking: {
      title: 'Booking & Live',
      email: 'booking@leoneigh.digital',
      desc: 'Club and festival bookings, A/V set technical rider, travel and hospitality.',
      sla: 'Response within 3 business days',
      subject: 'Booking enquiry — Leoneigh live',
    },
    sync: {
      title: 'Sync Licensing',
      email: 'sync@leoneigh.digital',
      desc: 'Film, TV, advertising and game licensing. Stems, instrumentals and clearance docs on request.',
      sla: 'Response within 2 business days',
      subject: 'Sync request — Leoneigh catalogue',
    },
  },

  pressPack: {
    fileName: 'LEONEIGH-EPK-2025-07.zip',
    items: [
      {
        id: 'bio',
        label: 'Press biographies',
        note: '50 / 150 / full · .txt',
        type: 'text',
        path: 'docs/bio.txt',
        content: () =>
          `LEONEIGH — PRESS BIOGRAPHIES\nCampaign: ${CONFIG.brand.campaignCode}\n\n` +
          `── 50 WORDS ──\n${BIOS.short}\n\n` +
          `── 150 WORDS ──\n${BIOS.medium}\n\n` +
          `── FULL BIO ──\n${BIOS.full}\n`,
      },
      {
        id: 'credits',
        label: 'Production credits',
        note: 'Role / name / detail matrix',
        type: 'text',
        path: 'docs/credits.txt',
        content: () => `LEONEIGH — PRODUCTION CREDITS\n\n${creditsText()}`,
      },
      {
        id: 'tracklist',
        label: 'Track list & metadata',
        note: 'ISRC · BPM · format',
        type: 'text',
        path: 'docs/tracklist.txt',
        content: () => `LEONEIGH — TRACK LIST\n\n${tracklistText()}`,
      },
      {
        id: 'contact',
        label: 'Contact sheet',
        note: 'Press · booking · sync',
        type: 'text',
        path: 'docs/contact.txt',
        content: () => `LEONEIGH — DIRECT ROUTING\n\n${contactText()}`,
      },
      {
        id: 'stills',
        label: 'Campaign artwork previews',
        note: 'Generated SVG previews · not print-ready',
        type: 'asset',
        path: 'stills/',
        assets: STILL_RECORDS.map((s) => ({ name: s.file, src: s.src })),
      },
    ],
  },
};