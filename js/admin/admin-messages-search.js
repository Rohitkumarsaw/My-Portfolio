/* ============================================================================
   🔥 ADMIN CLIENT MESSAGES LIVE SEARCH & STATUS FILTER ENGINE (3D CYBER HUD)
   File: js/admin-messages-search.js
   ============================================================================ */
(function () {
  if (window.__RK_ADMIN_MSG_SEARCH_READY__) return;
  window.__RK_ADMIN_MSG_SEARCH_READY__ = true;

  function initMessagesSearchBar() {
    const messagesSec = document.getElementById("messages");
    const messagesList = document.getElementById("adminMessagesList");
    if (!messagesSec || !messagesList) return;
    if (document.getElementById("rkMessagesSearchBarWrap")) return;

    let activeFilter = "all"; // 'all' | 'unread' | 'read'

    // 1. Inject 3D Cyber-HUD Search & Filter Container above #adminMessagesList
    const searchWrap = document.createElement("div");
    searchWrap.id = "rkMessagesSearchBarWrap";
    searchWrap.style.cssText =
      "display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;margin:22px 0 18px 0;padding:14px 18px;background:linear-gradient(145deg,rgba(15,23,42,0.85),rgba(2,6,23,0.95));border:1px solid rgba(0,243,255,0.22);border-radius:18px;backdrop-filter:blur(16px);box-shadow:0 10px 28px rgba(0,0,0,0.45);";

    searchWrap.innerHTML =
      '<div id="rkMsgSearchInputBox" style="flex:1 1 260px;display:flex;align-items:center;height:46px;padding:0 14px;background:rgba(3,7,20,0.9);border:1px solid rgba(0,243,255,0.28);border-radius:12px;box-shadow:inset 0 3px 8px rgba(0,0,0,0.7);transition:all 0.25s ease;">' +
        '<i class="fas fa-search" style="color:#00f3ff;font-size:14px;margin-right:12px;flex-shrink:0;"></i>' +
        '<input type="text" id="rkMessagesSearchInput" placeholder="Search messages by sender name, email, subject, or text..." autocomplete="off" style="flex:1;min-width:0;height:100%;background:transparent;border:none;outline:none;color:#ffffff;font-family:\'Inter\',sans-serif;font-size:0.92rem;" />' +
        '<button type="button" id="rkMessagesSearchClear" aria-label="Clear search" style="display:none;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;background:rgba(255,0,122,0.14);border:1px solid rgba(255,0,122,0.35);color:#ff4d94;cursor:pointer;margin-left:8px;flex-shrink:0;font-size:12px;"><i class="fas fa-times"></i></button>' +
      "</div>" +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" class="rk-msg-filter-pill active" data-filter="all" style="padding:8px 14px;border-radius:50px;font-family:\'Orbitron\',sans-serif;font-size:0.68rem;font-weight:700;letter-spacing:1px;cursor:pointer;border:1px solid #00f3ff;background:rgba(0,243,255,0.16);color:#00f3ff;transition:all 0.2s ease;">ALL</button>' +
        '<button type="button" class="rk-msg-filter-pill" data-filter="unread" style="padding:8px 14px;border-radius:50px;font-family:\'Orbitron\',sans-serif;font-size:0.68rem;font-weight:700;letter-spacing:1px;cursor:pointer;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#94a3b8;transition:all 0.2s ease;">UNREAD</button>' +
        '<button type="button" class="rk-msg-filter-pill" data-filter="read" style="padding:8px 14px;border-radius:50px;font-family:\'Orbitron\',sans-serif;font-size:0.68rem;font-weight:700;letter-spacing:1px;cursor:pointer;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#94a3b8;transition:all 0.2s ease;">READ</button>' +
        '<span id="rkMessagesSearchMeta" style="font-family:\'Orbitron\',monospace;font-size:0.7rem;font-weight:700;letter-spacing:1.3px;color:#bc13fe;padding:8px 14px;border-radius:50px;background:rgba(188,19,254,0.12);border:1px solid rgba(188,19,254,0.35);white-space:nowrap;">SHOWING ALL</span>' +
      "</div>";

    messagesList.parentNode.insertBefore(searchWrap, messagesList);

    const inputBox = document.getElementById("rkMsgSearchInputBox");
    const searchInput = document.getElementById("rkMessagesSearchInput");
    const clearBtn = document.getElementById("rkMessagesSearchClear");
    const metaBadge = document.getElementById("rkMessagesSearchMeta");
    const filterPills = searchWrap.querySelectorAll(".rk-msg-filter-pill");

    // Empty state box when no search results match
    const noMatchBox = document.createElement("div");
    noMatchBox.id = "rkMessagesNoMatch";
    noMatchBox.style.cssText =
      "display:none;grid-column:1 / -1;text-align:center;padding:38px 20px;background:rgba(15,23,42,0.65);border:1px dashed rgba(0,243,255,0.3);border-radius:20px;color:#94a3b8;font-family:'Orbitron',sans-serif;font-size:0.9rem;letter-spacing:1px;";
    noMatchBox.innerHTML =
      '<i class="fas fa-envelope-open" style="font-size:1.8rem;color:#00f3ff;margin-bottom:10px;display:block;"></i>' +
      "<div>NO MATCHING MESSAGES FOUND</div>";

    // Input Focus Glow
    searchInput.addEventListener("focus", function () {
      inputBox.style.borderColor = "#00f3ff";
      inputBox.style.boxShadow = "inset 0 3px 8px rgba(0,0,0,0.7), 0 0 18px rgba(0,243,255,0.28)";
    });
    searchInput.addEventListener("blur", function () {
      inputBox.style.borderColor = "rgba(0,243,255,0.28)";
      inputBox.style.boxShadow = "inset 0 3px 8px rgba(0,0,0,0.7)";
    });

    // Detect whether a message card is unread
    const isCardUnread = function (card) {
      if (card.dataset.unread === "true" || card.dataset.read === "false") return true;
      if (card.classList.contains("unread") || card.classList.contains("msg-unread")) return true;
      const txt = (card.textContent || "").toUpperCase();
      if (txt.includes("UNREAD") || txt.includes("NEW")) return true;
      // Check if "Mark as Read" button exists inside the card
      const markReadBtn = card.querySelector('[onclick*="markAsRead"], [onclick*="toggleRead"], .mark-read-btn');
      if (markReadBtn && (markReadBtn.textContent || "").toLowerCase().includes("read") && !(markReadBtn.textContent || "").toLowerCase().includes("unread")) {
        return true;
      }
      return false;
    };

    // 2. Live Filter Function
    const filterMessageCards = function () {
      const query = (searchInput.value || "").trim().toLowerCase();
      clearBtn.style.display = query ? "inline-flex" : "none";

      // Get direct message card elements (excluding empty placeholder text & noMatchBox)
      const cards = Array.from(messagesList.children).filter(function (el) {
        return el.id !== "rkMessagesNoMatch" && !el.classList.contains("empty-text") && el.tagName !== "P";
      });

      let visibleCount = 0;

      cards.forEach(function (card) {
        const fullText = (card.textContent || "").toLowerCase();
        const matchesQuery = !query || fullText.includes(query);

        let matchesStatus = true;
        if (activeFilter === "unread") {
          matchesStatus = isCardUnread(card);
        } else if (activeFilter === "read") {
          matchesStatus = !isCardUnread(card);
        }

        const show = matchesQuery && matchesStatus;
        card.style.setProperty("display", show ? "" : "none", "important");
        if (show) visibleCount++;
      });

      if (cards.length === 0) {
        metaBadge.textContent = "0 MESSAGES";
        noMatchBox.style.display = "none";
      } else if (!query && activeFilter === "all") {
        metaBadge.textContent = "TOTAL: " + cards.length;
        noMatchBox.style.display = "none";
      } else {
        metaBadge.textContent = "FOUND: " + visibleCount + " / " + cards.length;
        if (visibleCount === 0) {
          if (!noMatchBox.parentNode) messagesList.appendChild(noMatchBox);
          noMatchBox.style.display = "block";
        } else {
          noMatchBox.style.display = "none";
        }
      }
    };

    // Filter Pill Clicks (ALL / UNREAD / READ)
    filterPills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        activeFilter = pill.dataset.filter || "all";
        filterPills.forEach(function (p) {
          const isActive = p === pill;
          p.classList.toggle("active", isActive);
          p.style.borderColor = isActive ? "#00f3ff" : "rgba(255,255,255,0.12)";
          p.style.background = isActive ? "rgba(0,243,255,0.16)" : "rgba(255,255,255,0.04)";
          p.style.color = isActive ? "#00f3ff" : "#94a3b8";
        });
        filterMessageCards();
      });
    });

    searchInput.addEventListener("input", filterMessageCards);

    clearBtn.addEventListener("click", function () {
      searchInput.value = "";
      filterMessageCards();
      searchInput.focus();
    });

    // Re-apply active search & filter automatically whenever Firebase updates #adminMessagesList
    const observer = new MutationObserver(function (mutations) {
      const relevant = mutations.some(function (m) {
        return Array.from(m.addedNodes).concat(Array.from(m.removedNodes)).some(function (node) {
          return node.nodeType === 1 && node.id !== "rkMessagesNoMatch";
        });
      });
      if (relevant) {
        filterMessageCards();
      }
    });
    observer.observe(messagesList, { childList: true });

    filterMessageCards();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMessagesSearchBar);
  } else {
    initMessagesSearchBar();
  }
})();