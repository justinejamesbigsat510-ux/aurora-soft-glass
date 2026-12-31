/* Aurora — view builders. Runs inside the same closure as app-1-core.js. */

  const GENRE_ALIASES = {
    all: [],
    night: ['night'],
    focus: ['focus', 'electronic'],
    warm: ['warm', 'indie'],
    dream: ['dream', 'ambient'],
    ambient: ['ambient', 'dream'],
    indie: ['indie', 'warm']
  };

  const buildView = (route) => {
    if (route === 'home') return buildHome();
    if (route === 'search') return buildSearch();
    if (route === 'library') return buildLibrary();
    if (route === 'liked') return buildLiked();
    if (route === 'settings') return buildSettings();
    const [kind, id] = route.split(':');
    if (kind === 'playlist') return buildPlaylist(id);
    if (kind === 'album') return buildAlbum(id);
    if (kind === 'artist') return buildArtist(id);
    return buildHome();
  };

  /* ------------------------------------------------------------------ */
  /* Home                                                                */
  /* ------------------------------------------------------------------ */

  const heroHTML = () => {
    const p = PLAYLIST_MAP['blue-hour'];
    const pal = PALETTES[p.art];
    const ghost = PLAYLISTS.find((item) => item.id === 'soft-landing');
    return `<section class="hero" style="--hero-glow:${rgba(pal.glow[0], 0.4)}" aria-labelledby="heroTitle">
      <div class="hero-copy">
        <span class="hero-kicker">The Evening Edit</span>
        <h2 id="heroTitle">Blue Hour</h2>
        <p class="hero-desc">${esc(p.description)}</p>
        <div class="hero-meta">
          <span>${p.trackIds.length} songs</span><span class="dot"></span>
          <span>${fmtLong(totalDuration(p.trackIds))}</span><span class="dot"></span>
          <span>Curated by ${esc(p.curator)}</span>
        </div>
        <div class="hero-actions">
          <button class="btn btn-primary" type="button" data-play="${p.trackIds[0]}" data-context="playlist:${p.id}">${ico('play')} Play mix</button>
          <button class="btn btn-ghost" type="button" data-open="playlist:${p.id}">View playlist ${ico('arrow-right')}</button>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="hero-cover-ghost"><img src="${ART[ghost.art]}" alt=""></div>
        <div class="hero-cover"><img src="${ART[p.art]}" alt=""></div>
      </div>
    </section>`;
  };

  const buildHome = () => {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const sub = hour < 12
      ? 'Start slow. These are the songs that fit the light right now.'
      : hour < 18
        ? 'A soft landing for the middle of the day, picked from what you love.'
        : 'Settling into the evening with the records you keep coming back to.';
    const dateLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date());

    const quick = PLAYLISTS.filter((p) => p.id !== 'blue-hour').slice(0, 6).map((p) => `
      <article class="quick-card" role="button" tabindex="0" data-open="playlist:${p.id}" aria-label="Open ${esc(p.title)}">
        <img src="${ART[p.art]}" alt="" loading="lazy" draggable="false">
        <div class="quick-meta"><span class="quick-title">${esc(p.title)}</span><span class="quick-sub">${esc(p.curator === 'You' ? 'Made by you' : 'Curated by Aurora')}</span></div>
        <button class="quick-play" type="button" data-play="${p.trackIds[0]}" data-context="playlist:${p.id}" aria-label="Play ${esc(p.title)}">${ico('play')}</button>
      </article>`).join('');

    const recent = TRACKS.slice(0, 8).map((t) => mediaCard({
      kind: 'album', id: t.albumId, title: t.title, sub: t.artist, artKey: t.art, playId: t.id, context: 'row:recent'
    })).join('');

    const featuredIds = ['late-night-focus', 'soft-landing', 'sunday-drift', 'amber-hours'];
    const featured = featuredIds.map((id) => playlistCard(PLAYLIST_MAP[id], { desc: true })).join('');

    const albums = ALBUMS.map(albumCard).join('');
    const artists = ARTISTS.map(artistCard).join('');

    const newIds = TRACKS.slice(-5).reverse().map((t) => t.id);

    return `
      <div class="home-head">
        <div>
          <span class="eyebrow">${ico('sparkles', 'spark')} Your listening room</span>
          <h1 class="home-title">${greeting}, Mika.</h1>
          <p class="home-sub">${sub}</p>
        </div>
        <div class="today">${ico('calendar')} ${esc(dateLabel)}</div>
      </div>

      ${heroHTML()}

      <section class="section" aria-labelledby="quickTitle">
        <div class="section-head">
          <div><h2 class="section-title" id="quickTitle">Jump back in</h2><p class="section-desc">The mixes and moods you reach for most.</p></div>
        </div>
        <div class="quick-grid">${quick}</div>
      </section>

      ${shelf({ title: 'Recently played', desc: 'Pick up exactly where you left off.', items: recent })}

      <section class="section" aria-labelledby="madeTitle">
        <div class="section-head">
          <div><h2 class="section-title" id="madeTitle">Made for Mika</h2><p class="section-desc">Four playlists shaped around your week.</p></div>
          <div class="section-tools"><button class="text-link" type="button" data-route="library">See all ${ico('arrow-right')}</button></div>
        </div>
        <div class="feature-grid">${featured}</div>
      </section>

      ${shelf({ title: 'Recommended albums', desc: 'Records that sit comfortably next to what you already love.', items: albums })}

      ${shelf({ title: 'Favorite artists', desc: 'The voices and producers defining your sound.', items: artists })}

      <section class="section" aria-labelledby="newTitle">
        <div class="section-head">
          <div><h2 class="section-title" id="newTitle">Recently added</h2><p class="section-desc">Fresh arrivals in your library this week.</p></div>
        </div>
        ${trackList(newIds, 'row:new')}
        <div class="additions-foot"><button class="btn btn-ghost btn-sm" type="button" data-route="library">Browse your library ${ico('arrow-right')}</button></div>
      </section>`;
  };

  /* ------------------------------------------------------------------ */
  /* Search                                                              */
  /* ------------------------------------------------------------------ */

  const buildSearch = () => `
    <div class="search-page">
      <div class="search-top">
        <div>
          <span class="eyebrow">${ico('search')} Explore</span>
          <h1 class="page-title">Find your next favorite.</h1>
          <p class="page-sub">Search across songs, albums, artists and playlists — or start with a mood.</p>
        </div>
      </div>
      <form class="mobile-search" id="mobileSearchForm" role="search">
        ${ico('search')}
        <input id="mobileSearchInput" type="search" placeholder="Search songs, artists, playlists" aria-label="Search Aurora" autocomplete="off" spellcheck="false" value="${esc(state.query)}">
      </form>
      <div id="searchBody">${searchBodyHTML()}</div>
    </div>`;

  const filterSearch = () => {
    const q = state.query.trim().toLowerCase();
    const aliases = GENRE_ALIASES[state.genre] || [];
    const has = (value) => !q || String(value || '').toLowerCase().includes(q);
    const anyField = (fields) => fields.some(has);
    const inGenre = (mood) => state.genre === 'all' || aliases.includes(mood);

    const tracks = TRACKS.filter((t) => {
      const artist = ARTIST_MAP[t.artistId];
      const genreOk = state.genre === 'all' || aliases.includes(t.tag) || aliases.includes(artist.mood);
      return genreOk && anyField([t.title, t.artist, t.album, t.tag]);
    });
    const playlists = PLAYLISTS.filter((p) => inGenre(p.mood) && anyField([p.title, p.subtitle, p.description, p.curator]));
    const albums = ALBUMS.filter((a) => inGenre(a.mood) && anyField([a.title, a.artist, a.editorial]));
    const artists = ARTISTS.filter((a) => inGenre(a.mood) && anyField([a.name, a.bio]));
    return { tracks, playlists, albums, artists };
  };

  const searchTrackIds = () => filterSearch().tracks.map((t) => t.id);

  const searchChipsHTML = () => {
    const chips = [{ id: 'all', title: 'Everything' }].concat(GENRES);
    return `<div class="chip-row" role="group" aria-label="Filter by mood">
      ${chips.map((g) => `<button class="chip ${state.genre === g.id ? 'active' : ''}" type="button" data-search-genre="${g.id}" aria-pressed="${state.genre === g.id}">${esc(g.title)}</button>`).join('')}
    </div>`;
  };

  const searchBodyHTML = () => {
    const q = state.query.trim();
    if (!q && state.genre === 'all') {
      return `${searchChipsHTML()}
        <div class="results-meta"><span><strong>Browse</strong> by mood</span><span>${GENRES.length} collections</span></div>
        <div class="genre-grid">
          ${GENRES.map((g) => `<button class="genre-card" type="button" data-genre="${g.id}" style="--g1:${g.colors[0]};--g2:${g.colors[1]};--g3:${g.colors[2]}" aria-label="Explore ${esc(g.title)} — ${esc(g.sub)}">
            <span class="g-arrow">${ico('arrow-up-right')}</span>
            <span class="g-sub">${esc(g.sub)}</span>
            <span class="g-title">${esc(g.title)}</span>
          </button>`).join('')}
        </div>`;
    }

    const { tracks, playlists, albums, artists } = filterSearch();
    const total = tracks.length + playlists.length + albums.length + artists.length;
    const genreLabel = state.genre === 'all' ? '' : (GENRES.find((g) => g.id === state.genre) || {}).title || '';
    const summary = `${total} ${total === 1 ? 'result' : 'results'}${q ? ` for “${esc(q)}”` : ''}${genreLabel ? ` in ${esc(genreLabel)}` : ''}`;
    const clearButton = (q || state.genre !== 'all') ? `<button class="text-link" type="button" data-action="clear-search">Clear all ${ico('x')}</button>` : '';

    let html = `${searchChipsHTML()}
      <div class="results-meta"><span><strong>${total}</strong> ${summary.replace(/^\d+\s/, '')}</span>${clearButton}</div>`;

    if (!total) {
      html += `<div class="empty-state">
        <span class="empty-icon">${ico('search')}</span>
        <h3>Nothing matched that search</h3>
        <p>Try a different title, artist or mood. Or clear the filters and wander through everything.</p>
        <button class="btn btn-primary btn-sm" type="button" data-action="clear-search">Clear search</button>
      </div>`;
      return html;
    }

    if (tracks.length) {
      html += `<section class="section" style="margin-top:20px">
        <div class="section-head"><div><h2 class="section-title">Songs</h2><p class="section-desc">${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'} matching your search.</p></div></div>
        ${trackList(tracks.map((t) => t.id), 'search:results')}
      </section>`;
    }
    if (playlists.length) html += shelf({ title: 'Playlists', items: playlists.map((p) => playlistCard(p)).join('') });
    if (albums.length) html += shelf({ title: 'Albums', items: albums.map(albumCard).join('') });
    if (artists.length) html += shelf({ title: 'Artists', items: artists.map(artistCard).join('') });
    return html;
  };

  const refreshSearchBody = () => {
    const root = $('#searchBody');
    if (!root) return;
    root.innerHTML = searchBodyHTML();
    window.requestAnimationFrame(() => $$('.hscroll', root).forEach(syncScrollButtons));
  };

  const syncSearchInputs = () => {
    ['#globalSearch', '#mobileSearchInput'].forEach((sel) => {
      const input = $(sel);
      if (input && input.value !== state.query) input.value = state.query;
    });
  };

  /* ------------------------------------------------------------------ */
  /* Library                                                             */
  /* ------------------------------------------------------------------ */

  const buildLibrary = () => {
    const tabs = [
      { id: 'all', label: 'Everything', count: PLAYLISTS.length + ALBUMS.length + ARTISTS.length },
      { id: 'playlists', label: 'Playlists', count: PLAYLISTS.length },
      { id: 'albums', label: 'Albums', count: ALBUMS.length },
      { id: 'artists', label: 'Artists', count: ARTISTS.length }
    ];
    const tab = state.libraryTab || 'all';
    const section = (title, sub, items) => `<section class="library-section">
      <div class="section-head"><div><h2 class="section-title">${title}</h2><p class="section-desc">${sub}</p></div></div>
      <div class="library-grid">${items}</div>
    </section>`;
    let body = '';
    if (tab === 'all' || tab === 'playlists') body += section('Playlists', 'Sets you made and sets we made for you.', PLAYLISTS.map((p) => playlistCard(p)).join(''));
    if (tab === 'all' || tab === 'albums') body += section('Albums', 'Records saved in full.', ALBUMS.map(albumCard).join(''));
    if (tab === 'all' || tab === 'artists') body += section('Artists', 'The people behind the sound.', ARTISTS.map(artistCard).join(''));

    return `<div class="library-page">
      <div class="library-top">
        <div>
          <span class="eyebrow">${ico('library')} Your collection</span>
          <h1 class="page-title">Your Library</h1>
          <p class="page-sub">Every playlist, album and artist you’ve kept close — arranged to stay out of the way.</p>
        </div>
        <div class="today">${ico('disc')} ${PLAYLISTS.length} playlists · ${ALBUMS.length} albums</div>
      </div>
      <div class="chip-row library-filters" role="tablist" aria-label="Library filters">
        ${tabs.map((t) => `<button class="chip ${tab === t.id ? 'active' : ''}" type="button" role="tab" aria-selected="${tab === t.id}" data-lib-tab="${t.id}">${t.label} <span style="opacity:.55">${t.count}</span></button>`).join('')}
      </div>
      ${body}
    </div>`;
  };

  /* ------------------------------------------------------------------ */
  /* Liked songs                                                         */
  /* ------------------------------------------------------------------ */

  const buildLiked = () => {
    const ids = TRACKS.filter((t) => state.liked.has(t.id)).map((t) => t.id);
    const total = sumDuration(ids);
    return `<div class="display-page">
      <header class="display-head">
        <div class="liked-art" aria-hidden="true">${ico('heart')}</div>
        <div class="display-copy">
          <span class="display-kicker">Collection</span>
          <h1 class="display-title">Liked Songs</h1>
          <p class="display-desc">The songs you keep close. A living record of what stayed with you.</p>
          <div class="display-meta">
            <strong>Mika Rossi</strong><span class="dot"></span>
            <span>${ids.length} ${ids.length === 1 ? 'song' : 'songs'}</span><span class="dot"></span>
            <span>${fmtLong(total)}</span>
          </div>
          ${ids.length ? `<div class="display-actions">
            <button class="btn btn-primary" type="button" data-play="${ids[0]}" data-context="liked">${ico('play')} Play</button>
            <button class="btn btn-ghost" type="button" data-action="shuffle-play" data-context="liked">${ico('shuffle')} Shuffle</button>
          </div>` : ''}
        </div>
      </header>
      ${ids.length
        ? `<div class="track-section">${trackList(ids, 'liked')}</div>`
        : `<div class="empty-state">
            <span class="empty-icon">${ico('heart')}</span>
            <h3>Your liked songs will live here</h3>
            <p>Tap the heart on any track and it will find a home in this collection.</p>
            <button class="btn btn-primary btn-sm" type="button" data-route="search">Find music ${ico('arrow-right')}</button>
          </div>`}
    </div>`;
  };

  /* ------------------------------------------------------------------ */
  /* Playlist / album / artist                                           */
  /* ------------------------------------------------------------------ */

  const displayPage = ({ art, round = false, kicker, title, desc, meta, actions, content, extra = '' }) => `
    <div class="display-page">
      <header class="display-head">
        <div class="display-art ${round ? 'round' : ''}"><img src="${ART[art]}" alt="${esc(title)} artwork"></div>
        <div class="display-copy">
          <span class="display-kicker">${kicker}</span>
          <h1 class="display-title">${esc(title)}</h1>
          ${desc ? `<p class="display-desc">${esc(desc)}</p>` : ''}
          <div class="display-meta">${meta}</div>
          ${actions ? `<div class="display-actions">${actions}</div>` : ''}
        </div>
      </header>
      ${content}
      ${extra}
    </div>`;

  const buildPlaylist = (id) => {
    const p = PLAYLIST_MAP[id];
    if (!p) return buildHome();
    const total = sumDuration(p.trackIds);
    const moreIds = PLAYLISTS.filter((x) => x.id !== p.id).slice(0, 6);
    const extra = shelf({ title: 'More like this', desc: 'Close in feeling, different in colour.', items: moreIds.map((x) => playlistCard(x)).join('') });
    return displayPage({
      art: p.art,
      kicker: 'Playlist',
      title: p.title,
      desc: p.description,
      meta: `<strong>${esc(p.curator)}</strong><span class="dot"></span><span>${p.trackIds.length} songs</span><span class="dot"></span><span>${fmtLong(total)}</span>`,
      actions: `<button class="btn btn-primary" type="button" data-play="${p.trackIds[0]}" data-context="playlist:${p.id}">${ico('play')} Play</button>
        <button class="btn btn-ghost" type="button" data-action="shuffle-play" data-context="playlist:${p.id}">${ico('shuffle')} Shuffle</button>`,
      content: `<div class="track-section">${trackList(p.trackIds, `playlist:${p.id}`)}</div>`,
      extra
    });
  };

  const buildAlbum = (id) => {
    const a = ALBUM_MAP[id];
    if (!a) return buildHome();
    const total = sumDuration(a.trackIds);
    const more = ALBUMS.filter((x) => x.id !== a.id).slice(0, 5);
    const extra = shelf({ title: 'You might also like', desc: 'Records that share a mood with this one.', items: more.map(albumCard).join('') });
    return displayPage({
      art: a.art,
      kicker: `Album · ${a.year}`,
      title: a.title,
      desc: a.editorial,
      meta: `<button class="meta-link" type="button" data-open="artist:${a.artistId}">${esc(a.artist)}</button><span class="dot"></span><span>${a.trackIds.length} songs</span><span class="dot"></span><span>${fmtLong(total)}</span>`,
      actions: `<button class="btn btn-primary" type="button" data-play="${a.trackIds[0]}" data-context="album:${a.id}">${ico('play')} Play</button>
        <button class="btn btn-ghost" type="button" data-action="shuffle-play" data-context="album:${a.id}">${ico('shuffle')} Shuffle</button>`,
      content: `<div class="track-section">${trackList(a.trackIds, `album:${a.id}`)}</div>`,
      extra
    });
  };

  const buildArtist = (id) => {
    const artist = ARTIST_MAP[id];
    if (!artist) return buildHome();
    const tracks = byArtist(id);
    const relatedPlaylists = PLAYLISTS.filter((p) => p.trackIds.some((tid) => TRACK_MAP[tid] && TRACK_MAP[tid].artistId === id));
    const fans = ARTISTS.filter((x) => x.id !== id).slice(0, 5);
    const popular = `<section class="section track-section" style="margin-top:0">
      <div class="section-head"><div><h2 class="section-title">Popular</h2><p class="section-desc">The tracks people come back to most.</p></div></div>
      ${trackList(tracks.map((t) => t.id), `artist:${artist.id}`)}
    </section>`;
    const extra = `${relatedPlaylists.length ? shelf({ title: `Featuring ${esc(artist.name)}`, desc: 'Playlists where this sound fits right in.', items: relatedPlaylists.map((p) => playlistCard(p)).join('') }) : ''}
      ${shelf({ title: 'Fans also like', desc: 'Artists who live in a similar part of the night.', items: fans.map(artistCard).join('') })}`;
    return displayPage({
      art: artist.art,
      round: true,
      kicker: `Artist <span class="verified">${ico('badge')} Verified</span>`,
      title: artist.name,
      desc: artist.bio,
      meta: `<strong>${artist.listeners}</strong><span>monthly listeners</span><span class="dot"></span><span>${tracks.length} songs in your library</span>`,
      actions: `<button class="btn btn-primary" type="button" data-play="${tracks[0].id}" data-context="artist:${artist.id}">${ico('play')} Play</button>
        <button class="btn btn-ghost" type="button" data-action="shuffle-play" data-context="artist:${artist.id}">${ico('shuffle')} Shuffle</button>`,
      content: popular,
      extra
    });
  };

  /* ------------------------------------------------------------------ */
  /* Settings                                                            */
  /* ------------------------------------------------------------------ */

  const settingRow = (title, desc, control) => `<div class="setting-row">
    <div class="setting-copy"><h3>${title}</h3><p>${desc}</p></div>
    <div class="setting-control">${control}</div>
  </div>`;

  const switchControl = (key, label) => `<button class="switch" type="button" role="switch" data-setting-toggle="${key}" aria-checked="${!!state.settings[key]}" aria-label="${esc(label)}"></button>`;

  const segmentedControl = (key, options, label) => `<div class="segmented" role="group" aria-label="${esc(label)}">
    ${options.map((opt) => {
      const value = typeof opt === 'string' ? opt : opt.value;
      const text = typeof opt === 'string' ? opt : opt.label;
      const active = state.settings[key] === value;
      return `<button type="button" class="${active ? 'active' : ''}" data-setting-segment="${key}" data-value="${esc(value)}" aria-pressed="${active}">${esc(text)}</button>`;
    }).join('')}
  </div>`;

  const buildSettings = () => `
    <div class="settings-page">
      <div class="settings-head">
        <span class="avatar settings-avatar" aria-hidden="true">M</span>
        <div>
          <span class="eyebrow">Account</span>
          <h1 class="page-title" style="margin-top:6px">Settings</h1>
          <p class="page-sub" style="margin-top:7px">Fine-tune how Aurora looks, sounds and feels.</p>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-title">Playback & appearance</div>
        ${settingRow('Ambient atmosphere', 'Let artwork tint the blurred light and atmosphere behind the interface.', switchControl('ambient', 'Ambient atmosphere'))}
        ${settingRow('Reduce motion', 'Minimise drifting light, transitions and page movement. Your system preference is always respected.', switchControl('reduceMotion', 'Reduce motion'))}
        ${settingRow('Crossfade', 'Blend the end of one track into the beginning of the next.', segmentedControl('crossfade', ['Off', '4s', '8s'], 'Crossfade'))}
      </div>

      <div class="settings-group">
        <div class="settings-group-title">Audio</div>
        ${settingRow('Streaming quality', 'Lossless is used whenever the connected source supports it. Demo playback is simulated.', segmentedControl('quality', ['Automatic', 'High', 'Lossless'], 'Streaming quality'))}
        ${settingRow('Spatial audio', 'A wider, room-like mix on headphones that support it.', '<span class="badge accent">Always on</span>')}
      </div>

      <div class="settings-group">
        <div class="settings-group-title">Spotify connection</div>
        <div class="setting-row">
          <div class="account-row">
            <span class="avatar" aria-hidden="true">M</span>
            <div class="a-copy">
              <div class="a-name">Mika Rossi <span class="badge">Demo library</span></div>
              <div class="a-mail">mika@aurora.demo · Spotify Web API not connected</div>
            </div>
            <button class="btn btn-ghost btn-sm" type="button" data-action="spotify-info">${ico('link')} Connect Spotify</button>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-title">About</div>
        <div class="setting-row">
          <div class="about-row" style="width:100%">
            <div class="brand">
              <span class="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M12 3.2c2.3 3.2 2.3 5.8 0 8.8-2.3-3-2.3-5.6 0-8.8Z" fill="#eef1ff"/>
                  <path d="M4.6 7.4c3.8.4 5.8 2.1 7.4 5.2-3.8-.4-5.8-2.1-7.4-5.2Z" fill="#a9bbff" opacity=".78"/>
                  <path d="M19.4 7.4c-3.8.4-5.8 2.1-7.4 5.2 3.8-.4 5.8-2.1 7.4-5.2Z" fill="#a9bbff" opacity=".78"/>
                  <path d="M5.2 16.8c2.1-1.5 4.3-1.7 6.8-.6 2.5-1.1 4.7-.9 6.8.6-2.2 2-4.5 3-6.8 3s-4.6-1-6.8-3Z" fill="#a9bbff" opacity=".6"/>
                </svg>
              </span>
              <span class="brand-copy"><span class="wordmark">Aurora</span><span class="brand-sub">Soft Glass Edition · 2.0</span></span>
            </div>
            <div class="about-meta">Designed for quiet listening. No API keys or secrets are stored in this frontend.</div>
          </div>
        </div>
      </div>
    </div>`;
