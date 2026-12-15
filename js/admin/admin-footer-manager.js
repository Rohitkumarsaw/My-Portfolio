/* ============================================================================
   🔥 ADMIN FOOTER MANAGER (EDIT & LIVE SYNC TO FIREBASE)
   ============================================================================ */
(function () {
  if (window.__RK_ADMIN_FOOTER_LOADED__) return;
  window.__RK_ADMIN_FOOTER_LOADED__ = true;

  const FOOTER_DB_PATH = 'portfolio/footer';

  const DEFAULT_FOOTER = {
    monogram: 'RK',
    title: 'ROHIT KUMAR',
    role: 'FULL-STACK & AI/ML DEVELOPER',
    copyright: '© 2027 Rohit Kumar • All Rights Reserved',
    origin: 'Made with ❤️ from West Bengal, India',
    showTopBtn: true
  };

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function injectFooterAdminUI() {
    const adminMain = document.querySelector('.admin-main');
    if (!adminMain || document.getElementById('footerSettings')) return;

    // 1. Add Sidebar Nav Item (hidden fallback for dock sync)
    const nav = document.querySelector('.admin-nav');
    if (nav && !nav.querySelector('[data-section="footerSettings"]')) {
      const maintLink = nav.querySelector('[data-section="maintenance"]');
      const link = document.createElement('a');
      link.href = '#footerSettings';
      link.className = 'nav-item';
      link.dataset.section = 'footerSettings';
      link.innerHTML = '<i class="fas fa-shoe-prints"></i> Footer';
      link.addEventListener('click', (e) => {
        e.preventDefault();
        openFooterSection();
      });
      if (maintLink) {
        nav.insertBefore(link, maintLink);
      } else {
        nav.appendChild(link);
      }
    }

    // 2. Add Button in Bottom Dock Drawer (if dock exists)
    const drawer = document.querySelector('.rk-dock-drawer');
    if (drawer && !drawer.querySelector('[data-section="footerSettings"]')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rk-drawer-btn';
      btn.dataset.section = 'footerSettings';
      btn.innerHTML = '<i class="fas fa-window-maximize"></i><span>Footer</span>';
      btn.addEventListener('click', () => {
        openFooterSection();
        document.getElementById('rkBottomDock')?.classList.remove('expanded');
      });
      drawer.appendChild(btn);
    }

    // 3. Create Footer Management Section inside .admin-main
    const section = document.createElement('section');
    section.id = 'footerSettings';
    section.className = 'admin-section';
    section.innerHTML = `
      <div class="edu-hero">
        <div class="edu-hero-text">
          <div class="edu-hero-icon"><i class="fas fa-window-maximize"></i></div>
          <div>
            <h2>Footer Management</h2>
            <p>Customize brand identity, copyright text, and footer controls live on your portfolio.</p>
          </div>
        </div>
        <div class="admin-actions" style="display:flex; gap:12px; flex-wrap:wrap;">
          <button type="button" class="cancel-btn" id="rkResetFooterBtn" style="height:46px; padding:0 22px; border-radius:50px; border:1px solid rgba(255,255,255,0.18); background:rgba(255,255,255,0.05); color:#cbd5e1; font-family:'Orbitron',sans-serif; font-size:0.8rem; font-weight:700; cursor:pointer;">
            <i class="fas fa-rotate-left"></i> Reset Default
          </button>
          <button type="button" class="edu-save-btn" id="rkSaveFooterBtn">
            <i class="fas fa-save"></i> Save Footer
          </button>
        </div>
      </div>

      <div class="edu-grid" style="grid-template-columns: 1fr; gap: 26px;">
        <!-- LIVE PREVIEW CARD -->
        <div class="edu-panel edu-panel--education" style="padding: 24px 28px;">
          <div class="edu-panel-head">
            <div class="edu-panel-title">
              <span class="edu-panel-icon"><i class="fas fa-eye"></i></span>
              <div>
                <h3>Live Footer Preview</h3>
                <p>Real-time preview of how your footer looks on the portfolio</p>
              </div>
            </div>
            <span class="sec-live-badge"><i class="fas fa-bolt"></i> PREVIEW</span>
          </div>

          <div id="rkAdminFooterPreview" style="
            background: linear-gradient(180deg, rgba(6, 11, 25, 0.96), rgba(2, 4, 12, 0.99));
            border: 1px solid rgba(0, 243, 255, 0.28);
            border-radius: 18px;
            overflow: hidden;
            box-shadow: 0 12px 35px rgba(0,0,0,0.6);
          ">
            <div style="height:2px; width:100%; background:linear-gradient(90deg, rgba(0,243,255,0.1), #00f3ff, #bc13fe, #ff007a, rgba(255,0,122,0.1));"></div>
            <div style="padding: 22px 26px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:18px;">
              <div style="display:flex; align-items:center; gap:13px;">
                <span id="prevFooterMono" style="width:40px; height:40px; border-radius:12px; background:linear-gradient(135deg,#00f3ff,#bc13fe); color:#020617; font-family:'Orbitron',sans-serif; font-weight:900; font-size:0.88rem; display:flex; align-items:center; justify-content:center;">RK</span>
                <div>
                  <div id="prevFooterTitle" style="font-family:'Orbitron',sans-serif; font-size:0.9rem; font-weight:800; letter-spacing:2px; color:#fff;">ROHIT KUMAR</div>
                  <div id="prevFooterRole" style="font-family:'Orbitron',sans-serif; font-size:0.62rem; letter-spacing:1.4px; color:#00f3ff; margin-top:3px;">FULL-STACK &amp; AI/ML DEVELOPER</div>
                </div>
              </div>
              <div style="text-align:center;">
                <div id="prevFooterCopy" style="font-family:'Inter',sans-serif; font-size:0.86rem; font-weight:600; color:#e2e8f0; margin-bottom:4px;">© 2027 Rohit Kumar • All Rights Reserved</div>
                <div id="prevFooterOrigin" style="font-family:'Inter',sans-serif; font-size:0.8rem; color:#94a3b8;">Made with ❤️ from West Bengal, India</div>
              </div>
              <div id="prevFooterTopWrap">
                <span style="display:inline-flex; align-items:center; gap:6px; padding:8px 15px; border-radius:50px; background:linear-gradient(135deg, rgba(0,243,255,0.14), rgba(188,19,254,0.14)); border:1px solid rgba(0,243,255,0.35); color:#fff; font-family:'Orbitron',sans-serif; font-size:0.66rem; font-weight:700; letter-spacing:1px;">
                  <i class="fas fa-arrow-up"></i> TOP
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- EDIT FIELDS CARD -->
        <div class="edu-panel edu-panel--certifications" style="padding: 26px 28px;">
          <div class="edu-panel-head">
            <div class="edu-panel-title">
              <span class="edu-panel-icon edu-panel-icon--purple"><i class="fas fa-pen-to-square"></i></span>
              <div>
                <h3>Footer Content &amp; Controls</h3>
                <p>Edit brand badge, copyright line, location tagline, and scroll button</p>
              </div>
            </div>
          </div>

          <div class="edu-field-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px;">
            <div class="edu-field">
              <label>Brand Monogram (2-3 Letters)</label>
              <input type="text" id="footInputMono" maxlength="4" placeholder="RK" />
            </div>
            <div class="edu-field">
              <label>Brand / Name Title</label>
              <input type="text" id="footInputTitle" maxlength="50" placeholder="ROHIT KUMAR" />
            </div>
            <div class="edu-field" style="grid-column: 1 / -1;">
              <label>Role / Tagline Subtitle</label>
              <input type="text" id="footInputRole" maxlength="80" placeholder="FULL-STACK & AI/ML DEVELOPER" />
            </div>
            <div class="edu-field">
              <label>Copyright Text</label>
              <input type="text" id="footInputCopy" maxlength="100" placeholder="© 2027 Rohit Kumar • All Rights Reserved" />
            </div>
            <div class="edu-field">
              <label>Origin / Bottom Note</label>
              <input type="text" id="footInputOrigin" maxlength="100" placeholder="Made with ❤️ from West Bengal, India" />
            </div>
          </div>

          <div class="maint-status-row" style="margin-top: 22px;">
            <div>
              <h4>Show "Top" Scroll Button</h4>
              <p class="maint-status-sub">Display the quick scroll-to-top button on the right side of the footer.</p>
            </div>
            <label class="maint-switch">
              <input type="checkbox" id="footInputShowTop" checked />
              <span class="maint-slider"></span>
            </label>
          </div>
        </div>
      </div>
    `;

    adminMain.appendChild(section);

    // 4. Add Overview Card in Dashboard Grid (if overview grid exists)
    const modGrid = document.querySelector('.rk-cms-modules-grid');
    if (modGrid && !document.getElementById('ovFooterCard')) {
      const card = document.createElement('div');
      card.id = 'ovFooterCard';
      card.className = 'rk-mod-card';
      card.innerHTML = `
        <div class="rk-mod-top">
          <div class="rk-mod-icon" style="background: linear-gradient(135deg, #00f3ff, #bc13fe); box-shadow: 0 6px 18px rgba(0,243,255,0.3);">
            <i class="fas fa-window-maximize"></i>
          </div>
          <span class="rk-mod-badge" style="background:rgba(0,243,255,0.12); color:#00f3ff; border:1px solid rgba(0,243,255,0.3);">FOOTER</span>
        </div>
        <div>
          <div class="rk-mod-value" id="ovFooterTitle">ROHIT KUMAR</div>
          <div class="rk-mod-title">Footer Branding</div>
        </div>
        <div class="rk-mod-sub" id="ovFooterSub">© 2027 Rohit Kumar • All Rights Reserved</div>
      `;
      card.addEventListener('click', openFooterSection);
      modGrid.appendChild(card);
    }

    bindFooterEvents();
  }

  function openFooterSection() {
    document.querySelectorAll('.nav-item').forEach((item) => {
      item.classList.toggle('active', item.dataset.section === 'footerSettings');
    });
    document.querySelectorAll('.admin-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'footerSettings');
    });
    document.querySelectorAll('.rk-dock-btn[data-section], .rk-drawer-btn[data-section]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.section === 'footerSettings');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateLivePreview() {
    const mono = document.getElementById('footInputMono')?.value.trim() || DEFAULT_FOOTER.monogram;
    const title = document.getElementById('footInputTitle')?.value.trim() || DEFAULT_FOOTER.title;
    const role = document.getElementById('footInputRole')?.value.trim() || DEFAULT_FOOTER.role;
    const copy = document.getElementById('footInputCopy')?.value.trim() || DEFAULT_FOOTER.copyright;
    const origin = document.getElementById('footInputOrigin')?.value.trim() || DEFAULT_FOOTER.origin;
    const showTop = document.getElementById('footInputShowTop')?.checked ?? true;

    const pMono = document.getElementById('prevFooterMono');
    const pTitle = document.getElementById('prevFooterTitle');
    const pRole = document.getElementById('prevFooterRole');
    const pCopy = document.getElementById('prevFooterCopy');
    const pOrigin = document.getElementById('prevFooterOrigin');
    const pTop = document.getElementById('prevFooterTopWrap');

    if (pMono) pMono.textContent = mono;
    if (pTitle) pTitle.textContent = title;
    if (pRole) pRole.textContent = role;
    if (pCopy) pCopy.textContent = copy;
    if (pOrigin) pOrigin.textContent = origin;
    if (pTop) pTop.style.display = showTop ? 'block' : 'none';
  }

  function fillInputs(data) {
    const cfg = { ...DEFAULT_FOOTER, ...(data || {}) };
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    setVal('footInputMono', cfg.monogram);
    setVal('footInputTitle', cfg.title);
    setVal('footInputRole', cfg.role);
    setVal('footInputCopy', cfg.copyright);
    setVal('footInputOrigin', cfg.origin);

    const topToggle = document.getElementById('footInputShowTop');
    if (topToggle) topToggle.checked = cfg.showTopBtn !== false;

    const ovTitle = document.getElementById('ovFooterTitle');
    const ovSub = document.getElementById('ovFooterSub');
    if (ovTitle) ovTitle.textContent = cfg.title;
    if (ovSub) ovSub.textContent = cfg.copyright;

    updateLivePreview();
  }

  function bindFooterEvents() {
    ['footInputMono', 'footInputTitle', 'footInputRole', 'footInputCopy', 'footInputOrigin'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', updateLivePreview);
    });
    document.getElementById('footInputShowTop')?.addEventListener('change', updateLivePreview);

    document.getElementById('rkSaveFooterBtn')?.addEventListener('click', async () => {
      if (typeof firebase === 'undefined' || !firebase.auth().currentUser) {
        if (typeof showToast === 'function') showToast('Login required!', 'warning');
        return;
      }

      const payload = {
        monogram: document.getElementById('footInputMono')?.value.trim() || DEFAULT_FOOTER.monogram,
        title: document.getElementById('footInputTitle')?.value.trim() || DEFAULT_FOOTER.title,
        role: document.getElementById('footInputRole')?.value.trim() || DEFAULT_FOOTER.role,
        copyright: document.getElementById('footInputCopy')?.value.trim() || DEFAULT_FOOTER.copyright,
        origin: document.getElementById('footInputOrigin')?.value.trim() || DEFAULT_FOOTER.origin,
        showTopBtn: !!document.getElementById('footInputShowTop')?.checked,
        updatedAt: Date.now()
      };

      try {
        await firebase.database().ref(FOOTER_DB_PATH).set(payload);
        if (typeof showToast === 'function') {
          showToast('Footer updated & synced live!', 'success');
        }
      } catch (err) {
        if (typeof showToast === 'function') {
          showToast('Footer save failed: ' + err.message, 'error');
        }
      }
    });

    document.getElementById('rkResetFooterBtn')?.addEventListener('click', () => {
      fillInputs(DEFAULT_FOOTER);
      if (typeof showToast === 'function') {
        showToast('Default values loaded. Click Save Footer to apply.', 'info');
      }
    });
  }

  function startFooterSync() {
    if (typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length) {
      setTimeout(startFooterSync, 300);
      return;
    }

    firebase.auth().onAuthStateChanged((user) => {
      if (!user) return;
      firebase.database().ref(FOOTER_DB_PATH).on('value', (snap) => {
        fillInputs(snap.val());
      });
    });
  }

  function init() {
    injectFooterAdminUI();
    startFooterSync();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();