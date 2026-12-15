// =====================================================
// 🔥 FINAL HYPER RAIN & CYBER HUD PORTFOLIO ENGINE (FIXED)
// =====================================================

/* =========================================
   1. FIREBASE CONFIGURATION & INITIALIZATION
   ========================================= */
const firebaseConfig = {
  apiKey: "AIzaSyAskGJm6tly4JLwGFOG7eDtGlJ9PbB0SN4",
  authDomain: "my-portfolio-edbf6.firebaseapp.com",
  databaseURL: "https://my-portfolio-edbf6-default-rtdb.firebaseio.com",
  projectId: "my-portfolio-edbf6",
  storageBucket: "my-portfolio-edbf6.firebasestorage.app",
  messagingSenderId: "271495346350",
  appId: "1:271495346350:web:5750f091f60a584680d53f"
};

let database = null;
if (typeof firebase !== 'undefined' && firebase.apps) {
  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    } else {
      firebase.app();
    }
    database = firebase.database();
  } catch (e) {
    console.warn('Firebase init skipped:', e);
  }
}

// GLOBALS
let firebaseDb = database;
let isPortfolioUnlocked = false;
let hamburger, mobileNav, modeToggle, devContent, clientContent;

// DB PATHS
const EDUCATIONDBPATH = 'portfolio/education';
const CERTIFICATIONSDBPATH = 'portfolio/certifications';

const DEFAULT_SHARE_OPTIONS = [
  { icon: 'whatsapp', label: 'WhatsApp', color: '#25D366', template: 'https://wa.me/?text={title}%0A%0A{url}' },
  { icon: 'telegram-plane', label: 'Telegram', color: '#0088cc', template: 'https://t.me/share/url?url={url}&text={title}' },
  { icon: 'twitter', label: 'Twitter', color: '#1DA1F2', template: 'https://twitter.com/intent/tweet?text={title} {url}' },
  { icon: 'facebook-f', label: 'Facebook', color: '#1877F2', template: 'https://www.facebook.com/sharer/sharer.php?u={url}' },
  { icon: 'linkedin-in', label: 'LinkedIn', color: '#0077B5', template: 'https://www.linkedin.com/sharing/share-offsite/?url={url}' },
  { icon: 'instagram', label: 'Instagram', color: '#E4405F', template: 'https://www.instagram.com/?url={url}' },
  { icon: 'github', label: 'GitHub', color: '#ffffff', template: '{url}' },
  { icon: 'reddit', label: 'Reddit', color: '#FF4500', template: 'https://reddit.com/submit?url={url}&title={title}' },
  { icon: 'discord', label: 'Discord', color: '#5865F2', template: 'https://discord.com/channels/@me?message={title} {url}' },
  { icon: 'envelope', label: 'Email', color: '#EA4335', template: 'mailto:?subject={title}&body={url}' },
  { icon: 'pinterest', label: 'Pinterest', color: '#E60023', template: 'https://pinterest.com/pin/create/button/?url={url}&description={title}' }
];

// 🔥 SMALL HELPERS
function escHTML(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escURL(str) {
  return escHTML(str);
}

function escJS(str) {
  return String(str == null ? '' : str).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

const FA_BRAND_ICONS = [
  'whatsapp','telegram-plane','telegram','twitter','x-twitter','facebook-f','facebook','linkedin-in','linkedin',
  'instagram','github','reddit','reddit-alien','discord','pinterest','youtube','tiktok','twitch','snapchat','tumblr',
  'vk','weibo','stack-overflow','dribbble','behance','flickr','medium','dev','codepen','git','git-alt','gitlab',
  'hacker-news','slack','mastodon','quora','google','google-plus-g','apple','windows','steam','playstation','xbox','line','etsy'
];

function faIcon(icon) {
  const ic = String(icon == null ? '' : icon).trim();
  if (!ic) return 'fa-solid fa-link';
  const name = ic
    .replace(/^fa[sb]?[rb]?\s+/i, '')
    .replace(/^fa-/, '')
    .trim();
  if (FA_BRAND_ICONS.includes(name)) return 'fab fa-' + name;
  return 'fas fa-' + name;
}

function hexToRgba(hex, alpha) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || ''));
  if (!m) return `rgba(255, 255, 255, ${alpha})`;
  return `rgba(${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${parseInt(m[3], 16)}, ${alpha})`;
}

function buildShareUrl(template, url, title) {
  return String(template || '')
    .replace(/\{url\}/g, encodeURIComponent(url))
    .replace(/\{title\}/g, encodeURIComponent(title));
}

window.openAdmin = function() {
  window.open('admin.html', '_blank');
};

