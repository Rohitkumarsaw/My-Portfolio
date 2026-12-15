/* ============================================================================
   🔥 STANDALONE 3D HOLOGRAPHIC CYBER-HUD SHARE MODAL & SOCIAL MATRIX ENGINE
   File: js/user/share-hud-3d.js (Fixed Single Badge + Full-Width URL Bar)
   ============================================================================ */
(function () {
  if (window.__RK_SHARE_HUD_3D_READY__) return;
  window.__RK_SHARE_HUD_3D_READY__ = true;

  const SHARE_NETWORKS = [
    { icon: "fab fa-whatsapp", label: "WhatsApp", color: "#25D366", template: "https://wa.me/?text={title}%0A%0A{url}" },
    { icon: "fab fa-telegram-plane", label: "Telegram", color: "#0088cc", template: "https://t.me/share/url?url={url}&text={title}" },
    { icon: "fab fa-twitter", label: "Twitter", color: "#1DA1F2", template: "https://twitter.com/intent/tweet?text={title} {url}" },
    { icon: "fab fa-facebook-f", label: "Facebook", color: "#1877F2", template: "https://www.facebook.com/sharer/sharer.php?u={url}" },
    { icon: "fab fa-linkedin-in", label: "LinkedIn", color: "#0077B5", template: "https://www.linkedin.com/sharing/share-offsite/?url={url}" },
    { icon: "fab fa-instagram", label: "Instagram", color: "#E4405F", template: "https://www.instagram.com/?url={url}" },
    { icon: "fab fa-github", label: "GitHub", color: "#ffffff", template: "{url}" },
    { icon: "fab fa-reddit", label: "Reddit", color: "#FF4500", template: "https://reddit.com/submit?url={url}&title={title}" },
    { icon: "fab fa-discord", label: "Discord", color: "#5865F2", template: "https://discord.com/channels/@me?message={title} {url}" },
    { icon: "fas fa-envelope", label: "Email", color: "#EA4335", template: "mailto:?subject={title}&body={url}" },
    { icon: "fab fa-pinterest", label: "Pinterest", color: "#E60023", template: "https://pinterest.com/pin/create/button/?url={url}&description={title}" }
  ];

  function injectShareHudLockStyles() {
    if (document.getElementById("rk-share-hud-lock")) return;
    const style = document.createElement("style");
    style.id = "rk-share-hud-lock";
    style.textContent = `
      #rkCyberShareOverlay {
        position: fixed !important;
        inset: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        margin: 0 !important;
        padding: 16px !important;
        box-sizing: border-box !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        background: radial-gradient(circle at 50% 45%, rgba(0, 243, 255, 0.14), rgba(2, 6, 20, 0.92) 78%) !important;
        backdrop-filter: blur(14px) !important;
        -webkit-backdrop-filter: blur(14px) !important;
        z-index: 2147483640 !important;
        overflow-y: auto !important;
        transition: opacity 0.28s ease !important;
      }
      #rkCyberShareOverlay::before,
      #rkCyberShareOverlay::after,
      #rkShareHudCard::before,
      #rkShareHudCard::after,
      #rkShareHudTitle::before,
      #rkShareHudTitle::after {
        content: none !important;
        display: none !important;
      }
      #rkShareHudCard {
        position: relative !important;
        margin: auto !important;
        width: 100% !important;
        max-width: 520px !important;
        transform: translateY(0) scale(1) !important;
        z-index: 2147483641 !important;
      }
      /* Force Full Width on Direct Uplink URL Container & Input */
      #rkShareUrlContainer {
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
        display: block !important;
      }
      #rkShareUrlRow {
        display: flex !important;
        flex-direction: row !important;
        align-items: stretch !important;
        justify-content: space-between !important;
        gap: 10px !important;
        width: 100% !important;
        max-width: 100% !important;
        height: 44px !important;
        box-sizing: border-box !important;
      }
      #shareUrlInput {
        flex: 1 1 auto !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: none !important;
        height: 44px !important;
        margin: 0 !important;
        padding: 0 14px !important;
        border: 1px solid rgba(0, 243, 255, 0.35) !important;
        border-radius: 12px !important;
        background: rgba(10, 18, 40, 0.95) !important;
        color: #00f3ff !important;
        font-family: 'Orbitron', monospace !important;
        font-size: 11px !important;
        text-align: left !important;
        outline: none !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
      #rkBarCopyBtn {
        flex: 0 0 auto !important;
        width: auto !important;
        min-width: 96px !important;
        height: 44px !important;
        margin: 0 !important;
        padding: 0 20px !important;
        background: linear-gradient(135deg, #00f3ff, #bc13fe) !important;
        color: #030714 !important;
        border: none !important;
        border-radius: 12px !important;
        font-family: 'Orbitron', sans-serif !important;
        font-weight: 800 !important;
        letter-spacing: 1.1px !important;
        text-transform: uppercase !important;
        cursor: pointer !important;
        font-size: 11px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-shadow: 0 4px 16px rgba(0, 243, 255, 0.35) !important;
      }
      #rkShareToastHud {
        position: fixed !important;
        top: 20px !important;
        right: 20px !important;
        z-index: 2147483647 !important;
      }
      @media (max-width: 480px) {
        #rkShareHudCard {
          padding: 28px 16px 20px 16px !important;
          border-radius: 22px !important;
        }
        #rkShareGridBox {
          grid-template-columns: repeat(3, 1fr) !important;
          gap: 9px !important;
          max-height: 43vh !important;
        }
        #rkBarCopyBtn {
          min-width: 82px !important;
          padding: 0 14px !important;
        }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function hexAlpha(hex, alpha) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || ""));
    if (!m) return "rgba(0, 243, 255, " + alpha + ")";
    return "rgba(" + parseInt(m[1], 16) + "," + parseInt(m[2], 16) + "," + parseInt(m[3], 16) + "," + alpha + ")";
  }

  function formatShareHref(tpl, url, title) {
    return String(tpl || "")
      .replace(/\{url\}/g, encodeURIComponent(url))
      .replace(/\{title\}/g, encodeURIComponent(title));
  }

  async function copyShareText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-99999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        ok ? resolve() : reject();
      } catch (e) {
        document.body.removeChild(ta);
        reject(e);
      }
    });
  }

  window.rkCopyPortfolioLink = function (url) {
    copyShareText(url).then(function () {
      rkShowShareToast("LINK COPIED TO CLIPBOARD!");
    });
  };

  function rkShowShareToast(message) {
    injectShareHudLockStyles();
    document.querySelectorAll(".share-toast, #rkShareToastHud").forEach(function (t) {
      t.remove();
    });

    const toast = document.createElement("div");
    toast.id = "rkShareToastHud";
    toast.innerHTML =
      '<i class="fas fa-check-circle" style="color:#3afc8f;margin-right:8px;font-size:14px;"></i>' +
      "<span>" + escHtml(message) + "</span>";
    toast.style.cssText =
      "background:linear-gradient(145deg,rgba(10,18,42,0.96),rgba(4,8,22,0.98));border:1px solid rgba(0,243,255,0.55);color:#ffffff;padding:14px 22px;border-radius:14px;font-family:'Orbitron',sans-serif;font-weight:700;font-size:11px;letter-spacing:1.2px;backdrop-filter:blur(20px);box-shadow:0 12px 35px rgba(0,0,0,0.75),0 0 24px rgba(0,243,255,0.35);display:flex;align-items:center;transform:translateX(420px);opacity:0;transition:all 0.35s cubic-bezier(0.22,1,0.36,1);";

    document.documentElement.appendChild(toast);
    requestAnimationFrame(function () {
      toast.style.transform = "translateX(0)";
      toast.style.opacity = "1";
    });

    setTimeout(function () {
      toast.style.transform = "translateX(420px)";
      toast.style.opacity = "0";
      setTimeout(function () {
        toast.remove();
      }, 380);
    }, 3200);
  }

  function closeSharePopup(overlay) {
    if (!overlay) return;
    overlay.style.opacity = "0";
    document.body.style.overflow = "";
    setTimeout(function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }, 220);
  }

  function rkOpenShareModal(url, title) {
    injectShareHudLockStyles();
    const shareUrl = url || window.location.href;
    const shareTitle = title || document.title || "Rohit Kumar - Full Stack Portfolio";

    document.querySelectorAll(".share-modal-overlay, #rkCyberShareOverlay").forEach(function (el) {
      el.remove();
    });

    document.body.style.overflow = "hidden";

    const overlay = document.createElement("div");
    overlay.id = "rkCyberShareOverlay";
    overlay.style.opacity = "0";

    const cardsHtml = SHARE_NETWORKS.map(function (net) {
      const href = formatShareHref(net.template, shareUrl, shareTitle);
      const color = net.color;
      return (
        '<a href="' + escHtml(href) + '" target="_blank" rel="noopener noreferrer" class="rk-share-net-tile" data-accent="' + color + '" style="' +
          "position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;" +
          "color:" + color + ";text-decoration:none;padding:12px 6px;border-radius:16px;" +
          "background:linear-gradient(145deg,rgba(14,24,52,0.92),rgba(5,10,26,0.97));" +
          "border:1px solid rgba(255,255,255,0.09);" +
          "box-shadow:0 4px 0 rgba(2,6,18,0.95),0 8px 18px rgba(0,0,0,0.45),inset 0 1px 0 rgba(255,255,255,0.07);" +
          "transition:all 0.25s cubic-bezier(0.22,1,0.36,1);" +
        '">' +
          '<span class="rk-orb" style="' +
            "width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;" +
            "font-size:17px;color:" + color + ";background:" + hexAlpha(color, 0.14) + ";" +
            "border:1px solid " + hexAlpha(color, 0.42) + ";transition:all 0.25s ease;" +
          '"><i class="' + net.icon + '"></i></span>' +
          '<span style="font-family:\'Orbitron\',sans-serif;font-size:9.5px;font-weight:700;letter-spacing:0.8px;color:#cbd5e1;text-transform:uppercase;">' +
            escHtml(net.label) +
          "</span>" +
        "</a>"
      );
    }).join("");

    overlay.innerHTML =
      '<div id="rkShareHudCard" style="' +
        "background:radial-gradient(circle at 50% 0%,rgba(0,243,255,0.16),transparent 60%),linear-gradient(155deg,rgba(12,20,46,0.97) 0%,rgba(3,7,22,0.99) 100%);" +
        "backdrop-filter:blur(26px);-webkit-backdrop-filter:blur(26px);" +
        "border:1.5px solid rgba(0,243,255,0.48);border-radius:26px;padding:34px 24px 24px 24px;" +
        "text-align:center;box-sizing:border-box;" +
        "box-shadow:0 1px 0 rgba(255,255,255,0.16) inset,0 14px 0 rgba(4,9,26,0.94),0 34px 80px rgba(0,0,0,0.92),0 0 48px rgba(0,243,255,0.24);" +
        "overflow:visible;" +
      '">' +
        '<span style="position:absolute;top:-3px;left:-3px;width:28px;height:28px;border-top:3px solid #00f3ff;border-left:3px solid #00f3ff;border-top-left-radius:14px;filter:drop-shadow(0 0 8px rgba(0,243,255,0.85));pointer-events:none;"></span>' +
        '<span style="position:absolute;top:-3px;right:-3px;width:28px;height:28px;border-top:3px solid #00f3ff;border-right:3px solid #00f3ff;border-top-right-radius:14px;filter:drop-shadow(0 0 8px rgba(0,243,255,0.85));pointer-events:none;"></span>' +
        '<span style="position:absolute;bottom:-3px;left:-3px;width:28px;height:28px;border-bottom:3px solid #bc13fe;border-left:3px solid #bc13fe;border-bottom-left-radius:14px;filter:drop-shadow(0 0 8px rgba(188,19,254,0.85));pointer-events:none;"></span>' +
        '<span style="position:absolute;bottom:-3px;right:-3px;width:28px;height:28px;border-bottom:3px solid #bc13fe;border-right:3px solid #bc13fe;border-bottom-right-radius:14px;filter:drop-shadow(0 0 8px rgba(188,19,254,0.85));pointer-events:none;"></span>' +

        '<span style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);width:180px;height:13px;background:linear-gradient(180deg,#0b1533,#050a1c);border:1.5px solid rgba(0,243,255,0.65);border-radius:8px;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 4px 16px rgba(0,243,255,0.35);pointer-events:none;">' +
          '<span style="width:4px;height:4px;border-radius:50%;background:#00f3ff;box-shadow:0 0 8px #00f3ff;"></span>' +
          '<span style="width:4px;height:4px;border-radius:50%;background:#00f3ff;box-shadow:0 0 8px #00f3ff;"></span>' +
          '<span style="width:4px;height:4px;border-radius:50%;background:#bc13fe;box-shadow:0 0 8px #bc13fe;"></span>' +
          '<span style="width:4px;height:4px;border-radius:50%;background:#00f3ff;box-shadow:0 0 8px #00f3ff;"></span>' +
          '<span style="width:4px;height:4px;border-radius:50%;background:#00f3ff;box-shadow:0 0 8px #00f3ff;"></span>' +
        "</span>" +

        '<span style="position:absolute;bottom:-10px;left:50%;transform:translateX(-50%);width:180px;height:13px;background:linear-gradient(180deg,#050a1c,#0b1533);border:1.5px solid rgba(188,19,254,0.65);border-radius:8px;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 4px 16px rgba(188,19,254,0.35);pointer-events:none;">' +
          '<span style="width:4px;height:4px;border-radius:50%;background:#bc13fe;box-shadow:0 0 8px #bc13fe;"></span>' +
          '<span style="width:4px;height:4px;border-radius:50%;background:#bc13fe;box-shadow:0 0 8px #bc13fe;"></span>' +
          '<span style="width:4px;height:4px;border-radius:50%;background:#00f3ff;box-shadow:0 0 8px #00f3ff;"></span>' +
          '<span style="width:4px;height:4px;border-radius:50%;background:#bc13fe;box-shadow:0 0 8px #bc13fe;"></span>' +
          '<span style="width:4px;height:4px;border-radius:50%;background:#bc13fe;box-shadow:0 0 8px #bc13fe;"></span>' +
        "</span>" +

        '<button type="button" id="rkCloseShareHud" aria-label="Close" style="position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(0,243,255,0.38);color:#e2e8f0;font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.25s ease;z-index:15;">&times;</button>' +

        '<span id="rkShareSysBadge" style="display:inline-flex;align-items:center;gap:8px;margin-bottom:10px;padding:5px 14px;border-radius:50px;background:rgba(0,243,255,0.1);border:1px solid rgba(0,243,255,0.38);font-family:\'Orbitron\',monospace;font-size:10px;letter-spacing:1.8px;color:#00f3ff;">' +
          '<span style="width:6px;height:6px;border-radius:50%;background:#3afc8f;box-shadow:0 0 8px #3afc8f;"></span>' +
          "SYS.SHARE // BROADCAST NODE" +
        "</span>" +

        '<h3 id="rkShareHudTitle" style="font-family:\'Orbitron\',sans-serif;font-size:21px;font-weight:900;letter-spacing:1.6px;text-transform:uppercase;margin:0 0 18px 0;background:linear-gradient(90deg,#ffffff 10%,#00f3ff 60%,#bc13fe 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">' +
          "Share Portfolio" +
        "</h3>" +

        '<div id="rkShareGridBox" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px;max-height:46vh;overflow-y:auto;padding:4px 2px;">' +
          cardsHtml +
          '<button type="button" id="rkTileCopyBtn" class="rk-share-net-tile" data-accent="#bc13fe" style="' +
            "position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;" +
            "padding:12px 6px;border-radius:16px;cursor:pointer;" +
            "background:linear-gradient(145deg,rgba(14,24,52,0.92),rgba(5,10,26,0.97));" +
            "border:1px solid rgba(188,19,254,0.38);" +
            "box-shadow:0 4px 0 rgba(2,6,18,0.95),0 8px 18px rgba(0,0,0,0.45),inset 0 1px 0 rgba(255,255,255,0.07);" +
            "transition:all 0.25s cubic-bezier(0.22,1,0.36,1);" +
          '">' +
            '<span class="rk-orb" style="width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:17px;color:#bc13fe;background:rgba(188,19,254,0.16);border:1px solid rgba(188,19,254,0.45);transition:all 0.25s ease;"><i class="fas fa-copy"></i></span>' +
            '<span style="font-family:\'Orbitron\',sans-serif;font-size:9.5px;font-weight:700;letter-spacing:0.8px;color:#cbd5e1;text-transform:uppercase;">Copy</span>' +
          "</button>" +
        "</div>" +

        '<div id="rkShareUrlContainer" style="background:rgba(3,7,20,0.92);padding:13px 14px;border-radius:16px;border:1px solid rgba(0,243,255,0.32);box-shadow:inset 0 3px 10px rgba(0,0,0,0.7);">' +
          '<div style="font-family:\'Orbitron\',monospace;font-size:9.5px;letter-spacing:1.8px;color:#00f3ff;margin-bottom:9px;font-weight:700;text-transform:uppercase;">' +
            "Direct Uplink URL" +
          "</div>" +
          '<div id="rkShareUrlRow">' +
            '<input id="shareUrlInput" readonly value="' + escHtml(shareUrl) + '">' +
            '<button type="button" id="rkBarCopyBtn">Copy</button>' +
          "</div>" +
        "</div>" +
      "</div>";

    document.documentElement.appendChild(overlay);

    // Strip any duplicate badge injected by legacy MutationObserver scripts
    setTimeout(function () {
      const card = document.getElementById("rkShareHudCard");
      if (!card) return;
      card.querySelectorAll("div, span").forEach(function (el) {
        if (el.id !== "rkShareSysBadge" && el.textContent && el.textContent.trim() === "SYS.SHARE // BROADCAST NODE") {
          el.remove();
        }
      });
    }, 30);

    requestAnimationFrame(function () {
      overlay.style.opacity = "1";
    });

    overlay.querySelectorAll(".rk-share-net-tile").forEach(function (tile) {
      const accent = tile.dataset.accent || "#00f3ff";
      const orb = tile.querySelector(".rk-orb");
      tile.addEventListener("mouseenter", function () {
        tile.style.transform = "translateY(-4px) scale(1.03)";
        tile.style.borderColor = accent;
        tile.style.boxShadow =
          "0 8px 0 rgba(2,6,18,0.95),0 16px 28px rgba(0,0,0,0.65),0 0 22px " + hexAlpha(accent, 0.45);
        if (orb) {
          orb.style.background = accent;
          orb.style.color = "#030714";
        }
      });
      tile.addEventListener("mouseleave", function () {
        tile.style.transform = "translateY(0) scale(1)";
        tile.style.borderColor = accent === "#bc13fe" ? "rgba(188,19,254,0.38)" : "rgba(255,255,255,0.09)";
        tile.style.boxShadow =
          "0 4px 0 rgba(2,6,18,0.95),0 8px 18px rgba(0,0,0,0.45),inset 0 1px 0 rgba(255,255,255,0.07)";
        if (orb) {
          orb.style.background = hexAlpha(accent, 0.14);
          orb.style.color = accent;
        }
      });
    });

    const closeBtn = overlay.querySelector("#rkCloseShareHud");
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        closeSharePopup(overlay);
      });
    }

    const tileCopyBtn = overlay.querySelector("#rkTileCopyBtn");
    if (tileCopyBtn) {
      tileCopyBtn.addEventListener("click", function () {
        window.rkCopyPortfolioLink(shareUrl);
      });
    }

    const barCopyBtn = overlay.querySelector("#rkBarCopyBtn");
    if (barCopyBtn) {
      barCopyBtn.addEventListener("click", function () {
        window.rkCopyPortfolioLink(shareUrl);
      });
    }

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeSharePopup(overlay);
    });

    const onEsc = function (e) {
      if (e.key === "Escape") {
        closeSharePopup(overlay);
        document.removeEventListener("keydown", onEsc);
      }
    };
    document.addEventListener("keydown", onEsc);
  }

  try {
    Object.defineProperty(window, "showShareModal", {
      value: rkOpenShareModal,
      writable: false,
      configurable: true
    });
    Object.defineProperty(window, "showShareToast", {
      value: rkShowShareToast,
      writable: false,
      configurable: true
    });
  } catch (e) {
    window.showShareModal = rkOpenShareModal;
    window.showShareToast = rkShowShareToast;
  }

  document.addEventListener(
    "click",
    function (e) {
      const btn = e.target && e.target.closest ? e.target.closest("#portfolioShareBtn") : null;
      if (btn) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        rkOpenShareModal(window.location.href, document.title || "Rohit Kumar - Full Stack Portfolio");
      }
    },
    true
  );

  function bindShareAndSocialGrid() {
    injectShareHudLockStyles();
    const grid = document.getElementById("contactSocialGrid");
    if (!grid) return;

    const detectNet = function (el) {
      if (el.id === "portfolioShareBtn") return { key: "share", label: "Share" };
      const sig = (
        (el.getAttribute("href") || "") +
        " " +
        (el.getAttribute("title") || "") +
        " " +
        (el.querySelector("i")?.className || "")
      ).toLowerCase();

      if (sig.includes("github")) return { key: "github", label: "GitHub" };
      if (sig.includes("linkedin")) return { key: "linkedin", label: "LinkedIn" };
      if (sig.includes("instagram")) return { key: "instagram", label: "Instagram" };
      if (sig.includes("youtube")) return { key: "youtube", label: "YouTube" };
      if (sig.includes("twitter") || sig.includes("x-twitter")) return { key: "twitter", label: "X / Twitter" };
      if (sig.includes("whatsapp")) return { key: "whatsapp", label: "WhatsApp" };
      if (sig.includes("facebook")) return { key: "facebook", label: "Facebook" };
      if (sig.includes("telegram")) return { key: "telegram", label: "Telegram" };
      return { key: "custom", label: (el.getAttribute("title") || "Connect").trim() };
    };

    const decorate = function () {
      grid.querySelectorAll(".social-link, #portfolioShareBtn").forEach(function (tile) {
        const info = detectNet(tile);
        tile.dataset.platform = info.key;
        if (!tile.querySelector(".rk-soc-label")) {
          const span = document.createElement("span");
          span.className = "rk-soc-label";
          span.textContent = info.label;
          tile.appendChild(span);
        }
      });
      const sb = document.getElementById("portfolioShareBtn");
      if (sb && grid.lastElementChild !== sb) {
        grid.appendChild(sb);
      }
    };

    decorate();
    if (!grid.dataset.rkShareObs) {
      grid.dataset.rkShareObs = "1";
      new MutationObserver(decorate).observe(grid, { childList: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindShareAndSocialGrid);
  } else {
    bindShareAndSocialGrid();
  }
})();