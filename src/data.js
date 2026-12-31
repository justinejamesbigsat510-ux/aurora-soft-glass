/* Aurora — catalog, artwork and derived helpers.
   Artwork is generated locally as self-contained SVG so the app works offline. */
(function () {
  'use strict';

  const enc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/\s{2,}/g, ' ').trim());

  function seeded(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  function starField(seed, n) {
    const rnd = seeded(seed);
    let out = '';
    for (let i = 0; i < n; i++) {
      const x = 20 + rnd() * 360;
      const y = 18 + rnd() * 240;
      const r = 0.5 + rnd() * 1.1;
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(0.14 + rnd() * 0.5).toFixed(2)}"/>`;
    }
    return out;
  }

  function cover(code, colors, motif, opts = {}) {
    const [a, b, d] = colors;
    const label = (opts.label || '').toUpperCase();
    const seed = opts.seed || 7;
    const defs = `
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${a}"/><stop offset=".52" stop-color="${b}"/><stop offset="1" stop-color="${b}"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="${d}" stop-opacity=".95"/><stop offset=".38" stop-color="${d}" stop-opacity=".46"/><stop offset="1" stop-color="${d}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="sphere" cx="34%" cy="27%" r="80%">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".96"/><stop offset=".2" stop-color="${d}"/><stop offset=".68" stop-color="${b}"/><stop offset="1" stop-color="${a}"/>
      </radialGradient>
      <linearGradient id="arch" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${d}" stop-opacity=".92"/><stop offset=".6" stop-color="${b}" stop-opacity=".65"/><stop offset="1" stop-color="${a}" stop-opacity=".2"/>
      </linearGradient>
      <linearGradient id="line" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${d}" stop-opacity="0"/><stop offset=".45" stop-color="${d}" stop-opacity=".95"/><stop offset="1" stop-color="${d}" stop-opacity=".05"/>
      </linearGradient>
      <linearGradient id="lineV" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${d}" stop-opacity="0"/><stop offset=".5" stop-color="${d}" stop-opacity=".7"/><stop offset="1" stop-color="${d}" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="vig" cx="50%" cy="44%" r="76%">
        <stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".58"/>
      </radialGradient>
      <filter id="blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="24"/></filter>
      <filter id="blurS" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8"/></filter>
      <filter id="blurL" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="2" seed="${seed}" stitchTiles="stitch" result="n"/>
        <feColorMatrix in="n" type="saturate" values="0"/>
      </filter>`;

    let scene = '';

    if (motif === 'orb') {
      scene = `
        ${starField(seed + 3, 26)}
        <circle cx="256" cy="162" r="190" fill="url(#glow)"/>
        <circle cx="256" cy="162" r="152" fill="none" stroke="${d}" stroke-opacity=".16" stroke-width="1"/>
        <circle cx="256" cy="162" r="100" fill="url(#sphere)"/>
        <ellipse cx="256" cy="168" rx="162" ry="40" fill="none" stroke="${d}" stroke-opacity=".38" stroke-width="1.2" transform="rotate(-20 256 168)"/>
        <ellipse cx="256" cy="168" rx="132" ry="25" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1" transform="rotate(-20 256 168)"/>
        <circle cx="92" cy="292" r="34" fill="${d}" opacity=".2" filter="url(#blur)"/>`;
    } else if (motif === 'sun') {
      scene = `
        <circle cx="200" cy="196" r="214" fill="url(#glow)"/>
        <circle cx="200" cy="204" r="94" fill="url(#sphere)"/>
        <g fill="${a}" opacity=".55">
          <rect x="88" y="208" width="224" height="3"/><rect x="88" y="222" width="224" height="4"/>
          <rect x="88" y="238" width="224" height="5"/><rect x="88" y="256" width="224" height="7"/>
        </g>
        <rect y="278" width="400" height="122" fill="#06070b" opacity=".62"/>
        <rect x="132" y="296" width="136" height="3" rx="1.5" fill="${d}" opacity=".55"/>
        <rect x="152" y="310" width="96" height="2" rx="1" fill="${d}" opacity=".38"/>
        <rect x="170" y="322" width="60" height="2" rx="1" fill="${d}" opacity=".24"/>
        ${starField(seed + 11, 10)}`;
    } else if (motif === 'waves') {
      scene = `
        <circle cx="210" cy="142" r="196" fill="url(#glow)" opacity=".7"/>
        <circle cx="300" cy="96" r="42" fill="url(#sphere)" opacity=".88"/>
        <g fill="none" stroke-linecap="round">
          <path d="M-40 222 C 55 160, 125 284, 220 222 S 370 160, 450 222" stroke="${d}" stroke-opacity=".14" stroke-width="56" filter="url(#blurS)"/>
          <path d="M-40 214 C 55 152, 125 276, 220 214 S 370 152, 450 214" stroke="url(#line)" stroke-width="2"/>
          <path d="M-40 242 C 55 180, 125 304, 220 242 S 370 180, 450 242" stroke="${d}" stroke-opacity=".72" stroke-width="1.4"/>
          <path d="M-40 272 C 55 210, 125 334, 220 272 S 370 210, 450 272" stroke="${d}" stroke-opacity=".46" stroke-width="1.2"/>
          <path d="M-40 306 C 55 244, 125 368, 220 306 S 370 244, 450 306" stroke="${d}" stroke-opacity=".28" stroke-width="1.2"/>
          <path d="M-40 344 C 55 282, 125 406, 220 344 S 370 282, 450 344" stroke="${d}" stroke-opacity=".16" stroke-width="1.2"/>
        </g>
        <path d="M0 352 C 80 312, 140 366, 220 340 S 340 312, 400 344 V400 H0 Z" fill="${a}" opacity=".5"/>`;
    } else if (motif === 'ribbon') {
      scene = `
        ${starField(seed + 5, 16)}
        <circle cx="312" cy="104" r="172" fill="url(#glow)" opacity=".62"/>
        <path d="M-40 310 C 74 130, 186 368, 440 104" fill="none" stroke="${d}" stroke-opacity=".24" stroke-width="82" filter="url(#blurS)"/>
        <path d="M-40 292 C 82 112, 184 350, 440 86" fill="none" stroke="url(#line)" stroke-width="50" stroke-linecap="round"/>
        <path d="M-40 270 C 82 90, 184 328, 440 64" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="1.2"/>
        <path d="M-40 332 C 82 152, 184 390, 440 124" fill="none" stroke="${d}" stroke-opacity=".5" stroke-width="1.2"/>
        <path d="M-40 352 C 82 172, 184 410, 440 144" fill="none" stroke="${d}" stroke-opacity=".22" stroke-width="1"/>`;
    } else if (motif === 'arch') {
      scene = `
        <circle cx="200" cy="188" r="220" fill="url(#glow)" opacity=".7"/>
        <path d="M92 368 V192 A108 108 0 0 1 308 192 V368 Z" fill="url(#arch)" stroke="#fff" stroke-opacity=".22" stroke-width="1.2"/>
        <path d="M136 368 V212 A64 64 0 0 1 264 212 V368 Z" fill="${a}" opacity=".9"/>
        <path d="M136 368 V212 A64 64 0 0 1 264 212 V368 Z" fill="none" stroke="${d}" stroke-opacity=".5" stroke-width="1"/>
        <ellipse cx="200" cy="368" rx="128" ry="7" fill="${d}" opacity=".28" filter="url(#blurS)"/>
        <rect y="366" width="400" height="1.2" fill="#fff" opacity=".14"/>
        ${starField(seed + 2, 12)}`;
    } else if (motif === 'glass') {
      scene = `
        <circle cx="110" cy="106" r="184" fill="url(#glow)" opacity=".7"/>
        <g transform="rotate(-26 170 206)" filter="url(#blurS)" opacity=".8">
          <rect x="72" y="72" width="190" height="268" rx="95" fill="${d}" opacity=".44"/>
        </g>
        <g transform="rotate(22 236 178)">
          <rect x="132" y="44" width="196" height="276" rx="98" fill="url(#arch)" opacity=".52" stroke="#fff" stroke-opacity=".36" stroke-width="1.3"/>
          <rect x="146" y="58" width="168" height="248" rx="84" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1"/>
        </g>
        <g transform="rotate(-34 160 230)">
          <rect x="68" y="112" width="168" height="252" rx="84" fill="${d}" opacity=".34" stroke="#fff" stroke-opacity=".42" stroke-width="1.3"/>
        </g>
        <circle cx="300" cy="310" r="46" fill="url(#glow)" opacity=".8"/>`;
    } else if (motif === 'moon') {
      scene = `
        ${starField(seed + 9, 38)}
        <circle cx="212" cy="172" r="190" fill="url(#glow)" opacity=".72"/>
        <circle cx="212" cy="172" r="102" fill="url(#sphere)"/>
        <circle cx="254" cy="148" r="94" fill="${a}" opacity=".92"/>
        <ellipse cx="212" cy="176" rx="164" ry="46" fill="none" stroke="${d}" stroke-opacity=".38" stroke-width="1.2" transform="rotate(-24 212 176)"/>
        <circle cx="316" cy="274" r="5" fill="${d}" opacity=".8"/>
        <circle cx="92" cy="86" r="2" fill="#fff" opacity=".7"/>`;
    } else if (motif === 'portrait') {
      scene = `
        <circle cx="200" cy="168" r="188" fill="url(#glow)" opacity=".85"/>
        <circle cx="200" cy="168" r="126" fill="none" stroke="${d}" stroke-opacity=".16" stroke-width="1"/>
        <path d="M42 400 C 54 318, 122 284, 200 284 C 278 284, 346 318, 358 400 Z" fill="#0a0b11" opacity=".9"/>
        <path d="M42 400 C 54 318, 122 284, 200 284 C 278 284, 346 318, 358 400 Z" fill="none" stroke="${d}" stroke-opacity=".3" stroke-width="1.2"/>
        <ellipse cx="200" cy="188" rx="62" ry="80" fill="#07080d"/>
        <path d="M138 190 C 134 130, 160 100, 200 100 C 240 100, 266 130, 262 190 C 256 150, 238 122, 200 122 C 162 122, 144 150, 138 190 Z" fill="${d}" opacity=".65" filter="url(#blurS)"/>
        <path d="M138 190 C 136 158, 144 132, 162 114" fill="none" stroke="${d}" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/>
        <circle cx="200" cy="188" r="152" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1"/>`;
    } else {
      scene = `<circle cx="200" cy="180" r="200" fill="url(#glow)"/>`;
    }

    const text = label
      ? `<text x="28" y="374" font-family="Inter, 'Helvetica Neue', Arial, sans-serif" font-size="10.5" font-weight="600" letter-spacing="2.2" fill="#fff" opacity=".74">${label}</text>
         <text x="372" y="374" text-anchor="end" font-family="Inter, 'Helvetica Neue', Arial, sans-serif" font-size="9" font-weight="600" letter-spacing="1.6" fill="#fff" opacity=".42">${code}</text>`
      : '';

    return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>${defs}</defs>
      <rect width="400" height="400" fill="url(#bg)"/>
      ${scene}
      <rect width="400" height="400" fill="url(#vig)"/>
      <rect width="400" height="400" filter="url(#grain)" opacity=".2" style="mix-blend-mode:overlay"/>
      ${text}
    </svg>`);
  }

  /* ---------------- Artwork ---------------- */
  const ART = {
    'midnight-static': cover('AUR—01', ['#050817', '#112a63', '#7f9cff'], 'orb', { label: 'Noir Atlas', seed: 4 }),
    'glass-horizon': cover('AUR—02', ['#2c2142', '#8b79c9', '#f6d9ef'], 'ribbon', { label: 'Lumen Field', seed: 8 }),
    'low-tide': cover('AUR—03', ['#082228', '#c75a3c', '#ffd29a'], 'sun', { label: 'Coral Season', seed: 12 }),
    'paper-moons': cover('AUR—04', ['#1c0a24', '#8b2f75', '#ffb3d4'], 'moon', { label: 'Hollow Bloom', seed: 16 }),
    'frequencies': cover('AUR—05', ['#041d22', '#0f6b6c', '#9df0de'], 'waves', { label: 'Echo Garden', seed: 20 }),
    'amber-light': cover('AUR—06', ['#170b04', '#9e4c12', '#ffd27d'], 'orb', { label: 'Noir Atlas', seed: 24 }),
    'soft-static': cover('AUR—07', ['#220812', '#8e2346', '#ffc1d0'], 'glass', { label: 'Velour', seed: 28 }),
    'night-drive': cover('AUR—08', ['#050a17', '#12385f', '#9bd6ff'], 'ribbon', { label: 'Lumen Field', seed: 32 }),
    'afterglow': cover('AUR—09', ['#260a10', '#c54a33', '#ffc79b'], 'sun', { label: 'Coral Season', seed: 36 }),
    'quiet-rooms': cover('AUR—10', ['#16111e', '#5f4a72', '#e3cdd5'], 'arch', { label: 'Hollow Bloom', seed: 40 }),
    'interlude-iii': cover('AUR—11', ['#071718', '#2c5e5c', '#cfe7d8'], 'waves', { label: 'Echo Garden', seed: 44 }),
    'shore-line': cover('AUR—12', ['#0d1822', '#6d8b9d', '#f0e5d8'], 'sun', { label: 'Velour', seed: 48 }),

    'pl-blue-hour': cover('AUR—PL1', ['#060a20', '#2c4ba4', '#f3b4a2'], 'sun', { label: 'Blue Hour', seed: 52 }),
    'pl-late-night-focus': cover('AUR—PL2', ['#060b1c', '#1d367f', '#9eb6ff'], 'moon', { label: 'Late Night Focus', seed: 56 }),
    'pl-soft-landing': cover('AUR—PL3', ['#241638', '#a57dd0', '#ffe1ed'], 'glass', { label: 'Soft Landing', seed: 60 }),
    'pl-sunday-drift': cover('AUR—PL4', ['#33200f', '#d59150', '#fff0cf'], 'sun', { label: 'Sunday Drift', seed: 64 }),
    'pl-amber-hours': cover('AUR—PL5', ['#190d05', '#a85e1c', '#ffcd86'], 'orb', { label: 'Amber Hours', seed: 68 }),
    'pl-deep-focus': cover('AUR—PL6', ['#031315', '#0d5559', '#7fe2d2'], 'waves', { label: 'Deep Focus', seed: 72 }),
    'pl-rainy-window': cover('AUR—PL7', ['#081424', '#3c6087', '#cfe4ff'], 'glass', { label: 'Rainy Window', seed: 76 }),

    'al-noir-atlas': cover('AUR—A1', ['#050817', '#112a63', '#7f9cff'], 'orb', { label: 'Noir Atlas', seed: 4 }),
    'al-lumen-field': cover('AUR—A2', ['#2c2142', '#8b79c9', '#f6d9ef'], 'ribbon', { label: 'Lumen Field', seed: 8 }),
    'al-coral-season': cover('AUR—A3', ['#082228', '#c75a3c', '#ffd29a'], 'sun', { label: 'Coral Season', seed: 12 }),
    'al-echo-garden': cover('AUR—A4', ['#041d22', '#0f6b6c', '#9df0de'], 'waves', { label: 'Echo Garden', seed: 20 }),
    'al-hollow-bloom': cover('AUR—A5', ['#1c0a24', '#8b2f75', '#ffb3d4'], 'moon', { label: 'Hollow Bloom', seed: 16 }),
    'al-velour-nights': cover('AUR—A6', ['#220812', '#8e2346', '#ffc1d0'], 'glass', { label: 'Velour', seed: 28 }),

    'ar-noir-atlas': cover('AUR—ART', ['#050817', '#18347a', '#8ea8ff'], 'portrait', { label: 'Noir Atlas', seed: 81 }),
    'ar-lumen-field': cover('AUR—ART', ['#2a2040', '#8d7bcc', '#ffe8f4'], 'portrait', { label: 'Lumen Field', seed: 82 }),
    'ar-coral-season': cover('AUR—ART', ['#1e1210', '#c45b3f', '#ffd2a2'], 'portrait', { label: 'Coral Season', seed: 83 }),
    'ar-echo-garden': cover('AUR—ART', ['#041a1d', '#0f6c6b', '#a3efe0'], 'portrait', { label: 'Echo Garden', seed: 84 }),
    'ar-velour': cover('AUR—ART', ['#1d0811', '#8f264a', '#ffc4d1'], 'portrait', { label: 'Velour', seed: 85 }),
    'ar-hollow-bloom': cover('AUR—ART', ['#180b22', '#7e307c', '#ffb8da'], 'portrait', { label: 'Hollow Bloom', seed: 86 })
  };

  /* ---------------- Palette & metadata ---------------- */
  const PALETTES = {
    'midnight-static': { glow: ['#3457d5', '#1b2d7a', '#070b1e'], accent: '#a9bbff' },
    'glass-horizon': { glow: ['#8a6fd6', '#c39be0', '#1c1530'], accent: '#d8c4ff' },
    'low-tide': { glow: ['#c75a3c', '#7a3d2c', '#1a1010'], accent: '#ffb08c' },
    'paper-moons': { glow: ['#9b3b87', '#5b285e', '#170b20'], accent: '#f4a8d0' },
    'frequencies': { glow: ['#0f7d7c', '#155e63', '#07181c'], accent: '#8fe8d8' },
    'amber-light': { glow: ['#b35c18', '#6e3a17', '#180d06'], accent: '#ffc57f' },
    'soft-static': { glow: ['#97294c', '#5e1d37', '#1c0a12'], accent: '#ff9fb6' },
    'night-drive': { glow: ['#174c7e', '#1c355c', '#07101c'], accent: '#9bcdff' },
    'afterglow': { glow: ['#d2553a', '#7f3227', '#1e0c0c'], accent: '#ffa588' },
    'quiet-rooms': { glow: ['#745b8c', '#413353', '#141019'], accent: '#d9c2d7' },
    'interlude-iii': { glow: ['#2d6b67', '#1d4647', '#081817'], accent: '#b9ddd0' },
    'shore-line': { glow: ['#6f8fa4', '#3e5668', '#0d141c'], accent: '#c4d8e4' },
    'pl-blue-hour': { glow: ['#3659bb', '#c77b70', '#080d24'], accent: '#efb7a7' },
    'pl-late-night-focus': { glow: ['#2948a8', '#1a2d6e', '#070c1e'], accent: '#a5b9ff' },
    'pl-soft-landing': { glow: ['#9a73d0', '#c58bd4', '#1d1229'], accent: '#e7bdf7' },
    'pl-sunday-drift': { glow: ['#dd9854', '#a56538', '#23150d'], accent: '#ffd3a1' },
    'pl-amber-hours': { glow: ['#b96a22', '#7a4a20', '#1a0f07'], accent: '#ffca82' },
    'pl-deep-focus': { glow: ['#0f6266', '#164c51', '#041416'], accent: '#82dfd0' },
    'pl-rainy-window': { glow: ['#456b94', '#2f486c', '#0a1422'], accent: '#afd0f2' }
  };

  const TRACKS = [
    { id: 'midnight-static', title: 'Midnight Static', artist: 'Noir Atlas', artistId: 'noir-atlas', album: 'Noir Atlas', albumId: 'noir-atlas', duration: 228, year: 2026, art: 'midnight-static', plays: '48,219,044', tag: 'night' },
    { id: 'glass-horizon', title: 'Glass Horizon', artist: 'Lumen Field', artistId: 'lumen-field', album: 'Lumen Field EP', albumId: 'lumen-field', duration: 252, year: 2025, art: 'glass-horizon', plays: '31,784,902', tag: 'ambient' },
    { id: 'low-tide', title: 'Low Tide', artist: 'Coral Season', artistId: 'coral-season', album: 'Coral Season', albumId: 'coral-season', duration: 206, year: 2026, art: 'low-tide', plays: '22,605,118', tag: 'indie' },
    { id: 'paper-moons', title: 'Paper Moons', artist: 'Hollow Bloom', artistId: 'hollow-bloom', album: 'Hollow Bloom', albumId: 'hollow-bloom', duration: 238, year: 2025, art: 'paper-moons', plays: '18,942,770', tag: 'dream' },
    { id: 'frequencies', title: 'Frequencies', artist: 'Echo Garden', artistId: 'echo-garden', album: 'Echo Garden', albumId: 'echo-garden', duration: 272, year: 2026, art: 'frequencies', plays: '27,310,566', tag: 'electronic' },
    { id: 'amber-light', title: 'Amber Light', artist: 'Noir Atlas', artistId: 'noir-atlas', album: 'Noir Atlas', albumId: 'noir-atlas', duration: 220, year: 2026, art: 'amber-light', plays: '39,058,421', tag: 'warm' },
    { id: 'soft-static', title: 'Soft Static', artist: 'Velour', artistId: 'velour', album: 'Velour Nights', albumId: 'velour-nights', duration: 198, year: 2024, art: 'soft-static', plays: '14,207,339', tag: 'dream' },
    { id: 'night-drive', title: 'Night Drive', artist: 'Lumen Field', artistId: 'lumen-field', album: 'Lumen Field EP', albumId: 'lumen-field', duration: 244, year: 2025, art: 'night-drive', plays: '20,416,885', tag: 'night' },
    { id: 'afterglow', title: 'Afterglow', artist: 'Coral Season', artistId: 'coral-season', album: 'Coral Season', albumId: 'coral-season', duration: 234, year: 2026, art: 'afterglow', plays: '33,910,207', tag: 'warm' },
    { id: 'quiet-rooms', title: 'Quiet Rooms', artist: 'Hollow Bloom', artistId: 'hollow-bloom', album: 'Hollow Bloom', albumId: 'hollow-bloom', duration: 260, year: 2025, art: 'quiet-rooms', plays: '9,682,514', tag: 'ambient' },
    { id: 'interlude-iii', title: 'Interlude III', artist: 'Echo Garden', artistId: 'echo-garden', album: 'Echo Garden', albumId: 'echo-garden', duration: 178, year: 2026, art: 'interlude-iii', plays: '7,443,902', tag: 'focus' },
    { id: 'shore-line', title: 'Shore Line', artist: 'Velour', artistId: 'velour', album: 'Velour Nights', albumId: 'velour-nights', duration: 227, year: 2024, art: 'shore-line', plays: '11,829,460', tag: 'indie' }
  ];

  const PLAYLISTS = [
    { id: 'blue-hour', title: 'Blue Hour', subtitle: 'A slow descent into dusk', description: 'Six songs for the soft hour between day and night — warm synths, low light and room to breathe.', curator: 'Aurora', mood: 'night', art: 'pl-blue-hour', trackIds: ['glass-horizon', 'midnight-static', 'night-drive', 'afterglow', 'quiet-rooms', 'shore-line'] },
    { id: 'late-night-focus', title: 'Late Night Focus', subtitle: 'Playlist · Aurora', description: 'Deep, wordless textures for the hours when the house goes quiet and the work finally clicks.', curator: 'Aurora', mood: 'focus', art: 'pl-late-night-focus', trackIds: ['midnight-static', 'frequencies', 'quiet-rooms', 'glass-horizon', 'interlude-iii'] },
    { id: 'soft-landing', title: 'Soft Landing', subtitle: 'Playlist · Aurora', description: 'Weightless dream-pop and pillowy electronics to bring the volume of the day all the way down.', curator: 'Aurora', mood: 'dream', art: 'pl-soft-landing', trackIds: ['paper-moons', 'soft-static', 'glass-horizon', 'shore-line', 'afterglow'] },
    { id: 'sunday-drift', title: 'Sunday Drift', subtitle: 'Playlist · You', description: 'Slow coffee, open windows and golden-hour records that never ask to be anywhere.', curator: 'You', mood: 'warm', art: 'pl-sunday-drift', trackIds: ['low-tide', 'amber-light', 'shore-line', 'afterglow'] },
    { id: 'amber-hours', title: 'Amber Hours', subtitle: 'Playlist · You', description: 'A warm, unhurried collection for late golden light and the people you keep close.', curator: 'You', mood: 'warm', art: 'pl-amber-hours', trackIds: ['amber-light', 'low-tide', 'afterglow', 'soft-static'] },
    { id: 'deep-focus', title: 'Deep Focus', subtitle: 'Playlist · Aurora', description: 'Minimal, pulsing instrumentals with just enough motion to keep your attention in one place.', curator: 'Aurora', mood: 'focus', art: 'pl-deep-focus', trackIds: ['frequencies', 'interlude-iii', 'midnight-static', 'quiet-rooms'] },
    { id: 'rainy-window', title: 'Rainy Window', subtitle: 'Playlist · You', description: 'Soft static, distant thunder and blue-grey songs for watching the weather from indoors.', curator: 'You', mood: 'night', art: 'pl-rainy-window', trackIds: ['night-drive', 'glass-horizon', 'soft-static', 'shore-line', 'midnight-static'] }
  ];

  const ALBUMS = [
    { id: 'noir-atlas', title: 'Noir Atlas', artist: 'Noir Atlas', artistId: 'noir-atlas', year: 2026, art: 'al-noir-atlas', trackIds: ['midnight-static', 'amber-light'], mood: 'night', editorial: 'A patient, cinematic debut that trades big choruses for late-night atmosphere.' },
    { id: 'lumen-field', title: 'Lumen Field EP', artist: 'Lumen Field', artistId: 'lumen-field', year: 2025, art: 'al-lumen-field', trackIds: ['glass-horizon', 'night-drive'], mood: 'dream', editorial: 'Liquid electronics and glassy vocals, shaped like a drive home with the windows down.' },
    { id: 'coral-season', title: 'Coral Season', artist: 'Coral Season', artistId: 'coral-season', year: 2026, art: 'al-coral-season', trackIds: ['low-tide', 'afterglow'], mood: 'warm', editorial: 'Sun-faded indie-soul with salt in the air and a gentle ache underneath.' },
    { id: 'echo-garden', title: 'Echo Garden', artist: 'Echo Garden', artistId: 'echo-garden', year: 2026, art: 'al-echo-garden', trackIds: ['frequencies', 'interlude-iii'], mood: 'focus', editorial: 'Organic percussion and deep teal synths that bloom slowly in the dark.' },
    { id: 'hollow-bloom', title: 'Hollow Bloom', artist: 'Hollow Bloom', artistId: 'hollow-bloom', year: 2025, art: 'al-hollow-bloom', trackIds: ['paper-moons', 'quiet-rooms'], mood: 'dream', editorial: 'Velvet dream-pop with a ghost of a melody in every room.' },
    { id: 'velour-nights', title: 'Velour Nights', artist: 'Velour', artistId: 'velour', year: 2024, art: 'al-velour-nights', trackIds: ['soft-static', 'shore-line'], mood: 'indie', editorial: 'Burgundy-lit ballads and slow-burning guitar lines, recorded close to the microphone.' }
  ];

  const ARTISTS = [
    { id: 'noir-atlas', name: 'Noir Atlas', art: 'ar-noir-atlas', artId: 'midnight-static', listeners: '18.4M', bio: 'Late-night electronic duo painting in cobalt and amber.', mood: 'night' },
    { id: 'lumen-field', name: 'Lumen Field', art: 'ar-lumen-field', artId: 'glass-horizon', listeners: '12.1M', bio: 'Producer and vocalist building soft-focus, weightless pop.', mood: 'dream' },
    { id: 'coral-season', name: 'Coral Season', art: 'ar-coral-season', artId: 'low-tide', listeners: '9.8M', bio: 'Warm indie-soul from the edge of the coastline.', mood: 'warm' },
    { id: 'echo-garden', name: 'Echo Garden', art: 'ar-echo-garden', artId: 'frequencies', listeners: '7.3M', bio: 'Textural, percussive ambient music grown from live loops.', mood: 'focus' },
    { id: 'velour', name: 'Velour', art: 'ar-velour', artId: 'soft-static', listeners: '6.2M', bio: 'Slow-burning dream-pop with a cinematic streak.', mood: 'dream' },
    { id: 'hollow-bloom', name: 'Hollow Bloom', art: 'ar-hollow-bloom', artId: 'paper-moons', listeners: '5.5M', bio: 'Velvet synths, whispered hooks and midnight orchids.', mood: 'night' }
  ];

  const TRACK_MAP = Object.fromEntries(TRACKS.map((t) => [t.id, t]));
  const PLAYLIST_MAP = Object.fromEntries(PLAYLISTS.map((p) => [p.id, p]));
  const ALBUM_MAP = Object.fromEntries(ALBUMS.map((a) => [a.id, a]));
  const ARTIST_MAP = Object.fromEntries(ARTISTS.map((a) => [a.id, a]));

  const GENRES = [
    { id: 'night', title: 'Late Night', sub: 'Blue-hour electronics', colors: ['#0c1640', '#3155b7', '#0a0c18'] },
    { id: 'focus', title: 'Deep Focus', sub: 'Wordless momentum', colors: ['#062426', '#137173', '#071214'] },
    { id: 'warm', title: 'Golden Hour', sub: 'Warm, unhurried soul', colors: ['#2a160b', '#c37434', '#150d08'] },
    { id: 'dream', title: 'Dream State', sub: 'Soft-focus pop', colors: ['#241436', '#9a6bca', '#110b1c'] },
    { id: 'ambient', title: 'Ambient', sub: 'Room to breathe', colors: ['#101b2c', '#587896', '#0a111b'] },
    { id: 'indie', title: 'Coastal Indie', sub: 'Salt air & guitars', colors: ['#1a1720', '#a7674f', '#0d0d12'] }
  ];

  window.AURORA_DATA = { ART, PALETTES, TRACKS, TRACK_MAP, PLAYLISTS, PLAYLIST_MAP, ALBUMS, ALBUM_MAP, ARTISTS, ARTIST_MAP, GENRES };
})();