// =====================================================
// 🔥 HYPER RAIN ANIMATION (DENSE FALLING STARS)
// =====================================================
function initHyperRain() {
  const oldCanvas = document.getElementById('particleCanvas');
  if (oldCanvas) oldCanvas.remove();

  const canvas = document.createElement('canvas');
  canvas.id = 'particleCanvas';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');

  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.zIndex = '-1';
  canvas.style.pointerEvents = 'none';
  canvas.style.background = 'radial-gradient(circle at center, #0f172a 0%, #020617 100%)';

  let w = window.innerWidth;
  let h = window.innerHeight;
  canvas.width = w;
  canvas.height = h;

  const stars = [];
  const STAR_COUNT = w < 768 ? 350 : 800;

  class Star {
    constructor() {
      this.reset(true);
    }

    reset(initial) {
      this.x = Math.random() * w;
      this.y = initial ? Math.random() * h : -10;
      this.z = Math.random();
      this.size = Math.random() * 1.5 + (this.z * 1.5);
      this.speed = (Math.random() * 0.5 + 1.0) * (this.z + 0.5);
      this.opacity = 0.3 + (this.z * 0.7);
      this.twinkleDir = Math.random() > 0.5 ? 0.02 : -0.02;
    }

    update() {
      this.y += this.speed;

      if (this.z > 0.5) {
        this.opacity += this.twinkleDir;
        if (this.opacity > 1 || this.opacity < 0.4) {
          this.twinkleDir = -this.twinkleDir;
        }
      }

      if (this.y > h) this.reset(false);
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 243, 255, ${this.opacity})`;

      if (this.z > 0.7) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(0, 243, 255, 0.5)';
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.fill();
    }
  }

  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push(new Star());
  }

  function animate() {
    ctx.clearRect(0, 0, w, h);
    stars.forEach(star => {
      star.update();
      star.draw();
    });
    requestAnimationFrame(animate);
  }

  animate();

  window.addEventListener('resize', () => {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
  });
}

window.initStarfield = function() {
  initHyperRain();
};

// =====================================================
// 🔥 MAINTENANCE MODE
// =====================================================
function initMaintenance() {
  if (typeof firebase === 'undefined' || !firebaseDb) return;

  const closeBtn = document.getElementById('maintPopupClose');
  if (closeBtn) {
    closeBtn.onclick = () => {
      const pp = document.getElementById('maintPopup');
      if (pp) pp.style.display = 'none';
    };
  }

  const syncBannerOffset = () => {
    const bn = document.getElementById('maintBanner');
    if (!bn || bn.style.display === 'none' || !document.body.classList.contains('maint-banner-active')) return;
    const header = document.querySelector('.header-container');
    const headerH = (header && header.offsetHeight) ? header.offsetHeight : 64;
    const bannerH = bn.offsetHeight || 44;
    document.body.style.setProperty('--maint-banner-h', bannerH + 'px');
    document.body.style.setProperty('--maint-header-h', headerH + 'px');
  };

  window.addEventListener('resize', syncBannerOffset);

  firebaseDb.ref('portfolio/maintenance').on('value', (snapshot) => {
    const data = snapshot.val() || {};
    const enabled = !!data.enabled;
    const mode = data.mode || 'fullscreen';
    const title = data.title || 'Under Maintenance';
    const message = data.message || 'We are working hard to make things even better. Please check back soon!';

    const fs = document.getElementById('maintFullscreen');
    const bn = document.getElementById('maintBanner');
    const pp = document.getElementById('maintPopup');
    if (fs) fs.style.display = 'none';
    if (bn) bn.style.display = 'none';
    if (pp) pp.style.display = 'none';
    document.body.style.overflow = '';
    document.body.classList.remove('maint-banner-active');
    document.body.style.removeProperty('--maint-banner-h');
    document.body.style.removeProperty('--maint-header-h');

    const fsTitle = document.getElementById('maintFsTitle');
    const fsMsg = document.getElementById('maintFsMsg');
    if (fsTitle) fsTitle.textContent = title;
    if (fsMsg) fsMsg.textContent = message;

    const bnMsg = document.getElementById('maintBannerMsg');
    if (bnMsg) bnMsg.textContent = message ? title + ' — ' + message : title;

    const ppTitle = document.getElementById('maintPopupTitle');
    const ppMsg = document.getElementById('maintPopupMsg');
    if (ppTitle) ppTitle.textContent = title;
    if (ppMsg) ppMsg.textContent = message;

    if (!enabled) return;

    if (mode === 'fullscreen' && fs) {
      fs.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    } else if (mode === 'banner' && bn) {
      bn.style.display = 'flex';
      document.body.classList.add('maint-banner-active');
      requestAnimationFrame(syncBannerOffset);
    } else if (mode === 'popup' && pp) {
      pp.style.display = 'flex';
    }
  });
}

// =====================================================
// 🔥 EDUCATION & CERTIFICATIONS LOADER
// =====================================================
function loadEducationCertificationsData() {
  if (!firebaseDb) return;

  firebaseDb.ref(EDUCATIONDBPATH).on('value', (snapshot) => {
    const educationData = snapshot.val() || [];
    const educationList = document.getElementById('educationList');
    if (!educationList) return;

    educationList.innerHTML = '';

    if (!educationData.length) {
      educationList.innerHTML = `
        <li class="empty-state">
          <i class="fas fa-graduation-cap edu-icon"></i>
          No education added yet.
          <strong>Add from Admin Panel!</strong>
        </li>
      `;
      return;
    }

    educationData.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'education-item';

      const title = item.title || 'Education';
      const institution = item.institution || '';
      const year = item.year || '';

      li.innerHTML = `
        <i class="fas fa-${item.icon || 'graduation-cap'} edu-icon"></i>
        <div class="edu-content">
          <span class="edu-title">${title}</span>
          ${institution ? `<span class="edu-institution">${institution}</span>` : ''}
          ${year ? `<span class="edu-year">${year}</span>` : ''}
        </div>
      `;

      educationList.appendChild(li);
    });
  });

  firebaseDb.ref(CERTIFICATIONSDBPATH).on('value', (snapshot) => {
    const certData = snapshot.val() || [];
    const certList = document.getElementById('certificationsList');
    if (!certList) return;

    certList.innerHTML = '';

    if (!certData.length) {
      certList.innerHTML = `
        <span class="tech-pill gray full-width">
          No certifications added yet. Add from Admin Panel!
        </span>
      `;
      return;
    }

    certData.forEach((item) => {
      const span = document.createElement('span');

      const color = (item.color || 'cyan').toLowerCase().trim();
      const allowedColors = ['cyan', 'green', 'orange', 'purple', 'blue', 'pink', 'gray'];
      const safeColor = allowedColors.includes(color) ? color : 'cyan';

      span.className = `tech-pill ${safeColor}`;

      const title = item.title || 'Certification';
      const year = item.year ? String(item.year).trim() : '';
      const description = item.description || '';
      const iconClass = item.icon ? `fas ${item.icon}` : 'fas fa-certificate';

      span.innerHTML = `
        ${item.icon ? `<i class="${iconClass}"></i>` : ''}
        <span class="cert-main-text">
          <span class="cert-title">${title}</span>
          ${year ? `<small class="cert-year">${year}</small>` : ''}
        </span>
        ${description ? `<span class="cert-desc">${description}</span>` : ''}
      `;

      if (description) span.title = description;
      certList.appendChild(span);
    });
  });
}

// =====================================================
// 🔥 PORTFOLIO DATA LOADER
// =====================================================
function loadPortfolioData() {
  if (typeof firebase === 'undefined' || !firebaseDb) return;

  loadEducationCertificationsData();

  // ---- STATS ----
  firebaseDb.ref('portfolio/stats').on('value', (snapshot) => {
    const stats = snapshot.val() || {};
    const projectsLive = stats.projectsLive || 0;
    const yearsExp = stats.yearsExp || 0;
    const successRate = stats.successRate || 0;

    const statSelectors = [
      { container: '#welcomeStats', classPrefix: 'stat-card' },
      { container: '#homeMetrics', classPrefix: 'metric-item' }
    ];

    const statItems = [
      { value: projectsLive, suffix: '', label: 'Projects Live', icon: 'fa-rocket' },
      { value: yearsExp, suffix: '', label: 'Years Experience', icon: 'fa-award' },
      { value: successRate, suffix: '%', label: 'Success Rate', icon: 'fa-bullseye' }
    ];

    statSelectors.forEach(({ container, classPrefix }) => {
      const containerEl = document.querySelector(container);
      if (containerEl) {
        containerEl.innerHTML = statItems.map(item => `
          <div class="${classPrefix}">
            ${container === '#welcomeStats' ? `<i class="fas ${item.icon} stat-icon"></i>` : ''}
            <span class="stat-number metric-value">${item.value}${item.suffix}</span>
            <span class="stat-label metric-label">${item.label}</span>
          </div>
        `).join('');
      }
    });
  });

  // ---- ABOUT ----
  firebaseDb.ref('portfolio/about').on('value', (snapshot) => {
    const about = snapshot.val() || {};
    const aboutText = about.text || 'Full-Stack Web Developer from Bihar, India. Building production-ready web applications.';
    const techStack = Array.isArray(about.techStack) ? about.techStack : [];

    ['aboutSubtitle', 'aboutMainText', 'heroDescription'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = aboutText;
    });

    ['heroTechStack', 'aboutTechTags'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.innerHTML = techStack.length > 0
          ? techStack.map(tag => `<span class="tech-tag">${tag}</span>`).join('')
          : `<span class="tech-tag">HTML, CSS, JavaScript, Firebase</span>`;
      }
    });

    const bulletsEl = document.getElementById('aboutBullets');
    if (bulletsEl && techStack.length > 0) {
      bulletsEl.innerHTML = techStack.slice(0, 6)
        .map(tag => `<li><i class="fas fa-check-circle"></i> ${tag}</li>`)
        .join('') +
        (techStack.length > 6 ? '<li><i class="fas fa-ellipsis-h"></i> more</li>' : '');
    }
  });

  // ---- SERVICES ----
  firebaseDb.ref('portfolio/services').on('value', (snapshot) => {
    const services = snapshot.val() || {};
    const count = Object.keys(services).length;

    const servicesGrid1 = document.getElementById('servicesGrid');
    if (servicesGrid1) {
      if (count > 0) {
        servicesGrid1.innerHTML = Object.values(services)
          .map((service, index) => `
            <div class="glass-card service-card" data-aos="fade-up" data-aos-delay="${index * 100}">
              <i class="${service.icon || ''} fas fa-cogs service-icon"></i>
              <h3 class="service-title">${service.title} Service</h3>
              <p class="service-description">${service.description} Service description</p>
            </div>
          `).join('');
      } else {
        servicesGrid1.innerHTML = `
          <div class="glass-card service-placeholder full-width">
            <i class="fas fa-plus-circle"></i>
            <h3>No services yet</h3>
            <p><strong>Add from Admin Panel</strong></p>
          </div>
        `;
      }
    }
  });
}

// =====================================================
// 🔥 PROJECTS PAGINATION - FIXED (DESKTOP: 3 | MOBILE: 1)
// =====================================================
let finalProjectsData = [];
let finalCurrentPage = 1;
let lastIsMobileView = window.innerWidth <= 768;

function getFinalLimit() {
  return window.innerWidth <= 768 ? 1 : 3;
}

function renderFinalProjects(page) {
  const grid = document.getElementById('projectsGrid');
  const prev = document.getElementById('prevPageBtn');
  const next = document.getElementById('nextPageBtn');
  const info = document.getElementById('pageInfo');
  const pagination = document.getElementById('projectsPagination');

  if (!grid) return;

  const isMobile = window.innerWidth <= 768;

  if (isMobile) {
    grid.style.setProperty('display', 'flex', 'important');
    grid.style.setProperty('flex-direction', 'column', 'important');
    grid.style.setProperty('align-items', 'center', 'important');
    grid.style.setProperty('gap', '20px', 'important');
    grid.style.setProperty('width', '100%', 'important');
  } else {
    grid.style.setProperty('display', 'grid', 'important');
    grid.style.setProperty('grid-template-columns', 'repeat(3, minmax(0, 1fr))', 'important');
    grid.style.setProperty('gap', '30px', 'important');
    grid.style.setProperty('width', '100%', 'important');
  }

  const limit = getFinalLimit();

  if (finalProjectsData.length === 0) {
    grid.innerHTML = `<div class="glass-card project-placeholder full-width"><h3>No projects yet</h3></div>`;
    if (pagination) pagination.style.display = 'none';
    return;
  }

  const totalPages = Math.ceil(finalProjectsData.length / limit);
  if (page > totalPages) page = totalPages;
  if (page < 1) page = 1;
  finalCurrentPage = page;

  const start = (page - 1) * limit;
  const end = Math.min(start + limit, finalProjectsData.length);
  const itemsToShow = finalProjectsData.slice(start, end);

  grid.innerHTML = itemsToShow.map((project) => `
    <div class="glass-card project-card" style="width: 100% !important; max-width: 100% !important; opacity: 1 !important; transform: none !important; display: flex !important; flex-direction: column !important;">
      <div class="project-media">
        ${project.image && project.image.trim()
          ? `<img src="${project.image}" alt="${project.title || 'Project'}" class="project-image" loading="lazy" style="width: 100% !important; height: 100% !important; object-fit: cover !important;">`
          : ''
        }
        ${project.icon ? `<i class="${project.icon} project-media-icon"></i>` : ''}
      </div>
      <div class="project-content">
        <h3 class="project-title">${project.title || 'Untitled'} Project</h3>
        ${project.desc ? `<p class="project-desc">${project.desc}</p>` : ''}
        <div class="project-tags">
          ${Array.isArray(project.tags) && project.tags.length > 0
            ? project.tags.slice(0, 4).map(tag => `<span class="tech-tag">${tag}</span>`).join('')
            : `<span class="tech-tag">Web App</span>`
          }
        </div>
        <a href="${project.url || '#'}" class="project-link" target="_blank" rel="noopener noreferrer">
          ${project.url ? 'View Live Demo' : 'URL Coming Soon'}
          <i class="fas fa-external-link-alt"></i>
        </a>
      </div>
    </div>
  `).join('');

  if (pagination) {
    if (finalProjectsData.length <= limit) {
      pagination.style.display = 'none';
    } else {
      pagination.style.display = 'flex';

      if (info) {
        if (isMobile) {
          info.innerHTML = `Project <span class="highlight-num">${start + 1}</span> of ${finalProjectsData.length}`;
        } else {
          info.innerHTML = `<span class="highlight-num">${start + 1}-${end}</span> of ${finalProjectsData.length} Projects`;
        }
      }

      if (prev) prev.disabled = (finalCurrentPage <= 1);
      if (next) next.disabled = (finalCurrentPage >= totalPages);
    }
  }
}

function initProjectPaginationButtons() {
  const prev = document.getElementById('prevPageBtn');
  const next = document.getElementById('nextPageBtn');
  const projectsSec = document.getElementById('projects');

  if (prev) {
    prev.onclick = function (e) {
      e.preventDefault();
      if (finalCurrentPage > 1) {
        renderFinalProjects(finalCurrentPage - 1);
        if (projectsSec) projectsSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
  }

  if (next) {
    next.onclick = function (e) {
      e.preventDefault();
      const limit = getFinalLimit();
      const totalPages = Math.ceil(finalProjectsData.length / limit);
      if (finalCurrentPage < totalPages) {
        renderFinalProjects(finalCurrentPage + 1);
        if (projectsSec) projectsSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
  }
}

window.addEventListener('resize', () => {
  const currentIsMobile = window.innerWidth <= 768;
  if (currentIsMobile !== lastIsMobileView) {
    const firstItemIndex = (finalCurrentPage - 1) * (lastIsMobileView ? 1 : 3);
    lastIsMobileView = currentIsMobile;
    const newPage = Math.floor(firstItemIndex / getFinalLimit()) + 1;
    if (finalProjectsData.length > 0) {
      renderFinalProjects(newPage);
    }
  }
});

let fbCheckTimer = setInterval(() => {
  if (typeof firebaseDb !== 'undefined' && firebaseDb) {
    clearInterval(fbCheckTimer);

    firebaseDb.ref('portfolio/projects').on('value', (snapshot) => {
      const projects = snapshot.val() || {};
      finalProjectsData = Object.values(projects);
      renderFinalProjects(finalCurrentPage);
    });
  }
}, 500);

// =====================================================
// 🔥 SHARE FUNCTIONS
// =====================================================
function showShareToast(message) {
  document.querySelectorAll('.share-toast').forEach(toast => toast.remove());

  const toast = document.createElement('div');
  toast.className = 'share-toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; top: 20px; right: 20px;
    background: linear-gradient(135deg, #00f3ff, #667eea);
    color: white; padding: 16px 24px; border-radius: 50px;
    font-weight: 600; font-size: 15px; z-index: 99999;
    backdrop-filter: blur(20px); box-shadow: 0 12px 40px rgba(0,243,255,0.4);
    transform: translateX(400px); opacity: 0;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); font-family: inherit;
  `;

  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.transform = 'translateX(0)';
    toast.style.opacity = '1';
  });

  setTimeout(() => {
    toast.style.transform = 'translateX(400px)';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

async function copyToClipboard(text) {
  if (navigator.clipboard) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      successful ? resolve() : reject();
    } catch (err) {
      document.body.removeChild(textArea);
      reject(err);
    }
  });
}

