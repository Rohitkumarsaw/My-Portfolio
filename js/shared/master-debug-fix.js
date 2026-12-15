/* ============================================================================
   🔥 MASTER ALL-IN-ONE DEBUG & ULTIMATE FIX ENGINE (USER + ADMIN PANEL)
   ============================================================================ */
(function () {
  if (window.__RK_MASTER_FIX_LOADED__) return;
  window.__RK_MASTER_FIX_LOADED__ = true;

  const isAdminPanel =
    document.body.classList.contains('admin-body') ||
    !!document.getElementById('adminDashboard');

  function injectMasterStyles() {
    const old = document.getElementById('rk-master-debug-styles');
    if (old) old.remove();

    const style = document.createElement('style');
    style.id = 'rk-master-debug-styles';
    style.textContent = `
      /* =========================================================
         A. USER PANEL MASTER FIXES (MOBILE + DESKTOP + CLICKS)
         ========================================================= */
      body:not(.admin-body) #particleCanvas,
      body:not(.admin-body) .welcome-grid,
      body:not(.admin-body) .welcome-vignette,
      body:not(.admin-body) .welcome-ring,
      body:not(.admin-body) .welcome-corner,
      body:not(.admin-body) .btn-aura,
      body:not(.admin-body) .loader-scanlines,
      body:not(.admin-body) .loader-halo,
      body:not(.admin-body) .loader-orbit {
        pointer-events: none !important;
      }

      body:not(.admin-body) .enter-portfolio-btn,
      body:not(.admin-body) .welcome-cv-btn,
      body:not(.admin-body) .mode-btn,
      body:not(.admin-body) .btn-primary,
      body:not(.admin-body) .btn-secondary,
      body:not(.admin-body) .page-arrow,
      body:not(.admin-body) .project-link,
      body:not(.admin-body) .social-link,
      body:not(.admin-body) .submit-btn {
        pointer-events: auto !important;
        cursor: pointer !important;
        position: relative;
        z-index: 10;
      }

      body:not(.admin-body) .header-container,
      body:not(.admin-body) #navbar,
      body:not(.admin-body) .mobile-nav,
      body:not(.admin-body) #mobileNav {
        display: none !important;
        height: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      body:not(.admin-body):not(.portfolio-locked) #welcome.welcome-hero {
        display: none !important;
      }

      body:not(.admin-body):not(.portfolio-locked) main,
      body:not(.admin-body):not(.portfolio-locked) footer {
        display: block !important;
        opacity: 1 !important;
        visibility: visible !important;
      }

      body:not(.admin-body):not(.portfolio-locked) main > section:not(#welcome):not(#home) {
        display: block !important;
        opacity: 1 !important;
        visibility: visible !important;
      }

      body:not(.admin-body):not(.portfolio-locked) #home.home-hero {
        display: flex !important;
        align-items: center !important;
        min-height: auto !important;
        padding-top: 86px !important;
        padding-bottom: 50px !important;
        opacity: 1 !important;
        visibility: visible !important;
      }

      @media (max-width: 768px) {
        body:not(.admin-body).portfolio-locked {
          position: relative !important;
          overflow-y: auto !important;
          overflow-x: hidden !important;
          height: auto !important;
          min-height: 100vh !important;
          padding: 0 !important;
        }

        body:not(.admin-body).portfolio-locked #welcome.welcome-hero {
          position: relative !important;
          inset: auto !important;
          width: 100% !important;
          height: auto !important;
          min-height: 100vh !important;
          padding: 32px 14px 44px !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
        }

        body:not(.admin-body):not(.portfolio-locked) #home.home-hero {
          display: block !important;
          min-height: auto !important;
          height: auto !important;
          padding-top: 74px !important;
          padding-bottom: 36px !important;
          margin-top: 0 !important;
        }

        body:not(.admin-body):not(.portfolio-locked) #home.home-hero .container {
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: flex-start !important;
          gap: 22px !important;
          padding-top: 0 !important;
          margin-top: 0 !important;
        }

        body:not(.admin-body):not(.portfolio-locked) #home .profile-section {
          order: -1 !important;
          margin: 0 auto !important;
          padding: 0 !important;
        }
      }

      /* =========================================================
         B. ADMIN PANEL: TOP 4 METRIC CARDS & LAYOUT SPACING
         ========================================================= */
      #dashboard .metrics-grid {
        display: grid !important;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)) !important;
        gap: 20px !important;
      }

      #dashboard .metrics-grid .metric-card {
        background: linear-gradient(145deg, rgba(13, 19, 38, 0.85), rgba(6, 10, 24, 0.92)) !important;
        border: 1px solid rgba(0, 243, 255, 0.16) !important;
        border-radius: 22px !important;
        padding: 22px 24px !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        gap: 14px !important;
        cursor: pointer !important;
        position: relative !important;
        overflow: hidden !important;
        transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1) !important;
        backdrop-filter: blur(16px) !important;
      }

      #dashboard .metrics-grid .metric-card:hover {
        transform: translateY(-5px) !important;
        border-color: rgba(0, 243, 255, 0.45) !important;
        box-shadow: 0 16px 38px rgba(0, 0, 0, 0.55), 0 0 22px rgba(0, 243, 255, 0.14) !important;
      }

      #dashboard .metrics-grid .metric-top-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
      }

      #dashboard .metrics-grid .metric-icon {
        width: 44px !important;
        height: 44px !important;
        border-radius: 13px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 1.15rem !important;
        margin-bottom: 0 !important;
        color: #ffffff !important;
      }

      #dashboard .metrics-grid .metric-pill-badge {
        font-family: 'Orbitron', sans-serif;
        font-size: 0.65rem;
        font-weight: 700;
        letter-spacing: 1px;
        padding: 4px 10px;
        border-radius: 20px;
        text-transform: uppercase;
      }

      #dashboard .metrics-grid .metric-value {
        font-family: 'Orbitron', sans-serif !important;
        font-size: 1.65rem !important;
        font-weight: 800 !important;
        color: #ffffff !important;
        background: none !important;
        -webkit-text-fill-color: #ffffff !important;
        line-height: 1.15 !important;
        margin-bottom: 0 !important;
      }

      #dashboard .metrics-grid .metric-label {
        font-family: 'Orbitron', sans-serif !important;
        font-size: 0.72rem !important;
        letter-spacing: 1.4px !important;
        text-transform: uppercase !important;
        color: #94a3b8 !important;
        margin-top: 4px !important;
      }

      #dashboard .metrics-grid .metric-sub-box {
        font-family: 'Inter', sans-serif;
        font-size: 0.8rem;
        color: #cbd5e1;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 10px;
        padding: 8px 12px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      @media (max-width: 768px) {
        #dashboard .metrics-grid {
          grid-template-columns: 1fr !important;
          gap: 14px !important;
        }
        #dashboard .metrics-grid .metric-card {
          padding: 18px 20px !important;
        }
      }

      /* Admin Header-to-Content Spacing */
      @media (min-width: 769px) {
        body.admin-body .admin-header {
          top: 14px !important;
        }
        body.admin-body {
          padding-top: 90px !important;
        }
        body.admin-body .admin-dashboard {
          padding-top: 0 !important;
        }
        body.admin-body .admin-main {
          margin-left: auto !important;
          margin-right: auto !important;
          width: 100% !important;
          max-width: 1380px !important;
          padding: 8px 30px 130px 30px !important;
        }
        body.admin-body .admin-section .edu-hero {
          margin-top: 0 !important;
          margin-bottom: 24px !important;
          padding: 20px 28px !important;
        }
      }

      @media (max-width: 768px) {
        body.admin-body .admin-header {
          top: 10px !important;
        }
        body.admin-body {
          padding-top: 80px !important;
        }
        body.admin-body .admin-dashboard {
          padding-top: 0 !important;
        }
        body.admin-body .admin-main {
          margin-left: 0 !important;
          padding: 6px 14px 115px 14px !important;
        }
        body.admin-body .admin-section .edu-hero {
          margin-top: 0 !important;
          margin-bottom: 18px !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /* =========================================================
     1. USER PANEL MASTER CONTROLLER
     ========================================================= */
  function initUserPanelMasterFix() {
    window.rkForceUnlockPortfolio = function (e) {
      if (e && e.cancelable) e.preventDefault();

      const loader = document.getElementById('loader');
      if (loader && loader.parentNode) loader.parentNode.removeChild(loader);

      const welcome = document.getElementById('welcome');
      if (welcome) {
        welcome.style.opacity = '0';
        welcome.style.display = 'none';
      }

      document.body.classList.remove('welcome-active', 'portfolio-locked');
      document.body.style.overflow = 'auto';
      document.body.style.overflowX = 'hidden';

      const mainEl = document.querySelector('main');
      const footerEl = document.querySelector('footer');
      if (mainEl) {
        mainEl.style.display = 'block';
        mainEl.style.opacity = '1';
        mainEl.style.visibility = 'visible';
      }
      if (footerEl) {
        footerEl.style.display = 'block';
        footerEl.style.opacity = '1';
        footerEl.style.visibility = 'visible';
      }

      const topBar = document.getElementById('rkUserTopBar');
      const bottomDock = document.getElementById('rkUserBottomDock');
      if (topBar) topBar.classList.remove('rk-dock-hidden');
      if (bottomDock) bottomDock.classList.remove('rk-dock-hidden');

      try {
        window.scrollTo(0, 0);
      } catch (_) {}
    };

    document.addEventListener(
      'click',
      function (e) {
        if (e.target.closest('.enter-portfolio-btn')) {
          window.rkForceUnlockPortfolio(e);
        }
      },
      true
    );

    setTimeout(() => {
      const loader = document.getElementById('loader');
      if (loader) {
        loader.classList.add('loader-exit');
        setTimeout(() => {
          if (loader.parentNode) loader.parentNode.removeChild(loader);
          document.body.classList.add('welcome-active');
        }, 650);
      }
    }, 3600);

    document.addEventListener(
      'click',
      function (e) {
        const modeBtn = e.target.closest('.mode-btn');
        if (!modeBtn) return;

        const toggle = document.getElementById('modeToggle');
        const devBox = document.querySelector('.dev-content');
        const clientBox = document.querySelector('.client-content');
        if (!toggle || !devBox || !clientBox) return;

        const mode = modeBtn.getAttribute('data-mode');
        toggle.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
        modeBtn.classList.add('active');

        if (mode === 'client') {
          devBox.style.display = 'none';
          clientBox.style.display = 'block';
        } else {
          devBox.style.display = 'block';
          clientBox.style.display = 'none';
        }
      },
      true
    );

    document.addEventListener('click', function (e) {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor || anchor.classList.contains('enter-portfolio-btn')) return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.getElementById(href.slice(1));
      if (!target) return;

      e.preventDefault();
      if (document.body.classList.contains('portfolio-locked')) {
        window.rkForceUnlockPortfolio();
      }

      setTimeout(() => {
        const offset = window.innerWidth <= 768 ? 68 : 80;
        const topPos = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: Math.max(0, topPos), behavior: 'smooth' });
      }, 60);
    });

    document.addEventListener('click', function (e) {
      if (e.target.closest('#rkFooterScrollTop')) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    const updateClock = () => {
      const el = document.getElementById('live-datetime');
      if (!el) return;
      const now = new Date();
      el.textContent = now
        .toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata'
        })
        .replace(',', ' | ');
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  /* =========================================================
     2. ADMIN PANEL: UPGRADE TOP 4 CARDS
     ========================================================= */
  function upgradeTopMetricCards() {
    const cards = document.querySelectorAll('#dashboard .metrics-grid .metric-card');
    if (cards.length < 4 || cards[0].dataset.rkUpgraded) return;

    const configs = [
      {
        jump: 'projects',
        badge: 'SHOWCASE',
        badgeBg: 'rgba(0, 243, 255, 0.12)',
        badgeColor: '#00f3ff',
        badgeBorder: 'rgba(0, 243, 255, 0.35)',
        subId: 'topProjSub',
        defaultSub: 'Synced with portfolio showcase'
      },
      {
        jump: 'services',
        badge: 'OFFERINGS',
        badgeBg: 'rgba(58, 252, 143, 0.12)',
        badgeColor: '#3afc8f',
        badgeBorder: 'rgba(58, 252, 143, 0.35)',
        subId: 'topServSub',
        defaultSub: 'Active client services'
      },
      {
        jump: 'stats',
        badge: 'EXPERIENCE',
        badgeBg: 'rgba(188, 19, 254, 0.15)',
        badgeColor: '#d8b4fe',
        badgeBorder: 'rgba(188, 19, 254, 0.4)',
        subId: 'topExpSub',
        defaultSub: 'Full-stack development track'
      },
      {
        jump: 'stats',
        badge: 'ACCURACY',
        badgeBg: 'rgba(255, 0, 122, 0.15)',
        badgeColor: '#ff4d94',
        badgeBorder: 'rgba(255, 0, 122, 0.4)',
        subId: 'topRateSub',
        defaultSub: 'Client delivery satisfaction'
      }
    ];

    cards.forEach((card, idx) => {
      const cfg = configs[idx];
      if (!cfg) return;
      card.dataset.rkUpgraded = '1';

      const iconEl = card.querySelector('.metric-icon');
      const valEl = card.querySelector('.metric-value');
      const labelEl = card.querySelector('.metric-label');
      if (!iconEl || !valEl || !labelEl) return;

      const topRow = document.createElement('div');
      topRow.className = 'metric-top-row';
      iconEl.parentNode.insertBefore(topRow, iconEl);
      topRow.appendChild(iconEl);

      const pill = document.createElement('span');
      pill.className = 'metric-pill-badge';
      pill.textContent = cfg.badge;
      pill.style.background = cfg.badgeBg;
      pill.style.color = cfg.badgeColor;
      pill.style.border = `1px solid ${cfg.badgeBorder}`;
      topRow.appendChild(pill);

      const midWrap = document.createElement('div');
      valEl.parentNode.insertBefore(midWrap, valEl);
      midWrap.appendChild(valEl);
      midWrap.appendChild(labelEl);

      const subBox = document.createElement('div');
      subBox.className = 'metric-sub-box';
      subBox.id = cfg.subId;
      subBox.textContent = cfg.defaultSub;
      card.appendChild(subBox);

      card.addEventListener('click', () => {
        const navLink = document.querySelector(`.admin-nav .nav-item[data-section="${cfg.jump}"]`);
        if (navLink) navLink.click();
        document.querySelectorAll('.rk-dock-btn[data-section], .rk-drawer-btn[data-section]').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.section === cfg.jump);
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  function initAdminPanelMasterFix() {
    upgradeTopMetricCards();
    let adminSyncStarted = false;

    const toArr = (val) => {
      if (!val) return [];
      if (Array.isArray(val)) return val.filter(Boolean);
      if (typeof val === 'object') return Object.values(val).filter(Boolean);
      return [];
    };

    function bindAdminRealtimeCards() {
      if (adminSyncStarted) return;
      if (typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length) {
        setTimeout(bindAdminRealtimeCards, 300);
        return;
      }

      firebase.auth().onAuthStateChanged((user) => {
        if (!user || adminSyncStarted) return;
        adminSyncStarted = true;

        const db = firebase.database();

        db.ref('portfolio/projects').on('value', (snap) => {
          const list = toArr(snap.val());
          const count = list.length;
          const totalProj = document.getElementById('totalProjects');
          const statProj = document.getElementById('statProjectsLive');
          const subEl = document.getElementById('topProjSub');
          if (totalProj) totalProj.textContent = String(count);
          if (statProj) statProj.value = count;
          if (subEl) {
            subEl.textContent = count > 0
              ? `Latest: ${list[list.length - 1].title || 'Live Project'}`
              : 'No projects added yet';
          }
        });

        db.ref('portfolio/services').on('value', (snap) => {
          const list = toArr(snap.val());
          const count = list.length;
          const totalServ = document.getElementById('totalServices');
          const subEl = document.getElementById('topServSub');
          if (totalServ) totalServ.textContent = String(count);
          if (subEl) {
            subEl.textContent = count > 0
              ? list.map(s => s.title).filter(Boolean).slice(0, 2).join(' • ')
              : 'No services added yet';
          }
        });
      });
    }

    bindAdminRealtimeCards();
  }

  /* =========================================================
     3. CYBER HUD SECTION FRAMES & PORTFOLIO CARDS
     ========================================================= */
  function removeLegacyFreelanceBanner() {
    document.querySelectorAll('div, p, span').forEach(function (el) {
      if (
        el.children.length <= 1 &&
        el.textContent &&
        el.textContent.trim().startsWith('Available for freelance projects')
      ) {
        var wrapper = el.parentElement;
        if (
          wrapper &&
          wrapper.tagName === 'DIV' &&
          wrapper.children.length === 1 &&
          !wrapper.id &&
          !wrapper.closest('#footer') &&
          !wrapper.closest('#contact')
        ) {
          wrapper.remove();
        } else {
          el.remove();
        }
      }
    });
  }

  function applyCyberSectionFrames() {
    const armorSvg = `
      <svg viewBox="0 0 120 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <path d="M2 52 L2 14 L14 2 L116 2 L104 10 L22 10 L10 22 L10 44 Z" fill="rgba(0, 243, 255, 0.16)" stroke="#00f3ff" stroke-width="1.5"/>
        <path d="M28 4 L34 4 L29 9 L23 9 Z" fill="#00f3ff"/>
        <path d="M39 4 L45 4 L40 9 L34 9 Z" fill="#00f3ff"/>
        <path d="M50 4 L56 4 L51 9 L45 9 Z" fill="#bc13fe"/>
        <path d="M61 4 L67 4 L62 9 L56 9 Z" fill="#bc13fe"/>
        <path d="M6 54 L6 26 L26 14 L96 14" stroke="#bc13fe" stroke-width="1.2" stroke-opacity="0.85"/>
        <circle cx="96" cy="14" r="2.2" fill="#00f3ff"/>
      </svg>
    `;

    const crownTopSvg = `
      <svg viewBox="0 0 540 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" preserveAspectRatio="none">
        <path d="M0 4 L145 4 L165 18 L375 18 L395 4 L540 4" stroke="#00f3ff" stroke-width="1.6"/>
        <path d="M152 4 L172 14 L368 14 L388 4" fill="rgba(188, 19, 254, 0.22)" stroke="#bc13fe" stroke-width="1.2"/>
        <g class="rk-hud-led-dots" fill="#00f3ff">
          <circle cx="215" cy="9" r="2"/>
          <circle cx="229" cy="9" r="2"/>
          <circle cx="243" cy="9" r="2"/>
          <circle cx="257" cy="9" r="2"/>
          <circle cx="271" cy="9" r="2"/>
          <circle cx="285" cy="9" r="2"/>
          <circle cx="299" cy="9" r="2"/>
          <circle cx="313" cy="9" r="2"/>
          <circle cx="327" cy="9" r="2"/>
        </g>
      </svg>
    `;

    const crownBottomSvg = `
      <svg viewBox="0 0 540 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" preserveAspectRatio="none">
        <path d="M0 20 L145 20 L165 6 L375 6 L395 20 L540 20" stroke="#bc13fe" stroke-width="1.6"/>
        <path d="M152 20 L172 10 L368 10 L388 20" fill="rgba(0, 243, 255, 0.18)" stroke="#00f3ff" stroke-width="1.2"/>
        <g class="rk-hud-led-dots" fill="#bc13fe">
          <circle cx="215" cy="15" r="2"/>
          <circle cx="229" cy="15" r="2"/>
          <circle cx="243" cy="15" r="2"/>
          <circle cx="257" cy="15" r="2"/>
          <circle cx="271" cy="15" r="2"/>
          <circle cx="285" cy="15" r="2"/>
          <circle cx="299" cy="15" r="2"/>
          <circle cx="313" cy="15" r="2"/>
          <circle cx="327" cy="15" r="2"/>
        </g>
      </svg>
    `;

    const buildHudInner = function () {
      return (
        '<span class="rk-hud-armor tl">' + armorSvg + '</span>' +
        '<span class="rk-hud-armor tr">' + armorSvg + '</span>' +
        '<span class="rk-hud-armor bl">' + armorSvg + '</span>' +
        '<span class="rk-hud-armor br">' + armorSvg + '</span>' +
        '<span class="rk-hud-crown-top">' + crownTopSvg + '</span>' +
        '<span class="rk-hud-crown-bottom">' + crownBottomSvg + '</span>'
      );
    };

    const sections = document.querySelectorAll('main > section.container, #home.home-hero');
    sections.forEach(function (sec) {
      const box = sec.classList.contains('container') ? sec : sec.querySelector('.container');
      if (!box || box.dataset.rkFramed) return;
      box.dataset.rkFramed = '1';

      box.querySelectorAll('.rk-sec-corner, .rk-hud-meta-bar, .rk-hud-mech-frame').forEach(function (n) {
        n.remove();
      });

      const frame = document.createElement('div');
      frame.className = 'rk-hud-mech-frame';
      frame.innerHTML = buildHudInner();
      box.appendChild(frame);
    });

    ['loader', 'welcome'].forEach(function (screenId) {
      const screenEl = document.getElementById(screenId);
      if (!screenEl || screenEl.dataset.rkScreenBordered) return;
      screenEl.dataset.rkScreenBordered = '1';

      screenEl.querySelectorAll('.rk-screen-hud-border').forEach(function (n) {
        n.remove();
      });

      const borderOverlay = document.createElement('div');
      borderOverlay.className = 'rk-screen-hud-border';
      borderOverlay.innerHTML = buildHudInner();
      screenEl.appendChild(borderOverlay);
    });
  }

  function enhanceAllPortfolioCards() {
    const cardSelector =
      '#about .glass-card, #education .glass-card, #servicesGrid .glass-card, #projectsGrid .project-card, #contact .contact-info-card, #contact .contact-form-card';

    const attachBrackets = function () {
      document.querySelectorAll(cardSelector).forEach(function (card) {
        if (card.dataset.rkCardFramed) return;
        card.dataset.rkCardFramed = '1';
        const b = document.createElement('div');
        b.className = 'rk-card-brackets';
        b.innerHTML =
          '<span class="c-tl"></span>' +
          '<span class="c-tr"></span>' +
          '<span class="c-bl"></span>' +
          '<span class="c-br"></span>';
        card.appendChild(b);
      });
    };

    const ensureServiceIcons = function () {
      document.querySelectorAll('#servicesGrid .glass-card:not(.service-placeholder)').forEach(function (card) {
        let iconEl = card.querySelector('.service-icon, :scope > i');
        const titleEl = card.querySelector('h3, .service-title');
        const titleText = (titleEl ? titleEl.textContent : '').toLowerCase();

        let defaultCls = 'fas fa-layer-group';
        if (titleText.includes('ui') || titleText.includes('ux') || titleText.includes('design')) {
          defaultCls = 'fas fa-bezier-curve';
        } else if (titleText.includes('full') || titleText.includes('web') || titleText.includes('dev')) {
          defaultCls = 'fas fa-code';
        } else if (titleText.includes('backend') || titleText.includes('deploy') || titleText.includes('server') || titleText.includes('cloud')) {
          defaultCls = 'fas fa-server';
        } else if (titleText.includes('app') || titleText.includes('mobile')) {
          defaultCls = 'fas fa-mobile-alt';
        } else if (titleText.includes('ai') || titleText.includes('ml')) {
          defaultCls = 'fas fa-brain';
        }

        if (!iconEl) {
          iconEl = document.createElement('i');
          iconEl.className = 'service-icon ' + defaultCls;
          card.insertBefore(iconEl, card.firstChild);
        } else {
          const cls = iconEl.className || '';
          const hasFaIcon = /\bfa-[a-z0-9-]+/i.test(cls);
          if (!hasFaIcon) {
            iconEl.className = 'service-icon ' + defaultCls;
          } else if (!/\b(fas|far|fab|fa-solid|fa-regular|fa-brands)\b/.test(cls)) {
            iconEl.className = 'fas ' + cls;
          }
        }
      });
    };

    attachBrackets();
    ensureServiceIcons();
    setInterval(function () {
      attachBrackets();
      ensureServiceIcons();
    }, 1000);

    if (!window.__RK_CARD_SPOTLIGHT__) {
      window.__RK_CARD_SPOTLIGHT__ = true;
      document.addEventListener('mousemove', function (e) {
        const card = e.target.closest(cardSelector);
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', e.clientX - rect.left + 'px');
        card.style.setProperty('--my', e.clientY - rect.top + 'px');
      });
    }
  }

  /* =========================================================
     4. ADMIN LOGIN 3D HUD + ALIGNED EYE TOGGLE + MOBILE AUTH
     ========================================================= */
  function upgradeAdminLoginHud() {
    const authCard = document.querySelector('#authScreen .auth-card');
    if (!authCard || authCard.dataset.rkAuthUpgraded) return;
    authCard.dataset.rkAuthUpgraded = '1';

    // Remove old partial corners if any
    authCard
      .querySelectorAll('.rk-auth-corner-tr, .rk-auth-corner-bl, .rk-auth-hud-corner, .rk-auth-crown, .rk-auth-crown-bottom')
      .forEach(function (n) {
        n.remove();
      });

    // Add 4 sharp Sci-Fi HUD corner brackets
    ['tl', 'tr', 'bl', 'br'].forEach(function (pos) {
      const c = document.createElement('span');
      c.className = 'rk-auth-hud-corner ' + pos;
      authCard.appendChild(c);
    });

    // Top & Bottom notched LED crowns
    const crown = document.createElement('div');
    crown.className = 'rk-auth-crown';
    crown.innerHTML = '<span></span><span></span><span></span><span></span><span></span>';
    authCard.appendChild(crown);

    const crownBottom = document.createElement('div');
    crownBottom.className = 'rk-auth-crown-bottom';
    crownBottom.innerHTML = '<span></span><span></span><span></span><span></span><span></span>';
    authCard.appendChild(crownBottom);

    const brand = authCard.querySelector('.auth-brand');
    if (brand) {
      const pill = document.createElement('div');
      pill.className = 'rk-auth-sys-pill';
      pill.innerHTML = '<span class="rk-auth-sys-dot"></span>SYS.AUTH // 3D CORE';
      brand.insertBefore(pill, brand.firstChild);

      // Wrap logo in 3D Gyroscope Reactor Rings
      const logo = brand.querySelector('.auth-brand-logo');
      if (logo && !logo.parentElement.classList.contains('rk-3d-reactor-wrap')) {
        const reactor = document.createElement('div');
        reactor.className = 'rk-3d-reactor-wrap';
        reactor.innerHTML =
          '<span class="rk-3d-ring ring-1"></span>' +
          '<span class="rk-3d-ring ring-2"></span>';
        logo.parentNode.insertBefore(reactor, logo);
        reactor.appendChild(logo);
      }
    }

    // Wrap Password Input + Lock Icon + Eye Toggle inside dedicated relative box
    const passInput = document.getElementById('password');
    if (passInput && passInput.parentElement && !passInput.parentElement.classList.contains('rk-pass-input-wrap')) {
      const origParent = passInput.parentElement;
      const wrap = document.createElement('div');
      wrap.className = 'rk-pass-input-wrap';

      origParent.insertBefore(wrap, passInput);
      wrap.appendChild(passInput);

      const lockIcon = origParent.querySelector('.field-icon');
      if (lockIcon) {
        wrap.insertBefore(lockIcon, passInput);
      }

      origParent.querySelectorAll('.rk-pass-toggle').forEach(function (b) {
        b.remove();
      });

      const eyeBtn = document.createElement('button');
      eyeBtn.type = 'button';
      eyeBtn.className = 'rk-pass-toggle';
      eyeBtn.setAttribute('aria-label', 'Toggle password visibility');
      eyeBtn.innerHTML = '<i class="fas fa-eye"></i>';
      eyeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        const isHidden = passInput.type === 'password';
        passInput.type = isHidden ? 'text' : 'password';
        eyeBtn.innerHTML = isHidden ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
      });
      wrap.appendChild(eyeBtn);
    }

    // Mobile-Safe Direct Firebase Login & Visible Error Handler
    const authForm = document.getElementById('authForm');
    const loginBtn = authForm ? authForm.querySelector('.login-btn, button[type="submit"]') : null;
    if (authForm && !authForm.dataset.rkMobileAuthBound) {
      authForm.dataset.rkMobileAuthBound = '1';

      let errBox = document.getElementById('authError');
      if (!errBox) {
        errBox = document.createElement('div');
        errBox.id = 'authError';
        errBox.style.cssText =
          'display:none;margin-top:12px;padding:10px 14px;border-radius:10px;background:rgba(255,0,122,0.16);border:1px solid rgba(255,0,122,0.5);color:#ff6ba8;font-size:0.82rem;text-align:center;';
        authForm.appendChild(errBox);
      }

      const handleMobileLogin = async function (e) {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }

        const emailEl = document.getElementById('email');
        const passEl = document.getElementById('password');
        const email = emailEl ? emailEl.value.trim() : '';
        const password = passEl ? passEl.value : '';

        if (!email || !password) {
          errBox.textContent = 'Please enter both email and password.';
          errBox.style.display = 'block';
          return;
        }

        if (window.location.protocol === 'file:') {
          errBox.textContent = 'Phone par file:// se login nahi hoga. Live Server (http://IP:5500) ya live URL se kholein.';
          errBox.style.display = 'block';
          return;
        }

        if (typeof firebase === 'undefined' || !firebase.auth) {
          errBox.textContent = 'Firebase SDK load nahi hua. Internet connection check karein.';
          errBox.style.display = 'block';
          return;
        }

        errBox.style.display = 'none';
        const oldText = loginBtn ? loginBtn.innerHTML : 'LOGIN';
        if (loginBtn) {
          loginBtn.disabled = true;
          loginBtn.innerHTML = 'AUTHENTICATING...';
        }

        try {
          await firebase.auth().signInWithEmailAndPassword(email, password);
        } catch (err) {
          errBox.textContent = (err && err.message) ? err.message : 'Login failed. Check credentials.';
          errBox.style.display = 'block';
          if (loginBtn) {
            loginBtn.disabled = false;
            loginBtn.innerHTML = oldText;
          }
        }
      };

      authForm.addEventListener('submit', handleMobileLogin, true);
      if (loginBtn) {
        loginBtn.addEventListener('click', handleMobileLogin, true);
      }
    }

    // Real-time 3D Perspective Tilt & Holographic Glare Tracking (Desktop)
    const authScreen = document.getElementById('authScreen');
    if (authScreen && window.innerWidth > 820) {
      authScreen.addEventListener('mousemove', function (e) {
        const rect = authCard.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -6.5;
        const rotateY = ((x - centerX) / centerX) * 6.5;
        const glareX = (x / rect.width) * 100;
        const glareY = (y / rect.height) * 100;

        authCard.style.setProperty('--rx', rotateX.toFixed(2) + 'deg');
        authCard.style.setProperty('--ry', rotateY.toFixed(2) + 'deg');
        authCard.style.setProperty('--gx', glareX.toFixed(1) + '%');
        authCard.style.setProperty('--gy', glareY.toFixed(1) + '%');
      });

      authScreen.addEventListener('mouseleave', function () {
        authCard.style.setProperty('--rx', '0deg');
        authCard.style.setProperty('--ry', '0deg');
        authCard.style.setProperty('--gx', '50%');
        authCard.style.setProperty('--gy', '50%');
      });
    }
  }

  
  /* =========================================================
     🔥 UPGRADE #contactSocialGrid & #portfolioShareBtn (3D HUD)
     ========================================================= */
  /* =========================================================
     🔥 UPGRADE #contactSocialGrid & SHARE PORTFOLIO MODAL (3D HUD)
     ========================================================= */
  function upgradeSharePortfolioModal() {
    const applyModalHud = function () {
      document.querySelectorAll('div, section').forEach(function (el) {
        if (el.dataset.rkShareHudApplied) return;
        const heading = el.querySelector('h1, h2, h3, h4');
        if (!heading || !heading.textContent || heading.textContent.trim().toLowerCase() !== 'share portfolio') return;

        const card =
          heading.closest('[class*="modal"], [class*="card"], [class*="box"], [class*="content"]') ||
          heading.parentElement;
        if (!card || card.offsetWidth > 720 || card.dataset.rkShareHudApplied) return;
        card.dataset.rkShareHudApplied = '1';
        card.classList.add('rk-share-modal-3d');

        const backdrop = card.parentElement;
        if (backdrop && backdrop !== document.body && backdrop.offsetWidth >= window.innerWidth * 0.9) {
          backdrop.classList.add('rk-share-backdrop-3d');
        }

        ['tl', 'tr', 'bl', 'br'].forEach(function (pos) {
          const c = document.createElement('span');
          c.className = 'rk-share-corner ' + pos;
          card.appendChild(c);
        });

        const topCrown = document.createElement('div');
        topCrown.className = 'rk-share-crown-top';
        topCrown.innerHTML = '<span></span><span></span><span></span><span></span><span></span>';
        card.appendChild(topCrown);

        const botCrown = document.createElement('div');
        botCrown.className = 'rk-share-crown-bottom';
        botCrown.innerHTML = '<span></span><span></span><span></span><span></span><span></span>';
        card.appendChild(botCrown);

        const pillWrap = document.createElement('div');
        pillWrap.style.textAlign = 'center';
        pillWrap.innerHTML = '<div class="rk-share-sys-pill">SYS.SHARE // BROADCAST NODE</div>';
        heading.parentNode.insertBefore(pillWrap, heading);

        const closeBtn = card.querySelector('button[class*="close"], span[class*="close"], .close-modal');
        if (closeBtn) closeBtn.classList.add('rk-share-close-3d');

        const networks = [
          'whatsapp',
          'telegram',
          'twitter',
          'facebook',
          'linkedin',
          'instagram',
          'github',
          'reddit',
          'discord',
          'email',
          'pinterest',
          'copy'
        ];
        card.querySelectorAll('button, a').forEach(function (item) {
          const txt = (item.textContent || '').trim().toLowerCase();
          const matched = networks.find(function (n) {
            return txt === n;
          });
          if (matched && item.parentElement) {
            item.parentElement.classList.add('rk-share-grid-3d');
            item.classList.add('rk-share-tile-3d');
            item.dataset.net = matched;
          }
        });

        const linkInput = card.querySelector('input[type="text"], input[readonly]');
        if (linkInput && linkInput.parentElement) {
          const box =
            linkInput.parentElement.parentElement && linkInput.parentElement.parentElement !== card
              ? linkInput.parentElement.parentElement
              : linkInput.parentElement;
          box.classList.add('rk-share-link-box-3d');
        }
      });
    };

    applyModalHud();
    const obs = new MutationObserver(applyModalHud);
    obs.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class']
    });
  }

  function upgradeContactSocialMatrix() {
    upgradeSharePortfolioModal();

    const grid = document.getElementById('contactSocialGrid');
    if (!grid) return;

    const detectPlatform = function (el) {
      if (el.id === 'portfolioShareBtn') return { key: 'share', label: 'Share' };
      const href = (el.getAttribute('href') || '').toLowerCase();
      const title = (el.getAttribute('title') || el.getAttribute('aria-label') || '').toLowerCase();
      const iconEl = el.querySelector('i');
      const iconCls = (iconEl ? iconEl.className : '').toLowerCase();
      const sig = href + ' ' + title + ' ' + iconCls;

      if (sig.includes('github')) return { key: 'github', label: 'GitHub' };
      if (sig.includes('linkedin')) return { key: 'linkedin', label: 'LinkedIn' };
      if (sig.includes('instagram')) return { key: 'instagram', label: 'Instagram' };
      if (sig.includes('youtube')) return { key: 'youtube', label: 'YouTube' };
      if (sig.includes('twitter') || sig.includes('x-twitter')) return { key: 'twitter', label: 'X / Twitter' };
      if (sig.includes('whatsapp')) return { key: 'whatsapp', label: 'WhatsApp' };
      if (sig.includes('facebook')) return { key: 'facebook', label: 'Facebook' };
      if (sig.includes('telegram')) return { key: 'telegram', label: 'Telegram' };

      const cleanTitle = (el.getAttribute('title') || '').trim();
      return { key: 'custom', label: cleanTitle || 'Connect' };
    };

    const decorateTiles = function () {
      grid.querySelectorAll('.social-link, #portfolioShareBtn').forEach(function (tile) {
        const info = detectPlatform(tile);
        tile.dataset.platform = info.key;

        if (!tile.querySelector('.rk-soc-label')) {
          const lbl = document.createElement('span');
          lbl.className = 'rk-soc-label';
          lbl.textContent = info.label;
          tile.appendChild(lbl);
        }
      });

      const shareBtn = document.getElementById('portfolioShareBtn');
      if (shareBtn && grid.lastElementChild !== shareBtn) {
        grid.appendChild(shareBtn);
      }
    };

    decorateTiles();

    if (!grid.dataset.rkObserverBound) {
      grid.dataset.rkObserverBound = '1';
      const observer = new MutationObserver(decorateTiles);
      observer.observe(grid, { childList: true });
    }
  }

  /* =========================================================
     BOOT MASTER ENGINE
     ========================================================= */
  function bootMaster() {
    injectMasterStyles();
    if (isAdminPanel) {
      initAdminPanelMasterFix();
      upgradeAdminLoginHud();
    } else {
      initUserPanelMasterFix();
      applyCyberSectionFrames();
      enhanceAllPortfolioCards();
      upgradeContactSocialMatrix();
      removeLegacyFreelanceBanner();
      document.querySelectorAll('.contact-note').forEach(function (el) {
        el.remove();
      });
      setInterval(function () {
        document.documentElement.style.setProperty('padding-bottom', '0px', 'important');
        document.documentElement.style.setProperty('margin-bottom', '0px', 'important');
        document.body.style.setProperty('padding-bottom', '0px', 'important');
        document.body.style.setProperty('margin-bottom', '0px', 'important');
      }, 300);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootMaster);
  } else {
    bootMaster();
  }
})();