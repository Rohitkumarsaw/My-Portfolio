/* ============================================================================
   🔥 USER PORTFOLIO LIVE FOOTER SYNC (FROM FIREBASE)
   ============================================================================ */
(function () {
  if (window.__RK_USER_FOOTER_LOADER__) return;
  window.__RK_USER_FOOTER_LOADER__ = true;

  const FOOTER_DB_PATH = 'portfolio/footer';

  function renderFooterData(data) {
    if (!data || typeof data !== 'object') return;

    const monoEl = document.querySelector('#footer .rk-footer-monogram');
    const titleEl = document.querySelector('#footer .rk-footer-title');
    const roleEl = document.querySelector('#footer .rk-footer-role');
    const copyEl = document.querySelector('#footer .rk-footer-copy');
    const originEl = document.querySelector('#footer .rk-footer-origin');
    const topBtnEl = document.getElementById('rkFooterScrollTop');

    if (monoEl && data.monogram) monoEl.textContent = data.monogram;
    if (titleEl && data.title) titleEl.textContent = data.title;
    if (roleEl && data.role) roleEl.textContent = data.role;
    if (copyEl && data.copyright) copyEl.textContent = data.copyright;

    if (originEl && data.origin) {
      // Preserve glowing red heart styling if user types ♥ or ❤️
      const safeText = String(data.origin)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      originEl.innerHTML = safeText.replace(
        /(❤️|♥|&hearts;)/g,
        '<span class="rk-heart">&hearts;</span>'
      );
    }

    if (topBtnEl && typeof data.showTopBtn === 'boolean') {
      topBtnEl.style.display = data.showTopBtn ? 'inline-flex' : 'none';
    }
  }

  function initUserFooterSync() {
    if (typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length) {
      setTimeout(initUserFooterSync, 300);
      return;
    }

    firebase.database().ref(FOOTER_DB_PATH).on(
      'value',
      (snap) => {
        const val = snap.val();
        if (val) renderFooterData(val);
      },
      (err) => {
        console.warn('Footer sync fallback to default:', err.message);
      }
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUserFooterSync);
  } else {
    initUserFooterSync();
  }
})();