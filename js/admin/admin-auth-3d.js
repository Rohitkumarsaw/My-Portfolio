/* ============================================================================
   🔥 STANDALONE 3D HOLOGRAPHIC ADMIN AUTH & MOBILE LOGIN ENGINE
   File: js/admin-auth-3d.js
   ============================================================================ */
(function () {
  if (window.__RK_ADMIN_AUTH_3D_INIT__) return;
  window.__RK_ADMIN_AUTH_3D_INIT__ = true;

  function setup3DAdminAuth() {
    const authScreen = document.getElementById("authScreen");
    const adminDashboard = document.getElementById("adminDashboard");
    const authCard = document.querySelector("#authScreen .auth-card");
    const authForm = document.getElementById("authForm");
    if (!authScreen || !authCard || !authForm) return;

    // 1. Clean & Build 3D Sci-Fi HUD Armor Corners + Top/Bottom LED Crowns
    if (!authCard.dataset.rkHud3dBuilt) {
      authCard.dataset.rkHud3dBuilt = "1";

      authCard
        .querySelectorAll(
          ".rk-auth-corner-tr, .rk-auth-corner-bl, .rk-auth-hud-corner, .rk-auth-crown, .rk-auth-crown-bottom"
        )
        .forEach(function (el) {
          el.remove();
        });

      ["tl", "tr", "bl", "br"].forEach(function (pos) {
        const corner = document.createElement("span");
        corner.className = "rk-auth-hud-corner " + pos;
        authCard.appendChild(corner);
      });

      const crownTop = document.createElement("div");
      crownTop.className = "rk-auth-crown";
      crownTop.innerHTML = "<span></span><span></span><span></span><span></span><span></span>";
      authCard.appendChild(crownTop);

      const crownBottom = document.createElement("div");
      crownBottom.className = "rk-auth-crown-bottom";
      crownBottom.innerHTML = "<span></span><span></span><span></span><span></span><span></span>";
      authCard.appendChild(crownBottom);

      // Left Brand Panel: System Status Pill + 3D Gyroscope Reactor Rings
      const brand = authCard.querySelector(".auth-brand");
      if (brand) {
        if (!brand.querySelector(".rk-auth-sys-pill")) {
          const pill = document.createElement("div");
          pill.className = "rk-auth-sys-pill";
          pill.innerHTML = '<span class="rk-auth-sys-dot"></span>SYS.AUTH // 3D CORE';
          brand.insertBefore(pill, brand.firstChild);
        }

        const logo = brand.querySelector(".auth-brand-logo");
        if (logo && !logo.parentElement.classList.contains("rk-3d-reactor-wrap")) {
          const reactor = document.createElement("div");
          reactor.className = "rk-3d-reactor-wrap";
          reactor.innerHTML =
            '<span class="rk-3d-ring ring-1"></span>' +
            '<span class="rk-3d-ring ring-2"></span>';
          logo.parentNode.insertBefore(reactor, logo);
          reactor.appendChild(logo);
        }
      }
    }

    // 2. Align Password Lock Icon (Left) & Eye Toggle Button (Right) Inside Input
    // 2. Clean Flexbox Password Box (Lock Left + Input Center + Inline SVG Eye Right)
    const passInput = document.getElementById("password");
    if (passInput) {
      const authField = passInput.closest(".auth-field") || passInput.parentElement;

      // Remove any broken wrappers or duplicate toggles
      authField.querySelectorAll(".rk-pass-toggle").forEach(function (el) {
        el.remove();
      });

      const oldWrap = authField.querySelector(".rk-pass-input-wrap");
      if (oldWrap) {
        authField.insertBefore(passInput, oldWrap);
        const oldLock = oldWrap.querySelector(".field-icon");
        if (oldLock) authField.insertBefore(oldLock, passInput);
        oldWrap.remove();
      }

      // Style .auth-field itself as a single unified Cyber Input Box
      authField.style.cssText =
        "display:flex !important;align-items:center !important;width:100% !important;height:52px !important;padding:0 12px 0 16px !important;background:rgba(3,7,20,0.92) !important;border:1px solid rgba(0,243,255,0.3) !important;border-radius:14px !important;box-sizing:border-box !important;position:relative !important;overflow:hidden !important;box-shadow:inset 0 4px 10px rgba(0,0,0,0.75) !important;";

      // Left Lock Icon
      let lockIcon = authField.querySelector(".field-icon");
      if (!lockIcon) {
        lockIcon = document.createElement("i");
        lockIcon.className = "fas fa-lock field-icon";
        authField.insertBefore(lockIcon, passInput);
      }
      lockIcon.style.cssText =
        "position:static !important;transform:none !important;left:auto !important;top:auto !important;margin:0 12px 0 0 !important;color:#00f3ff !important;font-size:15px !important;flex-shrink:0 !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;";

      // Center Input (Borderless inside the unified box)
      passInput.style.cssText =
        "flex:1 1 auto !important;width:100% !important;min-width:0 !important;height:100% !important;padding:0 !important;margin:0 !important;background:transparent !important;border:none !important;outline:none !important;box-shadow:none !important;color:#ffffff !important;font-size:0.95rem !important;";

      // Right Eye Toggle Button with Crisp Inline SVG (Never fails to render)
      const eyeOpenSvg =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
      const eyeClosedSvg =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';

      const eyeBtn = document.createElement("button");
      eyeBtn.type = "button";
      eyeBtn.className = "rk-pass-toggle";
      eyeBtn.setAttribute("aria-label", "Toggle password visibility");
      eyeBtn.innerHTML = eyeOpenSvg;
      eyeBtn.style.cssText =
        "position:static !important;transform:none !important;right:auto !important;top:auto !important;width:34px !important;height:34px !important;min-width:34px !important;margin:0 0 0 8px !important;padding:0 !important;flex-shrink:0 !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;background:rgba(0,243,255,0.1) !important;border:1px solid rgba(0,243,255,0.3) !important;border-radius:9px !important;color:#00f3ff !important;cursor:pointer !important;opacity:1 !important;visibility:visible !important;";

      eyeBtn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        const isHidden = passInput.type === "password";
        passInput.type = isHidden ? "text" : "password";
        eyeBtn.innerHTML = isHidden ? eyeClosedSvg : eyeOpenSvg;
      });

      authField.appendChild(eyeBtn);

      // Focus glow on the outer box
      passInput.addEventListener("focus", function () {
        authField.style.setProperty("border-color", "#00f3ff", "important");
        authField.style.setProperty("box-shadow", "inset 0 3px 8px rgba(0,0,0,0.65), 0 0 22px rgba(0,243,255,0.3)", "important");
      });
      passInput.addEventListener("blur", function () {
        authField.style.setProperty("border-color", "rgba(0,243,255,0.3)", "important");
        authField.style.setProperty("box-shadow", "inset 0 4px 10px rgba(0,0,0,0.75)", "important");
      });
    }

    // 3. Instant Screen Switcher & Button Reset Helper
    const loginBtn = authForm.querySelector('.login-btn, button[type="submit"]');
    let errBox = document.getElementById("authError");
    if (!errBox) {
      errBox = document.createElement("div");
      errBox.id = "authError";
      errBox.className = "error-msg";
      authForm.insertAdjacentElement("afterend", errBox);
    }

    const resetLoginBtn = function () {
      if (!loginBtn) return;
      loginBtn.disabled = false;
      loginBtn.innerHTML = '<span id="authText">LOGIN</span><div class="spinner" id="authSpinner"></div>';
    };

    const openDashboardScreen = function (user) {
      authScreen.style.setProperty("display", "none", "important");
      if (adminDashboard) {
        adminDashboard.style.setProperty("display", "flex", "important");
      }
      resetLoginBtn();

      if (user) {
        const emailDesk = document.getElementById("adminEmail");
        const emailMob = document.getElementById("adminEmailMobile");
        if (emailDesk) emailDesk.textContent = user.email || "";
        if (emailMob) emailMob.textContent = user.email || "";
      }
    };

    const showLoginScreen = function () {
      authScreen.style.removeProperty("display");
      authScreen.style.display = window.innerWidth <= 820 ? "block" : "flex";
      if (adminDashboard) {
        adminDashboard.style.setProperty("display", "none", "important");
      }
      resetLoginBtn();
    };

    // 4. Bind Firebase Auth State Listener (Fixes Stuck "AUTHENTICATING..." State)
    const attachFirebaseAuth = function () {
      if (typeof firebase === "undefined" || !firebase.auth) {
        setTimeout(attachFirebaseAuth, 200);
        return;
      }

      firebase.auth().onAuthStateChanged(function (user) {
        if (user) {
          openDashboardScreen(user);
        } else {
          showLoginScreen();
        }
      });
    };
    attachFirebaseAuth();

    // 5. Mobile & Desktop Unified Login Submit Handler
    if (!authForm.dataset.rk3dSubmitBound) {
      authForm.dataset.rk3dSubmitBound = "1";

      const handleAuthSubmit = async function (e) {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }

        const emailEl = document.getElementById("email");
        const passEl = document.getElementById("password");
        const email = emailEl ? emailEl.value.trim() : "";
        const password = passEl ? passEl.value : "";

        errBox.textContent = "";
        errBox.style.display = "none";

        if (!email || !password) {
          errBox.textContent = "Please enter both email and password.";
          errBox.style.display = "block";
          return;
        }

        if (window.location.protocol === "file:") {
          errBox.textContent = "Open via http://localhost:8000 or http://10.24.4.159:8000 (file:// is blocked by Firebase).";
          errBox.style.display = "block";
          return;
        }

        if (typeof firebase === "undefined" || !firebase.auth) {
          errBox.textContent = "Firebase SDK not ready. Please wait a second and try again.";
          errBox.style.display = "block";
          return;
        }

        // If already signed in with this email, switch immediately
        const activeUser = firebase.auth().currentUser;
        if (activeUser && activeUser.email && activeUser.email.toLowerCase() === email.toLowerCase()) {
          openDashboardScreen(activeUser);
          return;
        }

        if (loginBtn) {
          loginBtn.disabled = true;
          loginBtn.textContent = "AUTHENTICATING...";
        }

        try {
          const cred = await firebase.auth().signInWithEmailAndPassword(email, password);
          openDashboardScreen(cred.user);
        } catch (err) {
          errBox.textContent = err && err.message ? err.message : "Authentication failed. Check credentials.";
          errBox.style.display = "block";
          resetLoginBtn();
        }
      };

      authForm.addEventListener("submit", handleAuthSubmit, true);
      if (loginBtn) {
        loginBtn.addEventListener("click", handleAuthSubmit, true);
      }
    }

    // 6. Desktop 3D Perspective Tilt & Holographic Glare Tracking
    if (window.innerWidth > 820 && !authScreen.dataset.rk3dTiltBound) {
      authScreen.dataset.rk3dTiltBound = "1";

      authScreen.addEventListener("mousemove", function (e) {
        if (authScreen.style.display === "none") return;
        const rect = authCard.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -6.5;
        const rotateY = ((x - centerX) / centerX) * 6.5;
        const glareX = (x / rect.width) * 100;
        const glareY = (y / rect.height) * 100;

        authCard.style.setProperty("--rx", rotateX.toFixed(2) + "deg");
        authCard.style.setProperty("--ry", rotateY.toFixed(2) + "deg");
        authCard.style.setProperty("--gx", glareX.toFixed(1) + "%");
        authCard.style.setProperty("--gy", glareY.toFixed(1) + "%");
      });

      authScreen.addEventListener("mouseleave", function () {
        authCard.style.setProperty("--rx", "0deg");
        authCard.style.setProperty("--ry", "0deg");
        authCard.style.setProperty("--gx", "50%");
        authCard.style.setProperty("--gy", "50%");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup3DAdminAuth);
  } else {
    setup3DAdminAuth();
  }
})();