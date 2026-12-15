/* =====================================================
   🔥 USER PANEL TOP BRAND BAR + BOTTOM DOCK (BULLETPROOF FIX)
   ===================================================== */
(function () {
  const DOCK_ITEMS = [
    { target: '#home', sectionId: 'home', icon: 'fas fa-home', label: 'Home' },
    { target: '#about', sectionId: 'about', icon: 'fas fa-user', label: 'About' },
    { target: '#education', sectionId: 'education', icon: 'fas fa-graduation-cap', label: 'Education' },
    { target: '#services', sectionId: 'services', icon: 'fas fa-cogs', label: 'Services' },
    { target: '#projects', sectionId: 'projects', icon: 'fas fa-code', label: 'Projects' },
    { target: '#contact', sectionId: 'contact', icon: 'fas fa-envelope', label: 'Contact' },
    { href: './admin.html', icon: 'fas fa-user-shield', label: 'Admin', isExternal: true }
  ];

  function injectUserDockStyles() {
    const old = document.getElementById('rk-user-dock-styles');
    if (old) old.remove();

    const style = document.createElement('style');
    style.id = 'rk-user-dock-styles';
    style.textContent = `
      /* 1. Hide Old Navbar & Mobile Nav */
      .header-container,
      #navbar,
      .floating-nav,
      .mobile-nav,
      #mobileNav,
      .hamburger,
      #hamburger {
        display: none !important;
        height: 0 !important;
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }

      /* 2. Force All Portfolio Sections Visible Once Unlocked (PC + Mobile) */
      body:not(.portfolio-locked) main,
      body:not(.portfolio-locked) main > section:not(#welcome),
      body:not(.portfolio-locked) footer {
        display: block !important;
        opacity: 1 !important;
        visibility: visible !important;
      }

      body:not(.portfolio-locked) #home.home-hero {
        display: flex !important;
      }

      html {
        scroll-padding-top: 84px !important;
      }

      body:not(.portfolio-locked) {
        padding-top: 0 !important;
        padding-bottom: 0 !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
      }

      body:not(.portfolio-locked) #home.home-hero {
        display: flex !important;
      }

      html {
        scroll-padding-top: 84px !important;
      }

      body:not(.portfolio-locked) {
        padding-top: 0 !important;
        padding-bottom: 95px !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
      }

      #home.home-hero {
        padding-top: 88px !important;
      }

      /* Hide Top Bar & Bottom Dock ONLY while Loader or Welcome Screen is Active */
      body.portfolio-locked #rkUserBottomDock,
      body.portfolio-locked #rkUserTopBar,
      #rkUserBottomDock.rk-dock-hidden,
      #rkUserTopBar.rk-dock-hidden {
        display: none !important;
        opacity: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      /* 3. Floating Top Brand & Quick Actions Bar */
      .rk-top-brand-bar {
        position: fixed;
        top: 14px;
        left: 50%;
        transform: translateX(-50%) translateY(0);
        width: calc(100% - 28px);
        max-width: 1280px;
        z-index: 99985;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 20px;
        border-radius: 50px;
        background: rgba(8, 12, 26, 0.85);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        border: 1px solid rgba(0, 243, 255, 0.25);
        box-shadow: 0 12px 34px rgba(0, 0, 0, 0.68), 0 0 22px rgba(0, 243, 255, 0.08);
        transition: opacity 0.3s ease, transform 0.3s ease, visibility 0.3s ease;
      }

      .rk-top-brand-bar.rk-top-scrolled-hide {
        opacity: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
        transform: translateX(-50%) translateY(-26px) !important;
      }

      .rk-top-brand-left {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        text-decoration: none;
        cursor: pointer;
      }

      .rk-top-monogram {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: linear-gradient(135deg, #00f3ff, #bc13fe);
        color: #020617;
        font-family: 'Orbitron', sans-serif;
        font-weight: 900;
        font-size: 0.78rem;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 14px rgba(0, 243, 255, 0.45);
        flex-shrink: 0;
      }

      .rk-top-name {
        font-family: 'Orbitron', sans-serif;
        font-size: 0.92rem;
        font-weight: 800;
        letter-spacing: 2.5px;
        background: linear-gradient(90deg, #ffffff, #00f3ff);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .rk-top-actions {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .rk-top-pill-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 16px;
        border-radius: 50px;
        font-family: 'Orbitron', sans-serif;
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 1px;
        text-transform: uppercase;
        text-decoration: none;
        cursor: pointer;
        transition: all 0.25s ease;
      }

      .rk-top-pill-btn--cv {
        background: rgba(0, 243, 255, 0.08);
        border: 1px solid rgba(0, 243, 255, 0.35);
        color: #00f3ff;
      }

      .rk-top-pill-btn--cv:hover {
        background: rgba(0, 243, 255, 0.18);
        transform: translateY(-2px);
      }

      .rk-top-pill-btn--hire {
        background: linear-gradient(135deg, #00f3ff, #bc13fe);
        border: none;
        color: #020617;
        box-shadow: 0 0 16px rgba(0, 243, 255, 0.35);
      }

      .rk-top-pill-btn--hire:hover {
        transform: translateY(-2px);
        color: #ffffff;
      }

      /* 4. Single-Line Bottom Dock Bar (PC + Mobile) */
      .rk-user-dock-bar {
        position: fixed;
        bottom: 18px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 99990;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 10px 18px;
        border-radius: 50px;
        background: rgba(8, 12, 26, 0.92);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        border: 1px solid rgba(0, 243, 255, 0.3);
        box-shadow: 0 18px 45px rgba(0, 0, 0, 0.8), 0 0 25px rgba(0, 243, 255, 0.16);
        max-width: calc(100vw - 20px);
        transition: opacity 0.3s ease, transform 0.3s ease;
      }

      .rk-user-dock-btn {
        position: relative;
        width: 44px;
        height: 44px;
        min-width: 44px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid transparent;
        color: #94a3b8;
        font-size: 1.05rem;
        cursor: pointer;
        text-decoration: none;
        transition: all 0.25s ease;
      }

      .rk-user-dock-btn:hover {
        background: rgba(0, 243, 255, 0.14);
        color: #00f3ff;
        transform: translateY(-3px);
      }

      .rk-user-dock-btn.active {
        background: linear-gradient(135deg, rgba(0, 243, 255, 0.22), rgba(188, 19, 254, 0.22));
        border-color: rgba(0, 243, 255, 0.6);
        color: #00f3ff;
        box-shadow: 0 0 16px rgba(0, 243, 255, 0.3);
      }

      .rk-user-dock-btn--admin {
        border-color: rgba(188, 19, 254, 0.35);
        color: #d946ef;
      }

      .rk-user-dock-btn--admin:hover {
        background: rgba(188, 19, 254, 0.2);
        border-color: #bc13fe;
        color: #ffffff;
      }

      @media (min-width: 769px) {
        .rk-user-dock-btn::after {
          content: attr(data-tooltip);
          position: absolute;
          bottom: 54px;
          left: 50%;
          transform: translateX(-50%) translateY(6px);
          background: rgba(2, 6, 23, 0.95);
          border: 1px solid rgba(0, 243, 255, 0.35);
          color: #fff;
          font-family: 'Orbitron', sans-serif;
          font-size: 0.65rem;
          letter-spacing: 0.8px;
          padding: 4px 10px;
          border-radius: 20px;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: all 0.2s ease;
        }

        .rk-user-dock-btn:hover::after {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
      }

      @media (max-width: 768px) {
        #home.home-hero {
          padding-top: 74px !important;
        }

        .rk-top-brand-bar {
          top: 10px;
          width: calc(100% - 20px);
          padding: 8px 14px;
        }

        .rk-top-monogram {
          width: 30px;
          height: 30px;
          font-size: 0.72rem;
        }

        .rk-top-name {
          font-size: 0.78rem;
          letter-spacing: 1.5px;
        }

        .rk-top-pill-btn--cv {
          display: none;
        }

        .rk-top-pill-btn--hire {
          padding: 7px 13px;
          font-size: 0.64rem;
        }

        .rk-user-dock-bar {
          bottom: 14px;
          gap: 5px;
          padding: 7px 10px;
        }

        .rk-user-dock-btn {
          width: 38px;
          height: 38px;
          min-width: 38px;
          font-size: 0.92rem;
        }
      }

      @media (max-width: 360px) {
        .rk-user-dock-bar {
          gap: 3px;
          padding: 6px 8px;
        }

        .rk-user-dock-btn {
          width: 34px;
          height: 34px;
          min-width: 34px;
          font-size: 0.85rem;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function isWelcomeOrLoaderActive() {
    // Only check body.portfolio-locked and active loader
    if (document.body.classList.contains('portfolio-locked')) {
      return true;
    }
    const loader = document.getElementById('loader');
    if (loader && !loader.classList.contains('loader-exit')) {
      return true;
    }
    return false;
  }

  function smoothScrollToSection(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    const offset = window.innerWidth <= 768 ? 68 : 80;
    const y = el.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }

  function setActiveDockItem(sectionId) {
    document.querySelectorAll('.rk-user-dock-btn[data-section]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.section === sectionId);
    });
  }

  function initObserversAndScroll(bar, topBar) {
    const sections = ['home', 'about', 'education', 'services', 'projects', 'contact']
      .map(id => document.getElementById(id))
      .filter(Boolean);

    let lastScrollY = window.scrollY;

    const updateState = () => {
      const hidden = isWelcomeOrLoaderActive();
      bar.classList.toggle('rk-dock-hidden', hidden);
      if (topBar) topBar.classList.toggle('rk-dock-hidden', hidden);

      const currentY = window.scrollY;
      if (topBar && !hidden) {
        if (currentY > lastScrollY && currentY > 110) {
          topBar.classList.add('rk-top-scrolled-hide');
        } else {
          topBar.classList.remove('rk-top-scrolled-hide');
        }
      }
      lastScrollY = currentY;

      if (sections.length > 0 && !hidden) {
        const scrollPos = window.scrollY + window.innerHeight * 0.35;
        let current = sections[0].id;
        for (const sec of sections) {
          if (sec.offsetTop <= scrollPos) {
            current = sec.id;
          }
        }
        setActiveDockItem(current);
      }
    };

    updateState();
    setInterval(updateState, 400);
    window.addEventListener('scroll', updateState, { passive: true });
    window.addEventListener('resize', updateState, { passive: true });

    new MutationObserver(updateState).observe(document.body, {
      attributes: true,
      attributeFilter: ['class']
    });
  }

  function buildUserDock() {
    if (document.getElementById('rkUserBottomDock')) return;
    injectUserDockStyles();

    const oldHeader = document.getElementById('navbar');
    if (oldHeader) oldHeader.remove();
    const oldMobileNav = document.getElementById('mobileNav');
    if (oldMobileNav) oldMobileNav.remove();

    const topBar = document.createElement('div');
    topBar.id = 'rkUserTopBar';
    topBar.className = 'rk-top-brand-bar rk-dock-hidden';
    topBar.innerHTML = `
      <a href="#home" class="rk-top-brand-left" data-top-scroll="#home">
        <span class="rk-top-monogram">RK</span>
        <span class="rk-top-name">ROHIT KUMAR</span>
      </a>
      <div class="rk-top-actions">
        <a href="assets/pdf/resume.pdf" download class="rk-top-pill-btn rk-top-pill-btn--cv">
          <i class="fas fa-file-pdf"></i> Resume
        </a>
        <a href="#contact" class="rk-top-pill-btn rk-top-pill-btn--hire" data-top-scroll="#contact">
          <i class="fas fa-bolt"></i> Hire Me
        </a>
      </div>
    `;
    document.body.appendChild(topBar);

    topBar.querySelectorAll('[data-top-scroll]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        smoothScrollToSection(link.dataset.topScroll);
      });
    });

    const bar = document.createElement('div');
    bar.id = 'rkUserBottomDock';
    bar.className = 'rk-user-dock-bar rk-dock-hidden';

    bar.innerHTML = DOCK_ITEMS.map(item => {
      if (item.isExternal) {
        return `
          <a href="${item.href}" class="rk-user-dock-btn rk-user-dock-btn--admin" target="_blank" data-tooltip="${item.label}">
            <i class="${item.icon}"></i>
          </a>
        `;
      }
      return `
        <button type="button" class="rk-user-dock-btn ${item.sectionId === 'home' ? 'active' : ''}" data-target="${item.target}" data-section="${item.sectionId}" data-tooltip="${item.label}">
          <i class="${item.icon}"></i>
        </button>
      `;
    }).join('');

    document.body.appendChild(bar);

    bar.querySelectorAll('[data-target]').forEach(btn => {
      btn.addEventListener('click', () => {
        smoothScrollToSection(btn.dataset.target);
        setActiveDockItem(btn.dataset.section);
      });
    });

    initObserversAndScroll(bar, topBar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildUserDock);
  } else {
    buildUserDock();
  }
})();