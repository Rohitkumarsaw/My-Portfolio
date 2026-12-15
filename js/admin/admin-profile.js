(function () {
  function setStatus(msg, isErr = false) {
    const el = document.getElementById("profileSaveStatus");
    if (!el) return;
    el.innerHTML = `<span class="status-indicator ${isErr ? "error" : "success"}">${msg}</span>`;
  }

  function setAccountStatus(msg, isErr = false) {
    const el = document.getElementById("accountSecurityStatus");
    if (!el) return;
    el.innerHTML = `<span class="status-indicator ${isErr ? "error" : "success"}">${msg}</span>`;
  }

  function syncHeaderAvatar(photoUrl) {
    const clean = (photoUrl || "").trim() || "assets/images/myphoto.jpg";
    document.querySelectorAll("#adminHeaderAvatar").forEach((img) => {
      img.src = clean;
      img.onerror = () => { img.src = "assets/images/myphoto.jpg"; };
    });
  }

  
  function bindHeaderProfileShortcut() {
    const avatar = document.getElementById("adminHeaderAvatar");
    const emailEl = document.getElementById("adminEmail");
    [avatar, emailEl].forEach((el) => {
      if (!el || el.dataset.profileBound) return;
      el.dataset.profileBound = "1";
      el.style.cursor = "pointer";
      el.title = "Open Profile, Security & Backup";
      el.addEventListener("click", openProfileSection);
    });
  }

  function openProfileSection() {
    const hiddenLink = document.querySelector('.admin-nav .nav-item[data-section="profile"]');
    if (hiddenLink) {
      hiddenLink.click();
    } else {
      document.querySelectorAll('.admin-section').forEach(sec => {
        sec.classList.toggle('active', sec.id === 'profile');
      });
    }
    document.querySelectorAll('.rk-dock-btn[data-section], .rk-drawer-btn[data-section]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.section === 'profile');
    });
  }

  function injectProfileOverviewCard() {
    const modGrid = document.querySelector('.rk-cms-modules-grid');
    if (!modGrid || document.getElementById('ovProfileCard')) return;

    const card = document.createElement('div');
    card.id = 'ovProfileCard';
    card.className = 'rk-mod-card';
    card.style.cursor = 'pointer';
    card.innerHTML = `
      <div class="rk-mod-top">
        <div class="rk-mod-icon" style="background: linear-gradient(135deg, #00f3ff, #2563eb); box-shadow: 0 6px 18px rgba(0,243,255,0.3);">
          <i class="fas fa-id-card"></i>
        </div>
        <span class="rk-mod-badge" style="background:rgba(0,243,255,0.12); color:#00f3ff; border:1px solid rgba(0,243,255,0.3);">IDENTITY</span>
      </div>
      <div>
        <div class="rk-mod-value" id="ovProfileName">ROHIT KUMAR</div>
        <div class="rk-mod-title">Profile, Security &amp; Backup</div>
      </div>
      <div class="rk-mod-sub" id="ovProfileSub">assets/pdf/resume.pdf</div>
    `;
    card.addEventListener('click', openProfileSection);
    modGrid.prepend(card);
  }

  window.updateAdminProfilePreview = function (url) {
    const img = document.getElementById("adminProfilePhotoPreview");
    const clean = (url || "").trim();
    if (img) {
      img.src = clean || "assets/images/myphoto.jpg";
      img.onerror = () => { img.src = "assets/images/myphoto.jpg"; };
    }
    syncHeaderAvatar(clean);
    const dl = document.getElementById("adminPhotoDownloadLink");
    if (dl) {
      const finalUrl = clean || "assets/images/myphoto.jpg";
      dl.href = finalUrl;
      dl.setAttribute("download", finalUrl.split("/").pop().split("?")[0] || "profile-photo.jpg");
    }
  };

  window.updateAdminResumeLink = function (url) {
    const link = document.getElementById("adminResumeOpenLink");
    const dl = document.getElementById("adminResumeDownloadLink");
    const clean = (url || "").trim();
    if (link) {
      if (clean) {
        link.href = clean;
        link.style.display = "inline-flex";
      } else {
        link.style.display = "none";
      }
    }
    if (dl && clean) {
      dl.href = clean;
      dl.setAttribute("download", clean.split("/").pop().split("?")[0] || "resume.pdf");
      dl.style.display = "inline-flex";
    }
  };

  async function loadProfileSection() {
    injectProfileOverviewCard();
    bindHeaderProfileShortcut();
    try {
      const [profRes, authRes] = await Promise.all([
        fetch("api/portfolio.php?key=profile", { credentials: "same-origin" }),
        fetch("api/auth.php?action=check", { credentials: "same-origin" })
      ]);
      const data = await profRes.json();
      const authData = await authRes.json();

      if (authData?.user?.email) {
        const secEmailEl = document.getElementById("adminSecurityNewEmail");
        if (secEmailEl) secEmailEl.value = authData.user.email;
      }

      if (!data) return;
      const name = data.name || "ROHIT KUMAR";
      const photo = data.photo || "assets/images/myphoto.jpg";
      const resume = data.resume || "assets/pdf/resume.pdf";

      const nameEl = document.getElementById("adminProfileName");
      const photoEl = document.getElementById("adminProfilePhoto");
      const resumeEl = document.getElementById("adminProfileResume");
      if (nameEl) nameEl.value = name;
      if (photoEl) photoEl.value = photo;
      if (resumeEl) resumeEl.value = resume;

      const ovName = document.getElementById("ovProfileName");
      const ovSub = document.getElementById("ovProfileSub");
      if (ovName) ovName.textContent = name;
      if (ovSub) ovSub.textContent = resume;

      updateAdminProfilePreview(photo);
      updateAdminResumeLink(resume);
    } catch (e) {
      console.error("Failed to load profile:", e);
    }
  }

  window.handleProfileAssetUpload = async function (input, type) {
    const file = input.files && input.files[0];
    if (!file) return;
    const labelId = type === "photo" ? "profilePhotoUploadText" : "profileResumeUploadText";
    const labelEl = document.getElementById(labelId);
    const orig = labelEl ? labelEl.textContent : "Upload";
    if (labelEl) labelEl.textContent = "Uploading...";

    try {
      const fd = new FormData();
      fd.append("type", type);
      fd.append("file", file);
      const res = await fetch("api/upload-profile-asset.php", {
        method: "POST",
        body: fd,
        credentials: "same-origin"
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Upload failed");

      if (type === "photo") {
        const photoEl = document.getElementById("adminProfilePhoto");
        if (photoEl) photoEl.value = data.url;
        updateAdminProfilePreview(data.url);
        if (typeof showToast === "function") showToast("Profile photo uploaded!", "success");
      } else {
        const resumeEl = document.getElementById("adminProfileResume");
        if (resumeEl) resumeEl.value = data.url;
        updateAdminResumeLink(data.url);
        if (typeof showToast === "function") showToast("Resume uploaded!", "success");
      }
    } catch (err) {
      if (typeof showToast === "function") showToast(err.message || "Upload failed", "error");
      else alert(err.message || "Upload failed");
    } finally {
      if (labelEl) labelEl.textContent = orig;
      input.value = "";
    }
  };

  window.saveAdminProfile = async function () {
    const name = (document.getElementById("adminProfileName")?.value || "").trim() || "ROHIT KUMAR";
    const photo = (document.getElementById("adminProfilePhoto")?.value || "").trim() || "assets/images/myphoto.jpg";
    const resume = (document.getElementById("adminProfileResume")?.value || "").trim() || "assets/pdf/resume.pdf";

    try {
      const res = await fetch("api/portfolio.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          key: "profile",
          value: { name, photo, resume, updatedAt: Date.now() }
        })
      });
      const out = await res.json();
      if (!res.ok || !out.success) throw new Error(out.error || "Save failed");

      const ovName = document.getElementById("ovProfileName");
      const ovSub = document.getElementById("ovProfileSub");
      if (ovName) ovName.textContent = name;
      if (ovSub) ovSub.textContent = resume;
      syncHeaderAvatar(photo);

      setStatus("✅ Profile saved successfully!");
      if (typeof showToast === "function") showToast("Profile updated!", "success");
    } catch (err) {
      setStatus("❌ " + (err.message || "Failed to save profile"), true);
      if (typeof showToast === "function") showToast(err.message || "Failed to save profile", "error");
    }
  };

  window.saveAdminAccountSecurity = async function () {
    const currentPassword = document.getElementById("adminSecurityCurrentPass")?.value || "";
    const newEmail = (document.getElementById("adminSecurityNewEmail")?.value || "").trim();
    const newPassword = document.getElementById("adminSecurityNewPass")?.value || "";

    if (!currentPassword) {
      setAccountStatus("❌ Enter your current password first", true);
      return;
    }

    try {
      const res = await fetch("api/auth.php?action=update_account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ currentPassword, newEmail, newPassword })
      });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error(out.error || "Update failed");

      document.getElementById("adminSecurityCurrentPass").value = "";
      document.getElementById("adminSecurityNewPass").value = "";
      const headerEmail = document.getElementById("adminEmail");
      if (headerEmail && out.email) headerEmail.textContent = out.email;

      setAccountStatus("✅ Account credentials updated!");
      if (typeof showToast === "function") showToast("Admin credentials updated!", "success");
    } catch (err) {
      setAccountStatus("❌ " + (err.message || "Failed to update credentials"), true);
      if (typeof showToast === "function") showToast(err.message || "Failed to update credentials", "error");
    }
  };

  window.handleDatabaseJsonRestore = async function (input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const statusEl = document.getElementById("backupRestoreStatus");
    if (statusEl) statusEl.innerHTML = '<span class="status-indicator">Restoring backup...</span>';

    try {
      const fd = new FormData();
      fd.append("backup_file", file);
      const res = await fetch("api/backup.php?action=restore_json", {
        method: "POST",
        body: fd,
        credentials: "same-origin"
      });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error(out.error || "Restore failed");

      if (statusEl) {
        statusEl.innerHTML = `<span class="status-indicator success">✅ Restored ${out.sections} sections! Reloading...</span>`;
      }
      if (typeof showToast === "function") showToast("Database restored successfully!", "success");
      setTimeout(() => window.location.reload(), 1100);
    } catch (err) {
      if (statusEl) {
        statusEl.innerHTML = `<span class="status-indicator error">❌ ${err.message}</span>`;
      }
      if (typeof showToast === "function") showToast(err.message || "Restore failed", "error");
    } finally {
      input.value = "";
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener("DOMContentLoaded", loadProfileSection);
  } else {
    loadProfileSection();
  }
})();