function showShareModal(url, title) {
  document.querySelectorAll('.share-modal-overlay').forEach(el => el.remove());

  const overlay = document.createElement('div');
  overlay.className = 'share-modal-overlay';
  overlay.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
    background: rgba(0, 0, 0, 0.8); z-index: 99999;
    display: flex; align-items: center; justify-content: center;
    opacity: 0; transition: opacity 0.3s ease;
    backdrop-filter: blur(8px);
  `;

  const gridItems = DEFAULT_SHARE_OPTIONS
    .filter((s) => s.enabled !== false)
    .map((s) => {
      const href = buildShareUrl(s.template, url, title);
      const color = s.color || '#00f3ff';
      const icon = faIcon(s.icon);
      const label = escHTML(s.label || 'Share');
      return `
        <a href="${escURL(href)}" target="_blank" rel="noopener noreferrer" style="
          display: flex; flex-direction: column; align-items: center; gap: 8px;
          color: ${color}; text-decoration: none; padding: 14px 6px; border-radius: 16px;
          transition: all 0.3s ease; background: rgba(255,255,255,0.06); border: 2px solid transparent;
        " onmouseover="this.style.transform='scale(1.08)'; this.style.background='${hexToRgba(color, 0.18)}'; this.style.borderColor='${hexToRgba(color, 0.4)}'"
           onmouseout="this.style.transform='scale(1)'; this.style.background='rgba(255,255,255,0.06)'; this.style.borderColor='transparent'">
          <span style="
            width: 48px; height: 48px; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            font-size: 22px; color: ${color};
            background: ${hexToRgba(color, 0.15)};
            border: 2px solid ${hexToRgba(color, 0.45)};
            transition: all 0.3s ease;
          "><i class="${icon}"></i></span>
          <span style="font-size: 11px; font-weight: 600; color: #cbd5e1;">${label}</span>
        </a>
      `;
    }).join('');

  overlay.innerHTML = `
    <div style="
      background: rgba(15, 25, 50, 0.98); backdrop-filter: blur(25px);
      border-radius: 24px; padding: 32px; max-width: 520px; width: 92%;
      max-height: 90vh; text-align: center; border: 1px solid rgba(0, 243, 255, 0.3);
      box-shadow: 0 25px 80px rgba(0, 243, 255, 0.2); position: relative;
      overflow-y: auto;
    ">
      <button onclick="this.parentElement.parentElement.remove()" style="
        position: absolute; top: 16px; right: 16px; background: none; border: none;
        color: #aaa; font-size: 24px; cursor: pointer; width: 40px; height: 40px;
        border-radius: 50%; display: flex; align-items: center; justify-content: center;
        transition: all 0.3s ease;
      " onmouseover="this.style.background='rgba(255,255,255,0.1)'; this.style.color='#fff'"
         onmouseout="this.style.background='transparent'; this.style.color='#aaa'">&times;</button>

      <h3 style="color: #00f3ff; margin: 0 0 24px 0; font-size: 24px; font-weight: 700;">
        Share Portfolio
      </h3>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(76px, 1fr)); gap: 12px; margin-bottom: 24px;">
        ${gridItems}
        <button onclick="copyToClipboard('${escJS(url)}').then(() => { this.style.background='rgba(0,243,255,0.4)'; setTimeout(() => this.style.background='rgba(0,243,255,0.1)', 800); showShareToast('Link copied! 🎉'); })" style="
          display: flex; flex-direction: column; align-items: center; gap: 8px;
          padding: 14px 6px; border-radius: 16px; transition: all 0.3s ease;
          background: rgba(0,243,255,0.1); border: none; cursor: pointer; border: 2px solid transparent;
        " onmouseover="this.style.transform='scale(1.08)'; this.style.background='rgba(0,243,255,0.25)'; this.style.borderColor='rgba(0,243,255,0.4)'"
           onmouseout="this.style.transform='scale(1)'; this.style.background='rgba(0,243,255,0.1)'; this.style.borderColor='transparent'">
          <span style="
            width: 48px; height: 48px; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            font-size: 22px; color: #00f3ff;
            background: rgba(0,243,255,0.15); border: 2px solid rgba(0,243,255,0.45);
            transition: all 0.3s ease;
          "><i class="fas fa-copy"></i></span>
          <span style="font-size: 11px; font-weight: 600; color: #cbd5e1;">Copy</span>
        </button>
      </div>

      <div style="background: rgba(0,243,255,0.08); padding: 16px; border-radius: 16px; border: 2px solid rgba(0,243,255,0.2); margin-top: 8px;">
        <div style="font-size: 13px; color: #00f3ff; margin-bottom: 12px; font-weight: 600; line-height: 1.3;">
          Your Portfolio Link
        </div>

        <div style="display: flex; gap: 8px; align-items: stretch; width: 100%; height: 42px;">
          <input id="shareUrlInput" readonly value="${escURL(url)}" style="
            flex: 1; min-width: 0; padding: 0 12px; border: none; border-radius: 10px;
            background: rgba(255,255,255,0.08); color: #fff; font-family: monospace;
            font-size: 12px; text-align: center; backdrop-filter: blur(10px);
            outline: none; height: 100%; box-sizing: border-box;
          ">
          <button onclick="copyToClipboard('${escJS(url)}').then(() => showShareToast('Copied!'))" style="
            padding: 0 20px; background: linear-gradient(135deg, #00f3ff, #667eea);
            color: white; border: none; border-radius: 10px; font-weight: 600;
            cursor: pointer; font-size: 12px; transition: all 0.3s ease;
            height: 100%; box-sizing: border-box; white-space: nowrap;
            flex-shrink: 0; display: flex; align-items: center; justify-content: center;
          " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
            Copy
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.style.opacity = '1');

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });

  setTimeout(() => {
    const input = overlay.querySelector('#shareUrlInput');
    if (input) input.select();
  }, 200);
}

