// ============================================================================
// SIDEBAR CATEGORY SWITCHER & VERTICAL SLIDE-SNAP PRESENTATION ENGINE
// ============================================================================
(function () {
  const menuBtns = document.querySelectorAll('.menu-btn');
  const decks = document.querySelectorAll('.category-deck');
  const stageTitle = document.getElementById('stageTitle');
  const slideCounter = document.getElementById('slideCounter');
  const slideDotsWrap = document.getElementById('slideDots');
  const btnPrev = document.getElementById('btnPrevSlide');
  const btnNext = document.getElementById('btnNextSlide');
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const sidebarCloseBtn = document.getElementById('sidebarCloseBtn');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const btnBackToPres = document.getElementById('btnBackToPres');
  const progressFill = document.getElementById('stageProgressFill');

  let savedPresentationSlide = 0;

  function setSidebarOpen(open) {
    sidebar.classList.toggle('open', open);
    if (sidebarBackdrop) sidebarBackdrop.classList.toggle('open', open);
  }

  let activeDeck = document.querySelector('.category-deck.active');
  let activeSlides = [];
  let currentIndex = 0;
  let relayTipShown = false;

  // Presenter Handoff Alert State (1st Scroll = Show Alert, 2nd Scroll = Proceed!)
  const handoffOverlay = document.getElementById('handoffOverlay');
  const handoffClose = document.getElementById('handoffClose');
  const handoffProceed = document.getElementById('handoffProceed');
  const handoffAvatar = document.getElementById('handoffAvatar');
  const handoffBadge = document.getElementById('handoffBadge');
  const handoffName = document.getElementById('handoffName');
  const handoffMeta = document.getElementById('handoffMeta');
  const handoffTopic = document.getElementById('handoffTopic');

  let pendingHandoffTarget = null;
  let passedHandoffs = new Set();

  function showHandoffAlert(boundaryIdx, targetIdx) {
    const info = window.SPI_HANDOFF_POINTS && window.SPI_HANDOFF_POINTS[boundaryIdx];
    if (!info || !handoffOverlay) return false;
    const m = info.member;
    pendingHandoffTarget = targetIdx;
    handoffAvatar.innerHTML = m.photo ? `<img src="${m.photo}" alt="${m.name}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:center top;"/>` : m.initials;
    handoffBadge.innerHTML = `<span class="pulse-dot"></span> ${info.label}`;
    handoffName.textContent = m.name;
    handoffMeta.textContent = `Roll: ${m.roll}${m.phone ? ' · ' + m.phone : ''} · ${window.SPI_INSTITUTE || ''}`;
    handoffTopic.textContent = `Presentation Topic: ${m.topic}`;
    handoffOverlay.classList.remove('hidden');
    return true;
  }

  function proceedFromHandoff() {
    if (pendingHandoffTarget === null) return;
    const target = pendingHandoffTarget;
    passedHandoffs.add(target - 1);
    pendingHandoffTarget = null;
    if (handoffOverlay) handoffOverlay.classList.add('hidden');
    goToSlide(target, true);
  }

  if (handoffOverlay) {
    handoffProceed.addEventListener('click', proceedFromHandoff);
    handoffClose.addEventListener('click', () => {
      pendingHandoffTarget = null;
      handoffOverlay.classList.add('hidden');
    });
  }

  const mobileTipOverlay = document.getElementById('mobileTipOverlay');
  const mobileTipClose = document.getElementById('mobileTipClose');
  const mobileTipOk = document.getElementById('mobileTipOk');

  if (mobileTipOverlay) {
    const closeTip = () => mobileTipOverlay.classList.add('hidden');
    mobileTipClose.addEventListener('click', closeTip);
    mobileTipOk.addEventListener('click', closeTip);
    mobileTipOverlay.addEventListener('click', (e) => {
      if (e.target === mobileTipOverlay) closeTip();
    });
  }

  function updateSlideUI() {
    const total = activeSlides.length;
    slideCounter.textContent = `Slide ${currentIndex + 1} / ${total}`;
    btnPrev.disabled = currentIndex === 0;
    btnNext.disabled = currentIndex >= total - 1;
    btnPrev.style.opacity = currentIndex === 0 ? '0.45' : '1';
    btnNext.style.opacity = currentIndex >= total - 1 ? '0.45' : '1';

    if (progressFill && total > 0) {
      const pct = total === 1 ? 100 : ((currentIndex / (total - 1)) * 100);
      progressFill.style.width = `${pct.toFixed(1)}%`;
    }

    const dots = slideDotsWrap.querySelectorAll('.slide-dot');
    dots.forEach((d, idx) => d.classList.toggle('active', idx === currentIndex));
  }

  function buildDots() {
    slideDotsWrap.innerHTML = '';
    if (activeSlides.length <= 1) return;
    activeSlides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = `slide-dot ${idx === 0 ? 'active' : ''}`;
      dot.title = `Go to Slide ${idx + 1}`;
      dot.addEventListener('click', () => goToSlide(idx));
      slideDotsWrap.appendChild(dot);
    });
  }

  function animateActiveSlides() {
    activeSlides.forEach((s, idx) => {
      s.classList.remove('in-view');
      if (idx === currentIndex) {
        requestAnimationFrame(() => s.classList.add('in-view'));
      }
    });
  }

  function goToSlide(idx, bypassHandoff = false) {
    if (!activeSlides.length) return;
    const clamped = Math.max(0, Math.min(activeSlides.length - 1, idx));

    // Check 1st-Scroll Handoff Alert on Group Presentation Deck (after slides 4, 8, 12, 16, 20)
    if (
      !bypassHandoff &&
      activeDeck &&
      activeDeck.getAttribute('data-deck') === 'overview' &&
      clamped > currentIndex &&
      window.SPI_HANDOFF_POINTS &&
      window.SPI_HANDOFF_POINTS[currentIndex] &&
      !passedHandoffs.has(currentIndex)
    ) {
      if (showHandoffAlert(currentIndex, clamped)) return;
    }

    currentIndex = clamped;
    activeSlides[clamped].scrollIntoView({ behavior: 'smooth', block: 'start' });
    activeSlides[clamped].classList.remove('in-view');
    void activeSlides[clamped].offsetWidth;
    activeSlides[clamped].classList.add('in-view');
    updateSlideUI();
  }

  function switchCategory(catName, targetSlideIdx = 0) {
    // Remember presentation slide when leaving overview into a simulator
    if (activeDeck && activeDeck.getAttribute('data-deck') === 'overview' && catName !== 'overview') {
      savedPresentationSlide = currentIndex;
    }

    menuBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-category') === catName));
    decks.forEach(d => {
      const match = d.getAttribute('data-deck') === catName;
      d.classList.toggle('active', match);
      if (match) {
        activeDeck = d;
        stageTitle.textContent = d.getAttribute('data-title') || '';
        d.scrollTop = 0;
      }
    });

    activeSlides = Array.from(activeDeck.querySelectorAll('.slide'));
    currentIndex = Math.max(0, Math.min(activeSlides.length - 1, targetSlideIdx));
    buildDots();
    updateSlideUI();
    animateActiveSlides();
    setSidebarOpen(false);

    if (targetSlideIdx > 0 && activeSlides[currentIndex]) {
      setTimeout(() => {
        activeSlides[currentIndex].scrollIntoView({ behavior: 'auto', block: 'start' });
        activeSlides[currentIndex].classList.add('in-view');
      }, 20);
    }

    // Show "← Back to Presentation (Slide X)" button whenever viewing a Simulator module!
    if (btnBackToPres) {
      if (catName !== 'overview') {
        const lbl = savedPresentationSlide > 0 ? `← Back to Slide ${savedPresentationSlide}` : '← Back to Presentation';
        btnBackToPres.textContent = lbl;
        btnBackToPres.classList.add('visible');
      } else {
        btnBackToPres.classList.remove('visible');
      }
    }

    if (catName === 'relay' && !relayTipShown && mobileTipOverlay) {
      relayTipShown = true;
      mobileTipOverlay.classList.remove('hidden');
    }
  }

  // Track vertical scroll inside each deck to update active slide index
  decks.forEach(deck => {
    deck.addEventListener('scroll', () => {
      if (deck !== activeDeck) return;
      const slides = Array.from(deck.querySelectorAll('.slide'));
      const scrollMid = deck.scrollTop + deck.clientHeight * 0.4;
      let found = 0;
      slides.forEach((s, idx) => {
        if (s.offsetTop <= scrollMid) found = idx;
      });
      if (found !== currentIndex) {
        currentIndex = found;
        updateSlideUI();
        if (slides[found]) {
          slides[found].classList.remove('in-view');
          void slides[found].offsetWidth;
          slides[found].classList.add('in-view');
        }
      }
    });
  });

  // Sidebar menu click
  menuBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      switchCategory(btn.getAttribute('data-category'));
    });
  });

  // Cover roadmap tile clicks & direct slide jumps
  document.querySelectorAll('[data-jump]').forEach(tile => {
    tile.addEventListener('click', () => {
      const retSlide = tile.getAttribute('data-return-slide');
      if (retSlide !== null) savedPresentationSlide = Number(retSlide);
      switchCategory(tile.getAttribute('data-jump'));
    });
  });

  if (btnBackToPres) {
    btnBackToPres.addEventListener('click', () => {
      switchCategory('overview', savedPresentationSlide);
    });
  }

  document.querySelectorAll('[data-pres-slide]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetIdx = Number(btn.getAttribute('data-pres-slide'));
      goToSlide(targetIdx, true);
    });
  });

  // 1st Wheel Scroll = Show Handoff Alert, 2nd Wheel Scroll = Proceed!
  let wheelLock = false;
  const overviewDeck = document.getElementById('groupPresentationDeck');
  if (overviewDeck) {
    overviewDeck.addEventListener('wheel', (e) => {
      if (activeDeck !== overviewDeck || e.deltaY <= 25) return;
      // If handoff popup is already visible -> 2nd scroll proceeds!
      if (pendingHandoffTarget !== null) {
        e.preventDefault();
        if (!wheelLock) {
          wheelLock = true;
          proceedFromHandoff();
          setTimeout(() => { wheelLock = false; }, 550);
        }
        return;
      }
      // If at the bottom of a boundary slide (4, 8, 12, 16, 20) -> 1st scroll shows alert!
      if (
        window.SPI_HANDOFF_POINTS &&
        window.SPI_HANDOFF_POINTS[currentIndex] &&
        !passedHandoffs.has(currentIndex)
      ) {
        const curSlide = activeSlides[currentIndex];
        const nearBottom = (overviewDeck.scrollTop + overviewDeck.clientHeight) >= (curSlide.offsetTop + curSlide.offsetHeight - 40);
        if (nearBottom) {
          e.preventDefault();
          if (!wheelLock) {
            wheelLock = true;
            showHandoffAlert(currentIndex, currentIndex + 1);
            setTimeout(() => { wheelLock = false; }, 450);
          }
        }
      }
    }, { passive: false });
  }

  // "Scroll to Next Slide" pill buttons inside slides
  document.querySelectorAll('[data-next-slide]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (pendingHandoffTarget !== null) proceedFromHandoff();
      else goToSlide(currentIndex + 1);
    });
  });

  btnPrev.addEventListener('click', () => goToSlide(currentIndex - 1, true));
  btnNext.addEventListener('click', () => {
    if (pendingHandoffTarget !== null) proceedFromHandoff();
    else goToSlide(currentIndex + 1);
  });

  // Keyboard Arrow Up / Down for smooth presentation slide switching
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      if (pendingHandoffTarget !== null) proceedFromHandoff();
      else goToSlide(currentIndex + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      goToSlide(currentIndex - 1, true);
    }
  });

  // Sidebar drawer open/close controls
  mobileMenuBtn.addEventListener('click', () => {
    setSidebarOpen(!sidebar.classList.contains('open'));
  });
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', () => setSidebarOpen(false));
  if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setSidebarOpen(false);
  });

  // Developer Intro Popup (5-second auto-close + manual cross button)
  const devOverlay = document.getElementById('devPopupOverlay');
  const devCloseBtn = document.getElementById('devPopupClose');
  const devCountdown = document.getElementById('devPopupCountdown');
  const devFill = document.getElementById('devPopupFill');

  if (devOverlay) {
    const totalMs = 5000;
    let remainingMs = totalMs;
    let popupTimer = null;

    function closeDevPopup() {
      if (popupTimer) {
        clearInterval(popupTimer);
        popupTimer = null;
      }
      devOverlay.classList.add('hidden');
    }

    devCloseBtn.addEventListener('click', closeDevPopup);
    devOverlay.addEventListener('click', (e) => {
      if (e.target === devOverlay) closeDevPopup();
    });

    popupTimer = setInterval(() => {
      remainingMs -= 100;
      if (remainingMs <= 0) {
        devCountdown.textContent = '0s';
        devFill.style.width = '0%';
        closeDevPopup();
      } else {
        devCountdown.textContent = `${Math.ceil(remainingMs / 1000)}s`;
        devFill.style.width = `${(remainingMs / totalMs) * 100}%`;
      }
    }, 100);
  }

  // Initialize default view
  switchCategory('overview');
})();
