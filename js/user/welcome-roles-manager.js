/* ============================================================================
   🔥 STANDALONE WELCOME TYPING ROLES MANAGER (NO HARDCODED FALLBACK WHEN EMPTY)
   ============================================================================ */
(function () {
  if (window.__RK_WELCOME_ROLES_LOADED__) return;
  window.__RK_WELCOME_ROLES_LOADED__ = true;

  const DB_PATH = "portfolio/welcomeRoles";

  const isAdminPanel =
    document.body.classList.contains("admin-body") ||
    !!document.getElementById("adminDashboard");

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function waitForFirebase(cb) {
    if (typeof firebase !== "undefined" && firebase.apps && firebase.apps.length) {
      cb(firebase.database());
    } else {
      setTimeout(() => waitForFirebase(cb), 200);
    }
  }

  /* =========================================================
     1. ADMIN PANEL: CRUD UI MATCHING PORTFOLIO STATS THEME
     ========================================================= */
  function initAdminWelcomeRoles() {
    const statsSection = document.getElementById("stats");
    if (!statsSection) return;

    if (!document.getElementById("rkWelcomeRolesContainer")) {
      const wrap = document.createElement("div");
      wrap.innerHTML = `
        <div class="edu-hero" style="margin-top: 32px;">
          <div class="edu-hero-text">
            <div class="edu-hero-icon"><i class="fas fa-terminal"></i></div>
            <div>
              <h2>Welcome Typing Roles</h2>
              <p>Add, edit, or delete animated typing titles on your welcome screen.</p>
            </div>
          </div>
          <div class="admin-actions" style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="update-btn" id="rkAddWelcomeRoleBtn" style="margin-top:0; width:auto; padding:10px 18px;">
              <i class="fas fa-plus"></i> Add Role
            </button>
            <button type="button" class="update-btn" id="rkSaveWelcomeRolesBtn" style="margin-top:0; width:auto; padding:10px 18px;">
              <i class="fas fa-save"></i> Save All (<span id="rkWelcomeRolesCount">0</span>)
            </button>
          </div>
        </div>
        <div class="form-grid" id="rkWelcomeRolesContainer"></div>
      `;
      while (wrap.firstElementChild) {
        statsSection.appendChild(wrap.firstElementChild);
      }
    }

    const container = document.getElementById("rkWelcomeRolesContainer");
    const countBadge = document.getElementById("rkWelcomeRolesCount");
    const addBtn = document.getElementById("rkAddWelcomeRoleBtn");
    const saveBtn = document.getElementById("rkSaveWelcomeRolesBtn");
    if (!container || !addBtn || !saveBtn) return;

    function showEmptyMessage() {
      if (!container.querySelector(".rk-role-card")) {
        container.innerHTML = `
          <div class="form-group rk-empty-roles" style="grid-column: 1 / -1; text-align:center; opacity:0.75;">
            <p style="margin:8px 0;">No typing roles in database. Click <strong>+ Add Role</strong> to create one.</p>
          </div>
        `;
      }
    }

    function updateCount() {
      const items = container.querySelectorAll(".rk-role-card");
      if (countBadge) countBadge.textContent = items.length;
      items.forEach((card, idx) => {
        const lbl = card.querySelector(".rk-role-num");
        if (lbl) lbl.textContent = String(idx + 1).padStart(2, "0");
      });
      if (items.length === 0) showEmptyMessage();
    }

    function createRoleRow(text = "") {
      const emptyBox = container.querySelector(".rk-empty-roles");
      if (emptyBox) emptyBox.remove();

      const card = document.createElement("div");
      card.className = "form-group rk-role-card";
      card.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <label style="margin:0;">
            <i class="fas fa-terminal"></i> ROLE #<span class="rk-role-num">01</span>
          </label>
          <button type="button" class="rk-del-role-btn" title="Delete Role" style="
            background: rgba(255, 0, 122, 0.14);
            border: 1px solid rgba(255, 0, 122, 0.38);
            color: #ff4d94;
            width: 30px;
            height: 30px;
            border-radius: 9px;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
          ">
            <i class="fas fa-trash-alt" style="font-size:0.78rem;"></i>
          </button>
        </div>
        <input type="text" class="rk-welcome-role-input" placeholder="e.g. FULL-STACK WEB DEVELOPER" value="${escHtml(text)}" />
      `;

      card.querySelector(".rk-del-role-btn").addEventListener("click", () => {
        const doDelete = () => {
          card.remove();
          updateCount();
          if (typeof showToast === "function") {
            showToast("Role removed! Click 'Save All' to update.", "info");
          }
        };

        if (typeof showConfirm === "function") {
          showConfirm("This typing role will be removed from the welcome screen.", doDelete, {
            title: "Delete Typing Role?",
            icon: "fa-terminal"
          });
        } else {
          doDelete();
        }
      });

      container.appendChild(card);
      updateCount();
    }

    addBtn.addEventListener("click", () => createRoleRow(""));

    waitForFirebase((db) => {
      firebase.auth().onAuthStateChanged((user) => {
        if (!user) return;

        db.ref(DB_PATH).once("value").then((snap) => {
          const val = snap.val();
          let roles = [];
          if (Array.isArray(val)) {
            roles = val.map((r) => String(r).trim()).filter(Boolean);
          } else if (val && typeof val === "object") {
            roles = Object.values(val).map((r) => String(r).trim()).filter(Boolean);
          }

          container.innerHTML = "";
          if (roles.length > 0) {
            roles.forEach((role) => createRoleRow(role));
          }
          updateCount();
        });

        saveBtn.addEventListener("click", async () => {
          const roles = [];
          container.querySelectorAll(".rk-welcome-role-input").forEach((inp) => {
            const t = inp.value.trim();
            if (t) roles.push(t);
          });

          try {
            if (roles.length === 0) {
              await db.ref(DB_PATH).remove();
              if (typeof showToast === "function") showToast("All typing roles cleared!", "success");
            } else {
              await db.ref(DB_PATH).set(roles);
              if (typeof showToast === "function") showToast("Welcome typing roles updated!", "success");
            }
          } catch (err) {
            if (typeof showToast === "function") showToast("Save failed: " + err.message, "error");
          }
        });
      });
    });
  }

  /* =========================================================
     2. USER PANEL: STRICT FIREBASE-ONLY TYPING ANIMATION
     ========================================================= */
  function initUserWelcomeTyping() {
    let activeRoles = [];
    let timerId = null;
    let roleIdx = 0;

    function getTypingPillWrapper() {
      const el = document.getElementById("welcomeTyping");
      if (!el) return null;
      return el.closest(".welcome-role-pill, .welcome-terminal, .welcome-subtitle-wrap") || el.parentElement;
    }

    function stopAndHideTyper() {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
      const oldEl = document.getElementById("welcomeTyping");
      if (oldEl) {
        const cleanEl = oldEl.cloneNode(false);
        cleanEl.dataset.done = "1";
        cleanEl.textContent = "";
        oldEl.parentNode.replaceChild(cleanEl, oldEl);
      }
      const wrap = getTypingPillWrapper();
      if (wrap) wrap.style.display = "none";
    }

    function runDynamicTyper() {
      if (!activeRoles.length) {
        stopAndHideTyper();
        return;
      }

      const oldEl = document.getElementById("welcomeTyping");
      if (!oldEl) return;

      const wrap = getTypingPillWrapper();
      if (wrap) wrap.style.display = "";

      // Detach any interval started by script.js
      const el = oldEl.cloneNode(false);
      el.dataset.done = "1";
      el.textContent = "";
      oldEl.parentNode.replaceChild(el, oldEl);

      if (timerId) clearTimeout(timerId);

      function typeLoop() {
        const target = document.getElementById("welcomeTyping");
        if (!target || !activeRoles.length) {
          stopAndHideTyper();
          return;
        }
        if (roleIdx >= activeRoles.length) roleIdx = 0;

        const word = activeRoles[roleIdx];
        let charIdx = 0;

        function typeChar() {
          charIdx++;
          target.textContent = word.slice(0, charIdx);
          if (charIdx < word.length) {
            timerId = setTimeout(typeChar, 42);
          } else {
            timerId = setTimeout(eraseChar, 1500);
          }
        }

        function eraseChar() {
          charIdx--;
          target.textContent = word.slice(0, Math.max(0, charIdx));
          if (charIdx > 0) {
            timerId = setTimeout(eraseChar, 22);
          } else {
            roleIdx = (roleIdx + 1) % activeRoles.length;
            timerId = setTimeout(typeLoop, 320);
          }
        }

        typeChar();
      }

      typeLoop();
    }

    // Immediately block script.js's hardcoded default roles before Firebase responds
    stopAndHideTyper();
    window.startWelcomeTyping = runDynamicTyper;

    waitForFirebase((db) => {
      db.ref(DB_PATH).on("value", (snap) => {
        const val = snap.val();
        let nextRoles = [];
        if (Array.isArray(val)) {
          nextRoles = val.map((r) => String(r).trim()).filter(Boolean);
        } else if (val && typeof val === "object") {
          nextRoles = Object.values(val).map((r) => String(r).trim()).filter(Boolean);
        }

        activeRoles = nextRoles;
        roleIdx = 0;

        if (activeRoles.length > 0) {
          runDynamicTyper();
        } else {
          stopAndHideTyper();
        }
      });
    });
  }

  function boot() {
    if (isAdminPanel) {
      initAdminWelcomeRoles();
    } else {
      initUserWelcomeTyping();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();