function initSocialShare() {
  const shareBtn = document.getElementById('portfolioShareBtn');
  if (!shareBtn) return;

  shareBtn.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const currentUrl = window.location.href;
    const portfolioTitle = document.title || 'Rohit Kumar - Full Stack Portfolio';
    showShareModal(currentUrl, portfolioTitle);
  };
}

// =====================================================
// 🔥 NEXT-LEVEL 3D CYBER HUD LOADING SCREEN & WELCOME GATEWAY
// =====================================================
function initLoadingScreen() {
  const loader = document.getElementById('loader');
  const welcomeSection = document.getElementById('welcome');

  if (!loader || !welcomeSection) return;
  if (loader.dataset.loaderBound) return;
  loader.dataset.loaderBound = '1';

  const logo = loader.querySelector('.loader-logo');
  if (logo) {
    const text = logo.textContent.trim();
    logo.innerHTML = '';
    text.split('').forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'loader-logo-char' + (ch === ' ' ? ' is-space' : '');
      s.textContent = ch === ' ' ? '\u00A0' : ch;
      s.style.animationDelay = (0.1 + i * 0.045) + 's';
      logo.appendChild(s);
    });
  }

  const ring = document.getElementById('loaderRing');
  const percentEl = document.getElementById('loaderPercent');
  const barFill = document.getElementById('loaderBarFill');
  const bootLog = document.getElementById('loaderBootLog');

  const DURATION = 2400;
  const tickStart = performance.now();

  function getBootStage(pct) {
    if (pct < 28) return 'INITIALIZING CORE...';
    if (pct < 58) return 'SYNCING FIREBASE DB...';
    if (pct < 88) return 'LOADING UI MODULES...';
    return 'SYSTEM READY';
  }

  function tick(now) {
    const p = Math.min((now - tickStart) / DURATION, 1);
    const pct = Math.round(p * 100);
    const deg = Math.round(p * 360);

    if (ring) ring.style.setProperty('--p', deg + 'deg');
    if (percentEl) percentEl.textContent = pct + '%';
    if (barFill) barFill.style.width = pct + '%';
    if (bootLog) bootLog.textContent = getBootStage(pct);

    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  const MINTIME = 2800;
  const start = Date.now();
  let exited = false;

  function showWelcome() {
    if (exited) return;
    exited = true;

    loader.classList.add('loader-exit');
    document.body.style.overflow = 'auto';
    if (typeof window.startWelcomeTyping === 'function') window.startWelcomeTyping();

    setTimeout(() => {
      if (loader.parentNode) loader.parentNode.removeChild(loader);
      document.body.classList.add('welcome-active');
      welcomeSection.style.display = 'flex';
      welcomeSection.style.opacity = '1';
      welcomeSection.style.transform = 'scale(1)';
    }, 750);
  }

  const remaining = Math.max(MINTIME - (Date.now() - start), 0);
  setTimeout(showWelcome, remaining);
}

