/* =====================================================
   🔥 ADMIN DASHBOARD OVERVIEW -> EXACT FIREBASE PATHS SYNC
   ===================================================== */
(function () {
  let listenersAttached = false;

  function injectOverviewStyles() {
    if (document.getElementById('rk-overview-sync-styles')) return;

    const style = document.createElement('style');
    style.id = 'rk-overview-sync-styles';
    style.textContent = `
      .rk-cms-overview-wrap {
        margin-top: 26px;
      }

      .rk-cms-section-label {
        font-family: 'Orbitron', sans-serif;
        font-size: 0.82rem;
        font-weight: 700;
        letter-spacing: 2px;
        text-transform: uppercase;
        color: #94a3b8;
        margin: 0 0 16px 4px;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .rk-cms-section-label::after {
        content: '';
        flex: 1;
        height: 1px;
        background: linear-gradient(90deg, rgba(0, 243, 255, 0.3), transparent);
      }

      .rk-cms-modules-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: 20px;
      }

      .rk-mod-card {
        background: linear-gradient(145deg, rgba(13, 19, 38, 0.85), rgba(6, 10, 24, 0.92));
        border: 1px solid rgba(0, 243, 255, 0.16);
        border-radius: 22px;
        padding: 22px 24px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 14px;
        cursor: pointer;
        position: relative;
        overflow: hidden;
        transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        backdrop-filter: blur(16px);
      }

      .rk-mod-card:hover {
        transform: translateY(-5px);
        border-color: rgba(0, 243, 255, 0.45);
        box-shadow: 0 16px 38px rgba(0, 0, 0, 0.55), 0 0 22px rgba(0, 243, 255, 0.14);
      }

      .rk-mod-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .rk-mod-icon {
        width: 44px;
        height: 44px;
        border-radius: 13px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.15rem;
        color: #ffffff;
      }

      .rk-mod-badge {
        font-family: 'Orbitron', sans-serif;
        font-size: 0.65rem;
        font-weight: 700;
        letter-spacing: 1px;
        padding: 4px 10px;
        border-radius: 20px;
        text-transform: uppercase;
      }

      .rk-mod-value {
        font-family: 'Orbitron', sans-serif;
        font-size: 1.55rem;
        font-weight: 800;
        color: #ffffff;
        line-height: 1.15;
      }

      .rk-mod-title {
        font-family: 'Orbitron', sans-serif;
        font-size: 0.72rem;
        letter-spacing: 1.4px;
        text-transform: uppercase;
        color: #94a3b8;
        margin-top: 4px;
      }

      .rk-mod-sub {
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
        .rk-cms-modules-grid {
          grid-template-columns: 1fr;
          gap: 14px;
        }
        .rk-mod-card {
          padding: 18px 20px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function openAdminTab(sectionId) {
    const navLink = document.querySelector(`.admin-nav .nav-item[data-section="${sectionId}"]`);
    if (navLink) {
      navLink.click();
    } else {
      document.querySelectorAll('.admin-section').forEach(sec => {
        sec.classList.toggle('active', sec.id === sectionId);
      });
    }
    document.querySelectorAll('.rk-dock-btn[data-section], .rk-drawer-btn[data-section]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.section === sectionId);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderModuleCardsContainer() {
    const dashSection = document.getElementById('dashboard');
    if (!dashSection) return null;

    let wrap = document.getElementById('rkCmsAllModulesOverview');
    if (wrap) return wrap;

    wrap = document.createElement('div');
    wrap.id = 'rkCmsAllModulesOverview';
    wrap.className = 'rk-cms-overview-wrap';
    wrap.innerHTML = `
      <div class="rk-cms-section-label">
        <i class="fas fa-layer-group" style="color:#00f3ff;"></i> All Modules Live Data & Status
      </div>
      <div class="rk-cms-modules-grid">
        <!-- 1. MESSAGES -->
        <div class="rk-mod-card" data-jump="messages">
          <div class="rk-mod-top">
            <div class="rk-mod-icon" style="background: linear-gradient(135deg, #ff007a, #bc13fe); box-shadow: 0 6px 18px rgba(255,0,122,0.3);">
              <i class="fas fa-envelope-open-text"></i>
            </div>
            <span class="rk-mod-badge" id="ovMsgBadge" style="background:rgba(255,0,122,0.15); color:#ff4d94; border:1px solid rgba(255,0,122,0.35);">SYNCING</span>
          </div>
          <div>
            <div class="rk-mod-value" id="ovMsgCount">0 Total</div>
            <div class="rk-mod-title">Client Messages</div>
          </div>
          <div class="rk-mod-sub" id="ovMsgSub">Connecting to inbox...</div>
        </div>

        <!-- 2. CONNECT & SOCIALS -->
        <div class="rk-mod-card" data-jump="connect">
          <div class="rk-mod-top">
            <div class="rk-mod-icon" style="background: linear-gradient(135deg, #00f3ff, #2563eb); box-shadow: 0 6px 18px rgba(0,243,255,0.3);">
              <i class="fas fa-handshake"></i>
            </div>
            <span class="rk-mod-badge" id="ovSocialBadge" style="background:rgba(0,243,255,0.12); color:#00f3ff; border:1px solid rgba(0,243,255,0.3);">CONNECT</span>
          </div>
          <div>
            <div class="rk-mod-value" id="ovSocialCount">0 Links</div>
            <div class="rk-mod-title">Connect & Socials</div>
          </div>
          <div class="rk-mod-sub" id="ovSocialSub">Loading social links...</div>
        </div>

        <!-- 3. ABOUT & TECH STACK -->
        <div class="rk-mod-card" data-jump="about">
          <div class="rk-mod-top">
            <div class="rk-mod-icon" style="background: linear-gradient(135deg, #3afc8f, #059669); color:#020617; box-shadow: 0 6px 18px rgba(58,252,143,0.3);">
              <i class="fas fa-user-astronaut"></i>
            </div>
            <span class="rk-mod-badge" id="ovAboutBadge" style="background:rgba(58,252,143,0.12); color:#3afc8f; border:1px solid rgba(58,252,143,0.3);">BIO & STACK</span>
          </div>
          <div>
            <div class="rk-mod-value" id="ovSkillsCount">0 Skills</div>
            <div class="rk-mod-title">About & Tech Stack</div>
          </div>
          <div class="rk-mod-sub" id="ovAboutSub">Loading bio & skills...</div>
        </div>

        <!-- 4. EDUCATION & CERTIFICATIONS -->
        <div class="rk-mod-card" data-jump="education">
          <div class="rk-mod-top">
            <div class="rk-mod-icon" style="background: linear-gradient(135deg, #f59e0b, #ea580c); box-shadow: 0 6px 18px rgba(245,158,11,0.3);">
              <i class="fas fa-graduation-cap"></i>
            </div>
            <span class="rk-mod-badge" id="ovEduBadge" style="background:rgba(245,158,11,0.14); color:#fbbf24; border:1px solid rgba(245,158,11,0.35);">ACADEMICS</span>
          </div>
          <div>
            <div class="rk-mod-value" id="ovEduCount">0 Edu • 0 Certs</div>
            <div class="rk-mod-title">Education & Certs</div>
          </div>
          <div class="rk-mod-sub" id="ovEduSub">Loading qualifications...</div>
        </div>

        <!-- 5. STATS & HERO METRICS -->
        <div class="rk-mod-card" data-jump="stats">
          <div class="rk-mod-top">
            <div class="rk-mod-icon" style="background: linear-gradient(135deg, #8b5cf6, #6366f1); box-shadow: 0 6px 18px rgba(139,92,246,0.3);">
              <i class="fas fa-chart-line"></i>
            </div>
            <span class="rk-mod-badge" style="background:rgba(139,92,246,0.15); color:#c4b5fd; border:1px solid rgba(139,92,246,0.35);">METRICS</span>
          </div>
          <div>
            <div class="rk-mod-value" id="ovStatsSummary">0 Yr • 0%</div>
            <div class="rk-mod-title">Portfolio Stats</div>
          </div>
          <div class="rk-mod-sub" id="ovStatsSub">Loading live counters...</div>
        </div>

        <!-- 6. MAINTENANCE MODE -->
        <div class="rk-mod-card" data-jump="maintenance">
          <div class="rk-mod-top">
            <div class="rk-mod-icon" style="background: linear-gradient(135deg, #06b6d4, #3b82f6); box-shadow: 0 6px 18px rgba(6,182,212,0.3);">
              <i class="fas fa-tools"></i>
            </div>
            <span class="rk-mod-badge" id="ovMaintBadge" style="background:rgba(58,252,143,0.14); color:#3afc8f; border:1px solid rgba(58,252,143,0.35);">NORMAL</span>
          </div>
          <div>
            <div class="rk-mod-value" id="ovMaintMode">Site Live</div>
            <div class="rk-mod-title">Maintenance Control</div>
          </div>
          <div class="rk-mod-sub" id="ovMaintSub">Checking status...</div>
        </div>
      </div>
    `;

    dashSection.appendChild(wrap);

    wrap.querySelectorAll('.rk-mod-card[data-jump]').forEach(card => {
      card.addEventListener('click', () => openAdminTab(card.dataset.jump));
    });

    return wrap;
  }

  function toList(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val.filter(Boolean);
    if (typeof val === 'object') return Object.values(val).filter(Boolean);
    return [];
  }

  function attachFirebaseListeners() {
    if (listenersAttached) return;
    listenersAttached = true;

    const db = firebase.database();

    // 1. Messages (root: "messages")
    db.ref('messages').on('value', snap => {
      const list = toList(snap.val());
      const total = list.length;
      const unread = list.filter(m => !m.read).length;

      const countEl = document.getElementById('ovMsgCount');
      const badgeEl = document.getElementById('ovMsgBadge');
      const subEl = document.getElementById('ovMsgSub');

      if (countEl) countEl.textContent = `${total} Total`;
      if (badgeEl) {
        badgeEl.textContent = unread > 0 ? `${unread} NEW` : 'ALL READ';
        badgeEl.style.color = unread > 0 ? '#ff4d94' : '#3afc8f';
        badgeEl.style.borderColor = unread > 0 ? 'rgba(255,0,122,0.4)' : 'rgba(58,252,143,0.35)';
      }
      if (subEl) {
        if (total === 0) {
          subEl.textContent = 'No client inquiries yet';
        } else {
          const latest = [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))[0];
          subEl.textContent = `Latest: ${latest.name || 'Visitor'} — ${latest.subject || 'Inquiry'}`;
        }
      }
    });

    // 2. Socials & Contact ("portfolio/socials" + fallback "socials" + "portfolio/contact")
    let socialsCache = [];
    let contactCache = {};

    const renderConnectCard = () => {
      const activeSocials = socialsCache.filter(s => s && s.active !== false);
      const countEl = document.getElementById('ovSocialCount');
      const subEl = document.getElementById('ovSocialSub');

      if (countEl) countEl.textContent = `${activeSocials.length} Active`;
      if (subEl) {
        const names = activeSocials.map(s => s.name || s.platform || s.title).filter(Boolean);
        if (names.length) {
          subEl.textContent = names.slice(0, 4).join(' • ');
        } else if (contactCache.email) {
          subEl.textContent = contactCache.email;
        } else {
          subEl.textContent = 'Click to manage contact & socials';
        }
      }
    };

    db.ref('portfolio/socials').on('value', snap => {
      const list = toList(snap.val());
      if (list.length > 0) {
        socialsCache = list;
        renderConnectCard();
      }
    });

    db.ref('socials').on('value', snap => {
      const list = toList(snap.val());
      if (list.length > 0) {
        socialsCache = list;
        renderConnectCard();
      }
    });

    db.ref('portfolio/contact').on('value', snap => {
      contactCache = snap.val() || {};
      renderConnectCard();
    });

    // 3. About & Tech Stack ("portfolio/about")
    db.ref('portfolio/about').on('value', snap => {
      const val = snap.val() || {};
      const skills = Array.isArray(val.techStack) ? val.techStack.filter(Boolean) : [];
      const bioText = val.text || '';

      const countEl = document.getElementById('ovSkillsCount');
      const subEl = document.getElementById('ovAboutSub');

      if (countEl) countEl.textContent = `${skills.length} Skills`;
      if (subEl) {
        subEl.textContent = bioText
          ? bioText.slice(0, 52) + (bioText.length > 52 ? '...' : '')
          : 'Click to edit bio & tech stack';
      }
    });

    // 4. Education ("portfolio/education") & Certifications ("portfolio/certifications")
    let eduItems = [];
    let certItems = [];

    const renderEduCard = () => {
      const countEl = document.getElementById('ovEduCount');
      const subEl = document.getElementById('ovEduSub');
      if (countEl) countEl.textContent = `${eduItems.length} Edu • ${certItems.length} Certs`;
      if (subEl) {
        const latestTitle = eduItems[0]?.title || certItems[0]?.title;
        subEl.textContent = latestTitle ? latestTitle : 'Manage degrees & certifications';
      }
    };

    db.ref('portfolio/education').on('value', snap => {
      eduItems = toList(snap.val());
      renderEduCard();
    });

    db.ref('portfolio/certifications').on('value', snap => {
      certItems = toList(snap.val());
      renderEduCard();
    });

    // 5. Stats ("portfolio/stats")
    db.ref('portfolio/stats').on('value', snap => {
      const val = snap.val() || {};
      const exp = val.yearsExp || 0;
      const rate = val.successRate || 0;
      const live = val.projectsLive || 0;

      const sumEl = document.getElementById('ovStatsSummary');
      const subEl = document.getElementById('ovStatsSub');

      if (sumEl) sumEl.textContent = `${exp} Yr • ${rate}%`;
      if (subEl) subEl.textContent = `${live} Live Projects synced on homepage`;
    });

    // 6. Maintenance Mode ("portfolio/maintenance")
    db.ref('portfolio/maintenance').on('value', snap => {
      const val = snap.val() || {};
      const enabled = !!val.enabled;
      const mode = (val.mode || 'fullscreen').toUpperCase();

      const modeEl = document.getElementById('ovMaintMode');
      const badgeEl = document.getElementById('ovMaintBadge');
      const subEl = document.getElementById('ovMaintSub');

      if (enabled) {
        if (modeEl) modeEl.textContent = mode;
        if (badgeEl) {
          badgeEl.textContent = 'ACTIVE';
          badgeEl.style.color = '#fbbf24';
          badgeEl.style.borderColor = 'rgba(245,158,11,0.45)';
          badgeEl.style.background = 'rgba(245,158,11,0.16)';
        }
        if (subEl) subEl.textContent = val.title || 'Maintenance notice is live';
      } else {
        if (modeEl) modeEl.textContent = 'Site Live';
        if (badgeEl) {
          badgeEl.textContent = 'NORMAL';
          badgeEl.style.color = '#3afc8f';
          badgeEl.style.borderColor = 'rgba(58,252,143,0.35)';
          badgeEl.style.background = 'rgba(58,252,143,0.14)';
        }
        if (subEl) subEl.textContent = 'Portfolio is publicly accessible';
      }
    });
  }

  function waitForAuthAndStart() {
    if (typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length) {
      setTimeout(waitForAuthAndStart, 300);
      return;
    }

    firebase.auth().onAuthStateChanged(user => {
      if (user) {
        attachFirebaseListeners();
      }
    });
  }

  function initOverviewSync() {
    injectOverviewStyles();
    renderModuleCardsContainer();
    waitForAuthAndStart();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initOverviewSync);
  } else {
    initOverviewSync();
  }
})();