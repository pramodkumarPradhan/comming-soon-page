/* ==========================================================================
   RAMGOLD — Strength & Recovery Club
   Interactive Vanilla JS Controller (Zero Dependencies)
   ========================================================================== */

(function () {
  'use strict';

  const forceTopOnReload = () => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };
  forceTopOnReload();

  const DATA = window.GYM_DATA;
  if (!DATA) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Shared state
  const state = {
    activeStation: 0,
    activeCategory: DATA.builder.categories[0],
    splitCounts: new Map(), // id -> count
    carriedSplit: null,
    bookingMode: 'tour'
  };

  /* ------------------------------------------------------------------------
     1. HEADER, DRAWER & REAL-TIME HOURS PILL
     ------------------------------------------------------------------------ */
  function toMinutes(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function computeHoursStatus(now = new Date()) {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayIdx = now.getDay();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const todayHours = DATA.hours[todayIdx];

    if (todayHours && !todayHours.closed) {
      const openM = toMinutes(todayHours.open);
      const closeM = toMinutes(todayHours.close);
      if (nowMins >= openM && nowMins < closeM) {
        return { isOpen: true, text: `Open now · until ${todayHours.close}` };
      }
      if (nowMins < openM) {
        return { isOpen: false, text: `Closed · Opens ${todayHours.open}` };
      }
    }

    for (let offset = 1; offset <= 7; offset++) {
      const nextIdx = (todayIdx + offset) % 7;
      const h = DATA.hours[nextIdx];
      if (h && !h.closed) {
        const prefix = offset === 1 ? 'Tomorrow' : dayNames[nextIdx];
        return { isOpen: false, text: `Closed · Opens ${prefix} ${h.open}` };
      }
    }
    return { isOpen: false, text: 'Closed' };
  }

  function initHeaderAndHours() {
    const navHtml = DATA.navLinks
      .map((l, i) => `<a href="${l.href}" class="${i === 0 ? 'is-current' : ''}">${l.label}</a>`)
      .join('');
    const drawerNavHtml = DATA.navLinks
      .map(
        (l, i) => `
      <a href="${l.href}" class="${i === 0 ? 'is-current' : ''}">
        <span class="drawer-nav-lbl"><span class="drawer-nav-num">${String(i + 1).padStart(2, '0')}</span>${l.label}</span>
        <span class="drawer-nav-arrow" aria-hidden="true">&#8594;</span>
      </a>`
      )
      .join('');
    $('#headerNav').innerHTML = navHtml;
    $('#drawerNav').innerHTML = drawerNavHtml;

    const headerLinks = $$('#headerNav a');
    const drawerLinks = $$('#drawerNav a');
    const setCurrentNav = (href) => {
      headerLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === href));
      drawerLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === href));
    };
    $('#headerNav').addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (a) setCurrentNav(a.getAttribute('href'));
    });
    $('#drawerNav').addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (a) setCurrentNav(a.getAttribute('href'));
    });

    if ('IntersectionObserver' in window) {
      const secLinks = DATA.navLinks
        .map((l) => ({ href: l.href, el: document.querySelector(l.href) }))
        .filter((item) => item.el);
      const navIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const match = secLinks.find((s) => s.el === entry.target);
            if (match) setCurrentNav(match.href);
          });
        },
        { rootMargin: '-42% 0px -48% 0px', threshold: 0 }
      );
      secLinks.forEach((s) => navIO.observe(s.el));
    }

    const updatePills = () => {
      const status = computeHoursStatus(new Date());
      ['#hoursPill', '#drawerHoursPill'].forEach((id) => {
        const el = $(id);
        if (!el) return;
        el.classList.toggle('is-closed', !status.isOpen);
        el.querySelector('.hours-label').textContent = status.text;
      });
    };
    updatePills();
    setInterval(updatePills, 60000);

    // Drawer controls with true viewport scroll-lock (prevents mobile background drift)
    const drawer = $('#mobileDrawer');
    const backdrop = $('#drawerBackdrop');
    const openBtn = $('#drawerOpenBtn');
    const closeBtn = $('#drawerCloseBtn');
    let lockedScrollY = 0;

    const setDrawer = (open) => {
      const isAlready = drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      openBtn.setAttribute('aria-expanded', String(open));
      backdrop.hidden = !open;

      if (open && !isAlready) {
        lockedScrollY = window.scrollY;
        document.documentElement.classList.add('drawer-scroll-lock');
        document.body.classList.add('drawer-scroll-lock');
        document.body.style.position = 'fixed';
        document.body.style.top = `-${lockedScrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
      } else if (!open && isAlready) {
        document.documentElement.classList.remove('drawer-scroll-lock');
        document.body.classList.remove('drawer-scroll-lock');
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        window.scrollTo({ top: lockedScrollY, left: 0, behavior: 'instant' });
      }
    };

    openBtn.addEventListener('click', () => setDrawer(true));
    closeBtn.addEventListener('click', () => setDrawer(false));
    backdrop.addEventListener('click', () => setDrawer(false));
    $$('#drawerNav a, #drawerBookBtn').forEach((a) =>
      a.addEventListener('click', () => setDrawer(false))
    );
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false);
    });
  }

  /* ------------------------------------------------------------------------
     2. HERO — ROTATING TRAINING RING + PROGRESSIVE PNG + FLYING PROPS MODAL
     ------------------------------------------------------------------------ */
  function initHeroRing() {
    const stations = DATA.hero.stations;
    const n = stations.length;
    const stepDeg = 360 / n;

    $('#heroEyebrow').textContent = DATA.hero.eyebrow;

    const wrap = $('#turntableWrap');
    const ring = $('#turntableRing');
    const stageEl = $('#heroStage');
    const mobileBgEl = $('#heroMobileBgPhoto');
    const mobileDock = $('#mobileStationDock');
    const mobileBadge = $('#mobileStageBadge');

    const MOBILE_BG_PHOTOS = {
      barbell: 'assets/photos/floor-iron.jpg',
      'leg-workout': 'assets/photos/prog-squat.jpg',
      sled: 'assets/photos/zone-turf.jpg',
      'assault-bike': 'assets/photos/zone-conditioning.jpg',
      zumba: 'assets/photos/zone-zumba.jpg',
      ropes: 'assets/photos/zone-boxing.jpg',
      sauna: 'assets/photos/zone-sauna.jpg',
      plunge: 'assets/photos/zone-plunge.jpg'
    };

    const SHORT_LABELS = {
      barbell: 'Barbell',
      'leg-workout': 'Leg Zone',
      sled: 'Turf Sled',
      'assault-bike': 'AirBike',
      zumba: 'Zumba',
      ropes: 'Battle Ropes',
      sauna: 'Sauna',
      plunge: 'Ice Bath'
    };

    if (mobileDock) {
      mobileDock.innerHTML = stations
        .map(
          (s, idx) => `
        <button type="button" class="mobile-dock-pill" data-idx="${idx}" role="tab" aria-selected="${idx === 0}">
          <span class="mdp-num">${String(idx + 1).padStart(2, '0')}</span>
          <span class="mdp-name">${SHORT_LABELS[s.id] || s.name}</span>
        </button>`
        )
        .join('');
    }
    const mobilePills = mobileDock ? $$('.mobile-dock-pill', mobileDock) : [];

    ring.innerHTML = stations
      .map(
        (s, idx) => `
      <button type="button" class="ring-slot" data-idx="${idx}" aria-label="Select ${s.name}">
        <span class="ring-slot-inner">
          <img src="${s.sm}" data-lg="${s.lg}" alt="${s.name}" width="124" height="124" />
        </span>
      </button>`
      )
      .join('');

    const slots = $$('.ring-slot', ring);
    const inners = slots.map((el) => el.querySelector('.ring-slot-inner'));

    // Progressive -sm.png -> img.decode() -> -lg.png upgrade
    slots.forEach((slot) => {
      const img = slot.querySelector('img');
      const lgSrc = img.dataset.lg;
      const hi = new Image();
      hi.src = lgSrc;
      const swap = () => {
        if (typeof hi.decode === 'function') {
          hi.decode().then(() => { img.src = lgSrc; }).catch(() => { img.src = lgSrc; });
        } else {
          img.src = lgSrc;
        }
      };
      if (hi.complete) swap();
      else hi.addEventListener('load', swap, { once: true });
    });

    // Cached geometry (updated only on mount & resize)
    let radius = 180;
    const measureRing = () => {
      const w = wrap.clientWidth || 440;
      radius = w * 0.355;
      slots.forEach((slot, idx) => {
        // Place index 0 at 9 o'clock (180deg) right beside the ACTIVE STATION pill
        const baseRad = ((idx * stepDeg + 180) * Math.PI) / 180;
        const x = Math.cos(baseRad) * radius;
        const y = Math.sin(baseRad) * radius;
        slot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
    };
    measureRing();
    window.addEventListener('resize', measureRing, { passive: true });

    let currentAngle = 0;
    let targetAngle = 0;
    let rafId = 0;

    function updateStationUI(idx) {
      state.activeStation = ((idx % n) + n) % n;
      const st = stations[state.activeStation];
      const titleEl = $('#heroStationName');
      titleEl.classList.add('is-swapping');
      requestAnimationFrame(() => titleEl.classList.remove('is-swapping'));
      $('#heroStationCat').textContent = st.category;
      $('#heroStationMetric').textContent = st.metric;
      $('#heroSub').textContent = st.specs ? st.specs[0] : '';
      titleEl.textContent = st.name;
      $('#heroStationDesc').textContent = st.desc;
      $('#heroSpecsRow').innerHTML = (st.specs || []).map((sp) => `<li>${sp}</li>`).join('');
      $('#ringIndexLabel').textContent = `${String(state.activeStation + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
      if (stageEl) {
        stageEl.style.setProperty('--stage-station-bg', `url("${st.lg}")`);
      }
      if (mobileBgEl && MOBILE_BG_PHOTOS[st.id]) {
        const nextBg = MOBILE_BG_PHOTOS[st.id];
        if (!mobileBgEl.getAttribute('src').endsWith(nextBg)) {
          mobileBgEl.src = nextBg;
        }
      }
      if (mobileBadge) {
        mobileBadge.textContent = st.category;
      }
      mobilePills.forEach((pill, i) => {
        const active = i === state.activeStation;
        pill.classList.toggle('is-active', active);
        pill.setAttribute('aria-selected', String(active));
        if (active && mobileDock) {
          const left = pill.offsetLeft - mobileDock.clientWidth / 2 + pill.clientWidth / 2;
          mobileDock.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
        }
      });
      slots.forEach((el, i) => el.classList.toggle('is-active', i === state.activeStation));
    }

    function renderAngle(deg) {
      ring.style.transform = `rotate(${deg.toFixed(2)}deg)`;
      const inv = `rotate(${(-deg).toFixed(2)}deg)`;
      for (let i = 0; i < inners.length; i++) {
        inners[i].style.transform = i === state.activeStation ? `${inv} scale(1.32)` : inv;
      }
    }

    function tickRing() {
      const diff = targetAngle - currentAngle;
      if (Math.abs(diff) < 0.06) {
        currentAngle = targetAngle;
        renderAngle(currentAngle);
        rafId = 0;
        return;
      }
      currentAngle += diff * 0.14;
      renderAngle(currentAngle);
      rafId = requestAnimationFrame(tickRing);
    }

    function kickAnim() {
      if (!rafId) rafId = requestAnimationFrame(tickRing);
    }

    function rotateToIndex(idx) {
      // Shortest angular step
      const desiredMod = ((-idx * stepDeg) % 360 + 360) % 360;
      const currentMod = ((targetAngle % 360) + 360) % 360;
      let delta = desiredMod - currentMod;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      targetAngle += delta;
      updateStationUI(idx);
      kickAnim();
    }

    updateStationUI(0);
    renderAngle(0);

    $('#ringPrevBtn').addEventListener('click', () => rotateToIndex(state.activeStation - 1));
    $('#ringNextBtn').addEventListener('click', () => rotateToIndex(state.activeStation + 1));

    slots.forEach((slot) => {
      slot.addEventListener('click', (e) => {
        if (wasDragged) return;
        const idx = Number(slot.dataset.idx);
        if (idx === state.activeStation) openStationModal(stations[idx]);
        else rotateToIndex(idx);
      });
    });

    mobilePills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const idx = Number(pill.dataset.idx);
        if (idx === state.activeStation) openStationModal(stations[idx]);
        else rotateToIndex(idx);
      });
    });

    // Pointer/touch drag rotation with snap
    let dragging = false;
    let wasDragged = false;
    let startPointerAngle = 0;
    let startRingAngle = 0;
    let ringCenterX = 0;
    let ringCenterY = 0;

    function pointerDeg(e) {
      return (Math.atan2(e.clientY - ringCenterY, e.clientX - ringCenterX) * 180) / Math.PI;
    }

    wrap.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      const rect = wrap.getBoundingClientRect();
      ringCenterX = rect.left + rect.width / 2;
      ringCenterY = rect.top + rect.height / 2;
      dragging = true;
      wasDragged = false;
      startPointerAngle = pointerDeg(e);
      startRingAngle = currentAngle;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      wrap.setPointerCapture(e.pointerId);
    });

    wrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      let delta = pointerDeg(e) - startPointerAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      if (Math.abs(delta) > 4) wasDragged = true;
      currentAngle = startRingAngle + delta;
      targetAngle = currentAngle;
      const nearest = Math.round(-currentAngle / stepDeg);
      const normIdx = ((nearest % n) + n) % n;
      if (normIdx !== state.activeStation) updateStationUI(normIdx);
      renderAngle(currentAngle);
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      const snappedSteps = Math.round(currentAngle / stepDeg);
      targetAngle = snappedSteps * stepDeg;
      const normIdx = (((-snappedSteps) % n) + n) % n;
      updateStationUI(normIdx);
      kickAnim();
      setTimeout(() => { wasDragged = false; }, 50);
    };
    wrap.addEventListener('pointerup', endDrag);
    wrap.addEventListener('pointercancel', endDrag);

    // Station Inspector Modal with 4 flying loose gym props
    const modal = $('#stationModal');
    const closeBtn = $('#stationModalClose');
    const propsBox = $('#flyingProps');
    const propVectors = [
      { tx: '-145px', ty: '-125px', rot: '-22deg' },
      { tx: '145px', ty: '-120px', rot: '26deg' },
      { tx: '-150px', ty: '125px', rot: '18deg' },
      { tx: '148px', ty: '125px', rot: '-20deg' }
    ];

    function openStationModal(st) {
      $('#modalStationCat').textContent = `${st.category} · ${st.metric}`;
      $('#modalStationTitle').textContent = st.name;
      $('#modalStationDesc').textContent = st.desc;
      $('#modalStationImg').src = st.lg;
      $('#modalStationImg').alt = st.name;
      $('#modalStationSpecs').innerHTML = st.specs.map((sp) => `<li>${sp}</li>`).join('');
      propsBox.innerHTML = DATA.hero.props
        .map((src, i) => {
          const v = propVectors[i % propVectors.length];
          return `<img class="flying-prop" src="${src}" alt="" style="--tx:${v.tx};--ty:${v.ty};--rot:${v.rot};transition-delay:${0.06 * i}s" />`;
        })
        .join('');
      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => modal.classList.add('is-open'));
    }

    function closeStationModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      setTimeout(() => { modal.hidden = true; }, 240);
    }

    $('#viewStationBtn').addEventListener('click', () => openStationModal(stations[state.activeStation]));
    closeBtn.addEventListener('click', closeStationModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeStationModal();
    });
    $('#modalBookBtn').addEventListener('click', closeStationModal);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeStationModal();
    });
  }

  /* ------------------------------------------------------------------------
     3. BUILD YOUR WEEKLY SPLIT (INTERACTIVE WHEEL BUILDER)
     ------------------------------------------------------------------------ */
  function initSplitBuilder() {
    $('#builderEyebrow').textContent = DATA.builder.eyebrow;
    $('#builderTitle').textContent = DATA.builder.title;
    $('#builderSub').textContent = DATA.builder.subtitle;

    const tabsEl = $('#builderTabs');
    const listEl = $('#builderList');
    const wheelItemsEl = $('#wheelItems');
    const wheelClearBtn = $('#wheelClearBtn');

    function renderTabs() {
      tabsEl.innerHTML = DATA.builder.categories
        .map(
          (cat) => `
        <button type="button" role="tab" aria-selected="${cat === state.activeCategory}" class="tab-btn ${cat === state.activeCategory ? 'is-active' : ''}" data-cat="${cat}">
          ${cat}
        </button>`
        )
        .join('');
    }

    function renderList() {
      const items = DATA.builder.items.filter((it) => it.category === state.activeCategory);
      listEl.innerHTML = items
        .map(
          (it) => `
        <div class="builder-item">
          <div class="builder-thumb"><img src="${it.img}" alt="${it.name}" width="48" height="48" /></div>
          <div class="builder-info">
            <strong>${it.name}</strong>
            <small>${it.meta} · ${it.tag}</small>
          </div>
          <span class="builder-price">${it.price === 0 ? '<span class="ps-free-pill">FREE</span>' : `₹${it.price.toLocaleString('en-IN')}`}</span>
          <button type="button" class="builder-add-btn" data-add="${it.id}" aria-label="Add ${it.name}">+</button>
        </div>`
        )
        .join('');
    }

    function renderWheelAndTicket(newlyAddedId = null) {
      const entries = Array.from(state.splitCounts.entries());
      let totalSessions = 0;
      let totalPrice = 0;
      const itemMap = new Map(DATA.builder.items.map((it) => [it.id, it]));

      entries.forEach(([id, count]) => {
        const it = itemMap.get(id);
        if (!it) return;
        totalSessions += count;
        totalPrice += it.price * count;
      });

      $('#wheelCount').textContent = String(totalSessions);
      wheelClearBtn.hidden = totalSessions === 0;
      $('#ticketSummary').textContent =
        totalSessions === 1 ? '1 plan / service selected' : `${totalSessions} items selected`;
      $('#ticketTotal').textContent = `₹${totalPrice.toLocaleString('en-IN')}`;

      // Place unique selected items cleanly around the cream wheel
      const radiusPct = 35.5;
      wheelItemsEl.innerHTML = entries
        .map(([id, count], idx) => {
          const it = itemMap.get(id);
          if (!it) return '';
          const angle = ((idx / Math.max(1, entries.length)) * 360 - 90) * (Math.PI / 180);
          const left = 50 + Math.cos(angle) * radiusPct;
          const top = 50 + Math.sin(angle) * radiusPct;
          const bounce = id === newlyAddedId ? 'pop-bounce' : '';
          return `
            <button type="button" class="wheel-node ${bounce}" data-rem="${id}" style="left:${left.toFixed(2)}%;top:${top.toFixed(2)}%" title="Tap to remove 1× ${it.name}">
              <img src="${it.img}" alt="${it.name}" />
              ${count > 1 ? `<span class="wheel-badge">×${count}</span>` : ''}
            </button>`;
        })
        .join('');

      $('#ticketChips').innerHTML = entries
        .map(([id, count]) => {
          const it = itemMap.get(id);
          if (!it) return '';
          return `<button type="button" class="ticket-chip" data-rem="${id}">${it.name}${count > 1 ? ` ×${count}` : ''} &times;</button>`;
        })
        .join('');
    }

    function addSplitItem(id) {
      const cur = state.splitCounts.get(id) || 0;
      state.splitCounts.set(id, cur + 1);
      renderWheelAndTicket(id);
    }

    function removeSplitItem(id) {
      const cur = state.splitCounts.get(id) || 0;
      if (cur <= 1) state.splitCounts.delete(id);
      else state.splitCounts.set(id, cur - 1);
      renderWheelAndTicket();
    }

    tabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.activeCategory = btn.dataset.cat;
      renderTabs();
      renderList();
    });

    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-add]');
      if (!btn) return;
      addSplitItem(btn.dataset.add);
    });

    const handleRemoveClick = (e) => {
      const btn = e.target.closest('[data-rem]');
      if (!btn) return;
      removeSplitItem(btn.dataset.rem);
    };
    wheelItemsEl.addEventListener('click', handleRemoveClick);
    $('#ticketChips').addEventListener('click', handleRemoveClick);

    wheelClearBtn.addEventListener('click', () => {
      state.splitCounts.clear();
      renderWheelAndTicket();
    });

    $('#carrySplitBtn').addEventListener('click', () => {
      const entries = Array.from(state.splitCounts.entries());
      const itemMap = new Map(DATA.builder.items.map((it) => [it.id, it]));
      if (entries.length === 0) {
        // Carry a default monthly membership if clicked directly
        addSplitItem('mem-monthly');
      }
      const updated = Array.from(state.splitCounts.entries());
      const totalSessions = updated.reduce((acc, [, c]) => acc + c, 0);
      const totalPrice = updated.reduce((acc, [id, c]) => acc + (itemMap.get(id)?.price || 0) * c, 0);
      const names = updated.map(([id, c]) => `${itemMap.get(id)?.name}${c > 1 ? ` ×${c}` : ''}`);
      state.carriedSplit = {
        summary: `${totalSessions} items · ₹${totalPrice.toLocaleString('en-IN')} (${names.join(', ')})`
      };
      if (window.updateCarriedSplitUI) window.updateCarriedSplitUI();
      $('#booking').scrollIntoView({ behavior: 'smooth' });
    });

    renderTabs();
    renderList();
    renderWheelAndTicket();
  }

  /* ------------------------------------------------------------------------
     4. THE TRAINING FLOOR (VIDEO BANNER + 4 PASS CARDS)
     ------------------------------------------------------------------------ */
  function initFloorSection() {
    const f = DATA.floorSection;
    $('#floorEyebrow').textContent = f.eyebrow;
    $('#floorHeadline').textContent = f.headline;
    $('#floorCta').textContent = f.ctaLabel;

    const vid = $('#floorBannerVideo');
    vid.dataset.srcDesktop = f.video.desktop;
    vid.dataset.srcMobile = f.video.mobile;
    vid.poster = f.video.poster;

    $('#combosGrid').innerHTML = f.combos
      .map(
        (c) => `
      <article class="combo-card">
        <div class="combo-media">
          <img src="${c.image}" alt="${c.title}" />
          <span class="combo-tag">${c.tag}</span>
        </div>
        <div class="combo-body">
          <div class="combo-rating"><span class="star">&#9733;</span> ${c.rating} · ${c.reviews}</div>
          <h3>${c.title}</h3>
          <p>${c.desc}</p>
          <div class="combo-pricing">
            <div>
              <span class="combo-old">${c.oldPrice}</span>
              <strong class="combo-now">${c.price}</strong>
              <span class="combo-period">${c.period}</span>
            </div>
            <span class="saving-pill">${c.saving}</span>
          </div>
        </div>
      </article>`
      )
      .join('');

    const mt = f.membershipTable;
    const sheetEl = $('#membershipPriceSheet');
    if (mt && sheetEl) {
      const saveRows = mt.rows.filter((r) => r.totalSave !== 'Base Plan');
      const saveAmounts = [0, 1600, 3800, 7600];
      let activeTierIdx = 3; // Highlight Best Value Annual by default

      const renderPriceSheet = () => {
        const cur = mt.rows[activeTierIdx] || mt.rows[0];
        const saveNum = saveAmounts[activeTierIdx] || 0;
        const pct = Math.round((saveNum / 7600) * 100);

        sheetEl.innerHTML = `
          <div class="ps-head">
            <div>
              <p class="eyebrow">${mt.eyebrow}</p>
              <h3 class="ps-title">${mt.title}</h3>
            </div>
            <div class="ps-selector-bar" role="tablist" aria-label="Compare membership durations">
              ${mt.rows
                .map(
                  (r, i) => `
                <button type="button" role="tab" aria-selected="${i === activeTierIdx}" class="ps-tier-pill ${i === activeTierIdx ? 'is-active' : ''}" data-ps-idx="${i}">
                  <span>${r.plan}</span>
                  ${r.admissionFree ? '<em class="ps-hot-dot">BEST</em>' : ''}
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="ps-spotlight" aria-live="polite">
            <div class="ps-sp-left">
              <div class="ps-sp-badges">
                <span class="ps-sp-duration">${cur.duration} Plan</span>
                ${cur.admissionFree ? '<span class="ps-free-pill">ADMISSION FREE · SAVE ₹4,000/-</span>' : `<span class="ps-sp-adm">One-Time Admission: ${cur.admission}</span>`}
              </div>
              <div class="ps-sp-price-row">
                <strong class="ps-sp-price">${cur.planFee}</strong>
                <span class="ps-sp-eff">Effective <strong>${cur.effective}</strong> / month</span>
              </div>
              <button type="button" class="btn-yellow ps-sp-enroll" data-enroll-idx="${activeTierIdx}">
                <span>Choose ${cur.plan} Plan &amp; Enroll</span>
                <span aria-hidden="true">&#8594;</span>
              </button>
            </div>

            <div class="ps-sp-right">
              <div class="ps-meter-head">
                <span>TOTAL SAVINGS VS MONTHLY PLAN</span>
                <strong>${cur.totalSave === 'Base Plan' ? '₹0 (Base Rate)' : cur.totalSave}</strong>
              </div>
              <div class="ps-meter-track" aria-hidden="true">
                <div class="ps-meter-bar" style="width: ${Math.max(8, pct)}%;"></div>
              </div>
              <div class="ps-sp-stats">
                <div><span>Monthly Saving</span><strong>${cur.monthlySave}</strong></div>
                <div><span>Admission Saving</span><strong>${cur.admissionSave}</strong></div>
                <div><span>Recovery / Mo</span><strong>${cur.recovery}</strong></div>
              </div>
            </div>
          </div>

          <div class="ps-table-wrap">
            <table class="ps-table">
              <thead>
                <tr>
                  <th>Membership Plan</th>
                  <th>Plan Fee</th>
                  <th>Admission (One Time)</th>
                  <th>Effective / Mo</th>
                  <th>Total Savings</th>
                  <th>Recovery Included / Mo</th>
                </tr>
              </thead>
              <tbody>
                ${mt.rows
                  .map(
                    (r, i) => `
                  <tr class="ps-click-row ${i === activeTierIdx ? 'is-featured-row' : ''}" data-ps-idx="${i}">
                    <td data-label="Plan"><strong>${r.plan}</strong><small>${r.duration}</small></td>
                    <td data-label="Plan Fee" class="ps-fee">${r.planFee}</td>
                    <td data-label="Admission (One Time)" class="${r.admissionFree ? '' : 'ps-adm-val'}">${r.admissionFree ? '<span class="ps-free-pill">FREE</span>' : `<strong>${r.admission}</strong>`}</td>
                    <td data-label="Effective / Mo">${r.effective}</td>
                    <td data-label="Total Savings">${r.totalSave === 'Base Plan' ? '<span class="ps-base-pill">Standard</span>' : `<span class="ps-save-pill">Save ${r.totalSave}</span>`}</td>
                    <td data-label="Recovery / Mo" class="ps-recovery">${r.recovery}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          ${mt.onceNote ? `<div class="ps-once-banner">&#127915; ${mt.onceNote}</div>` : ''}

          ${saveRows.length ? `
            <div class="ps-subblock">
              <span class="ps-section-banner">${mt.savingsTitle || 'HOW MUCH YOU SAVE?'}</span>
              <div class="ps-table-wrap">
                <table class="ps-table ps-savings-table">
                  <thead>
                    <tr>
                      <th>Plan</th>
                      <th>Effective Cost / Month</th>
                      <th>Monthly Savings</th>
                      <th>Admission Savings</th>
                      <th>Total Savings (vs Monthly Plan)</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${saveRows
                      .map(
                        (r) => `
                      <tr class="${r.admissionFree ? 'is-featured-row' : ''}">
                        <td data-label="Plan"><strong>${r.plan}</strong></td>
                        <td data-label="Effective / Month">${r.effective}</td>
                        <td data-label="Monthly Savings">${r.monthlySave}</td>
                        <td data-label="Admission Savings">${r.admissionSave}</td>
                        <td data-label="Total Savings"><span class="ps-save-pill">${r.totalSave}</span></td>
                      </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}

          ${mt.recoveryCards ? `
            <div class="ps-subblock">
              <span class="ps-section-banner is-yellow">${mt.recoveryTitle || 'RECOVERY SERVICES'}</span>
              <div class="ps-recovery-grid">
                ${mt.recoveryCards
                  .map(
                    (rc) => `
                  <div class="ps-rec-card">
                    <span class="ps-rec-badge">${rc.badge}</span>
                    <strong>${rc.name}</strong>
                    <p>${rc.detail}</p>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
          ` : ''}

          <p class="ps-footnote"><strong>Note:</strong> ${mt.note}</p>
        `;
      };

      sheetEl.addEventListener('click', (e) => {
        const pick = e.target.closest('[data-ps-idx]');
        if (pick) {
          activeTierIdx = Number(pick.dataset.psIdx);
          renderPriceSheet();
          return;
        }
        const enroll = e.target.closest('[data-enroll-idx]');
        if (enroll) {
          const idx = Number(enroll.dataset.enrollIdx);
          const sel = $('#guestPlan');
          if (sel && sel.options.length > idx) sel.selectedIndex = idx;
          $('#booking')?.scrollIntoView({ behavior: 'smooth' });
        }
      });

      renderPriceSheet();
    }
  }

  /* ------------------------------------------------------------------------
     4B. LOAD THE BAR (INTERACTIVE CALIBRATED BARBELL LAB)
     ------------------------------------------------------------------------ */
  function initBarbellLab() {
    const cfg = DATA.barbellLab;
    if (!cfg || !$('#barbell-lab')) return;

    $('#ltbEyebrow').textContent = cfg.eyebrow;
    $('#ltbTitle').textContent = cfg.title;
    $('#ltbSub').textContent = cfg.subtitle;

    const leftEl = $('#ltbLeft');
    const rightEl = $('#ltbRight');
    const totalEl = $('#ltbTotal');
    const tierEl = $('#ltbTier');
    const msgEl = $('#ltbMsg');
    const meterEl = $('#ltbMeterFill');
    const btnsEl = $('#ltbButtons');
    const presetsEl = $('#ltbPresets');

    let loaded = []; // array of plate objects (1 entry = 1 pair)

    function getTier(total, count) {
      if (!count) return { tier: 'EMPTY 20 KG BAR', msg: 'Tap a plate below or pick a preset to load a pair.' };
      if (count >= cfg.maxPairs) return { tier: 'BAR FULL · MAX LOAD', msg: 'Sleeve capacity reached (6 pairs). Strip a plate or clear.' };
      if (total >= 300) return { tier: 'MONSTER LIFT · 300+ KG', msg: 'Pro strength territory. Chalk up and lock in your brace.' };
      if (total >= 200) return { tier: 'ELITE IRON · 200+ KG', msg: 'Competition standard load. Grab chalk and call a spotter.' };
      if (total >= 140) return { tier: 'SERIOUS WEIGHT · BRING A SPOTTER', msg: `Includes the ${cfg.barKg} kg IPF barbell + ${count} calibrated pairs.` };
      if (total >= 100) return { tier: 'WORKING SET · SOLID PULL', msg: `Includes the ${cfg.barKg} kg IPF barbell + ${count} calibrated pairs.` };
      return { tier: 'WARM-UP / TECHNIQUE', msg: `Includes the ${cfg.barKg} kg IPF barbell + ${count} ${count === 1 ? 'pair' : 'pairs'}.` };
    }

    function drawBar(newlyAdded = null) {
      [leftEl, rightEl].forEach((side) => {
        side.replaceChildren(
          ...loaded.map((p, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ltb-plate' + (p === newlyAdded ? ' is-new' : '');
            btn.style.height = p.height + 'px';
            btn.style.background = `linear-gradient(180deg, ${p.color} 0%, ${p.edge} 100%)`;
            btn.style.color = p.text;
            btn.setAttribute('aria-label', `Remove ${p.kg} kg pair`);
            btn.title = `Tap to remove ${p.kg} kg pair`;
            if (p.kg >= 10) {
              const span = document.createElement('span');
              span.textContent = p.kg;
              btn.appendChild(span);
            }
            btn.addEventListener('click', () => {
              loaded.splice(idx, 1);
              drawBar();
            });
            return btn;
          })
        );
      });

      const total = cfg.barKg + 2 * loaded.reduce((s, p) => s + p.kg, 0);
      totalEl.textContent = String(total);
      totalEl.classList.remove('is-bump');
      void totalEl.offsetWidth;
      totalEl.classList.add('is-bump');

      const { tier, msg } = getTier(total, loaded.length);
      tierEl.textContent = tier;
      msgEl.textContent = msg;

      const maxPlateKg = Math.max(...cfg.plates.map((p) => p.kg));
      const maxPossible = cfg.barKg + 2 * cfg.maxPairs * maxPlateKg;
      const pct = Math.min(100, Math.round(((total - cfg.barKg) / (maxPossible - cfg.barKg)) * 100));
      meterEl.style.width = `${Math.max(4, pct)}%`;
    }

    // Plate buttons + Undo + Clear
    cfg.plates.forEach((plate) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ltb-plate-btn';
      b.style.setProperty('--plate-color', plate.color);
      b.innerHTML = `<span class="ltb-dot"></span><span>+${plate.kg} kg</span>`;
      b.addEventListener('click', () => {
        if (loaded.length >= cfg.maxPairs) return;
        const added = { ...plate };
        loaded.push(added);
        loaded.sort((a, b) => b.kg - a.kg);
        drawBar(added);
      });
      btnsEl.appendChild(b);
    });

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'ltb-plate-btn is-clear';
    clearBtn.textContent = 'Clear';
    clearBtn.addEventListener('click', () => {
      loaded = [];
      drawBar();
    });
    btnsEl.appendChild(clearBtn);

    // Presets
    cfg.presets.forEach((pre) => {
      const pb = document.createElement('button');
      pb.type = 'button';
      pb.className = 'ltb-preset-chip';
      pb.textContent = pre.label;
      pb.addEventListener('click', () => {
        loaded = pre.pairs
          .map((kg) => cfg.plates.find((p) => p.kg === kg))
          .filter(Boolean)
          .map((p) => ({ ...p }));
        loaded.sort((a, b) => b.kg - a.kg);
        drawBar();
      });
      presetsEl.appendChild(pb);
    });

    drawBar();
  }

  /* ------------------------------------------------------------------------
     5. TRAINING AT RAMGOLD (BIOMETRIC ENTRY GATE, SCREENS & PHOTO STRIPS)
     ------------------------------------------------------------------------ */
  function initZonesStrips() {
    const z = DATA.zonesSection;
    $('#zonesEyebrow').textContent = z.eyebrow;
    $('#zonesTitle').textContent = z.title;
    $('#zonesSub').textContent = z.subtitle;

    // Render interactive Biometric Gate / Screen For All Needs / Cafeteria console
    const screens = z.gateScreens || [];
    const gateTabsEl = $('#gateTabs');
    if (screens.length && gateTabsEl) {
      let activeScreen = 0;
      let activeKioskMode = 0;
      const mediaFrame = $('#gateMediaFrame');
      const scanBtn = $('#gateScanBtn');
      const hudStatus = $('#gateHudStatus');
      const scanNote = $('#gateScanNote');
      const kioskRow = $('#kioskModesRow');

      const renderKioskMode = (sc, kIdx) => {
        activeKioskMode = kIdx;
        const modes = sc.kioskModes || [];
        if (!modes.length || !kioskRow) return;
        const km = modes[kIdx] || modes[0];
        kioskRow.innerHTML = modes
          .map(
            (m, i) => `
          <button type="button" class="kiosk-mode-btn ${i === kIdx ? 'is-active' : ''}" data-kidx="${i}">
            ${m.label}
          </button>`
          )
          .join('');
        if (hudStatus && km.hudStatus) hudStatus.textContent = km.hudStatus;
        if (scanNote && km.note) scanNote.textContent = km.note;
        $('#gateMetrics').innerHTML = km.metrics
          .map((m) => `<div class="gate-metric-box"><span>${m.k}</span><strong>${m.v}</strong></div>`)
          .join('');
      };

      const renderGate = (idx) => {
        activeScreen = idx;
        const sc = screens[idx];
        gateTabsEl.innerHTML = screens
          .map(
            (item, i) => `
          <button type="button" role="tab" aria-selected="${i === idx}" class="gate-tab-btn ${i === idx ? 'is-active' : ''}" data-gidx="${i}">
            ${item.pill}
          </button>`
          )
          .join('');
        $('#gateBadge').textContent = sc.badge;
        $('#gateTitle').textContent = sc.title;
        $('#gateDesc').textContent = sc.desc;
        if (sc.img && $('#gatePreviewImg')) $('#gatePreviewImg').src = sc.img;
        if (sc.tag && $('#gateMediaTag')) $('#gateMediaTag').textContent = sc.tag;
        if (mediaFrame) {
          mediaFrame.classList.toggle('is-biometric', sc.id === 'gate');
          mediaFrame.classList.toggle('is-kiosk', sc.id === 'screens');
        }
        if (scanBtn) scanBtn.hidden = sc.id !== 'gate';
        if (kioskRow) kioskRow.hidden = !(sc.kioskModes && sc.kioskModes.length);

        if (sc.kioskModes && sc.kioskModes.length) {
          renderKioskMode(sc, activeKioskMode);
        } else {
          if (hudStatus) hudStatus.textContent = sc.id === 'gate' ? 'ACCESS READY' : 'LIVE IN CLUB';
          if (scanNote) {
            scanNote.textContent =
              sc.id === 'gate'
                ? 'Zero cards needed · Seamless gate entry'
                : 'Stocked daily at 4°C · Open 05:30 – 23:00';
          }
          $('#gateMetrics').innerHTML = sc.metrics
            .map((m) => `<div class="gate-metric-box"><span>${m.k}</span><strong>${m.v}</strong></div>`)
            .join('');
        }
      };

      if (kioskRow) {
        kioskRow.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-kidx]');
          if (!btn) return;
          const sc = screens[activeScreen];
          if (sc && sc.kioskModes) renderKioskMode(sc, Number(btn.dataset.kidx));
        });
      }

      if (scanBtn && mediaFrame) {
        let scanTimer = 0;
        scanBtn.addEventListener('click', () => {
          clearTimeout(scanTimer);
          mediaFrame.classList.remove('is-verified');
          mediaFrame.classList.add('is-scanning');
          hudStatus.textContent = 'SCANNING FACE ID...';
          scanNote.textContent = 'Matching eSSL template...';
          scanTimer = setTimeout(() => {
            mediaFrame.classList.remove('is-scanning');
            mediaFrame.classList.add('is-verified');
            hudStatus.textContent = 'VERIFIED · GATE OPEN';
            scanNote.textContent = 'Matched in 0.34s · Flap barrier unlocked';
          }, 850);
        });
      }

      gateTabsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-gidx]');
        if (!btn) return;
        renderGate(Number(btn.dataset.gidx));
      });
      renderGate(0);
    }

    const container = $('#zonesStrips');
    container.innerHTML = z.zones
      .map(
        (zone, idx) => `
      <div class="zone-strip ${idx === 0 ? 'is-open' : ''}" data-zone-idx="${idx}" data-zone-id="${zone.id}" tabindex="0" role="button" aria-label="${zone.name}: ${zone.tag}">
        <img src="${zone.img}" alt="${zone.name}" />
        <span class="zone-collapsed-label">${zone.name}</span>
        <div class="zone-open-content">
          <span class="zone-open-num"><span class="zn-idx">${zone.num}</span> · ${zone.tag}</span>
          <h3>${zone.name}</h3>
          <p>${zone.desc}</p>
        </div>
      </div>`
      )
      .join('');

    const strips = $$('.zone-strip', container);
    let activeIdx = 0;

    function setOpenStrip(idx) {
      activeIdx = idx;
      strips.forEach((s, i) => s.classList.toggle('is-open', i === idx));
    }

    // Desktop hover opens immediately
    container.addEventListener('mouseover', (e) => {
      if (window.innerWidth <= 820) return;
      const strip = e.target.closest('.zone-strip');
      if (strip) setOpenStrip(Number(strip.dataset.zoneIdx));
    });

    // Cached strip midpoints on mobile (zero layout reads during scroll!)
    let stripMidpoints = [];
    let viewH = window.innerHeight;
    let tapLockedScrollY = null;

    function measureStrips() {
      viewH = window.innerHeight;
      if (window.innerWidth > 820) {
        stripMidpoints = [];
        return;
      }
      stripMidpoints = strips.map((s) => {
        if (s.offsetParent === null) return null;
        const rect = s.getBoundingClientRect();
        return rect.height > 4 ? rect.top + window.scrollY + rect.height / 2 : null;
      });
    }

    // Re-measure after layout/images settle and on resize
    measureStrips();
    window.addEventListener('load', measureStrips, { once: true });
    window.addEventListener('resize', measureStrips, { passive: true });

    container.addEventListener('click', (e) => {
      const strip = e.target.closest('.zone-strip');
      if (!strip) return;
      const idx = Number(strip.dataset.zoneIdx);
      setOpenStrip(idx);
      if (window.innerWidth <= 820) {
        tapLockedScrollY = window.scrollY;
        setTimeout(measureStrips, 420);
      }
    });

    window.addEventListener(
      'scroll',
      () => {
        if (window.innerWidth > 820 || !stripMidpoints.length) return;
        const sy = window.scrollY;
        if (tapLockedScrollY !== null) {
          if (Math.abs(sy - tapLockedScrollY) < viewH * 0.33) return;
          tapLockedScrollY = null;
        }
        const targetY = sy + viewH * 0.55;
        let bestIdx = activeIdx;
        let bestDist = Infinity;
        for (let i = 0; i < stripMidpoints.length; i++) {
          if (stripMidpoints[i] == null) continue;
          const d = Math.abs(stripMidpoints[i] - targetY);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        if (bestIdx !== activeIdx) setOpenStrip(bestIdx);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     6. CLASS & PROGRAM REEL (PINNED HORIZONTAL SCROLL + WAVY SVG RIBBON)
     ------------------------------------------------------------------------ */
  function initProgramsReel() {
    const pData = DATA.programsSection;
    $('#programsEyebrow').textContent = pData.eyebrow;
    $('#staticWord').textContent = pData.staticHeadline;

    // Build 8 class cards (01-08)
    const track = $('#reelTrack');
    const viewport = $('#reelViewport');
    const pinTrack = $('#programsPinTrack');
    const progressFill = $('#reelProgressFill');
    const counter = $('#reelCounter');

    track.innerHTML = pData.programs
      .map(
        (prog) => `
      <article class="reel-card">
        <div class="reel-card-top">
          <span class="reel-num">${prog.num}</span>
          <span class="reel-meta">${prog.meta}</span>
        </div>
        <div class="reel-media">
          <img src="${prog.img}" alt="${prog.title}" />
        </div>
        <h3>${prog.title}</h3>
        <p>${prog.desc}</p>
      </article>`
      )
      .join('');

    const cards = $$('.reel-card', track);
    const totalCards = cards.length;

    // Typing & deleting cycling headline ("Train / Move / Recover")
    const typeEl = $('#typeWord');
    let wordIdx = 0;
    let charIdx = pData.cycleWords[0].length;
    let deleting = false;
    let programsVisible = false;

    function stepTyping() {
      if (!programsVisible) {
        setTimeout(stepTyping, 400);
        return;
      }
      const word = pData.cycleWords[wordIdx];
      if (!deleting) {
        charIdx++;
        typeEl.textContent = word.slice(0, charIdx);
        if (charIdx >= word.length) {
          deleting = true;
          setTimeout(stepTyping, 1450);
          return;
        }
        setTimeout(stepTyping, 85);
      } else {
        charIdx--;
        typeEl.textContent = word.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          wordIdx = (wordIdx + 1) % pData.cycleWords.length;
          setTimeout(stepTyping, 240);
          return;
        }
        setTimeout(stepTyping, 52);
      }
    }
    setTimeout(stepTyping, 1200);

    // 17-point mouse-reactive wavy SVG <textPath> jelly ribbon
    const ribbonWrap = $('#ribbonWrap');
    const wavePath = $('#jellyWavePath');
    const strokePath = $('#jellyRibbonStroke');
    const textPath = $('#jellyTextPath');
    textPath.textContent = pData.ribbonText.repeat(3);

    const N_PTS = 17;
    const ys = new Float32Array(N_PTS).fill(65);
    const vels = new Float32Array(N_PTS).fill(0);
    let mouseNormX = 0.5;
    let mousePullY = 0;
    let mouseActive = false;
    let waveTime = 0;
    let ribbonOffset = 0;
    let ribbonRaf = 0;

    ribbonWrap.addEventListener('pointermove', (e) => {
      const rect = ribbonWrap.getBoundingClientRect();
      mouseNormX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      mousePullY = ((e.clientY - rect.top) / rect.height - 0.5) * 42;
      mouseActive = true;
    });
    ribbonWrap.addEventListener('pointerleave', () => {
      mouseActive = false;
    });

    function buildSmoothPath(pts) {
      let d = `M 0,${pts[0].toFixed(1)}`;
      for (let i = 0; i < N_PTS - 1; i++) {
        const x0 = i * 100;
        const x1 = (i + 1) * 100;
        const mx = (x0 + x1) / 2;
        d += ` C ${mx},${pts[i].toFixed(1)} ${mx},${pts[i + 1].toFixed(1)} ${x1},${pts[i + 1].toFixed(1)}`;
      }
      return d;
    }

    function tickRibbon() {
      if (!programsVisible) {
        ribbonRaf = 0;
        return;
      }
      waveTime += 0.032;
      for (let i = 0; i < N_PTS; i++) {
        const normX = i / (N_PTS - 1);
        let targetY = 65 + Math.sin(normX * Math.PI * 3 + waveTime) * 14;
        if (mouseActive) {
          const dist = Math.abs(normX - mouseNormX);
          if (dist < 0.25) {
            targetY += mousePullY * (1 - dist / 0.25);
          }
        }
        const force = (targetY - ys[i]) * 0.14;
        vels[i] = (vels[i] + force) * 0.78;
        ys[i] += vels[i];
      }
      const d = buildSmoothPath(ys);
      wavePath.setAttribute('d', d);
      strokePath.setAttribute('d', d);
      ribbonOffset = (ribbonOffset - 0.065) % 33.33;
      textPath.setAttribute('startOffset', `${ribbonOffset.toFixed(2)}%`);
      ribbonRaf = requestAnimationFrame(tickRibbon);
    }

    // Pinned horizontal scroll measurements (cached only on mount & resize!)
    let pinTop = 0;
    let pinDist = 1;
    let maxScrollX = 0;
    let isDesktopReel = window.innerWidth > 820;

    function measureReel() {
      isDesktopReel = window.innerWidth > 820;
      if (!isDesktopReel) {
        track.style.transform = '';
        cards.forEach((c) => (c.style.transform = ''));
        return;
      }
      const rect = pinTrack.getBoundingClientRect();
      pinTop = rect.top + window.scrollY;
      pinDist = Math.max(1, pinTrack.offsetHeight - window.innerHeight);
      maxScrollX = Math.max(0, track.scrollWidth - viewport.clientWidth);
    }
    measureReel();
    window.addEventListener('load', measureReel, { once: true });
    window.addEventListener('resize', measureReel, { passive: true });

    let targetX = 0;
    let currentX = 0;
    let lastTilt = 0;
    let reelRaf = 0;

    function tickReel() {
      if (!isDesktopReel) {
        reelRaf = 0;
        return;
      }
      const prevX = currentX;
      currentX += (targetX - currentX) * 0.1;
      const vel = currentX - prevX;
      const tilt = Math.max(-5, Math.min(5, vel * 0.16));

      track.style.transform = `translate3d(${(-currentX).toFixed(2)}px, 0, 0)`;

      if (Math.abs(tilt - lastTilt) > 0.03) {
        const tf = `skewX(${(-tilt * 0.65).toFixed(2)}deg) rotate(${(tilt * 0.35).toFixed(2)}deg)`;
        for (let i = 0; i < cards.length; i++) {
          cards[i].style.transform = tf;
        }
        lastTilt = tilt;
      }

      const pct = maxScrollX > 0 ? Math.max(0, Math.min(1, currentX / maxScrollX)) : 0;
      progressFill.style.width = `${(12.5 + pct * 87.5).toFixed(1)}%`;
      const activeCardNum = Math.min(totalCards, Math.max(1, Math.round(pct * (totalCards - 1)) + 1));
      counter.textContent = `${String(activeCardNum).padStart(2, '0')} / ${String(totalCards).padStart(2, '0')}`;

      if (Math.abs(targetX - currentX) < 0.25 && Math.abs(vel) < 0.05) {
        currentX = targetX;
        track.style.transform = `translate3d(${(-currentX).toFixed(2)}px, 0, 0)`;
        if (lastTilt !== 0) {
          for (let i = 0; i < cards.length; i++) cards[i].style.transform = '';
          lastTilt = 0;
        }
        reelRaf = 0;
        return;
      }
      reelRaf = requestAnimationFrame(tickReel);
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!isDesktopReel) return;
        const progress = Math.max(0, Math.min(1, (window.scrollY - pinTop) / pinDist));
        targetX = progress * maxScrollX;
        if (!reelRaf) reelRaf = requestAnimationFrame(tickReel);
      },
      { passive: true }
    );

    const io = new IntersectionObserver(
      (entries) => {
        programsVisible = entries[0].isIntersecting;
        if (programsVisible && !ribbonRaf) {
          ribbonRaf = requestAnimationFrame(tickRibbon);
        }
      },
      { threshold: 0.01 }
    );
    io.observe($('#programs'));
  }

  /* ------------------------------------------------------------------------
     7. OFFERS SLIDER
     ------------------------------------------------------------------------ */
  function initOffersSlider() {
    const slides = DATA.offers;
    const slidesEl = $('#offersSlides');
    const dotsEl = $('#offersDots');
    let idx = 0;

    slidesEl.innerHTML = slides
      .map(
        (s, i) => `
      <div class="offer-slide ${i === 0 ? 'is-active' : ''}">
        <div class="offer-copy">
          <span class="tag-pill">${s.badge}</span>
          <h3>${s.title}</h3>
          <p>${s.copy}</p>
          <div class="offer-meta-row">
            <span class="offer-price-badge">${s.priceTag}</span>
            <a href="#booking" class="btn-yellow">${s.cta}</a>
          </div>
        </div>
        <div class="offer-photo">
          <img src="${s.img}" alt="${s.title}" />
        </div>
      </div>`
      )
      .join('');

    dotsEl.innerHTML = slides
      .map((_, i) => `<button type="button" class="offer-dot ${i === 0 ? 'is-active' : ''}" data-dot="${i}" aria-label="Go to offer ${i + 1}"></button>`)
      .join('');

    const slideEls = $$('.offer-slide', slidesEl);
    const dotEls = $$('.offer-dot', dotsEl);

    function showOffer(nextIdx) {
      idx = ((nextIdx % slides.length) + slides.length) % slides.length;
      slideEls.forEach((el, i) => el.classList.toggle('is-active', i === idx));
      dotEls.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    }

    $('#offerPrevBtn').addEventListener('click', () => showOffer(idx - 1));
    $('#offerNextBtn').addEventListener('click', () => showOffer(idx + 1));
    dotsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dot]');
      if (btn) showOffer(Number(btn.dataset.dot));
    });
  }

  /* ------------------------------------------------------------------------
     8. THE PROGRAM BOOK (CONTINUOUS SCROLL-DRIVEN 3D BOOK + MOBILE STACK)
     ------------------------------------------------------------------------ */
  function initProgramBook() {
    const b = DATA.book;
    const chapters = b.chapters;
    $('#bookEyebrow').textContent = b.eyebrow;
    $('#bookTitle').textContent = b.title;

    $('#bookChips').innerHTML =
      `<button type="button" class="book-chip is-active" data-ch="-1">Cover</button>` +
      chapters
        .map((ch, i) => `<button type="button" class="book-chip" data-ch="${i}">${ch.short}</button>`)
        .join('');

    // Mobile clean single-column stack
    $('#bookMobileStack').innerHTML = chapters
      .map(
        (ch) => `
      <article class="book-mobile-card">
        <img src="${ch.img}" alt="${ch.title}" />
        <span class="page-kicker">${ch.kicker}</span>
        <h3>${ch.title}</h3>
        <p>${ch.body}</p>
        <div class="page-stat-row">
          <span>${ch.statLabel}</span>
          <strong>${ch.statValue}</strong>
        </div>
      </article>`
      )
      .join('');

    // Desktop 3D leaves
    const leavesContainer = $('#bookLeaves');
    const baseLeft = $('#bookBaseLeft');
    const baseRight = $('#bookBaseRight');
    const chassis = $('#bookChassis');
    const scrollTrack = $('#bookScrollTrack');

    const renderPhotoFace = (ch) => `
      <div class="page-content page-left-spread">
        <div class="page-spread-top">
          <span class="page-kicker">${ch.kicker}</span>
          <span class="page-num-tag">CH. ${ch.num}</span>
        </div>
        <div class="page-photo"><img src="${ch.img}" alt="${ch.title}" /></div>
        <div class="page-tips-grid">
          <div class="page-tip-pill">${ch.tipLeft || ch.statLabel}</div>
          <div class="page-tip-pill is-gold">${ch.tipRight || ch.statValue}</div>
        </div>
        <div class="page-stat-row"><span>${ch.statLabel}</span><strong>${ch.statValue}</strong></div>
      </div>`;

    const renderTextFace = (ch) => `
      <div class="page-content page-right-spread">
        <div>
          <span class="page-kicker">${ch.kicker}</span>
          <div class="page-inline-photo"><img src="${ch.img}" alt="${ch.title}" /></div>
          <h3 class="page-title">${ch.title}</h3>
          <p class="page-body">${ch.body}</p>
          ${ch.highlights ? `
            <ul class="page-highlights">
              ${ch.highlights.map((h) => `<li>${h}</li>`).join('')}
            </ul>
          ` : ''}
        </div>
        <div class="page-stat-row">
          <span>CHAPTER ${ch.num} / 06</span>
          <a href="#booking" class="page-book-link">Book Tour &rarr;</a>
        </div>
      </div>`;

    baseLeft.innerHTML = `<div class="page-content leather-cover" style="box-shadow:none;"><span class="cover-sub">RAMGOLD CLUB MANUAL</span><strong class="cover-title" style="font-size:24px;">BALASORE · 756001</strong></div>`;
    baseRight.innerHTML = renderTextFace(chapters[chapters.length - 1]);

    // Build 6 turning leaves (Leaf 0: Embossed Cover -> Ch1 photo; Leaf 1..5: Ch(i) text -> Ch(i+1) photo)
    const leafData = [];
    leafData.push({
      front: `
        <div class="leather-cover" style="height:100%;">
          <div class="cover-head-row">
            <div class="cover-seal"><img src="assets/logo.png" alt="RAMGOLD FITNESS" /></div>
            <div>
              <span class="cover-pill">MEMBER BLUEPRINT · 05:30–23:00</span>
              <h3 class="cover-title">${b.coverTitle}</h3>
              <p class="cover-sub">${b.coverSub}</p>
            </div>
          </div>
          <div class="cover-toc">
            ${chapters.map((c) => `<div class="cover-toc-row"><strong>${c.num}</strong><span>${c.title}</span></div>`).join('')}
          </div>
          <div class="cover-footer-row">
            <span>6 GUIDES INSIDE</span>
            <strong>SCROLL TO OPEN &rarr;</strong>
          </div>
        </div>`,
      back: renderPhotoFace(chapters[0])
    });

    for (let i = 0; i < chapters.length - 1; i++) {
      leafData.push({
        front: renderTextFace(chapters[i]),
        back: renderPhotoFace(chapters[i + 1])
      });
    }

    leavesContainer.innerHTML = leafData
      .map(
        (ld, i) => `
      <div class="book-leaf" data-leaf="${i}">
        <div class="leaf-face leaf-front">${ld.front}<div class="leaf-shadow"></div></div>
        <div class="leaf-face leaf-back">${ld.back}<div class="leaf-shadow"></div></div>
      </div>`
      )
      .join('');

    const leaves = $$('.book-leaf', leavesContainer);
    const shadows = leaves.map((l) => l.querySelectorAll('.leaf-shadow'));
    const chips = $$('.book-chip', $('#bookChips'));
    const totalSteps = leaves.length; // 6 turns (0 -> 6)

    // Cached scroll measurements (desktop 2-page spread & mobile 1-page 3D flip)
    let trackTop = 0;
    let trackDist = 1;
    let chassisW = 400;
    let isDesktopBook = window.innerWidth > 820;

    const stickyEl = $('.book-sticky', scrollTrack);
    function measureBook() {
      isDesktopBook = window.innerWidth > 820;
      const rect = scrollTrack.getBoundingClientRect();
      trackTop = rect.top + window.scrollY;
      const stickyH = stickyEl ? stickyEl.offsetHeight + (isDesktopBook ? 74 : 84) : window.innerHeight;
      trackDist = Math.max(1, scrollTrack.offsetHeight - stickyH);
      chassisW = chassis.clientWidth || 340;
      renderBook(p);
    }

    const pageBadge = $('#bookPageBadge');
    const prevBtn = $('#bookPrevBtn');
    const nextBtn = $('#bookNextBtn');

    let lastLeftRendered = -2;
    let p = 0;
    let targetP = 0;
    let bookRaf = 0;

    function renderBook(val) {
      if (isDesktopBook) {
        // Desktop: smoothly center 2-page spread in whole pixels as Cover opens
        const openRatio = Math.max(0, Math.min(1, val));
        const shiftX = Math.round(openRatio * chassisW * 0.5);
        chassis.style.transform = `translate3d(${shiftX}px, 0, 0)`;
        baseLeft.style.opacity = openRatio > 0.05 ? '1' : '0';

        // Keep baseLeft synced cleanly with the active left chapter photo spread (rock-solid crisp text & photo at all angles)
        const snapLeftChap = val >= 0.98 ? Math.min(chapters.length - 1, Math.max(0, Math.floor(val + 0.02) - 1)) : -1;
        if (snapLeftChap !== lastLeftRendered) {
          lastLeftRendered = snapLeftChap;
          baseLeft.innerHTML = snapLeftChap < 0
            ? `<div class="leather-cover" style="height:100%;box-shadow:none;"><span class="cover-sub">RAMGOLD CLUB MANUAL</span><strong class="cover-title" style="font-size:24px;">BALASORE · 756001</strong></div>`
            : renderPhotoFace(chapters[snapLeftChap]);
        }
      } else {
        // Mobile: keep single-page 3D hardcover centered in viewport
        chassis.style.transform = 'translate3d(0px, 0, 0)';
        baseLeft.style.opacity = '0';
      }

      // Determine which resting leaf sits on top of the left and right piles
      let topRightIdx = -1;
      let topLeftIdx = -1;
      for (let i = 0; i < totalSteps; i++) {
        const t = Math.max(0, Math.min(1, val - i));
        if (t < 1 && topRightIdx === -1) topRightIdx = i;
        if (t > 0) topLeftIdx = i;
      }

      for (let i = 0; i < totalSteps; i++) {
        const t = Math.max(0, Math.min(1, val - i));
        const leaf = leaves[i];
        const isTurning = t > 0 && t < 1;

        // On mobile, hide already-turned leaves past 95deg so only the active single page stays on screen
        const show = isDesktopBook
          ? (isTurning || i === topRightIdx || i === topLeftIdx)
          : (isTurning || i === topRightIdx);
        leaf.style.visibility = show ? 'visible' : 'hidden';

        if (!show) continue;

        if (!isDesktopBook && isTurning && t > 0.36) {
          leaf.style.opacity = Math.max(0, 1 - (t - 0.36) / 0.22).toFixed(2);
        } else {
          leaf.style.opacity = '1';
        }

        const deg = -180 * t;
        const lift = isTurning ? Math.sin(Math.PI * t) * 14 : 0;
        const zIndex = isTurning ? 50 + i : t >= 1 ? 10 + i : 30 - i;
        leaf.style.zIndex = String(zIndex);
        // Resting left leaves sit slightly in front of baseLeft (translateZ(-4px)) in preserve-3d
        const restZ = deg === 0 ? (0.4 - i * 0.05) : (0.4 + i * 0.05);
        leaf.style.transform = isTurning
          ? `translate3d(0, 0, ${lift.toFixed(1)}px) rotateY(${deg.toFixed(2)}deg)`
          : `translateZ(${restZ.toFixed(2)}px) rotateY(${deg === 0 ? 0 : -180}deg)`;

        const shOp = isTurning ? Math.sin(Math.PI * t) * 0.45 : 0;
        shadows[i][0].style.opacity = shOp.toFixed(2);
        shadows[i][1].style.opacity = shOp.toFixed(2);
      }

      const activeChap = Math.min(chapters.length - 1, Math.max(0, Math.round(val - 1)));
      chips.forEach((c) => {
        const idx = Number(c.dataset.ch);
        c.classList.toggle('is-active', val < 0.4 ? idx === -1 : idx === activeChap);
      });
      if (pageBadge) {
        pageBadge.textContent = val < 0.4 ? 'COVER' : `${String(activeChap + 1).padStart(2, '0')} / ${String(chapters.length).padStart(2, '0')}`;
      }
      if (prevBtn) prevBtn.disabled = val <= 0.1;
      if (nextBtn) nextBtn.disabled = val >= totalSteps - 0.1;
    }

    function tickBook() {
      const diff = targetP - p;
      if (Math.abs(diff) < 0.002) {
        p = targetP;
        renderBook(p);
        bookRaf = 0;
        return;
      }
      p += diff * 0.09;
      renderBook(p);
      bookRaf = requestAnimationFrame(tickBook);
    }

    function flipToStep(stepVal) {
      targetP = Math.max(0, Math.min(totalSteps, stepVal));
      if (!bookRaf) bookRaf = requestAnimationFrame(tickBook);
    }

    measureBook();
    window.addEventListener('load', measureBook, { once: true });
    window.addEventListener('resize', measureBook, { passive: true });
    renderBook(0);

    window.addEventListener(
      'scroll',
      () => {
        const prog = Math.max(0, Math.min(1, (window.scrollY - trackTop) / trackDist));
        targetP = prog * totalSteps;
        if (!bookRaf) bookRaf = requestAnimationFrame(tickBook);
      },
      { passive: true }
    );

    if (prevBtn) prevBtn.addEventListener('click', () => flipToStep(Math.round(targetP) - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => flipToStep(Math.round(targetP) + 1));

    // Swipe support on the book stage for mobile touch flipping
    let bookTouchX = null;
    const bookStage = $('#bookStage');
    bookStage.addEventListener('pointerdown', (e) => {
      if (isDesktopBook) return;
      bookTouchX = e.clientX;
    });
    bookStage.addEventListener('pointerup', (e) => {
      if (isDesktopBook || bookTouchX === null) return;
      const dx = e.clientX - bookTouchX;
      bookTouchX = null;
      if (Math.abs(dx) < 35) return;
      flipToStep(dx < 0 ? Math.round(targetP) + 1 : Math.round(targetP) - 1);
    });

    // Chapter chips jump smoothly to spread
    $('#bookChips').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ch]');
      if (!btn) return;
      const chIdx = Number(btn.dataset.ch);
      flipToStep(chIdx + 1);
    });
  }

  /* ------------------------------------------------------------------------
     9. LIFT & RECOVER (SPLIT VIDEO WIPE + 3D FLOORPLAN MODAL)
     ------------------------------------------------------------------------ */
  function initWipeAndFloorplan() {
    const w = DATA.wipeSection;
    if ($('#wipeEyebrow')) $('#wipeEyebrow').textContent = w.eyebrow || 'REAL TRANSFORMATION';
    $('#wipeBgTrack').textContent = w.marqueeText.repeat(6);
    $('#wipeLeftLabel').textContent = w.leftLabel;
    $('#wipeRightLabel').textContent = w.rightLabel;

    const leftVid = $('#wipeLeftVideo');
    leftVid.dataset.srcDesktop = w.leftVideo.desktop;
    leftVid.dataset.srcMobile = w.leftVideo.mobile;
    leftVid.poster = w.leftVideo.poster;

    const rightVid = $('#wipeRightVideo');
    rightVid.dataset.srcDesktop = w.rightVideo.desktop;
    rightVid.dataset.srcMobile = w.rightVideo.mobile;
    rightVid.poster = w.rightVideo.poster;

    const card = $('#wipeCard');
    const clipLayer = $('#wipeClipLayer');
    const divider = $('#wipeDivider');

    let pct = 52;
    let userTouched = false;
    let wipeVisible = false;
    let sweepRaf = 0;
    let sweepPhase = 0;

    function applyPct(nextPct) {
      pct = Math.max(8, Math.min(92, nextPct));
      clipLayer.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`;
      divider.style.left = `${pct.toFixed(2)}%`;
      divider.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
    applyPct(52);

    function tickSweep() {
      if (userTouched || !wipeVisible) {
        sweepRaf = 0;
        return;
      }
      sweepPhase += 0.022;
      applyPct(50 + Math.sin(sweepPhase) * 22);
      sweepRaf = requestAnimationFrame(tickSweep);
    }

    const wipeIO = new IntersectionObserver(
      (entries) => {
        wipeVisible = entries[0].isIntersecting;
        if (wipeVisible && !userTouched && !sweepRaf) {
          sweepRaf = requestAnimationFrame(tickSweep);
        }
      },
      { threshold: 0.15 }
    );
    wipeIO.observe(card);

    let dragging = false;
    let cardLeft = 0;
    let cardWidth = 1;
    let pendingWipePct = null;
    let wipeDragRaf = 0;

    function updateFromClientX(cx) {
      pendingWipePct = ((cx - cardLeft) / cardWidth) * 100;
      if (!wipeDragRaf) {
        wipeDragRaf = requestAnimationFrame(() => {
          wipeDragRaf = 0;
          if (pendingWipePct !== null) applyPct(pendingWipePct);
        });
      }
    }

    card.addEventListener('pointerdown', (e) => {
      userTouched = true;
      dragging = true;
      const r = card.getBoundingClientRect();
      cardLeft = r.left;
      cardWidth = r.width || 1;
      updateFromClientX(e.clientX);
      card.setPointerCapture(e.pointerId);
    });
    card.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    const endWipeDrag = () => { dragging = false; };
    card.addEventListener('pointerup', endWipeDrag);
    card.addEventListener('pointercancel', endWipeDrag);

    divider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { userTouched = true; applyPct(pct - 5); }
      if (e.key === 'ArrowRight') { userTouched = true; applyPct(pct + 5); }
    });

    // 3D Isometric Floorplan Modal
    const fpModal = $('#floorplanModal');
    const isoPlate = $('#isoPlate');
    const zones = w.floorplanZones;
    let activeFpIdx = 0;

    isoPlate.innerHTML = zones
      .map(
        (z, i) => `
      <button type="button" class="iso-zone ${i === 0 ? 'is-active' : ''}" data-fp="${i}">
        <strong>${z.name}</strong>
        <span>${z.level}</span>
      </button>`
      )
      .join('');

    function selectFpZone(idx) {
      activeFpIdx = idx;
      const z = zones[idx];
      $$('.iso-zone', isoPlate).forEach((el, i) => el.classList.toggle('is-active', i === idx));
      $('#fpZoneLevel').textContent = z.level;
      $('#fpZoneName').textContent = z.name;
      $('#fpZoneMetric').textContent = z.metric;
      $('#fpZoneDesc').textContent = z.desc;
    }
    selectFpZone(0);

    isoPlate.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fp]');
      if (btn) selectFpZone(Number(btn.dataset.fp));
    });

    function openFpModal() {
      fpModal.hidden = false;
      fpModal.setAttribute('aria-hidden', 'false');
    }
    function closeFpModal() {
      fpModal.hidden = true;
      fpModal.setAttribute('aria-hidden', 'true');
    }

    $('#openFloorplanBtn').addEventListener('click', openFpModal);
    $('#fpModalClose').addEventListener('click', closeFpModal);
    fpModal.addEventListener('click', (e) => {
      if (e.target === fpModal) closeFpModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !fpModal.hidden) closeFpModal();
    });

    $('#fpUseZoneBtn').addEventListener('click', () => {
      const chosen = zones[activeFpIdx].name;
      const notesEl = $('#guestNotes');
      if (notesEl) notesEl.value = `Interested in touring / joining: ${chosen}`;
      closeFpModal();
      $('#booking').scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     10. EVERY NIGHT HAS A SESSION (CRIMSON MARQUEE + DETAILS PANEL)
     ------------------------------------------------------------------------ */
  function initEveningSessions() {
    const eData = DATA.eveningSessions;
    $('#sessionsEyebrow').textContent = eData.eyebrow;
    $('#sessionsTitle').textContent = eData.title;
    $('#sessionsSub').textContent = eData.subtitle;

    const list = eData.sessions;
    const doubled = list.concat(list);
    const track = $('#sessionsTrack');
    const wrap = $('#sessionsMarqueeWrap');

    track.innerHTML = doubled
      .map(
        (s, i) => `
      <article class="session-card ${i === 0 ? 'is-active' : ''}" data-sidx="${i % list.length}" tabindex="0">
        <div class="session-photo">
          <img src="${s.img}" alt="${s.title}" />
          <span class="day-pill">${s.day}</span>
        </div>
        <div class="session-bar">
          <strong>${s.title}</strong>
          <span class="session-arrow" aria-hidden="true">&#8594;</span>
        </div>
      </article>`
      )
      .join('');

    const cards = $$('.session-card', track);

    function showSession(origIdx) {
      const s = list[origIdx];
      $('#sdWhen').textContent = `When: ${s.fullDay}`;
      $('#sdCat').textContent = s.category;
      $('#sdVal').textContent = s.value;
      $('#sdDesc').textContent = s.desc;
      cards.forEach((c) => c.classList.toggle('is-active', Number(c.dataset.sidx) === origIdx));
    }
    showSession(0);

    track.addEventListener('mouseover', (e) => {
      const card = e.target.closest('.session-card');
      if (!card) return;
      showSession(Number(card.dataset.sidx));
    });

    track.addEventListener('click', (e) => {
      const card = e.target.closest('.session-card');
      if (!card) return;
      showSession(Number(card.dataset.sidx));
      wrap.classList.toggle('is-paused');
    });
  }

  /* ------------------------------------------------------------------------
     11. INTERESTED FOR ADMISSION (WHATSAPP DIRECT + PASSWORD-PROTECTED HR PDF)
     ------------------------------------------------------------------------ */
  function buildAdmissionsPdfBlob(rows, reportOpts = {}) {
    const enc = new TextEncoder();
    const parts = [];
    let byteLen = 0;
    const pushStr = (s) => {
      const b = enc.encode(s);
      parts.push(b);
      byteLen += b.length;
    };

    const pdfEsc = (val) =>
      String(val == null ? '' : val)
        .replace(/₹/g, 'Rs.')
        .replace(/[—–]/g, '-')
        .replace(/·/g, '|')
        .replace(/×/g, 'x')
        .replace(/[^\x20-\x7E]/g, ' ')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)')
        .replace(/\s+/g, ' ')
        .trim();

    const fmtDate = (iso) => {
      const d = new Date(iso || Date.now());
      if (Number.isNaN(d.getTime())) return String(iso || '').slice(0, 16);
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    const clip = (s, max) => (s.length > max ? `${s.slice(0, max - 2)}..` : s);
    const nowLabel = fmtDate(new Date().toISOString());
    const reportTitle = reportOpts.title || 'RAMGOLD FITNESS - ADMISSION INQUIRIES';
    const batchLabel = reportOpts.batchLabel || 'Leads';
    const footerNote = reportOpts.footerNote || 'Confidential HR & Owner Record | RAMGOLD FITNESS';
    const ROWS_PER_PAGE = 16;
    const pagesRows = [];
    for (let i = 0; i < rows.length; i += ROWS_PER_PAGE) {
      pagesRows.push(rows.slice(i, i + ROWS_PER_PAGE));
    }
    if (!pagesRows.length) pagesRows.push([]);
    const totalPages = pagesRows.length;

    const totalObjs = 4 + totalPages * 2;
    const pageObjIds = [];
    const contentStreams = [];

    for (let pIdx = 0; pIdx < totalPages; pIdx++) {
      const pageNum = pIdx + 1;
      const chunk = pagesRows[pIdx];
      const ops = [];

      // Crimson header bar + gold rule
      ops.push('0.545 0.067 0.110 rg 0 532 842 63 re f');
      ops.push('0.961 0.773 0.094 rg 0 529 842 3 re f');
      ops.push(`BT /F2 17 Tf 1 1 1 rg 28 560 Td (${pdfEsc(reportTitle)}) Tj ET`);
      ops.push(`BT /F1 9.5 Tf 0.96 0.90 0.85 rg 28 543 Td (${pdfEsc(`Gopalgaon, Balasore | Downloaded: ${nowLabel} | ${batchLabel}: ${rows.length} | Page ${pageNum} of ${totalPages}`)}) Tj ET`);

      // Table header strip
      ops.push('0.965 0.937 0.886 rg 24 493 794 24 re f');
      ops.push('0.85 0.80 0.74 RG 0.8 w 24 493 m 818 493 l S');
      const cols = [
        [32, '#'],
        [56, 'SUBMITTED'],
        [156, 'FULL NAME'],
        [292, 'PHONE'],
        [394, 'AGE'],
        [432, 'HEIGHT'],
        [500, 'WEIGHT'],
        [558, 'PREFERRED PLAN & DETAILS']
      ];
      cols.forEach(([x, label]) => {
        ops.push(`BT /F2 8.5 Tf 0.09 0.07 0.06 rg ${x} 501 Td (${pdfEsc(label)}) Tj ET`);
      });

      // Rows
      let y = 467;
      chunk.forEach((r, idx) => {
        const rowNum = pIdx * ROWS_PER_PAGE + idx + 1;
        if (idx % 2 === 1) {
          ops.push(`0.985 0.978 0.965 rg 24 ${y - 6} 794 25 re f`);
        }
        ops.push(`0.90 0.88 0.85 RG 0.5 w 24 ${y - 6} m 818 ${y - 6} l S`);

        const cells = [
          [32, String(rowNum)],
          [56, fmtDate(r.timestamp)],
          [156, clip(pdfEsc(r.name || '-'), 24)],
          [292, clip(pdfEsc(r.phone || '-'), 18)],
          [394, clip(pdfEsc(r.age || '-'), 5)],
          [432, clip(pdfEsc(r.height || '-'), 11)],
          [500, clip(pdfEsc(r.weight ? `${r.weight} kg` : '-'), 9)]
        ];
        cells.forEach(([x, txt]) => {
          ops.push(`BT /F1 8.5 Tf 0.12 0.10 0.09 rg ${x} ${y + 5} Td (${txt}) Tj ET`);
        });

        const planTxt = clip(pdfEsc(r.plan || 'Monthly Plan'), 46);
        const pkgTxt = r.attachedPackage ? clip(pdfEsc(`+ Builder: ${r.attachedPackage}`), 52) : '';
        if (pkgTxt) {
          ops.push(`BT /F2 8 Tf 0.545 0.067 0.110 rg 558 ${y + 8} Td (${planTxt}) Tj ET`);
          ops.push(`BT /F1 7.3 Tf 0.35 0.32 0.30 rg 558 ${y - 2} Td (${pkgTxt}) Tj ET`);
        } else {
          ops.push(`BT /F1 8.3 Tf 0.12 0.10 0.09 rg 558 ${y + 5} Td (${planTxt}) Tj ET`);
        }

        y -= 27;
      });

      // Footer
      ops.push('0.85 0.82 0.78 RG 0.6 w 24 34 m 818 34 l S');
      ops.push(`BT /F1 8 Tf 0.42 0.39 0.37 rg 28 20 Td (${pdfEsc(footerNote)}) Tj ET`);

      contentStreams.push(ops.join('\n'));
    }

    pushStr('%PDF-1.4\n');
    const offsets = new Array(totalObjs + 1).fill(0);

    for (let pIdx = 0; pIdx < totalPages; pIdx++) {
      pageObjIds.push(5 + pIdx * 2);
    }

    const writeObj = (num, bodyStr) => {
      offsets[num] = byteLen;
      pushStr(`${num} 0 obj\n${bodyStr}\nendobj\n`);
    };

    writeObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    writeObj(2, `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${totalPages} >>`);
    writeObj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    writeObj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

    for (let pIdx = 0; pIdx < totalPages; pIdx++) {
      const pageObjId = 5 + pIdx * 2;
      const contentObjId = pageObjId + 1;
      const streamStr = contentStreams[pIdx];
      const streamBytes = enc.encode(streamStr).length;
      writeObj(
        pageObjId,
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>`
      );
      writeObj(
        contentObjId,
        `<< /Length ${streamBytes} >>\nstream\n${streamStr}\nendstream`
      );
    }

    const xrefStart = byteLen;
    pushStr(`xref\n0 ${totalObjs + 1}\n`);
    pushStr('0000000000 65535 f \n');
    for (let i = 1; i <= totalObjs; i++) {
      pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

    return new Blob(parts, { type: 'application/pdf' });
  }

  function initBooking() {
    const bk = DATA.booking;
    if (bk) {
      $('#bookingEyebrow').textContent = bk.eyebrow;
      $('#bookingTitle').textContent = bk.title;
      if ($('#bookingSub') && bk.subtitle) $('#bookingSub').textContent = bk.subtitle;
    }

    const STORAGE_KEY = 'ramgold_hr_inquiries_v1';
    const STORAGE_ALL_KEY = 'ramgold_hr_all_inquiries_v1';
    const HR_PASS = 'Ramgold@2027';

    const nameInput = $('#guestName');
    const phoneInput = $('#guestPhone');
    const ageInput = $('#guestAge');
    const heightInput = $('#guestHeight');
    const weightInput = $('#guestWeight');
    const planSelect = $('#guestPlan');
    const submitBtnText = $('#submitBtnText');
    const hrSheetDot = $('#hrSheetDot');
    const hrSheetStatus = $('#hrSheetStatus');
    const hrAllCount = $('#hrAllCount');
    const hrSavedCount = $('#hrSavedCount');
    const hrExportAllPdfBtn = $('#hrExportAllPdfBtn');
    const hrExportNewPdfBtn = $('#hrExportNewPdfBtn');
    const hrPassPanel = $('#hrPassPanel');
    const hrPassLabel = $('#hrPassLabel');
    const hrPassInput = $('#hrPassInput');
    const hrUnlockDownloadBtn = $('#hrUnlockDownloadBtn');
    const hrCancelPassBtn = $('#hrCancelPassBtn');
    const hrPassMsg = $('#hrPassMsg');

    let pendingExportType = 'new'; // 'all' | 'new'

    if (planSelect && bk && Array.isArray(bk.plans)) {
      planSelect.innerHTML = bk.plans.map((p) => `<option value="${p}">${p}</option>`).join('');
    }
    if (submitBtnText) submitBtnText.textContent = 'Save Interest for Admission';

    const readList = (key) => {
      try {
        return JSON.parse(localStorage.getItem(key) || '[]');
      } catch {
        return [];
      }
    };

    // Backfill master All Customers register once if New list already has entries
    (() => {
      try {
        if (!localStorage.getItem(STORAGE_ALL_KEY)) {
          const curNew = readList(STORAGE_KEY);
          if (curNew.length) localStorage.setItem(STORAGE_ALL_KEY, JSON.stringify(curNew));
        }
      } catch {}
    })();

    const getAllList = () => readList(STORAGE_ALL_KEY);
    const getNewList = () => readList(STORAGE_KEY);

    function refreshHrBar(customNote) {
      const allList = getAllList();
      const newList = getNewList();
      if (hrAllCount) hrAllCount.textContent = String(allList.length);
      if (hrSavedCount) hrSavedCount.textContent = String(newList.length);
      if (hrSheetDot) hrSheetDot.classList.toggle('is-live', newList.length > 0 || allList.length > 0);
      if (hrSheetStatus) {
        hrSheetStatus.textContent = customNote || `All Registered: ${allList.length} · New Batch: ${newList.length}`;
      }
    }

    refreshHrBar();

    const setPassMsg = (text, isErr = false) => {
      if (!hrPassMsg) return;
      hrPassMsg.textContent = text;
      hrPassMsg.classList.toggle('is-err', isErr);
    };

    const openPassModalFor = (type) => {
      if (!hrPassPanel) return;
      const isSameOpen = !hrPassPanel.hidden && pendingExportType === type;
      if (isSameOpen) {
        hrPassPanel.hidden = true;
        return;
      }
      pendingExportType = type;
      hrPassPanel.hidden = false;

      if (type === 'all') {
        const count = getAllList().length;
        if (hrPassLabel) hrPassLabel.textContent = 'HR & Owner Password — All Customers Master List (Full History)';
        setPassMsg(
          count > 0
            ? `Downloads complete history of all ${count} registered customer${count === 1 ? '' : 's'} (keeps records).`
            : 'No registered customers yet.',
          false
        );
      } else {
        const count = getNewList().length;
        if (hrPassLabel) hrPassLabel.textContent = 'HR & Owner Password — New Customers PDF (Refreshes New list after download)';
        setPassMsg(
          count > 0
            ? `Downloads ${count} new customer${count === 1 ? '' : 's'} and clears New batch for upcoming entries.`
            : 'No new customers waiting right now.',
          false
        );
      }

      if (hrPassInput) {
        hrPassInput.value = '';
        hrPassInput.focus();
      }
    };

    if (hrExportAllPdfBtn) {
      hrExportAllPdfBtn.addEventListener('click', () => openPassModalFor('all'));
    }
    if (hrExportNewPdfBtn) {
      hrExportNewPdfBtn.addEventListener('click', () => openPassModalFor('new'));
    }

    if (hrCancelPassBtn && hrPassPanel) {
      hrCancelPassBtn.addEventListener('click', () => {
        hrPassPanel.hidden = true;
        if (hrPassInput) hrPassInput.value = '';
        setPassMsg('Accessible only to authorized HR & Club Owner.', false);
      });
    }

    const triggerUnlockAndDownload = () => {
      const entered = hrPassInput ? hrPassInput.value : '';
      if (entered !== HR_PASS) {
        setPassMsg('Incorrect HR / Owner password. Access denied.', true);
        if (hrPassInput) {
          hrPassInput.focus();
          hrPassInput.select();
        }
        return;
      }

      const isAll = pendingExportType === 'all';
      const rows = isAll ? getAllList() : getNewList();
      if (!rows.length) {
        setPassMsg(isAll ? 'No registered customers to download yet.' : 'No new customers to download yet.', true);
        return;
      }

      const pdfBlob = buildAdmissionsPdfBlob(
        rows,
        isAll
          ? {
              title: 'RAMGOLD FITNESS - ALL REGISTERED CUSTOMERS',
              batchLabel: 'Total Registered',
              footerNote: 'Confidential HR & Owner Master Register | RAMGOLD FITNESS (Full History Retained)'
            }
          : {
              title: 'RAMGOLD FITNESS - NEW CUSTOMERS BATCH',
              batchLabel: 'New Customers',
              footerNote: 'Confidential HR & Owner Record | RAMGOLD FITNESS (New Batch Refreshed on Download)'
            }
      );

      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(pdfBlob);
      a.download = isAll
        ? `RAMGOLD-All-Customers-${stamp}.pdf`
        : `RAMGOLD-New-Customers-${stamp}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);

      if (!isAll) {
        // Clear New Customers batch so upcoming customers start a fresh PDF; keep All Customers intact
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {}
        fetch('/api/inquiries', { method: 'DELETE' }).catch(() => {});
      }

      if (hrPassInput) hrPassInput.value = '';
      if (hrPassPanel) hrPassPanel.hidden = true;
      setPassMsg('Accessible only to authorized HR & Club Owner.', false);
      refreshHrBar(
        isAll
          ? `All Customers PDF downloaded (${rows.length} total retained)`
          : `New Customers PDF downloaded (${rows.length}) · New batch refreshed to 0`
      );
    };

    if (hrUnlockDownloadBtn) {
      hrUnlockDownloadBtn.addEventListener('click', triggerUnlockAndDownload);
    }
    if (hrPassInput) {
      hrPassInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          triggerUnlockAndDownload();
        }
      });
    }

    window.updateCarriedSplitUI = () => {
      const has = Boolean(state.carriedSplit);
      $('#carriedBanner').hidden = !has;
      if (has) $('#carriedText').textContent = state.carriedSplit.summary;
    };

    $('#carriedClearBtn').addEventListener('click', () => {
      state.carriedSplit = null;
      window.updateCarriedSplitUI();
    });

    $('#bookingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();
      const age = ageInput.value.trim();
      const height = heightInput.value.trim();
      const weight = weightInput.value.trim();
      const plan = planSelect ? planSelect.value : '';
      const fb = $('#bookingFeedback');
      fb.hidden = false;

      if (!name || phone.length < 8) {
        fb.classList.remove('is-ok');
        fb.textContent = 'Please enter your name and valid phone number.';
        return;
      }

      const attachedPackage = state.carriedSplit ? state.carriedSplit.summary : '';
      const record = {
        timestamp: new Date().toISOString(),
        modeLabel: 'INTERESTED FOR ADMISSION',
        name,
        phone,
        age,
        height,
        weight,
        plan,
        attachedPackage
      };

      const splitLine = attachedPackage ? `\nPackage: ${attachedPackage}` : '';
      const planLine = plan ? `\nPlan: ${plan}` : '';
      const waMsg = encodeURIComponent(
        `Hi RAMGOLD FITNESS! INTERESTED FOR ADMISSION\nName: ${name}\nPhone: ${phone}` +
        (age ? `\nAge: ${age}` : '') +
        (height ? `\nHeight: ${height}` : '') +
        (weight ? `\nWeight: ${weight} kg` : '') +
        planLine +
        splitLine
      );
      const waPhone = (DATA.brand.whatsapp || DATA.brand.phone || '').replace(/\D/g, '');
      const waUrl = `https://wa.me/${waPhone}?text=${waMsg}`;

      // Open WhatsApp synchronously on user submit so browsers allow it directly
      window.open(waUrl, '_blank', 'noopener');

      // Save in BOTH: permanent All Customers master register + New Customers pending batch
      const allExisting = getAllList();
      allExisting.unshift(record);
      const newExisting = getNewList();
      newExisting.unshift(record);
      try {
        localStorage.setItem(STORAGE_ALL_KEY, JSON.stringify(allExisting.slice(0, 2000)));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newExisting.slice(0, 500)));
      } catch {}
      refreshHrBar();

      // Append to local dev-server CSV if running on npm start (ignored quietly on static host)
      fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      }).catch(() => {});

      fb.classList.add('is-ok');
      fb.innerHTML = `<span><strong>Admission interest saved!</strong> ${name}${age ? ` (${age}y` : ''}${height ? `, ${height}` : ''}${weight ? `, ${weight}kg)` : age ? ')' : ''}</span>`;
    });
  }

  /* ------------------------------------------------------------------------
     12. LAZY VIDEOS (600px LOAD MARGIN, 540p MOBILE/SAVEDATA, >=15% PLAY)
     ------------------------------------------------------------------------ */
  function initLazyVideos() {
    const videos = $$('video.lazy-video');
    if (!videos.length) return;

    const useMobile =
      window.innerWidth <= 820 ||
      Boolean(navigator.connection && navigator.connection.saveData);

    const loadIO = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const v = entry.target;
          if (!v.dataset.loaded) {
            const src = useMobile && v.dataset.srcMobile ? v.dataset.srcMobile : v.dataset.srcDesktop;
            if (src) {
              v.src = src;
              v.dataset.loaded = '1';
              v.load();
            }
          }
          obs.unobserve(v);
        });
      },
      { rootMargin: '600px 0px' }
    );

    const playIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const v = entry.target;
          if (entry.intersectionRatio >= 0.15) {
            if (!v.dataset.loaded) {
              const src = useMobile && v.dataset.srcMobile ? v.dataset.srcMobile : v.dataset.srcDesktop;
              if (src) {
                v.src = src;
                v.dataset.loaded = '1';
              }
            }
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { threshold: [0, 0.15] }
    );

    videos.forEach((v) => {
      loadIO.observe(v);
      playIO.observe(v);
    });
  }

  /* ------------------------------------------------------------------------
     FOOTER POPULATE & BOOTSTRAP
     ------------------------------------------------------------------------ */
  function initFooter() {
    if ($('#footerBrandSub')) $('#footerBrandSub').textContent = DATA.brand.subtitle;
    if ($('#footerBrandName')) $('#footerBrandName').textContent = `${DATA.brand.name} — ${DATA.brand.subtitle}`;
    if ($('#footerAddress')) $('#footerAddress').textContent = DATA.brand.address;
    if ($('#footerHoursWeek')) $('#footerHoursWeek').textContent = `${DATA.hours[1].open} – ${DATA.hours[1].close}`;
    if ($('#footerHoursSun')) $('#footerHoursSun').textContent = `${DATA.hours[0].open} – ${DATA.hours[0].close}`;
    if ($('#footerHours')) $('#footerHours').textContent = 'Open 7 Days · Morning, Zumba & Late Night Floor';
    if ($('#footerPhoneLink')) $('#footerPhoneLink').textContent = DATA.brand.phone;
    if ($('#footerContact')) {
      $('#footerContact').textContent = `${DATA.brand.instagram} ↗`;
      if (DATA.brand.instagramUrl && $('#footerContact').tagName === 'A') {
        $('#footerContact').href = DATA.brand.instagramUrl;
      }
    }
  }

  function initScrollReveals() {
    const targets = $$('.section-head, .combo-card, .offers-card, .wipe-card, .simple-form-card, .gate-screen-panel, .cafe-banner');
    if (!targets.length) return;
    targets.forEach((el) => el.setAttribute('data-reveal', ''));
    const revealIO = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    targets.forEach((el) => revealIO.observe(el));
  }

  /* ------------------------------------------------------------------------
     4C. COLLAGE STAGE (SCROLL-SCATTERED PHOTOS + ROLLING 25 KG PLATE)
     ------------------------------------------------------------------------ */
  function initCollageStage() {
    const sec = $('#sec-collage');
    const photos = $$('.c-photo', sec);
    const plate = $('#rollingPlate');
    if (!sec || !photos.length) return;

    const specs = photos.map((el) => ({
      el,
      x: Number(el.dataset.x || 0),
      y: Number(el.dataset.y || 0),
      r: Number(el.dataset.r || 0)
    }));

    let secTop = 0;
    let secDist = 1;
    let maxRollX = 900;
    let plateRotMax = 1080;
    let spreadScaleX = 1;
    let spreadScaleY = 1;

    function measureCollage() {
      const mobile = window.innerWidth <= 820;
      spreadScaleX = mobile ? 0.88 : 1;
      spreadScaleY = mobile ? 0.86 : 1;
      const rect = sec.getBoundingClientRect();
      secTop = rect.top + window.scrollY;
      secDist = Math.max(1, sec.offsetHeight - window.innerHeight);
      if (plate) {
        const plateW = plate.offsetWidth || (mobile ? 70 : 120);
        const leftStart = plate.offsetLeft || (mobile ? 14 : 32);
        maxRollX = Math.max(180, window.innerWidth - plateW - leftStart * 2);
        const circ = Math.max(1, Math.PI * plateW);
        plateRotMax = (maxRollX / circ) * 360;
      }
    }
    measureCollage();
    window.addEventListener('load', measureCollage, { once: true });
    window.addEventListener('resize', measureCollage, { passive: true });

    let curP = 0;
    let targetP = 0;
    let rafId = 0;

    function render(p) {
      const mobile = window.innerWidth <= 820;
      // On mobile start already fanned out (0.48 -> 1.0) so entry view never looks empty, then burst full on scroll
      const effP = mobile ? 0.44 + p * 0.56 : p;
      const ease = 1 - Math.pow(1 - Math.min(1, effP / 0.88), 2.2);
      const opacity = mobile ? Math.min(1, 0.82 + p * 0.25) : Math.max(0, Math.min(1, p * 4.5));
      const scale = (mobile ? 0.58 : 0.45) + ease * (mobile ? 0.36 : 0.62);
      for (let i = 0; i < specs.length; i++) {
        const s = specs[i];
        const tx = s.x * spreadScaleX * ease;
        const ty = s.y * spreadScaleY * ease;
        const rot = s.r * (mobile ? 1.5 : 1) * ease;
        s.el.style.opacity = opacity.toFixed(3);
        s.el.style.transform = `translate3d(calc(-50% + ${tx.toFixed(2)}vw), calc(-50% + ${ty.toFixed(2)}vh), 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
      if (plate) {
        const rollX = p * maxRollX;
        const rollDeg = p * plateRotMax;
        plate.style.transform = `translate3d(${rollX.toFixed(1)}px, 0, 0) rotate(${rollDeg.toFixed(1)}deg)`;
      }
    }

    function tick() {
      curP += (targetP - curP) * 0.14;
      render(curP);
      if (Math.abs(targetP - curP) < 0.002) {
        curP = targetP;
        render(curP);
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    function updateTarget() {
      targetP = Math.max(0, Math.min(1, (window.scrollY - secTop) / secDist));
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    window.addEventListener('scroll', updateTarget, { passive: true });
    render(0);
    updateTarget();
  }

  /* ------------------------------------------------------------------------
     10B. RAMGOLD CAFÉ (MONSTER DRINKS, COFFEE & PROTEIN BOWLS)
     ------------------------------------------------------------------------ */
  function initCafeSection() {
    const cf = DATA.cafeSection;
    if (!cf || !$('#cafe')) return;

    $('#cafeEyebrow').textContent = cf.eyebrow;
    $('#cafeTitle').textContent = cf.title;
    $('#cafeSub').textContent = cf.subtitle;
    $('#cafeHeroImg').src = cf.heroImg;
    $('#cafeLiveBadge').textContent = cf.badge;

    const tabsEl = $('#cafeTabs');
    const gridEl = $('#cafeMenuGrid');
    let activeCat = cf.categories[0];

    function renderCafe() {
      tabsEl.innerHTML = cf.categories
        .map(
          (cat) => `
        <button type="button" role="tab" aria-selected="${cat === activeCat}" class="cafe-tab-btn ${cat === activeCat ? 'is-active' : ''}" data-ccat="${cat}">
          ${cat}
        </button>`
        )
        .join('');

      const list = activeCat === 'All'
        ? cf.items
        : cf.items.filter((it) => it.category === activeCat);

      gridEl.innerHTML = list
        .map(
          (it) => `
        <article class="cafe-item-card">
          <div class="cafe-item-top">
            <span class="cafe-tag">${it.tag}</span>
            <strong class="cafe-price">${it.price}</strong>
          </div>
          <div>
            <h3>${it.name}</h3>
            <p>${it.meta}</p>
          </div>
        </article>`
        )
        .join('');
    }

    tabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ccat]');
      if (!btn) return;
      activeCat = btn.dataset.ccat;
      renderCafe();
    });

    renderCafe();
  }

  /* ------------------------------------------------------------------------
     5B. BALASORE'S FIRST SMART GYM KIOSK (SHOWCASE + 9:16 AUTO VIDEO)
     ------------------------------------------------------------------------ */
  function initSmartKiosk() {
    const sk = DATA.smartKiosk;
    if (!sk || !$('#smart-kiosk')) return;

    $('#smartKioskEyebrow').textContent = sk.eyebrow;
    $('#smartKioskTitle').textContent = sk.title;
    $('#smartKioskSub').textContent = sk.subline;
    $('#skActionLabel').textContent = sk.actionCta;
    if ($('#smartKioskBgImg') && sk.bgImg) $('#smartKioskBgImg').src = sk.bgImg;
    if ($('#smartKioskPoster') && sk.posterImg) $('#smartKioskPoster').src = sk.posterImg;

    const vid = $('#smartKioskVideo');
    const pauseBtn = $('#skPauseBtn');
    const soundBtn = $('#skSoundBtn');
    const videoNote = $('#skVideoNote');
    const chassis = $('.sk-totem-chassis');

    let videoReady = false;
    let isPaused = false;
    let isMuted = true;

    if (vid) {
      vid.muted = true;
      const markReady = () => {
        if (videoReady) return;
        videoReady = true;
        vid.classList.add('is-ready');
        if (videoNote) videoNote.textContent = '9:16 Active Video · Live';
        if (!isPaused) vid.play().catch(() => {});
      };
      const markFallback = () => {
        if (videoReady) return;
        vid.classList.remove('is-ready');
        if (videoNote) videoNote.textContent = '9:16 Kiosk Screen Preview';
      };

      vid.addEventListener('loadeddata', markReady);
      vid.addEventListener('canplay', markReady);
      vid.addEventListener('error', markFallback);
      const srcEl = vid.querySelector('source');
      if (srcEl) srcEl.addEventListener('error', markFallback);
      if (vid.readyState >= 2) markReady();
    }

    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        isPaused = !isPaused;
        pauseBtn.setAttribute('aria-pressed', String(isPaused));
        pauseBtn.textContent = isPaused ? 'Play Video' : 'Pause Video';
        if (vid && videoReady) {
          if (isPaused) vid.pause();
          else vid.play().catch(() => {});
        }
      });
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        isMuted = !isMuted;
        soundBtn.setAttribute('aria-pressed', String(!isMuted));
        soundBtn.textContent = isMuted ? 'Sound: Off' : 'Sound: On';
        if (vid) {
          vid.muted = isMuted;
          if (!isMuted && videoReady && isPaused) {
            isPaused = false;
            if (pauseBtn) {
              pauseBtn.textContent = 'Pause Video';
              pauseBtn.setAttribute('aria-pressed', 'false');
            }
            vid.play().catch(() => {});
          }
        }
      });
    }

    if ($('#skSeeActionBtn')) {
      $('#skSeeActionBtn').addEventListener('click', (e) => {
        e.preventDefault();
        const stage = $('#skHardwareStage');
        if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (chassis) {
          chassis.classList.remove('is-highlighted');
          void chassis.offsetWidth;
          chassis.classList.add('is-highlighted');
        }
      });
    }

    // Build 4 feature cards with animated Sample demo screens
    const featuresGrid = $('#skFeaturesGrid');
    if (featuresGrid && Array.isArray(sk.features)) {
      const renderSampleDemo = (f) => {
        if (f.sampleType === 'upgrade') {
          return `
            <div class="sk-demo-screen is-upgrade">
              <div class="sk-demo-top">
                <span class="sk-sample-badge">${f.sampleTag}</span>
                <small>${f.sampleTitle}</small>
              </div>
              <div class="sk-demo-tiers">
                ${f.sampleLines
                  .map(
                    (ln, idx) => `
                  <div class="sk-tier-line ${ln.active ? 'is-target' : ''}" style="--d:${idx}">
                    <span>${ln.label}</span>
                    <strong>${ln.value}</strong>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>`;
        }
        if (f.sampleType === 'days') {
          return `
            <div class="sk-demo-screen is-days">
              <div class="sk-demo-top">
                <span class="sk-sample-badge">${f.sampleTag}</span>
                <small>${f.sampleSub}</small>
              </div>
              <div class="sk-days-row">
                <div class="sk-ring-gauge" aria-hidden="true">
                  <svg viewBox="0 0 64 64" width="54" height="54">
                    <circle cx="32" cy="32" r="25" class="sk-ring-track" />
                    <circle cx="32" cy="32" r="25" class="sk-ring-fill" />
                  </svg>
                  <span>74%</span>
                </div>
                <div class="sk-days-copy">
                  <strong>${f.sampleTitle}</strong>
                  <small>Renewal Reminder · Zero Card</small>
                </div>
              </div>
            </div>`;
        }
        if (f.sampleType === 'workout') {
          return `
            <div class="sk-demo-screen is-workout">
              <div class="sk-demo-top">
                <span class="sk-sample-badge">${f.sampleTag}</span>
                <small>${f.sampleTitle}</small>
              </div>
              <ul class="sk-demo-list">
                ${f.sampleExercises.map((ex, idx) => `<li style="--d:${idx}">${ex}</li>`).join('')}
              </ul>
            </div>`;
        }
        return `
          <div class="sk-demo-screen is-diet">
            <div class="sk-demo-top">
              <span class="sk-sample-badge">${f.sampleTag}</span>
              <small>${f.sampleTitle}</small>
            </div>
            <div class="sk-macro-bars">
              ${f.sampleMacros
                .map(
                  (m, idx) => `
                <div class="sk-macro-row" style="--d:${idx}">
                  <div class="sk-macro-lbl"><span>${m.label}</span><strong>${m.val}</strong></div>
                  <div class="sk-macro-track"><span style="--w:${m.pct}"></span></div>
                </div>`
                )
                .join('')}
            </div>
          </div>`;
      };

      featuresGrid.innerHTML = sk.features
        .map(
          (f) => `
        <article class="sk-feat-card">
          <div class="sk-feat-media">
            <img src="${f.img}" alt="${f.title}" loading="lazy" decoding="async" />
          </div>
          <div class="sk-feat-body">
            <h3>${f.title}</h3>
            <p>${f.desc}</p>
            ${renderSampleDemo(f)}
          </div>
        </article>`
        )
        .join('');
    }

    // How it works steps
    const stepsRow = $('#skStepsRow');
    if (stepsRow && Array.isArray(sk.steps)) {
      stepsRow.innerHTML = sk.steps
        .map(
          (st, i) => `
        <div class="sk-step-item">
          <span class="sk-step-num">${st.num}</span>
          <div>
            <strong>${st.label}</strong>
            <small>${st.detail}</small>
          </div>
        </div>${i < sk.steps.length - 1 ? '<span class="sk-step-arrow" aria-hidden="true">&#8594;</span>' : ''}`
        )
        .join('');
    }

    // Join Now on WhatsApp
    const joinBtn = $('#skJoinBtn');
    if (joinBtn) {
      const waPhone = (DATA.brand.whatsapp || DATA.brand.phone || '').replace(/\D/g, '');
      const msg = encodeURIComponent(
        `Hi RAMGOLD FITNESS! I checked out Balasore's First Smart Gym Kiosk and want to join now.`
      );
      joinBtn.href = `https://wa.me/${waPhone}?text=${msg}`;
      if ($('#skJoinLabel')) $('#skJoinLabel').textContent = sk.joinCta;
    }
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
  });

  window.addEventListener('beforeunload', () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) forceTopOnReload();
  });

  document.addEventListener('DOMContentLoaded', () => {
    forceTopOnReload();
    initHeaderAndHours();
    initHeroRing();
    initSplitBuilder();
    initFloorSection();
    initBarbellLab();
    initCollageStage();
    initZonesStrips();
    initSmartKiosk();
    initProgramsReel();
    initOffersSlider();
    initProgramBook();
    initWipeAndFloorplan();
    initEveningSessions();
    initCafeSection();
    initBooking();
    initLazyVideos();
    initFooter();
    initScrollReveals();
    forceTopOnReload();
  });

  window.addEventListener('load', forceTopOnReload, { once: true });
})();