// =====================================================
// 🔥 UNLOCK PORTFOLIO (ENTER PORTFOLIO BUTTON)
// =====================================================
function unlockPortfolioNow(e) {
  if (e && e.cancelable) e.preventDefault();
  if (isPortfolioUnlocked) return;
  isPortfolioUnlocked = true;

  const welcomeSection = document.getElementById('welcome');
  if (welcomeSection) {
    welcomeSection.style.opacity = '0';
    welcomeSection.style.transform = 'scale(0.95)';
    setTimeout(() => {
      welcomeSection.style.display = 'none';
      document.body.classList.remove('welcome-active', 'portfolio-locked');
      document.body.style.overflow = 'auto';
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 350);
  } else {
    document.body.classList.remove('welcome-active', 'portfolio-locked');
    document.body.style.overflow = 'auto';
  }

  ['main', 'footer'].forEach(id => {
    const el = document.getElementById(id) || document.querySelector(id);
    if (el) {
      el.style.opacity = '1';
      el.style.visibility = 'visible';
    }
  });
}

function initEnterPortfolio() {
  const enterBtn = document.querySelector('.enter-portfolio-btn');
  if (enterBtn) {
    enterBtn.style.position = 'relative';
    enterBtn.style.zIndex = '50';
    enterBtn.style.pointerEvents = 'auto';
    enterBtn.style.cursor = 'pointer';
    enterBtn.onclick = unlockPortfolioNow;
  }

  // Fallback delegated listener in case button re-renders
  document.addEventListener('click', (e) => {
    if (e.target.closest('.enter-portfolio-btn')) {
      unlockPortfolioNow(e);
    }
  });

  // PC Keyboard Enter Shortcut on Welcome Screen
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !isPortfolioUnlocked && !document.getElementById('loader')) {
      unlockPortfolioNow(e);
    }
  });
}

