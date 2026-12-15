/* ============================================================================
   🔥 ADMIN PROJECTS LIVE SEARCH & TAG FILTER ENGINE (3D CYBER HUD)
   File: js/admin-projects-search.js
   ============================================================================ */
(function () {
  if (window.__RK_ADMIN_PROJ_SEARCH_READY__) return;
  window.__RK_ADMIN_PROJ_SEARCH_READY__ = true;

  function initProjectsSearchBar() {
    const projectsSec = document.getElementById("projects");
    const projectsList = document.getElementById("projectsList");
    if (!projectsSec || !projectsList) return;
    if (document.getElementById("rkProjectsSearchBarWrap")) return;

    // 1. Inject 3D Cyber-HUD Search Bar Container above #projectsList
    const searchWrap = document.createElement("div");
    searchWrap.id = "rkProjectsSearchBarWrap";
    searchWrap.style.cssText =
      "display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;margin:22px 0 10px 0;padding:14px 18px;background:linear-gradient(145deg,rgba(15,23,42,0.85),rgba(2,6,23,0.95));border:1px solid rgba(0,243,255,0.22);border-radius:18px;backdrop-filter:blur(16px);box-shadow:0 10px 28px rgba(0,0,0,0.45);";

    searchWrap.innerHTML =
      '<div id="rkProjSearchInputBox" style="flex:1 1 280px;display:flex;align-items:center;height:46px;padding:0 14px;background:rgba(3,7,20,0.9);border:1px solid rgba(0,243,255,0.28);border-radius:12px;box-shadow:inset 0 3px 8px rgba(0,0,0,0.7);transition:all 0.25s ease;">' +
        '<i class="fas fa-search" style="color:#00f3ff;font-size:14px;margin-right:12px;flex-shrink:0;"></i>' +
        '<input type="text" id="rkProjectsSearchInput" placeholder="Search projects by title, tag (e.g. React, Firebase), or keyword..." autocomplete="off" style="flex:1;min-width:0;height:100%;background:transparent;border:none;outline:none;color:#ffffff;font-family:\'Inter\',sans-serif;font-size:0.92rem;" />' +
        '<button type="button" id="rkProjectsSearchClear" aria-label="Clear search" style="display:none;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;background:rgba(255,0,122,0.14);border:1px solid rgba(255,0,122,0.35);color:#ff4d94;cursor:pointer;margin-left:8px;flex-shrink:0;font-size:12px;"><i class="fas fa-times"></i></button>' +
      "</div>" +
      '<div id="rkProjectsSearchMeta" style="font-family:\'Orbitron\',monospace;font-size:0.72rem;font-weight:700;letter-spacing:1.4px;color:#00f3ff;padding:8px 14px;border-radius:50px;background:rgba(0,243,255,0.08);border:1px solid rgba(0,243,255,0.28);white-space:nowrap;">' +
        "SHOWING ALL" +
      "</div>";

    projectsList.parentNode.insertBefore(searchWrap, projectsList);

    const inputBox = document.getElementById("rkProjSearchInputBox");
    const searchInput = document.getElementById("rkProjectsSearchInput");
    const clearBtn = document.getElementById("rkProjectsSearchClear");
    const metaBadge = document.getElementById("rkProjectsSearchMeta");

    // Empty state box when no search results match
    const noMatchBox = document.createElement("div");
    noMatchBox.id = "rkProjectsNoMatch";
    noMatchBox.style.cssText =
      "display:none;grid-column:1 / -1;text-align:center;padding:38px 20px;background:rgba(15,23,42,0.65);border:1px dashed rgba(0,243,255,0.3);border-radius:20px;color:#94a3b8;font-family:'Orbitron',sans-serif;font-size:0.9rem;letter-spacing:1px;";
    noMatchBox.innerHTML =
      '<i class="fas fa-satellite-dish" style="font-size:1.8rem;color:#bc13fe;margin-bottom:10px;display:block;"></i>' +
      '<div>NO MATCHING PROJECTS FOUND</div>';

    // Focus glow styling
    searchInput.addEventListener("focus", function () {
      inputBox.style.borderColor = "#00f3ff";
      inputBox.style.boxShadow = "inset 0 3px 8px rgba(0,0,0,0.7), 0 0 18px rgba(0,243,255,0.28)";
    });
    searchInput.addEventListener("blur", function () {
      inputBox.style.borderColor = "rgba(0,243,255,0.28)";
      inputBox.style.boxShadow = "inset 0 3px 8px rgba(0,0,0,0.7)";
    });

    // 2. Live Filter Logic
    const filterProjectCards = function () {
      const query = (searchInput.value || "").trim().toLowerCase();
      clearBtn.style.display = query ? "inline-flex" : "none";

      const cards = projectsList.querySelectorAll(".project-card");
      let visibleCount = 0;

      cards.forEach(function (card) {
        const title = (card.querySelector(".project-title")?.textContent || "").toLowerCase();
        const desc = (card.querySelector(".project-desc")?.textContent || "").toLowerCase();
        const tags = Array.from(card.querySelectorAll(".tag-pill"))
          .map(function (t) {
            return t.textContent.toLowerCase();
          })
          .join(" ");

        const matched = !query || title.includes(query) || desc.includes(query) || tags.includes(query);
        card.style.setProperty("display", matched ? "flex" : "none", "important");
        if (matched) visibleCount++;
      });

      if (cards.length === 0) {
        metaBadge.textContent = "0 PROJECTS";
        noMatchBox.style.display = "none";
      } else if (!query) {
        metaBadge.textContent = "TOTAL: " + cards.length + " PROJECTS";
        noMatchBox.style.display = "none";
      } else {
        metaBadge.textContent = "FOUND: " + visibleCount + " / " + cards.length;
        if (visibleCount === 0) {
          if (!noMatchBox.parentNode) projectsList.appendChild(noMatchBox);
          noMatchBox.style.display = "block";
        } else {
          noMatchBox.style.display = "none";
        }
      }
    };

    searchInput.addEventListener("input", filterProjectCards);

    clearBtn.addEventListener("click", function () {
      searchInput.value = "";
      filterProjectCards();
      searchInput.focus();
    });

    // Re-apply active search filter automatically whenever Firebase re-renders #projectsList
    const observer = new MutationObserver(function (mutations) {
      const hasAddedCards = mutations.some(function (m) {
        return Array.from(m.addedNodes).some(function (node) {
          return node.nodeType === 1 && node.classList && node.classList.contains("project-card");
        });
      });
      if (hasAddedCards) {
        filterProjectCards();
      }
    });
    observer.observe(projectsList, { childList: true });

    filterProjectCards();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initProjectsSearchBar);
  } else {
    initProjectsSearchBar();
  }
})();