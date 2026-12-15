/* =====================================================
   🔥 SOCIAL LINKS MANAGER (ADMIN PANEL - EDIT & DELETE)
   ===================================================== */
(function () {
  const SOCIALS_DB_PATH = "portfolio/socials";
  let socialsList = [];

  const DEFAULT_EXISTING_SOCIALS = [
    { platform: "GitHub", icon: "github", url: "https://github.com/Rohitkumarsaw" },
    { platform: "LinkedIn", icon: "linkedin-in", url: "https://www.linkedin.com/in/rohit-kumar-saw" },
    { platform: "Twitter / X", icon: "twitter", url: "https://x.com/DELLOFFICIAL6" },
    { platform: "Instagram", icon: "instagram", url: "https://www.instagram.com/rsgnsnvk18/" },
    { platform: "WhatsApp", icon: "whatsapp", url: "https://wa.link/byvbcm" },
    { platform: "Telegram", icon: "telegram", url: "https://t.me/Rsgnsnvk18" }
  ];

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function notify(msg, type) {
    if (typeof showToast === "function") {
      showToast(msg, type);
    } else {
      alert(msg);
    }
  }

  function updateSocialCount() {
    const badge = document.getElementById("socialCount");
    if (badge) badge.textContent = socialsList.length;
  }

  function renderSocialCards() {
    const container = document.getElementById("socialItemsContainer");
    if (!container) return;

    updateSocialCount();

    if (socialsList.length === 0) {
      container.innerHTML = `
        <div class="admin-empty-state">
          <i class="fas fa-link"></i>
          <p>No social links added yet. Click "Add Social Link" to get started!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = socialsList.map((item, index) => `
      <div class="edu-item" id="social-card-${index}">
        <div class="edu-item-head">
          <span class="edu-item-index">${String(index + 1).padStart(2, "0")}</span>
          <div class="edu-item-head-label">
            <span class="edu-item-type"><i class="fab fa-${esc(item.icon)}"></i> ${esc(item.platform || "Social Link")}</span>
            <span class="edu-item-sub" style="word-break: break-all;">${esc(item.url)}</span>
          </div>
          <div class="card-actions" style="display:flex; gap:8px;">
            <button type="button" class="edit-btn" onclick="editSocialItem(${index})" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button type="button" class="btn-remove" onclick="removeSocialItem(${index})" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>

        <!-- Hidden Inline Edit Box (Edit dabane par khulega) -->
        <div class="edu-field-grid" id="social-edit-box-${index}" style="display:none; margin-top:12px; padding-top:12px; border-top:1px solid rgba(255,255,255,0.08);">
          <div class="edu-field">
            <label>Platform Name *</label>
            <input type="text" id="social-platform-${index}" placeholder="e.g. GitHub" value="${esc(item.platform)}">
          </div>
          <div class="edu-field">
            <label>Icon Name *</label>
            <input type="text" id="social-icon-${index}" placeholder="e.g. github, linkedin-in" value="${esc(item.icon)}">
          </div>
          <div class="edu-field edu-field--full">
            <label>Profile URL *</label>
            <input type="url" id="social-url-${index}" placeholder="https://..." value="${esc(item.url)}">
          </div>
          <div class="edu-field edu-field--full" style="display:flex; gap:10px; justify-content:flex-end;">
            <button type="button" class="save-btn" onclick="applySocialEdit(${index})">
              <i class="fas fa-check"></i> Done
            </button>
            <button type="button" class="cancel-btn" onclick="toggleSocialEditBox(${index}, false)">
              Cancel
            </button>
          </div>
        </div>
      </div>
    `).join("");
  }

  window.toggleSocialEditBox = function (index, show) {
    const box = document.getElementById(`social-edit-box-${index}`);
    if (box) box.style.display = show ? "grid" : "none";
  };

  window.editSocialItem = function (index) {
    const box = document.getElementById(`social-edit-box-${index}`);
    if (!box) return;
    const isHidden = box.style.display === "none";
    box.style.display = isHidden ? "grid" : "none";
    if (isHidden) {
      document.getElementById(`social-platform-${index}`)?.focus();
    }
  };

  window.applySocialEdit = async function (index) {
    const platform = document.getElementById(`social-platform-${index}`)?.value.trim() || "";
    const icon = document.getElementById(`social-icon-${index}`)?.value.trim() || "link";
    const url = document.getElementById(`social-url-${index}`)?.value.trim() || "";

    if (!url) {
      return notify("Profile URL is required!", "warning");
    }

    socialsList[index] = { platform, icon, url };
    renderSocialCards();
    await window.saveSocialLinksData();
  };

  window.addSocialItem = function () {
    socialsList.push({ platform: "", icon: "link", url: "" });
    const newIndex = socialsList.length - 1;
    renderSocialCards();
    window.toggleSocialEditBox(newIndex, true);
    document.getElementById(`social-platform-${newIndex}`)?.focus();
  };

  window.removeSocialItem = function (index) {
    const doRemove = async () => {
      socialsList.splice(index, 1);
      renderSocialCards();
      await window.saveSocialLinksData();
    };

    if (typeof showConfirm === "function") {
      showConfirm("This social link will be deleted from Firebase.", doRemove, {
        title: "Delete Social Link?",
        icon: "fa-link"
      });
    } else if (confirm("Delete this social link?")) {
      doRemove();
    }
  };

  window.saveSocialLinksData = async function () {
    if (typeof firebase === "undefined" || !firebase.auth().currentUser) {
      return notify("Login required!", "warning");
    }

    const cleanList = socialsList.filter((item) => item && item.url && item.url.trim() !== "");

    try {
      await firebase.database().ref(SOCIALS_DB_PATH).set(cleanList);
      socialsList = cleanList;
      renderSocialCards();
      notify("Social links updated in Firebase!", "success");
    } catch (error) {
      notify("Save failed: " + error.message, "error");
    }
  };

  function bootSocialsAdmin() {
    const container = document.getElementById("socialItemsContainer");
    if (!container) return;

    socialsList = [...DEFAULT_EXISTING_SOCIALS];
    renderSocialCards();

    const timer = setInterval(() => {
      if (typeof firebase !== "undefined" && firebase.apps && firebase.apps.length > 0) {
        clearInterval(timer);
        firebase.database().ref(SOCIALS_DB_PATH).on("value", (snapshot) => {
          const raw = snapshot.val();
          if (raw !== null) {
            socialsList = Array.isArray(raw) ? raw : Object.values(raw);
            renderSocialCards();
          }
        });
      }
    }, 300);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootSocialsAdmin);
  } else {
    bootSocialsAdmin();
  }
})();