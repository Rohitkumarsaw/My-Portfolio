/* =====================================================
   🔥 UNIVERSAL EXPANDABLE BOTTOM DOCK (PC + MOBILE)
   ===================================================== */
(function () {
  const PRIMARY_ITEMS = [
    { section: 'dashboard', icon: 'fas fa-tachometer-alt', label: 'Dashboard' },
    { section: 'projects', icon: 'fas fa-project-diagram', label: 'Projects' },
    { isCenterToggle: true },
    { section: 'messages', icon: 'fas fa-envelope-open-text', label: 'Messages', hasBadge: true },
    { href: './index.html', icon: 'fas fa-eye', label: 'Portfolio', isExternal: true }
  ];

  const EXTRA_ITEMS = [
    { section: 'profile', icon: 'fas fa-id-card', label: 'Profile' },
    { section: 'stats', icon: 'fas fa-chart-line', label: 'Stats' },
    { section: 'about', icon: 'fas fa-user', label: 'About' },
    { section: 'education', icon: 'fas fa-graduation-cap', label: 'Education' },
    { section: 'connect', icon: 'fas fa-handshake', label: 'Connect' },
    { section: 'services', icon: 'fas fa-cogs', label: 'Services' },
    { section: 'maintenance', icon: 'fas fa-tools', label: 'Maintenance' }
  ];

  function injectDockStyles() {
    const oldStyle = document.getElementById('rk-pc-dock-styles');
    if (oldStyle) oldStyle.remove();

    const style = document.createElement('style');
    style.id = 'rk-pc-dock-styles';
    style.textContent = `
      /* 1. Hide Left Sidebar & Mobile Hamburger Button on Both PC & Phone */
      body.admin-body .admin-sidebar,
      body.admin-body #sidebar,
      body.admin-body .mobile-menu-toggle,
      body.admin-body #mobileMenuToggle {
        display: none !important;
        width: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      /* 2. Full-Width Centered Layout for Both PC & Phone */
      body.admin-body .layout-shell {
        display: block !important;
        width: 100% !important;
      }

      body.admin-body .admin-main {
        margin-left: auto !important;
        margin-right: auto !important;
        width: 100% !important;
        max-width: 1380px !important;
        padding-bottom: 120px !important;
      }

      /* 3. Bottom Dock Wrapper (PC + Mobile) */
      .rk-bottom-dock-wrap {
        position: fixed;
        bottom: 18px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 99990;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        pointer-events: none;
        width: max-content;
        max-width: calc(100vw - 24px);
      }

      /* 4. Expandable Upper Menu Pill */
      .rk-dock-drawer {
        pointer-events: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 12px 18px;
        border-radius: 50px;
        background: rgba(8, 12, 26, 0.92);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        border: 1px solid rgba(0, 243, 255, 0.32);
        box-shadow: 0 18px 45px rgba(0, 0, 0, 0.75), 0 0 25px rgba(0, 243, 255, 0.15);
        opacity: 0;
        visibility: hidden;
        transform: translateY(18px) scale(0.92);
        transition: all 0.32s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .rk-bottom-dock-wrap.expanded .rk-dock-drawer {
        opacity: 1;
        visibility: visible;
        transform: translateY(0) scale(1);
      }

      .rk-drawer-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        min-width: 72px;
        padding: 8px 12px;
        border-radius: 18px;
        background: transparent;
        border: 1px solid transparent;
        color: #94a3b8;
        cursor: pointer;
        transition: all 0.25s ease;
        font-family: 'Inter', sans-serif;
      }

      .rk-drawer-btn i {
        font-size: 1.05rem;
        transition: transform 0.25s ease, color 0.25s ease;
      }

      .rk-drawer-btn span {
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.3px;
      }

      .rk-drawer-btn:hover {
        background: rgba(0, 243, 255, 0.1);
        border-color: rgba(0, 243, 255, 0.25);
        color: #ffffff;
        transform: translateY(-2px);
      }

      .rk-drawer-btn:hover i {
        color: #00f3ff;
      }

      .rk-drawer-btn.active {
        background: linear-gradient(135deg, rgba(0, 243, 255, 0.18), rgba(188, 19, 254, 0.18));
        border-color: rgba(0, 243, 255, 0.5);
        color: #00f3ff;
        box-shadow: 0 0 16px rgba(0, 243, 255, 0.2);
      }

      /* 5. Main Bottom Capsule Bar */
      .rk-dock-bar {
        pointer-events: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 14px;
        padding: 10px 20px;
        border-radius: 50px;
        background: rgba(8, 12, 26, 0.92);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        border: 1px solid rgba(0, 243, 255, 0.28);
        box-shadow: 0 18px 45px rgba(0, 0, 0, 0.75), 0 0 25px rgba(0, 243, 255, 0.12);
      }

      .rk-dock-btn {
        position: relative;
        width: 46px;
        height: 46px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid transparent;
        color: #94a3b8;
        font-size: 1.1rem;
        cursor: pointer;
        text-decoration: none;
        transition: all 0.25s ease;
      }

      .rk-dock-btn:hover {
        background: rgba(0, 243, 255, 0.12);
        color: #00f3ff;
        transform: translateY(-3px);
      }

      .rk-dock-btn.active {
        background: rgba(0, 243, 255, 0.16);
        border-color: rgba(0, 243, 255, 0.45);
        color: #00f3ff;
        box-shadow: 0 0 16px rgba(0, 243, 255, 0.25);
      }

      /* Tooltip on Desktop Hover */
      @media (min-width: 769px) {
        .rk-dock-btn::after {
          content: attr(data-tooltip);
          position: absolute;
          bottom: 56px;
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

        .rk-bottom-dock-wrap:not(.expanded) .rk-dock-btn:hover::after {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
      }

      /* Center Expand '+' Button */
      .rk-dock-center-btn {
        width: 52px;
        height: 52px;
        border-radius: 50%;
        border: none;
        background: linear-gradient(135deg, #00f3ff, #2563eb, #bc13fe);
        color: #ffffff;
        font-size: 1.25rem;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 0 22px rgba(0, 243, 255, 0.45);
        transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease;
      }

      .rk-dock-center-btn:hover {
        transform: scale(1.08);
        box-shadow: 0 0 30px rgba(0, 243, 255, 0.65);
      }

      .rk-bottom-dock-wrap.expanded .rk-dock-center-btn {
        transform: rotate(45deg);
        background: linear-gradient(135deg, #2563eb, #bc13fe);
      }

      /* Unread Count Badge */
      .rk-dock-badge {
        position: absolute;
        top: -2px;
        right: -2px;
        background: #ff007a;
        color: #fff;
        font-size: 0.62rem;
        font-weight: 800;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: 20px;
        display: none;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 10px rgba(255, 0, 122, 0.6);
      }

      /* 6. Mobile Phone Adjustments (Compact 3x2 Popup Grid + Sleek Bottom Bar) */
      @media (max-width: 768px) {
        body.admin-body .admin-main {
          padding-left: 14px !important;
          padding-right: 14px !important;
          padding-bottom: 110px !important;
        }

        /* Show user email & logout button neatly in top header on mobile since sidebar is gone */
        body.admin-body .admin-header .admin-user {
          display: flex !important;
          align-items: center !important;
          gap: 8px !important;
        }

        body.admin-body .admin-header #adminEmail {
          display: none !important;
        }

        body.admin-body .admin-header .logout-btn {
          padding: 6px 12px !important;
          font-size: 0.75rem !important;
        }

        .rk-bottom-dock-wrap {
          bottom: 14px;
          gap: 10px;
          width: calc(100vw - 24px);
        }

        .rk-dock-bar {
          gap: 10px;
          padding: 8px 16px;
        }

        .rk-dock-btn {
          width: 42px;
          height: 42px;
          font-size: 1rem;
        }

        .rk-dock-center-btn {
          width: 48px;
          height: 48px;
          font-size: 1.15rem;
        }

        /* 3x2 Grid Pill on Mobile so all 6 extra tabs fit comfortably without overflow */
        .rk-dock-drawer {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          padding: 12px 14px;
          border-radius: 26px;
          width: min(330px, calc(100vw - 28px));
        }

        .rk-drawer-btn {
          min-width: auto;
          padding: 9px 6px;
          border-radius: 14px;
        }

        .rk-drawer-btn i {
          font-size: 1rem;
        }

        .rk-drawer-btn span {
          font-size: 0.68rem;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function switchAdminSection(sectionId) {
    const hiddenLink = document.querySelector(`.admin-nav .nav-item[data-section="${sectionId}"]`);
    if (hiddenLink) {
      hiddenLink.click();
    } else {
      document.querySelectorAll('.admin-section').forEach(sec => {
        sec.classList.toggle('active', sec.id === sectionId);
      });
    }
    syncDockActiveState(sectionId);
  }

  function syncDockActiveState(activeSection) {
    document.querySelectorAll('.rk-dock-btn[data-section], .rk-drawer-btn[data-section]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.section === activeSection);
    });
  }

  function buildBottomDock() {
    if (document.getElementById('rkBottomDock')) return;
    injectDockStyles();

    const dashboard = document.getElementById('adminDashboard') || document.body;

    const wrap = document.createElement('div');
    wrap.id = 'rkBottomDock';
    wrap.className = 'rk-bottom-dock-wrap';

    const drawer = document.createElement('div');
    drawer.className = 'rk-dock-drawer';
    drawer.innerHTML = EXTRA_ITEMS.map(item => `
      <button type="button" class="rk-drawer-btn" data-section="${item.section}">
        <i class="${item.icon}"></i>
        <span>${item.label}</span>
      </button>
    `).join('');

    const bar = document.createElement('div');
    bar.className = 'rk-dock-bar';
    bar.innerHTML = PRIMARY_ITEMS.map(item => {
      if (item.isCenterToggle) {
        return `
          <button type="button" class="rk-dock-center-btn" id="rkDockToggleBtn" title="More Sections">
            <i class="fas fa-plus"></i>
          </button>
        `;
      }
      if (item.isExternal) {
        return `
          <a href="${item.href}" class="rk-dock-btn" data-tooltip="${item.label}">
            <i class="${item.icon}"></i>
          </a>
        `;
      }
      return `
        <button type="button" class="rk-dock-btn ${item.section === 'dashboard' ? 'active' : ''}" data-section="${item.section}" data-tooltip="${item.label}">
          <i class="${item.icon}"></i>
          ${item.hasBadge ? '<span class="rk-dock-badge" id="rkDockUnreadBadge">0</span>' : ''}
        </button>
      `;
    }).join('');

    wrap.appendChild(drawer);
    wrap.appendChild(bar);
    dashboard.appendChild(wrap);

    const toggleBtn = document.getElementById('rkDockToggleBtn');
    toggleBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      wrap.classList.toggle('expanded');
    });

    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target)) {
        wrap.classList.remove('expanded');
      }
    });

    wrap.querySelectorAll('[data-section]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.section;
        switchAdminSection(target);
        wrap.classList.remove('expanded');
      });
    });

    const sidebarBadge = document.getElementById('navUnreadBadge');
    const dockBadge = document.getElementById('rkDockUnreadBadge');
    if (sidebarBadge && dockBadge) {
      const syncBadge = () => {
        const count = parseInt(sidebarBadge.textContent || '0', 10);
        if (count > 0 && sidebarBadge.style.display !== 'none') {
          dockBadge.textContent = count;
          dockBadge.style.display = 'flex';
        } else {
          dockBadge.style.display = 'none';
        }
      };
      syncBadge();
      new MutationObserver(syncBadge).observe(sidebarBadge, {
        attributes: true,
        childList: true,
        characterData: true,
        subtree: true
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildBottomDock);
  } else {
    buildBottomDock();
  }
})();