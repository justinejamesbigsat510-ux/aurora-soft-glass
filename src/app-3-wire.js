/* Aurora — event wiring and boot. Still inside the app closure. */

  /* ------------------------------------------------------------------ */
  /* Action handlers                                                     */
  /* ------------------------------------------------------------------ */

  const shufflePlay = (ctx) => {
    const ids = resolveContext(ctx).ids;
    if (!ids.length) return;
    const p = state.player;
    p.shuffle = true;
    let index = Math.floor(Math.random() * ids.length);
    if (ids.length > 1 && ids[index] === p.trackId) index = (index + 1) % ids.length;
    playTrack(ids[index], ctx, { autoplay: true });
    toast('Shuffling this collection', 'shuffle');
  };

  const clearSearch = () => {
    state.query = '';
    state.genre = 'all';
    syncSearchInputs();
    if (state.route === 'search') {
      refreshSearchBody();
      const content = $('#content');
      if (content) content.scrollTop = 0;
      focusSearch();
    } else {
      navigate('search', { focusSearch: true });
    }
  };

  const handleAction = (el) => {
    const action = el.dataset.action;
    const p = state.player;
    switch (action) {
      case 'toggle-play': togglePlay(); break;
      case 'next': nextTrack(false); break;
      case 'prev': prevTrack(); break;
      case 'shuffle': toggleShuffle(); break;
      case 'repeat': cycleRepeat(); break;
      case 'like': toggleLike(p.trackId, el); break;
      case 'expand': setExpanded(true); break;
      case 'collapse': setExpanded(false); break;
      case 'lyrics':
        p.lyricsOn = !p.lyricsOn;
        syncExpandedChrome();
        if (p.lyricsOn) updateProgressUI(true);
        break;
      case 'queue':
        p.queueOpen = !p.queueOpen;
        syncExpandedChrome();
        break;
      case 'queue-play':
        jumpToQueueIndex(Number(el.dataset.index), true);
        break;
      case 'spotify-info': openSpotifyModal(); break;
      case 'shuffle-play': shufflePlay(el.dataset.context || 'all'); break;
      case 'clear-search': clearSearch(); break;
      default: break;
    }
  };

  const settingNames = { ambient: 'Ambient atmosphere', reduceMotion: 'Reduce motion' };

  const toggleSetting = (key) => {
    if (!(key in state.settings)) return;
    state.settings[key] = !state.settings[key];
    applySettings();
    syncSettingsUI();
    persist();
    toast(`${settingNames[key] || key} ${state.settings[key] ? 'on' : 'off'}`, key === 'ambient' ? 'sparkles' : 'settings');
  };

  const setSegment = (key, value) => {
    if (!(key in state.settings) || state.settings[key] === value) return;
    state.settings[key] = value;
    syncSettingsUI();
    persist();
    const niceKey = key === 'quality' ? 'Streaming quality' : 'Crossfade';
    toast(`${niceKey} set to ${value}`, key === 'quality' ? 'audio-lines' : 'sliders');
  };

  /* ------------------------------------------------------------------ */
  /* Focus helpers                                                       */
  /* ------------------------------------------------------------------ */

  const focusableIn = (root) => $$('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
    .filter((el) => el.getClientRects().length > 0 && window.getComputedStyle(el).visibility !== 'hidden');

  const trapFocus = (event, root) => {
    const items = focusableIn(root);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !root.contains(active)) { event.preventDefault(); last.focus(); }
    } else if (active === last || !root.contains(active)) {
      event.preventDefault(); first.focus();
    }
  };

  const focusSearch = () => {
    if (state.player.expanded) return;
    const topInput = $('#globalSearch');
    const mobile = window.matchMedia('(max-width: 820px)').matches;
    if (mobile) {
      if (state.route !== 'search') {
        navigate('search', { focusSearch: true });
      } else {
        const input = $('#mobileSearchInput');
        if (input) { input.focus(); if (input.select) input.select(); }
      }
    } else if (topInput) {
      topInput.focus();
      if (topInput.select) topInput.select();
    }
  };

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */

  const bindEvents = () => {
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const modalCloseEl = target.closest('[data-modal-close]');
      if (modalCloseEl) { closeModal(); return; }

      const routeEl = target.closest('[data-route]');
      if (routeEl) { navigate(routeEl.dataset.route); return; }

      const actionEl = target.closest('[data-action]');
      if (actionEl) { event.preventDefault(); handleAction(actionEl); return; }

      const scrollEl = target.closest('[data-scroll]');
      if (scrollEl) {
        const row = scrollEl.closest('.section') ? scrollEl.closest('.section').querySelector('.hscroll') : null;
        if (row) {
          const direction = scrollEl.dataset.scroll === 'prev' ? -1 : 1;
          row.scrollBy({ left: direction * Math.max(260, row.clientWidth * 0.72), behavior: state.settings.reduceMotion ? 'auto' : 'smooth' });
        }
        return;
      }

      const libTabEl = target.closest('[data-lib-tab]');
      if (libTabEl) {
        state.libraryTab = libTabEl.dataset.libTab;
        renderRoute({ keepScroll: true, fromHistory: true });
        return;
      }

      // Play and like controls can live inside clickable cards, so resolve them first.
      const playEl = target.closest('[data-play]');
      if (playEl) {
        playFromContext(playEl.dataset.play, playEl.dataset.context || 'all');
        return;
      }

      const likeEl = target.closest('[data-like]');
      if (likeEl) { toggleLike(likeEl.dataset.like, likeEl); return; }

      const searchGenreEl = target.closest('[data-search-genre]');
      if (searchGenreEl) {
        state.genre = searchGenreEl.dataset.searchGenre;
        refreshSearchBody();
        return;
      }

      const genreEl = target.closest('[data-genre]');
      if (genreEl) {
        state.genre = genreEl.dataset.genre;
        state.query = '';
        syncSearchInputs();
        if (state.route === 'search') {
          refreshSearchBody();
          const content = $('#content');
          if (content) content.scrollTop = 0;
        } else {
          navigate('search');
        }
        return;
      }

      const toggleEl = target.closest('[data-setting-toggle]');
      if (toggleEl) { toggleSetting(toggleEl.dataset.settingToggle); return; }

      const segmentEl = target.closest('[data-setting-segment]');
      if (segmentEl) { setSegment(segmentEl.dataset.settingSegment, segmentEl.dataset.value); return; }

      const openEl = target.closest('[data-open]');
      if (openEl) { navigate(openEl.dataset.open); return; }
    });

    document.addEventListener('input', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (target.id !== 'globalSearch' && target.id !== 'mobileSearchInput') return;
      state.query = target.value;
      ['#globalSearch', '#mobileSearchInput'].forEach((sel) => {
        const input = $(sel);
        if (input && input !== target && input.value !== state.query) input.value = state.query;
      });
      if (state.route !== 'search') {
        navigate('search');
      } else {
        refreshSearchBody();
      }
    });

    document.addEventListener('submit', (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (form.id !== 'topbarSearch' && form.id !== 'mobileSearchForm') return;
      event.preventDefault();
      const input = form.querySelector('input');
      state.query = input ? input.value.trim() : state.query;
      syncSearchInputs();
      if (state.route !== 'search') navigate('search', { focusSearch: true });
      else refreshSearchBody();
    });

    document.addEventListener('keydown', (event) => {
      const target = event.target instanceof Element ? event.target : document.body;
      const modalOpen = $('#modalBackdrop').classList.contains('open');

      if (modalOpen) {
        if (event.key === 'Tab') trapFocus(event, $('.modal'));
        if (event.key === 'Escape') { event.preventDefault(); closeModal(); }
        return;
      }

      if (event.key === 'Tab' && state.player.expanded) {
        trapFocus(event, $('.exp-shell'));
        return;
      }

      if (event.key === 'Escape' && state.player.expanded) {
        event.preventDefault();
        if (state.player.queueOpen) { state.player.queueOpen = false; syncExpandedChrome(); }
        else setExpanded(false);
        return;
      }

      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable;

      if ((event.key === 'k' || event.key === 'K') && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        focusSearch();
        return;
      }

      if (event.key === '/' && !typing) {
        event.preventDefault();
        focusSearch();
        return;
      }

      const roleCard = target.closest('[role="button"][data-open]');
      if (roleCard && target === roleCard && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        navigate(roleCard.dataset.open);
        return;
      }

      if ((event.key === ' ' || event.code === 'Space') && !typing) {
        const interactive = target.closest('button, a, input, [role="button"], [role="slider"], [role="switch"]');
        if (!interactive) {
          event.preventDefault();
          togglePlay();
        }
        return;
      }

      if (event.altKey && !typing && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
        event.preventDefault();
        if (event.key === 'ArrowRight') nextTrack(false); else prevTrack();
      }
    });

    // Native scroll events do not bubble; capture them for shelf arrow states.
    document.addEventListener('scroll', (event) => {
      const target = event.target;
      if (target && target.classList && target.classList.contains('hscroll')) syncScrollButtons(target);
    }, true);

    $('#backBtn').addEventListener('click', goBack);
    $('#forwardBtn').addEventListener('click', goForward);
    $('#modalClose').addEventListener('click', closeModal);
    $('#modalBackdrop').addEventListener('mousedown', (event) => {
      if (event.target === event.currentTarget) closeModal();
    });

    const topSearchForm = $('#topbarSearch');
    if (topSearchForm) {
      topSearchForm.addEventListener('click', (event) => {
        const input = $('#globalSearch');
        if (input && event.target !== input) input.focus();
      });
    }

    let resizeFrame = 0;
    window.addEventListener('resize', () => {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(() => $$('.hscroll').forEach(syncScrollButtons));
    });
  };

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */

  const init = () => {
    applySettings();
    const sidebar = $('#sidebarPlaylists');
    if (sidebar) sidebar.innerHTML = sidebarPlaylistMarkup();
    initBars();
    applyTrack(true);
    syncTransport();
    bindEvents();
    renderRoute();
    startClock();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

})();