function initWelcomePremium() {
  const title = document.getElementById('welcomeTitle');
  if (title) {
    const text = title.textContent.trim();
    title.innerHTML = '';
    text.split('').forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'title-char' + (ch === ' ' ? ' is-space' : '');
      s.textContent = ch === ' ' ? '\u00A0' : ch;
      s.style.animationDelay = (0.15 + i * 0.045) + 's';
      title.appendChild(s);
    });
  }

  window.startWelcomeTyping = function() {
    const el = document.getElementById('welcomeTyping');
    if (!el || el.dataset.done) return;
    el.dataset.done = '1';

    const roles = [
      'FULL-STACK WEB DEVELOPER',
      'AI & ML DEVELOPER',
      'UI/UX SYSTEM ARCHITECT'
    ];
    let roleIdx = 0;

    function typeRole() {
      const text = roles[roleIdx];
      let i = 0;
      const t = setInterval(() => {
        i++;
        el.textContent = text.slice(0, i);
        if (i >= text.length) {
          clearInterval(t);
          setTimeout(() => {
            const d = setInterval(() => {
              i--;
              el.textContent = text.slice(0, i);
              if (i <= 0) {
                clearInterval(d);
                roleIdx = (roleIdx + 1) % roles.length;
                setTimeout(typeRole, 320);
              }
            }, 22);
          }, 1500);
        }
      }, 40);
    }

    setTimeout(typeRole, 250);
  };
}

