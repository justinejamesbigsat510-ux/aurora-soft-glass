/* Aurora — application core: state, helpers, player, ambient lighting, routing primitives. */
(function () {
  'use strict';

  const D = window.AURORA_DATA;
  const { ART, PALETTES, TRACKS, TRACK_MAP, PLAYLISTS, PLAYLIST_MAP, ALBUMS, ALBUM_MAP, ARTISTS, ARTIST_MAP, GENRES } = D;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (value = '') => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const ico = (name, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

  const fmtTime = (seconds) => {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  };

  const fmtLong = (seconds) => {
    const minutes = Math.round(seconds / 60);
    if (minutes >= 60) {
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      return m ? `${h} hr ${m} min` : `${h} hr`;
    }
    return `${minutes} min`;
  };

  const sumDuration = (ids) => ids.reduce((total, id) => total + ((TRACK_MAP[id] && TRACK_MAP[id].duration) || 0), 0);

  const hexToRgb = (hex) => {
    const clean = String(hex || '#a9bbff').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0);
  };
  const rgba = (hex, alpha) => {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const pad2 = (n) => String(n).padStart(2, '0');
  const totalDuration = (ids) => sumDuration(ids);
  const byArtist = (artistId) => TRACKS.filter((t) => t.artistId === artistId);

  /* ------------------------------------------------------------------ */
  /* Persistent state                                                    */
  /* ------------------------------------------------------------------ */

  const STORAGE_KEY = 'aurora.softglass.v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (err) { saved = {}; }

  const DEFAULT_LIKED = ['glass-horizon', 'amber-light', 'afterglow'];
  const initialLiked = Array.isArray(saved.liked) ? saved.liked.filter((id) => TRACK_MAP[id]) : DEFAULT_LIKED;

  const state = {
    route: 'home',
    history: ['home'],
    histIndex: 0,
    query: '',
    genre: 'all',
    libraryTab: 'all',
    liked: new Set(initialLiked),
    settings: Object.assign({ ambient: true, reduceMotion: false, crossfade: '4s', quality: 'Lossless' }, saved.settings || {}),
    player: {
      trackId: TRACKS[0].id,
      playing: false,
      progress: 0,
      volume: typeof saved.volume === 'number' ? Math.min(1, Math.max(0, saved.volume)) : 0.7,
      shuffle: false,
      repeat: 'off',
      queue: TRACKS.map((t) => t.id),
      queueIndex: 0,
      context: 'all',
      expanded: false,
      queueOpen: false,
      lyricsOn: false
    }
  };

  const persist = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        liked: Array.from(state.liked),
        settings: state.settings,
        volume: state.player.volume
      }));
    } catch (err) { /* storage may be unavailable on file:// — the app still works in memory */ }
  };

  /* ------------------------------------------------------------------ */
  /* Lyrics (illustrative, written for this demo catalog)                */
  /* ------------------------------------------------------------------ */

  const LYRICS = {
    'midnight-static': [
      'Streetlights hum in a minor key',
      'Your shadow leans against the wall',
      'We tune the dial to nothing',
      'And let the quiet take it all',
      'Midnight static, soft and blue',
      'Every signal leads to you',
      'Hold the frequency tonight',
      'Let the city fade from view'
    ],
    'glass-horizon': [
      'Morning arrives through frosted glass',
      'A pale line drawn across the sea',
      'Nothing here is solid',
      'Everything is almost free',
      'Meet me on the glass horizon',
      'Where the sky forgets its name',
      'We are light enough to stay'
    ],
    'low-tide': [
      'Salt on the window, sun on the floor',
      'You left your sandals by the door',
      'The water pulls its slow retreat',
      'And leaves a mirror at our feet',
      'Low tide, low light',
      'Hold me like a fading afternoon',
      'Nothing gold has to end too soon'
    ],
    'paper-moons': [
      'Cut out a moon from folded paper',
      'Hang it where the ceiling meets the night',
      'Every shadow feels a little safer',
      'When you paint it in magenta light',
      'Paper moons above the bed',
      'Spin so slowly in my head',
      'Stay until the morning comes instead'
    ],
    'frequencies': [
      'Listen close beneath the noise',
      'There is room inside the tone',
      'Little pulses, distant voices',
      'Calling every wanderer home',
      'Frequencies, frequencies',
      'Moving like a quiet sea',
      'Tune your heart to mine'
    ],
    'amber-light': [
      'Honey on the kitchen table',
      'Late sun leaning through the blinds',
      'Every hour feels softer',
      'When your hand is holding mine',
      'Amber light, stay a while',
      'Paint the walls in slow gold',
      'Tell me we have time'
    ],
    'soft-static': [
      'White noise on the radio',
      'Velvet falling on the floor',
      'You are all the signal',
      'That I was listening for',
      'Soft static, warm and low',
      'Pull me under, nice and slow',
      'Let the whole room glow'
    ],
    'night-drive': [
      'Headlights ribbon down the coast',
      'Blue lines running through the glass',
      'No destination, just the motion',
      'Watch the sleeping towns go past',
      'Night drive, windows down',
      'You are the only sound',
      'Keep the wheel steady now'
    ],
    'afterglow': [
      'The day lets go of all its color',
      'Bleeding slowly into rose',
      'We are standing in the afterglow',
      'Warm from our heads to our toes',
      'Afterglow, don’t let go',
      'Hold the skyline soft and low',
      'Stay with me until it fades'
    ],
    'quiet-rooms': [
      'Dust turns slowly in the lamplight',
      'Chairs keep watch around the table',
      'Every room we leave behind us',
      'Keeps a version of us able',
      'Quiet rooms, quiet hearts',
      'We were here before we started',
      'Nothing lost, just softly parted'
    ],
    'interlude-iii': [
      'Breathe in slow, count to four',
      'Let the morning reach the floor',
      'No words needed, just the sound',
      'Of the world turning round',
      'Interlude, stay between',
      'What has been and what will be',
      'Let the silence set you free'
    ],
    'shore-line': [
      'Follow the shore until it narrows',
      'Pebbles warm beneath our feet',
      'Every wave repeats the question',
      'Every answer incomplete',
      'Shore line, draw me near',
      'Salt and silver in the clear',
      'We could stay right here'
    ]
  };

  /* ------------------------------------------------------------------ */
  /* Contexts & routing helpers                                          */
  /* ------------------------------------------------------------------ */

  const validRoute = (route) => {
    if (['home', 'search', 'library', 'liked', 'settings'].includes(route)) return true;
    const [kind, id] = String(route).split(':');
    if (kind === 'playlist') return !!PLAYLIST_MAP[id];
    if (kind === 'album') return !!ALBUM_MAP[id];
    if (kind === 'artist') return !!ARTIST_MAP[id];
    return false;
  };

  const routeInfo = (route) => {
    if (route === 'home') return { title: 'Home', context: 'For Mika', nav: 'home' };
    if (route === 'search') return { title: 'Search', context: 'Find something new', nav: 'search' };
    if (route === 'library') return { title: 'Your Library', context: 'Saved collection', nav: 'library' };
    if (route === 'liked') return { title: 'Liked Songs', context: 'Mika’s favorites', nav: 'liked' };
    if (route === 'settings') return { title: 'Settings', context: 'Playback & account', nav: 'settings' };
    const [kind, id] = route.split(':');
    if (kind === 'playlist' && PLAYLIST_MAP[id]) return { title: PLAYLIST_MAP[id].title, context: 'Playlist', nav: 'library' };
    if (kind === 'album' && ALBUM_MAP[id]) return { title: ALBUM_MAP[id].title, context: 'Album', nav: 'library' };
    if (kind === 'artist' && ARTIST_MAP[id]) return { title: ARTIST_MAP[id].name, context: 'Artist', nav: 'library' };
    return { title: 'Home', context: '', nav: 'home' };
  };

  const resolveContext = (ctx) => {
    const [kind, id] = String(ctx || 'all').split(':');
    if (kind === 'playlist' && PLAYLIST_MAP[id]) return { ids: PLAYLIST_MAP[id].trackIds.slice(), label: PLAYLIST_MAP[id].title };
    if (kind === 'album' && ALBUM_MAP[id]) return { ids: ALBUM_MAP[id].trackIds.slice(), label: ALBUM_MAP[id].title };
    if (kind === 'artist' && ARTIST_MAP[id]) return { ids: byArtist(id).map((t) => t.id), label: ARTIST_MAP[id].name };
    if (kind === 'liked') return { ids: TRACKS.filter((t) => state.liked.has(t.id)).map((t) => t.id), label: 'Liked Songs' };
    if (kind === 'row' && id === 'recent') return { ids: TRACKS.slice(0, 8).map((t) => t.id), label: 'Recently played' };
    if (kind === 'row' && id === 'new') return { ids: TRACKS.slice(-5).reverse().map((t) => t.id), label: 'Recently added' };
    if (kind === 'search') {
      const results = filterSearch().tracks.map((t) => t.id);
      return { ids: results.length ? results : TRACKS.map((t) => t.id), label: 'Search results' };
    }
    return { ids: TRACKS.map((t) => t.id), label: 'Aurora' };
  };

  /* ------------------------------------------------------------------ */
  /* Toasts, modal, ambient                                              */
  /* ------------------------------------------------------------------ */

  let toastTimer = null;
  const toast = (message, icon = 'check') => {
    const el = $('#toast');
    if (!el) return;
    $('#toastText').textContent = message;
    const use = el.querySelector('use');
    if (use) use.setAttribute('href', `#i-${icon}`);
    el.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove('show'), 2400);
  };

  let lastFocusBeforeModal = null;
  const openSpotifyModal = () => {
    lastFocusBeforeModal = document.activeElement;
    $('#modalTitle').textContent = 'Connect Spotify';
    $('#modalSub').textContent = 'Aurora is currently running on a curated demo library. Streaming your own Spotify library needs a secure server-side OAuth flow.';
    $('#modalBody').innerHTML = `
      <div class="modal-step"><span class="n">1</span><div><strong>Create a Spotify app</strong>Add a redirect URI in the Spotify Developer Dashboard for your deployed domain.</div></div>
      <div class="modal-step"><span class="n">2</span><div><strong>Keep credentials on the server</strong>Store the client secret in server environment variables. Never ship it in frontend code.</div></div>
      <div class="modal-step"><span class="n">3</span><div><strong>Run Authorization Code + PKCE</strong>Exchange tokens server-side, refresh them securely and expose only what the UI needs.</div></div>
      <div class="modal-step"><span class="n">4</span><div><strong>Feed the same interface</strong>Map Web API playlists, liked songs and playback state into the views and player you see here.</div></div>
      <div class="modal-note">This build intentionally contains no API keys or secrets. The interface, playback state and queue are fully interactive with the demo catalog.</div>`;
    $('#modalActions').innerHTML = `
      <button class="btn btn-ghost btn-sm" type="button" data-modal-close>Done</button>
      <a class="btn btn-primary btn-sm" href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener noreferrer">Open developer dashboard ${ico('arrow-up-right')}</a>`;
    const backdrop = $('#modalBackdrop');
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    window.setTimeout(() => $('#modalClose').focus(), 40);
  };

  const closeModal = () => {
    const backdrop = $('#modalBackdrop');
    if (!backdrop.classList.contains('open')) return;
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    if (lastFocusBeforeModal && document.contains(lastFocusBeforeModal)) lastFocusBeforeModal.focus();
  };

  const applySettings = () => {
    document.body.classList.toggle('ambient-off', !state.settings.ambient);
    document.body.classList.toggle('reduce-motion', !!state.settings.reduceMotion);
  };

  const syncSettingsUI = () => {
    $$('[data-setting-toggle]').forEach((btn) => {
      const key = btn.dataset.settingToggle;
      btn.setAttribute('aria-checked', String(!!state.settings[key]));
    });
    $$('[data-setting-segment]').forEach((btn) => {
      const key = btn.dataset.settingSegment;
      const active = state.settings[key] === btn.dataset.value;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  };

  /* ------------------------------------------------------------------ */
  /* Current track, ambient and backgrounds                              */
  /* ------------------------------------------------------------------ */

  const currentTrack = () => TRACK_MAP[state.player.trackId] || TRACKS[0];
  const paletteFor = (track) => PALETTES[track.art] || PALETTES['midnight-static'];

  let bgLayer = 'a';

  const applyTrack = (first = false) => {
    const p = state.player;
    const track = currentTrack();
    const pal = paletteFor(track);

    $('#mpArt').src = ART[track.art];
    $('#mpArt').alt = `${track.title} by ${track.artist}`;
    $('#mpTitle').textContent = track.title;
    $('#mpArtist').textContent = track.artist;

    $('#expArt').src = ART[track.art];
    $('#expArt').alt = `${track.title} by ${track.artist}`;
    $('#expAlbum').textContent = `From “${track.album}” · ${track.year}`;
    $('#expTitle').textContent = track.title;
    $('#expArtist').innerHTML = `<button type="button" data-open="artist:${track.artistId}">${esc(track.artist)}</button>`;
    $('#expDur').textContent = fmtTime(track.duration);
    $('#mpDur').textContent = fmtTime(track.duration);
    $('#mpBar').setAttribute('aria-valuemax', String(track.duration));
    $('#expBar').setAttribute('aria-valuemax', String(track.duration));

    $('#expFacts').innerHTML = `
      <span class="fact">${ico('disc')} ${esc(track.album)}</span>
      <span class="fact">${ico('calendar')} ${track.year}</span>
      <span class="fact">${ico('clock')} ${fmtTime(track.duration)}</span>
      <span class="fact">${ico('headphones')} ${esc(track.plays)} plays</span>`;

    // Cross-fade the blurred artwork backdrop.
    const bgA = $('#expBgA');
    const bgB = $('#expBgB');
    const image = `url("${ART[track.art]}")`;
    if (first) {
      bgA.style.backgroundImage = image;
      bgA.style.opacity = '0.92';
      bgB.style.opacity = '0';
      bgLayer = 'a';
    } else if (bgLayer === 'a') {
      bgB.style.backgroundImage = image;
      bgB.style.opacity = '0.92';
      bgA.style.opacity = '0';
      bgLayer = 'b';
    } else {
      bgA.style.backgroundImage = image;
      bgA.style.opacity = '0.92';
      bgB.style.opacity = '0';
      bgLayer = 'a';
    }

    // Ambient atmosphere + accent drawn from the artwork.
    const rootStyle = document.body.style;
    rootStyle.setProperty('--glow-1', pal.glow[0]);
    rootStyle.setProperty('--glow-2', pal.glow[1]);
    rootStyle.setProperty('--glow-3', pal.glow[2]);
    rootStyle.setProperty('--accent', pal.accent);
    rootStyle.setProperty('--accent-soft', rgba(pal.accent, 0.16));

    // Lyrics.
    $('#lyricsTrack').textContent = track.title;
    const lines = LYRICS[track.id] || [
      `Listen to the sound of ${track.title}`,
      'Let the evening open wide',
      'Every note a little closer',
      'Every shadow on our side'
    ];
    $('#lyricLines').innerHTML = lines.map((line, index) => `<p class="lyric-line" data-line="${index}">${esc(line)}</p>`).join('');
    activeLyric = -1;

    syncLikeUI();
    renderQueue();
    updateProgressUI(true);
    updateDocTitle();
  };

  /* ------------------------------------------------------------------ */
  /* Ambient & transport sync                                            */
  /* ------------------------------------------------------------------ */

  let activeLyric = -1;

  const updateDocTitle = () => {
    const info = routeInfo(state.route);
    const p = state.player;
    document.title = `${p.playing ? '▶ ' : ''}${info.title} — Aurora`;
  };

  const syncPlayUI = () => {
    const p = state.player;
    const icon = p.playing ? 'pause' : 'play';
    const label = p.playing ? 'Pause' : 'Play';
    ['#mpPlayIcon', '#expPlayIcon'].forEach((sel) => {
      const use = $(sel).querySelector('use');
      if (use) use.setAttribute('href', `#i-${icon}`);
    });
    [['#mpPlay', label], ['#expPlay', label]].forEach(([sel, text]) => {
      const btn = $(sel);
      btn.setAttribute('aria-label', text);
      btn.setAttribute('title', text);
    });
    document.body.classList.toggle('is-playing', p.playing);

    $$('[data-action="shuffle"]').forEach((btn) => {
      btn.classList.toggle('is-on', p.shuffle);
      btn.setAttribute('aria-pressed', String(p.shuffle));
      btn.setAttribute('aria-label', `Shuffle: ${p.shuffle ? 'on' : 'off'}`);
    });
    $$('[data-action="repeat"]').forEach((btn) => {
      const on = p.repeat !== 'off';
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', `Repeat: ${p.repeat === 'one' ? 'this track' : p.repeat}`);
      const use = btn.querySelector('use');
      if (use) use.setAttribute('href', p.repeat === 'one' ? '#i-repeat-one' : '#i-repeat');
    });

    syncTrackRows();
    updateDocTitle();
  };

  const updateVolumeUI = () => {
    const p = state.player;
    const pct = Math.round(p.volume * 100);
    ['#volFill', '#expVolFill'].forEach((sel) => { const el = $(sel); if (el) el.style.width = `${pct}%`; });
    ['#mpVolBar', '#expVolBar'].forEach((sel) => {
      const bar = $(sel);
      if (!bar) return;
      bar.setAttribute('aria-valuenow', String(pct));
      bar.setAttribute('aria-valuetext', `${pct}%`);
    });
    const icon = p.volume <= 0.001 ? 'volume-x' : p.volume < 0.5 ? 'volume-1' : 'volume';
    ['#volIcon use', '#expVolIcon use'].forEach((sel) => { const use = $(sel); if (use) use.setAttribute('href', `#i-${icon}`); });
  };

  const updateProgressUI = (forceLyrics = false) => {
    const p = state.player;
    const track = currentTrack();
    const ratio = Math.max(0, Math.min(1, p.progress / track.duration));
    const pct = `${(ratio * 100).toFixed(2)}%`;

    if (!drag.progress) {
      ['#mpFill', '#expFill'].forEach((sel) => { const el = $(sel); if (el) el.style.width = pct; });
    }
    $('#mpCur').textContent = fmtTime(p.progress);
    $('#expCur').textContent = fmtTime(p.progress);
    ['#mpBar', '#expBar'].forEach((sel) => {
      const bar = $(sel);
      if (!bar) return;
      bar.setAttribute('aria-valuenow', String(Math.floor(p.progress)));
      bar.setAttribute('aria-valuetext', `${fmtTime(p.progress)} of ${fmtTime(track.duration)}`);
    });

    // Lyrics highlight.
    const lineEls = $$('#lyricLines .lyric-line');
    if (lineEls.length) {
      const index = Math.min(lineEls.length - 1, Math.floor(ratio * lineEls.length * 0.999 + 0.0001));
      if (index !== activeLyric || forceLyrics) {
        activeLyric = index;
        lineEls.forEach((el, i) => {
          el.classList.toggle('active', i === index);
          el.classList.toggle('past', i < index);
        });
        if (p.lyricsOn && p.expanded) {
          const box = $('#expLyrics');
          const target = lineEls[index];
          const top = target.offsetTop - box.clientHeight / 2 + target.offsetHeight / 2;
          box.scrollTo({ top: Math.max(0, top), behavior: state.settings.reduceMotion ? 'auto' : 'smooth' });
        }
      }
    }
  };

  const syncLikeUI = () => {
    $$('[data-like]').forEach((btn) => {
      const on = state.liked.has(btn.dataset.like);
      btn.classList.toggle('is-liked', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} ${TRACK_MAP[btn.dataset.like] ? TRACK_MAP[btn.dataset.like].title : 'song'} ${on ? 'from' : 'to'} Liked Songs`);
    });
    [['#mpLike', 'current song'], ['#expLike', 'current song']].forEach(([sel]) => {
      const btn = $(sel);
      if (!btn) return;
      const on = state.liked.has(state.player.trackId);
      btn.classList.toggle('is-liked', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? 'Remove current song from Liked Songs' : 'Like current song');
    });
  };

  const syncTrackRows = () => {
    const p = state.player;
    $$('.track-row').forEach((row) => {
      const isCurrent = row.dataset.trackId === p.trackId;
      row.classList.toggle('current', isCurrent);
      row.classList.toggle('is-playing', isCurrent && p.playing);
      const btn = row.querySelector('.play-hover');
      if (btn) {
        const use = btn.querySelector('use');
        if (use) use.setAttribute('href', isCurrent && p.playing ? '#i-pause' : '#i-play');
      }
      const like = row.querySelector('[data-like]');
      if (like) syncLikeUI();
    });
  };

  const syncTransport = () => {
    syncPlayUI();
    updateVolumeUI();
    updateProgressUI();
  };

  /* ------------------------------------------------------------------ */
  /* Queue                                                               */
  /* ------------------------------------------------------------------ */

  const renderQueue = () => {
    const p = state.player;
    const list = $('#queueList');
    if (!list) return;
    const queue = p.queue.map((id) => TRACK_MAP[id]).filter(Boolean);
    $('#queueCount').textContent = `${queue.length} ${queue.length === 1 ? 'track' : 'tracks'} in queue`;
    if (!queue.length) {
      list.innerHTML = '<div class="empty-state" style="padding:32px 18px;margin:0"><p style="margin:0">Nothing queued yet.</p></div>';
      return;
    }
    list.innerHTML = queue.map((track, index) => {
      const isCurrent = index === p.queueIndex;
      return `<button class="queue-item ${isCurrent ? 'current' : ''}" type="button" data-action="queue-play" data-index="${index}" aria-label="Play ${esc(track.title)} by ${esc(track.artist)}">
        ${isCurrent ? '<span class="queue-eq" aria-hidden="true"><i></i><i></i><i></i></span>' : `<span class="queue-index">${index + 1}</span>`}
        <img src="${ART[track.art]}" alt="" loading="lazy" draggable="false">
        <span class="q-meta"><span class="q-title">${esc(track.title)}</span><span class="q-artist">${esc(track.artist)}</span></span>
        <span class="q-time">${fmtTime(track.duration)}</span>
      </button>`;
    }).join('');
  };

  /* ------------------------------------------------------------------ */
  /* Player commands                                                     */
  /* ------------------------------------------------------------------ */

  const jumpToQueueIndex = (index, shouldPlay) => {
    const p = state.player;
    if (!p.queue.length) return;
    const safe = ((index % p.queue.length) + p.queue.length) % p.queue.length;
    const trackId = p.queue[safe];
    if (!TRACK_MAP[trackId]) return;
    p.queueIndex = safe;
    p.trackId = trackId;
    p.progress = 0;
    p.playing = !!shouldPlay;
    applyTrack(false);
    syncTransport();
  };

  const playTrack = (trackId, ctx = 'all', opts = {}) => {
    const track = TRACK_MAP[trackId];
    if (!track) return;
    const p = state.player;
    const context = ctx || 'all';
    let ids = resolveContext(context).ids;
    if (!ids.length) ids = TRACKS.map((t) => t.id);
    if (!ids.includes(trackId)) ids = [trackId, ...ids];

    p.context = context;
    p.queue = ids;
    p.queueIndex = ids.indexOf(trackId);
    p.trackId = trackId;
    p.progress = Math.max(0, Number(opts.position) || 0);
    p.playing = opts.autoplay !== false;
    applyTrack(false);
    syncTransport();
  };

  const playFromContext = (trackId, context) => {
    const p = state.player;
    if (p.trackId === trackId && p.context === context) {
      togglePlay();
      return;
    }
    playTrack(trackId, context, { autoplay: true });
  };

  const togglePlay = () => {
    const p = state.player;
    const track = currentTrack();
    if (!p.playing && p.progress >= track.duration - 0.25) p.progress = 0;
    p.playing = !p.playing;
    syncPlayUI();
    updateProgressUI();
  };

  const nextTrack = (auto = false) => {
    const p = state.player;
    if (!p.queue.length) return;
    let nextIndex;
    if (p.shuffle && p.queue.length > 1) {
      do { nextIndex = Math.floor(Math.random() * p.queue.length); } while (nextIndex === p.queueIndex);
    } else {
      nextIndex = p.queueIndex + 1;
    }
    const atEnd = nextIndex >= p.queue.length;
    if (atEnd) {
      if (auto && p.repeat === 'off') {
        p.playing = false;
        p.progress = currentTrack().duration;
        syncPlayUI();
        updateProgressUI();
        return;
      }
      nextIndex = 0;
    }
    jumpToQueueIndex(nextIndex, auto ? true : p.playing);
  };

  const prevTrack = () => {
    const p = state.player;
    if (p.progress > 3) {
      p.progress = 0;
      updateProgressUI();
      return;
    }
    const prevIndex = p.queueIndex - 1 < 0 ? p.queue.length - 1 : p.queueIndex - 1;
    jumpToQueueIndex(prevIndex, p.playing);
  };

  const toggleShuffle = () => {
    state.player.shuffle = !state.player.shuffle;
    syncPlayUI();
    toast(`Shuffle ${state.player.shuffle ? 'on' : 'off'}`, 'shuffle');
  };

  const cycleRepeat = () => {
    const order = ['off', 'all', 'one'];
    const p = state.player;
    p.repeat = order[(order.indexOf(p.repeat) + 1) % order.length];
    syncPlayUI();
    toast(p.repeat === 'one' ? 'Repeating this track' : p.repeat === 'all' ? 'Repeating queue' : 'Repeat off', 'repeat');
  };

  const setVolume = (value) => {
    const p = state.player;
    p.volume = Math.max(0, Math.min(1, value));
    updateVolumeUI();
    persist();
  };

  const seekTo = (ratio) => {
    const p = state.player;
    p.progress = Math.max(0, Math.min(1, ratio)) * currentTrack().duration;
    updateProgressUI();
  };

  const toggleLike = (trackId, sourceEl) => {
    const id = trackId || state.player.trackId;
    const track = TRACK_MAP[id];
    if (!track) return;
    const wasLiked = state.liked.has(id);
    if (wasLiked) state.liked.delete(id); else state.liked.add(id);
    persist();
    syncLikeUI();
    if (sourceEl) {
      sourceEl.classList.remove('pop');
      void sourceEl.offsetWidth;
      sourceEl.classList.add('pop');
    }
    toast(`${wasLiked ? 'Removed from' : 'Added to'} Liked Songs · ${track.title}`, 'heart');
    if (state.route === 'liked') renderRoute({ keepScroll: true, fromHistory: true });
  };

  /* ------------------------------------------------------------------ */
  /* Expanded player                                                     */
  /* ------------------------------------------------------------------ */

  const setExpanded = (open) => {
    const p = state.player;
    if (p.expanded === open) return;
    p.expanded = open;
    if (!open) {
      p.queueOpen = false;
      p.lyricsOn = false;
    }
    const overlay = $('#expanded');
    overlay.classList.toggle('open', open);
    overlay.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('player-open', open);
    syncExpandedChrome();
    if (open) {
      window.setTimeout(() => { if (p.expanded) $('#expClose').focus(); }, 80);
    } else {
      const previous = document.activeElement;
      if (previous && overlay.contains(previous)) $('#mpTrack').focus();
    }
  };

  const syncExpandedChrome = () => {
    const p = state.player;
    const queuePanel = $('#queuePanel');
    const queueBtn = $('#queueBtn');
    queuePanel.classList.toggle('open', p.queueOpen);
    queueBtn.classList.toggle('is-on', p.queueOpen);
    queueBtn.setAttribute('aria-expanded', String(p.queueOpen));
    queueBtn.setAttribute('aria-label', p.queueOpen ? 'Hide queue' : 'Show queue');
    queueBtn.querySelector('use').setAttribute('href', p.queueOpen ? '#i-x' : '#i-queue');
    $('#expInfo').classList.toggle('lyrics-on', p.lyricsOn);
    const lyricsBtn = $('#lyricsBtn');
    lyricsBtn.classList.toggle('is-on', p.lyricsOn);
    lyricsBtn.setAttribute('aria-pressed', String(p.lyricsOn));
    lyricsBtn.setAttribute('aria-label', p.lyricsOn ? 'Show track details' : 'Show lyrics');
    lyricsBtn.querySelector('use').setAttribute('href', p.lyricsOn ? '#i-disc' : '#i-mic');
    lyricsBtn.querySelector('.btn-label').textContent = p.lyricsOn ? 'Details' : 'Lyrics';
  };

  /* ------------------------------------------------------------------ */
  /* Seek bars (pointer + keyboard)                                      */
  /* ------------------------------------------------------------------ */

  const drag = { progress: false, volume: false };

  const ratioFromEvent = (bar, e) => {
    const rect = bar.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  };

  const initBars = () => {
    $$('.bar[data-seek]').forEach((bar) => {
      const kind = bar.dataset.seek;
      const apply = (ratio) => { if (kind === 'volume') setVolume(ratio); else seekTo(ratio); };
      const start = (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        drag[kind] = true;
        bar.classList.add('dragging');
        if (bar.setPointerCapture && e.pointerId !== undefined) {
          try { bar.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
        }
        apply(ratioFromEvent(bar, e));
      };
      const move = (e) => {
        if (!drag[kind]) return;
        apply(ratioFromEvent(bar, e));
      };
      const end = () => {
        if (!drag[kind]) return;
        drag[kind] = false;
        bar.classList.remove('dragging');
        updateProgressUI();
      };
      bar.addEventListener('pointerdown', start);
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', end);
      bar.addEventListener('pointercancel', end);
      bar.addEventListener('lostpointercapture', end);
      bar.addEventListener('keydown', (e) => {
        const inc = e.shiftKey ? 0.1 : 0.05;
        let ratio = null;
        if (kind === 'volume') {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') ratio = state.player.volume + inc;
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') ratio = state.player.volume - inc;
        } else {
          const dur = currentTrack().duration;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') ratio = (state.player.progress + Math.max(5, dur * inc)) / dur;
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') ratio = (state.player.progress - Math.max(5, dur * inc)) / dur;
        }
        if (e.key === 'Home') ratio = 0;
        if (e.key === 'End') ratio = 1;
        if (ratio !== null) { e.preventDefault(); e.stopPropagation(); apply(ratio); }
      });
    });
  };

  /* ------------------------------------------------------------------ */
  /* Playback clock (demo transport — no audio stream is fetched)        */
  /* ------------------------------------------------------------------ */

  let lastTick = performance.now();
  const startClock = () => {
    window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min((now - lastTick) / 1000, 0.6);
      lastTick = now;
      const p = state.player;
      if (!p.playing) return;
      const track = currentTrack();
      p.progress = Math.min(track.duration, p.progress + dt);
      if (p.progress >= track.duration) {
        if (p.repeat === 'one') {
          p.progress = 0;
          updateProgressUI();
          syncPlayUI();
        } else {
          nextTrack(true);
        }
      } else {
        updateProgressUI();
      }
    }, 250);
  };

  /* ------------------------------------------------------------------ */
  /* Routing                                                             */
  /* ------------------------------------------------------------------ */

  const renderRoute = (opts = {}) => {
    const route = validRoute(state.route) ? state.route : 'home';
    state.route = route;
    const page = $('#page');
    const content = $('#content');
    const scrollTop = content.scrollTop;

    page.innerHTML = buildView(route);
    page.style.animation = 'none';
    void page.offsetWidth;
    page.style.animation = '';

    const info = routeInfo(route);
    $('#topbarTitle').textContent = info.title;
    $('#topbarContext').textContent = info.context;
    $$('.nav-item').forEach((item) => {
      const active = item.dataset.nav === info.nav;
      item.classList.toggle('active', active);
      if (active) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current');
    });
    syncSidePlaylists();

    const back = $('#backBtn');
    const forward = $('#forwardBtn');
    back.disabled = state.histIndex <= 0;
    forward.disabled = state.histIndex >= state.history.length - 1;

    const searchInput = $('#globalSearch');
    if (searchInput && document.activeElement !== searchInput) searchInput.value = state.query;

    if (opts.keepScroll) content.scrollTop = scrollTop;
    else content.scrollTop = 0;

    updateDocTitle();
    syncSettingsUI();
    window.requestAnimationFrame(() => {
      $$('.hscroll', page).forEach(syncScrollButtons);
      if (opts.focusSearch) {
        const target = window.matchMedia('(max-width: 820px)').matches ? $('#mobileSearchInput') : $('#globalSearch');
        if (target) { target.focus(); if (target.setSelectionRange) target.setSelectionRange(target.value.length, target.value.length); }
      }
    });
  };

  const leaveSearchReset = (target) => {
    if (target !== 'search' && (state.query || state.genre !== 'all')) {
      state.query = '';
      state.genre = 'all';
      const topInput = $('#globalSearch');
      if (topInput) topInput.value = '';
    }
  };

  const navigate = (route, opts = {}) => {
    const target = validRoute(route) ? route : 'home';
    if (opts.fromHistory) {
      state.route = target;
    } else {
      const current = state.history[state.histIndex];
      if (current !== target) {
        state.history = state.history.slice(0, state.histIndex + 1);
        state.history.push(target);
        state.histIndex = state.history.length - 1;
      }
      state.route = target;
    }
    leaveSearchReset(target);
    renderRoute({ keepScroll: false, focusSearch: !!opts.focusSearch });
  };

  const goBack = () => {
    if (state.histIndex <= 0) return;
    state.histIndex -= 1;
    state.route = state.history[state.histIndex];
    leaveSearchReset(state.route);
    renderRoute();
  };

  const goForward = () => {
    if (state.histIndex >= state.history.length - 1) return;
    state.histIndex += 1;
    state.route = state.history[state.histIndex];
    leaveSearchReset(state.route);
    renderRoute();
  };

  /* ------------------------------------------------------------------ */
  /* Shared markup helpers                                               */
  /* ------------------------------------------------------------------ */

  const mediaCard = ({ kind, id, title, sub, art, artKey, round = false, playId, context, desc = '', className = '' }) => {
    const src = art || ART[artKey];
    const ctx = context || `${kind}:${id}`;
    return `<article class="media-card ${className}" role="button" tabindex="0" data-open="${kind}:${id}" aria-label="Open ${esc(title)}">
      <div class="art-frame ${round ? 'round' : ''}">
        <img src="${src}" alt="${esc(title)} cover" loading="lazy" draggable="false">
        <button class="art-play" type="button" data-play="${playId}" data-context="${ctx}" aria-label="Play ${esc(title)}">${ico('play')}</button>
      </div>
      <div class="card-text">
        <h3 class="card-title">${esc(title)}</h3>
        <p class="card-sub">${esc(sub)}</p>
        ${desc ? `<p class="card-desc">${esc(desc)}</p>` : ''}
      </div>
    </article>`;
  };

  const playlistCard = (p, opts = {}) => mediaCard({
    kind: 'playlist', id: p.id, title: p.title, sub: p.subtitle, artKey: p.art,
    playId: p.trackIds[0], context: `playlist:${p.id}`, desc: opts.desc ? p.description : '', className: opts.className || ''
  });

  const albumCard = (a) => mediaCard({
    kind: 'album', id: a.id, title: a.title, sub: a.artist, artKey: a.art,
    playId: a.trackIds[0], context: `album:${a.id}`
  });

  const artistCard = (a) => mediaCard({
    kind: 'artist', id: a.id, title: a.name, sub: 'Artist', artKey: a.art, round: true,
    playId: (byArtist(a.id)[0] || TRACKS[0]).id, context: `artist:${a.id}`
  });

  const shelf = ({ title, desc, items, attrs = '' }) => `<section class="section" ${attrs}>
    <div class="section-head">
      <div><h2 class="section-title">${title}</h2>${desc ? `<p class="section-desc">${desc}</p>` : ''}</div>
      <div class="section-tools">
        <button class="scroll-btn" type="button" data-scroll="prev" aria-label="Scroll ${esc(title)} backward" disabled>${ico('chevron-left')}</button>
        <button class="scroll-btn" type="button" data-scroll="next" aria-label="Scroll ${esc(title)} forward">${ico('chevron-right')}</button>
      </div>
    </div>
    <div class="hscroll" tabindex="-1">${items}</div>
  </section>`;

  const syncScrollButtons = (row) => {
    if (!row || !row.parentElement) return;
    const prev = row.parentElement.querySelector('[data-scroll="prev"]');
    const next = row.parentElement.querySelector('[data-scroll="next"]');
    const max = row.scrollWidth - row.clientWidth;
    if (prev) prev.disabled = row.scrollLeft <= 2;
    if (next) next.disabled = row.scrollLeft >= max - 2 || max <= 2;
  };

  const trackRow = (track, { index, context }) => {
    const p = state.player;
    const isCurrent = p.trackId === track.id;
    const isPlaying = isCurrent && p.playing;
    const liked = state.liked.has(track.id);
    const actionLabel = isPlaying ? 'Pause' : 'Play';
    return `<div class="track-row ${isCurrent ? 'current' : ''} ${isPlaying ? 'is-playing' : ''}" data-track-id="${track.id}" data-context="${context}">
      <div class="track-num">
        <span class="num">${pad2(index + 1)}</span>
        <span class="track-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <button class="play-hover" type="button" data-play="${track.id}" data-context="${context}" aria-label="${actionLabel} ${esc(track.title)}">${ico(isPlaying ? 'pause' : 'play')}</button>
      </div>
      <div class="track-main">
        <img class="track-art" src="${ART[track.art]}" alt="" loading="lazy" draggable="false">
        <div class="track-text">
          <button class="track-title-btn" type="button" data-play="${track.id}" data-context="${context}">${esc(track.title)}</button>
          <button class="track-artist-btn" type="button" data-open="artist:${track.artistId}">${esc(track.artist)}</button>
        </div>
      </div>
      <button class="track-album" type="button" data-open="album:${track.albumId}">${esc(track.album)}</button>
      <div class="track-like">
        <button class="like-btn ${liked ? 'is-liked' : ''}" type="button" data-like="${track.id}" aria-pressed="${liked}" aria-label="${liked ? 'Remove' : 'Add'} ${esc(track.title)} ${liked ? 'from' : 'to'} Liked Songs">${ico('heart')}</button>
      </div>
      <span class="track-dur">${fmtTime(track.duration)}</span>
    </div>`;
  };

  const trackList = (ids, context) => {
    const list = ids.map((id) => TRACK_MAP[id]).filter(Boolean);
    if (!list.length) return '';
    return `<div class="track-list">
      <div class="track-head">
        <span class="th-num">#</span><span>Title</span><span class="th-album">Album</span>
        <span class="th-like">${ico('heart')}</span><span class="th-dur">${ico('clock')}</span>
      </div>
      ${list.map((track, index) => trackRow(track, { index, context })).join('')}
    </div>`;
  };

  const sidebarPlaylistMarkup = () => PLAYLISTS.map((p) => `<button class="side-playlist" type="button" data-open="playlist:${p.id}" data-side-playlist="${p.id}">
      <img src="${ART[p.art]}" alt="" loading="lazy" draggable="false">
      <span class="sp-meta"><span class="sp-title">${esc(p.title)}</span><span class="sp-sub">${esc(p.curator === 'You' ? 'By you' : 'By Aurora')}</span></span>
    </button>`).join('');

  const syncSidePlaylists = () => {
    const activeId = state.route.startsWith('playlist:') ? state.route.split(':')[1] : '';
    $$('[data-side-playlist]').forEach((btn) => btn.classList.toggle('active', btn.dataset.sidePlaylist === activeId));
  };
