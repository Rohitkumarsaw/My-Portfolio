/* ============================================================================
   🔥 BIG SCREENS (1280px+) RUNTIME FULL-WIDTH ENFORCER (USER + ADMIN)
   ============================================================================ */
(function () {
  if (window.__RK_BIGSCREEN_FIX_LOADED__) return;
  window.__RK_BIGSCREEN_FIX_LOADED__ = true;

  const isAdmin =
    document.body.classList.contains('admin-body') ||
    !!document.getElementById('adminDashboard');

  function unlockInjectedStyleLimits() {
    const dynamicStyleIds = [
      'rk-pc-dock-styles',
      'rk-master-debug-styles',
      'rk-user-dock-styles',
      'rk-overview-sync-styles'
    ];

    dynamicStyleIds.forEach((id) => {
      const styleEl = document.getElementById(id);
      if (styleEl && styleEl.textContent) {
        styleEl.textContent = styleEl.textContent.replace(
          /max-width\s*:\s*(1200|1280|1380|1400)px\s*!important\s*;/gi,
          'max-width: none !important;'
        );
      }
    });
  }

  function applyBigScreenLayout() {
    const isBigScreen = window.innerWidth >= 1181;

    if (!isBigScreen) {
      // Clean inline overrides when resizing back below 1280px
      document
        .querySelectorAll(
          'main > section.container, #home.home-hero .container, #rkUserTopBar, #navbar, .admin-main, .admin-header'
        )
        .forEach((el) => {
          el.style.removeProperty('max-width');
          el.style.removeProperty('width');
          el.style.removeProperty('left');
          el.style.removeProperty('transform');
        });
      return;
    }

    unlockInjectedStyleLimits();

    if (isAdmin) {
      const selectors = [
        '.admin-dashboard',
        '.layout-shell',
        '.admin-main',
        '.admin-section',
        '.edu-hero',
        '.rk-cms-overview-wrap',
        '#dashboard .metrics-grid',
        '#dashboard .rk-cms-modules-grid'
      ];

      document.querySelectorAll(selectors.join(',')).forEach((el) => {
        el.style.setProperty('max-width', 'none', 'important');
        el.style.setProperty('width', '100%', 'important');
      });

      const header = document.querySelector('.admin-header');
      if (header) {
        header.style.setProperty('max-width', 'none', 'important');
        header.style.setProperty('width', 'calc(100% - 48px)', 'important');
        header.style.setProperty('left', '24px', 'important');
        header.style.setProperty('transform', 'none', 'important');
      }
    } else {
      const userContainers = [
        'main > section.container',
        '#home.home-hero .container',
        '#about.container',
        '#education.container',
        '#services.container',
        '#projects.container',
        '#contact.container',
        '#footer .rk-footer-shell'
      ];

      document.querySelectorAll(userContainers.join(',')).forEach((el) => {
        el.style.setProperty('max-width', 'none', 'important');
        el.style.setProperty('width', 'calc(100% - 48px)', 'important');
      });

      const topBars = document.querySelectorAll('#rkUserTopBar, #navbar, .rk-user-topbar');
      topBars.forEach((bar) => {
        bar.style.setProperty('max-width', 'none', 'important');
        bar.style.setProperty('width', 'calc(100% - 48px)', 'important');
        bar.style.setProperty('left', '24px', 'important');
        bar.style.setProperty('transform', 'none', 'important');
      });
    }
  }

  function bootBigScreenFix() {
    applyBigScreenLayout();
    setTimeout(applyBigScreenLayout, 150);
    setTimeout(applyBigScreenLayout, 600);

    window.addEventListener('resize', applyBigScreenLayout);

    const observer = new MutationObserver(() => {
      if (window.innerWidth >= 1181) {
        unlockInjectedStyleLimits();
      }
    });
    observer.observe(document.head, { childList: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootBigScreenFix);
  } else {
    bootBigScreenFix();
  }
})();