// =====================================================
// 🔥 NAVIGATION, MODE TOGGLE & UI INTERACTIONS
// =====================================================
function initPortfolio() {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 1000,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
      disable: window.innerWidth < 768
    });
  }

  // Smooth scroll for all internal section links (excluding Enter Portfolio button)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    if (link.classList.contains('enter-portfolio-btn')) return;

    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const targetId = href.substring(1);
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
      e.preventDefault();
      if (!isPortfolioUnlocked) {
        unlockPortfolioNow();
      }
      setTimeout(() => {
        const offset = window.innerWidth <= 768 ? 68 : 80;
        const y = targetSection.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }, isPortfolioUnlocked ? 0 : 380);
    }
  });

  // DEV MODE / CLIENT MODE Toggle (Delegated so it always works)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.mode-btn');
    if (!btn) return;

    const toggleWrap = document.getElementById('modeToggle');
    const devEl = document.querySelector('.dev-content');
    const clientEl = document.querySelector('.client-content');
    if (!toggleWrap || !devEl || !clientEl) return;

    const mode = btn.dataset.mode;
    toggleWrap.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (mode === 'dev') {
      devEl.style.display = 'block';
      clientEl.style.display = 'none';
    } else {
      devEl.style.display = 'none';
      clientEl.style.display = 'block';
    }
  });
}

