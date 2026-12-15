(function () {
  async function applyLiveProfile() {
    try {
      const res = await fetch("api/portfolio.php?key=profile");
      const data = await res.json();
      if (!data) return;

      if (data.name) {
        const loader = document.querySelector(".loader-logo");
        if (loader) {
          loader.textContent = data.name;
          loader.setAttribute("data-text", data.name);
        }
        document.querySelectorAll(".logo-text, #welcomeTitle, .hero-main-title, .rk-footer-title").forEach((el) => {
          el.textContent = data.name;
        });
      }

      if (data.photo) {
        document.querySelectorAll(".profile-image").forEach((img) => {
          img.src = data.photo;
          if (data.name) img.alt = data.name;
        });
      }

      if (data.resume) {
        document.querySelectorAll(".welcome-cv-btn, .cv-download-home, a[href*='resume.pdf']").forEach((a) => {
          a.href = data.resume;
        });
      }
    } catch (e) {
      console.error("Profile loader error:", e);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyLiveProfile);
  } else {
    applyLiveProfile();
  }
})();
