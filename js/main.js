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

  function setSidebarOpen(open) {
    sidebar.classList.toggle('open', open);
    if (sidebarBackdrop) sidebarBackdrop.classList.toggle('open', open);
  }

  let activeDeck = document.querySelector('.category-deck.active');
  let activeSlides = [];
  let currentIndex = 0;
  let relayTipShown = false;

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

  function goToSlide(idx) {
    if (!activeSlides.length) return;
    const clamped = Math.max(0, Math.min(activeSlides.length - 1, idx));
    currentIndex = clamped;
    activeSlides[clamped].scrollIntoView({ behavior: 'smooth', block: 'start' });
    activeSlides[clamped].classList.add('in-view');
    updateSlideUI();
  }

  function switchCategory(catName) {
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
    currentIndex = 0;
    buildDots();
    updateSlideUI();
    animateActiveSlides();
    setSidebarOpen(false);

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
      }
      if (slides[found]) slides[found].classList.add('in-view');
    });
  });

  // Sidebar menu click
  menuBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      switchCategory(btn.getAttribute('data-category'));
    });
  });

  // Cover roadmap tile clicks
  document.querySelectorAll('[data-jump]').forEach(tile => {
    tile.addEventListener('click', () => {
      switchCategory(tile.getAttribute('data-jump'));
    });
  });

  // "Scroll to Next Slide" pill buttons inside slides
  document.querySelectorAll('[data-next-slide]').forEach(btn => {
    btn.addEventListener('click', () => goToSlide(currentIndex + 1));
  });

  btnPrev.addEventListener('click', () => goToSlide(currentIndex - 1));
  btnNext.addEventListener('click', () => goToSlide(currentIndex + 1));

  // Keyboard Arrow Up / Down for smooth presentation slide switching
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      goToSlide(currentIndex + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      goToSlide(currentIndex - 1);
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