function initBackToTop() {
  if (document.querySelector('.back-to-top')) return;
  const btn = document.createElement('button');
  btn.innerHTML = '↑';
  btn.className = 'back-to-top';
  btn.style.cssText = `
    position: fixed; bottom: 84px; right: 20px; width: 44px; height: 44px;
    border-radius: 50%; background: linear-gradient(135deg, #00f3ff, #bc13fe);
    color: #020617; border: none; font-size: 18px; font-weight: 900;
    cursor: pointer; opacity: 0; visibility: hidden;
    z-index: 99980; transition: all 0.3s ease;
    box-shadow: 0 8px 25px rgba(0,243,255,0.35);
  `;

  btn.onclick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 600 && isPortfolioUnlocked) {
      btn.style.opacity = '1';
      btn.style.visibility = 'visible';
    } else {
      btn.style.opacity = '0';
      btn.style.visibility = 'hidden';
    }
  }, { passive: true });

  document.body.appendChild(btn);
}

/* ====================================================
   🔥 3D HOLOGRAPHIC PROFILE TILT INTERACTION
   ==================================================== */
function initProfile3DTilt() {
  const card = document.querySelector('.profile-image-container');
  if (!card || card.dataset.tiltBound) return;
  card.dataset.tiltBound = '1';

  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;

    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    card.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`);
    card.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`);
    card.style.setProperty('--gx', `${glareX.toFixed(1)}%`);
    card.style.setProperty('--gy', `${glareY.toFixed(1)}%`);
  });

  card.addEventListener('mouseleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
    card.style.setProperty('--gx', '50%');
    card.style.setProperty('--gy', '50%');
  });
}

// ===== LIVE DATETIME CLOCK =====
function updateLiveDateTime() {
  const now = new Date();
  const options = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata'
  };

  const datetimeStr = now.toLocaleDateString('en-IN', options).replace(',', ' | ');
  const el = document.getElementById('live-datetime');
  if (el) el.textContent = datetimeStr;
}

function initClock() {
  updateLiveDateTime();
  setInterval(updateLiveDateTime, 1000);
}

// =====================================================
// 🔥 MASTER INIT
// =====================================================
function bootstrapPortfolio() {
  initHyperRain();

  function initFirebase() {
    if (typeof firebase !== 'undefined') {
      try {
        if (!firebase.apps.length) {
          firebase.initializeApp(firebaseConfig);
        }
      } catch (e) {}
      firebaseDb = firebase.database();
      loadPortfolioData();
      initMaintenance();
    } else {
      setTimeout(initFirebase, 200);
    }
  }

  initFirebase();
  initProjectPaginationButtons();
  initEnterPortfolio();
  initPortfolio();
  initBackToTop();
  initSocialShare();
  initLoadingScreen();
  initWelcomePremium();
  initProfile3DTilt();
  initClock();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapPortfolio);
} else {
  bootstrapPortfolio();
}