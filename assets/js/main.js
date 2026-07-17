
(() => {
  const story = document.getElementById('story');
  const panels = [...document.querySelectorAll('.panel')];
  const counter = document.getElementById('panelCounter');
  const progress = document.getElementById('progressBar');
  const dotsContainer = document.getElementById('panelDots');
  const chapterLinks = document.getElementById('chapterLinks');
  const chapterMenu = document.getElementById('chapterMenu');
  const menuBackdrop = document.getElementById('menuBackdrop');
  const toast = document.getElementById('toast');

  const provinceListeners = new Set();
  const state = { province: 'MANABI', panel: 0 };

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 1600);
  }

  window.SSCApp = {
    state,
    selectProvince(key, source = 'control') {
      if (!window.SSC_DATA.provinces[key]) return;
      state.province = key;
      provinceListeners.forEach(listener => {
        try { listener(key, source); } catch (error) { console.error(error); }
      });
      if (source !== 'silent') showToast(`Provincia sincronizada: ${window.SSC_DATA.provinces[key].name}`);
    },
    onProvinceChange(listener) {
      provinceListeners.add(listener);
      return () => provinceListeners.delete(listener);
    },
    goTo
  };

  function buildNavigation() {
    panels.forEach((panel, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.title = panel.dataset.title || `Panel ${index + 1}`;
      dot.setAttribute('aria-label', `Ir a ${dot.title}`);
      dot.addEventListener('click', () => goTo(index));
      dotsContainer.appendChild(dot);

      const link = document.createElement('button');
      link.type = 'button';
      link.innerHTML = `<span>${String(index + 1).padStart(2, '0')}</span> ${panel.dataset.title || `Panel ${index + 1}`}`;
      link.addEventListener('click', () => {
        goTo(index);
        closeMenu();
      });
      chapterLinks.appendChild(link);
    });
  }

  function goTo(index) {
    const safeIndex = Math.max(0, Math.min(panels.length - 1, Number(index) || 0));
    story.scrollTo({ left: safeIndex * story.clientWidth, behavior: 'smooth' });
  }

  function openMenu() {
    chapterMenu.classList.add('open');
    menuBackdrop.classList.add('open');
  }

  function closeMenu() {
    chapterMenu.classList.remove('open');
    menuBackdrop.classList.remove('open');
  }

  function currentIndex() {
    return Math.max(0, Math.min(panels.length - 1, Math.round(story.scrollLeft / Math.max(1, story.clientWidth))));
  }

  const chartInitializers = {
    trend: () => window.SSCCharts?.initTrend?.(),
    map: () => window.SSCCharts?.initMap?.(),
    territory: () => window.SSCCharts?.initTerritory?.(),
    composition: () => window.SSCCharts?.initComposition?.(),
    gender: () => window.SSCCharts?.initGender?.(),
    cantons: () => window.SSCCharts?.initCantons?.()
  };

  function initializePanel(panel) {
    if (panel.dataset.initialized === 'true') return;
    panel.dataset.initialized = 'true';
    const chart = panel.dataset.chart;
    if (chart && chartInitializers[chart]) {
      requestAnimationFrame(() => chartInitializers[chart]());
    }
  }

  function animatePanel(panel) {
    if (panel.dataset.animated === 'true') return;
    panel.dataset.animated = 'true';
    const children = panel.querySelectorAll('.section-number, h1, h2, .lead, .finding-head, .chart-controls, .chart-card, .hero-card, .objectives-grid article, .profile-grid article, .conclusion-grid article, .recommendation-grid article, .credits-grid article, .insight-strip, .central-answer');
    if (window.gsap) {
      gsap.fromTo(children,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: .65, stagger: .035, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }

  function animateCounters() {
    document.querySelectorAll('.counter').forEach(element => {
      if (element.dataset.counted === 'true') return;
      element.dataset.counted = 'true';
      const target = Number(element.dataset.value);
      const object = { value: 0 };
      const update = () => { element.textContent = window.SSCUtils.fmt.signed(object.value).replace('+', ''); };
      if (window.gsap) {
        gsap.to(object, { value: target, duration: 1.3, ease: 'power2.out', onUpdate: update, onComplete: update });
      } else {
        object.value = target;
        update();
      }
    });
  }

  function resizeVisibleCharts(index) {
    const map = {
      3: 'resizeTrend',
      4: 'resizeMap',
      5: 'resizeTerritory',
      6: 'resizeComposition',
      7: 'resizeGender',
      8: 'resizeCantons'
    };
    const method = map[index];
    if (method) setTimeout(() => window.SSCCharts?.[method]?.(), 260);
  }

  function updateActive() {
    const index = currentIndex();
    if (state.panel === index && counter.dataset.ready === 'true') return;
    state.panel = index;
    counter.dataset.ready = 'true';
    counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(panels.length).padStart(2, '0')}`;
    progress.style.width = `${((index + 1) / panels.length) * 100}%`;
    [...dotsContainer.children].forEach((dot, i) => dot.classList.toggle('active', i === index));
    [...chapterLinks.children].forEach((link, i) => link.classList.toggle('active', i === index));
    document.getElementById('prevBtn').disabled = index === 0;
    document.getElementById('nextBtn').disabled = index === panels.length - 1;
    initializePanel(panels[index]);
    animatePanel(panels[index]);
    if (index === 0) animateCounters();
    resizeVisibleCharts(index);
  }

  let scrollTick = false;
  story.addEventListener('scroll', () => {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(() => {
      updateActive();
      scrollTick = false;
    });
  }, { passive: true });

  story.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey) return;
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      event.preventDefault();
      story.scrollLeft += event.deltaY;
    }
  }, { passive: false });

  document.addEventListener('keydown', event => {
    const tag = document.activeElement?.tagName;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(tag)) return;
    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      goTo(currentIndex() + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      goTo(currentIndex() - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      goTo(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      goTo(panels.length - 1);
    } else if (event.key === 'Escape') {
      closeMenu();
    }
  });

  document.getElementById('prevBtn').addEventListener('click', () => goTo(currentIndex() - 1));
  document.getElementById('nextBtn').addEventListener('click', () => goTo(currentIndex() + 1));
  document.getElementById('menuBtn').addEventListener('click', openMenu);
  document.getElementById('closeMenu').addEventListener('click', closeMenu);
  menuBackdrop.addEventListener('click', closeMenu);
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => goTo(button.dataset.go)));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio > .22) initializePanel(entry.target);
    });
  }, { root: story, threshold: [.22, .45] });
  panels.forEach(panel => observer.observe(panel));

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      goTo(state.panel);
      resizeVisibleCharts(state.panel);
    }, 180);
  });

  buildNavigation();
  updateActive();
})();
