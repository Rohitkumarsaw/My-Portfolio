/* ====================================================
   🔥 DYNAMIC SOCIAL LINKS LOADER FROM FIREBASE (FINAL)
   ==================================================== */
(function () {
  const BRAND_ICONS = [
    'github', 'linkedin-in', 'linkedin', 'twitter', 'x-twitter',
    'instagram', 'whatsapp', 'telegram', 'telegram-plane',
    'youtube', 'facebook-f', 'facebook', 'discord', 'reddit',
    'dribbble', 'behance', 'medium', 'dev', 'codepen', 'stack-overflow'
  ];

  function getIconClass(iconInput) {
    const clean = String(iconInput || '').trim().toLowerCase();
    if (!clean) return 'fas fa-link';
    if (clean.startsWith('fab ') || clean.startsWith('fas ') || clean.startsWith('fa-solid') || clean.startsWith('fa-brands')) {
      return clean;
    }
    const iconName = clean.replace(/^fa-/, '');
    return BRAND_ICONS.includes(iconName) ? `fab fa-${iconName}` : `fas fa-${iconName}`;
  }

  function renderSocialLinks(socialsData) {
    const socialGrid = document.querySelector('#contact .social-grid') || document.querySelector('.social-grid');
    if (!socialGrid) return;

    const shareBtn = document.getElementById('portfolioShareBtn');
    const list = Array.isArray(socialsData) ? socialsData : Object.values(socialsData || {});
    const validLinks = list.filter(item => item && item.url && item.url.trim() !== '');

    if (validLinks.length === 0) return;

    // Purane <a> links hatao, par #portfolioShareBtn ko safe rakho
    socialGrid.querySelectorAll('a.social-link').forEach(a => a.remove());

    validLinks.forEach(item => {
      const a = document.createElement('a');
      a.href = item.url.trim();
      a.className = 'social-link social-lg';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.title = item.platform || 'Social Link';
      a.innerHTML = `<i class="${getIconClass(item.icon)}"></i>`;

      if (shareBtn && shareBtn.parentNode === socialGrid) {
        socialGrid.insertBefore(a, shareBtn);
      } else {
        socialGrid.appendChild(a);
      }
    });

    console.log('✅ Social links synced from Firebase:', validLinks.length);
  }

  function startSocialSync() {
    if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length > 0) {
      firebase.database().ref('portfolio/socials').on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) renderSocialLinks(data);
      });
    } else {
      setTimeout(startSocialSync, 250);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startSocialSync);
  } else {
    startSocialSync();
  }
})();