/* ====================================================
   PROJECTS PAGINATION & RESPONSIVE GRID FIX (SEPARATE FILE)
   Desktop: 3 cards ("1-3 of 10 Projects")
   Mobile (<= 768px): 1 card ("Project 1 of 10")
   ==================================================== */

(function () {
  let projectsList = [];
  let currentPage = 1;
  let wasMobile = window.innerWidth <= 768;
  let firebaseListenerAttached = false;

  // 1. Inject clean CSS overrides for grid & pagination (no inline !important hacks)
  const style = document.createElement('style');
  style.textContent = `
    #projectsGrid.cards-grid {
      display: grid !important;
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      gap: 30px !important;
      width: 100% !important;
    }
    #projectsGrid .project-card {
      width: 100% !important;
      display: flex !important;
      flex-direction: column !important;
    }
    @media (max-width: 768px) {
      #projectsGrid.cards-grid {
        grid-template-columns: 1fr !important;
        gap: 20px !important;
      }
    }
  `;
  document.head.appendChild(style);

  function isMobile() {
    return window.innerWidth <= 768;
  }

  function getLimit() {
    return isMobile() ? 1 : 3;
  }

  // 2. Render current page
  function renderProjects(page) {
    const grid = document.getElementById('projectsGrid');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    const pageInfo = document.getElementById('pageInfo');
    const pagination = document.getElementById('projectsPagination');

    if (!grid) return;

    const total = projectsList.length;

    if (total === 0) {
      grid.innerHTML = `<div class="glass-card project-placeholder full-width"><h3>No projects yet</h3></div>`;
      if (pagination) pagination.style.display = 'none';
      return;
    }

    const limit = getLimit();
    const totalPages = Math.ceil(total / limit);

    // Keep page valid
    currentPage = Math.max(1, Math.min(page, totalPages));

    const start = (currentPage - 1) * limit;
    const end = Math.min(start + limit, total);
    const visibleItems = projectsList.slice(start, end);

    grid.innerHTML = visibleItems.map((project) => `
      <div class="glass-card project-card">
        <div class="project-media">
          ${project.image && project.image.trim()
            ? `<img src="${project.image}" alt="${project.title || 'Project'}" class="project-image" loading="lazy">`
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

    // Update pagination controls
    if (pagination) {
      if (total <= limit) {
        pagination.style.display = 'none';
      } else {
        pagination.style.display = 'flex';

        if (pageInfo) {
          if (isMobile()) {
            // Mobile format: "Project 1 of 10"
            pageInfo.innerHTML = `Project <span class="highlight-num">${start + 1}</span> of ${total}`;
          } else {
            // Desktop format: "1-3 of 10 Projects"
            pageInfo.innerHTML = `<span class="highlight-num">${start + 1}-${end}</span> of ${total} Projects`;
          }
        }

        if (prevBtn) prevBtn.disabled = currentPage <= 1;
        if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
      }
    }
  }

  // 3. Setup Next/Prev arrows & safe resize listener
  function bindPaginationEvents() {
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    const projectsSection = document.getElementById('projects');

    if (prevBtn) {
      prevBtn.onclick = function (e) {
        e.preventDefault();
        if (currentPage > 1) {
          renderProjects(currentPage - 1);
          if (projectsSection) projectsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
    }

    if (nextBtn) {
      nextBtn.onclick = function (e) {
        e.preventDefault();
        const totalPages = Math.ceil(projectsList.length / getLimit());
        if (currentPage < totalPages) {
          renderProjects(currentPage + 1);
          if (projectsSection) projectsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
    }

    // Re-render ONLY when switching between Mobile and Desktop (prevents scroll reset on phone)
    window.addEventListener('resize', () => {
      const nowMobile = isMobile();
      if (nowMobile !== wasMobile) {
        const firstVisibleProjectIndex = (currentPage - 1) * (wasMobile ? 1 : 3);
        wasMobile = nowMobile;
        const targetPage = Math.floor(firstVisibleProjectIndex / getLimit()) + 1;
        if (projectsList.length > 0) renderProjects(targetPage);
      }
    });
  }

  // 4. Connect to existing Firebase instance safely
  function connectProjectsFirebase() {
    if (firebaseListenerAttached) return;

    if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length > 0) {
      firebaseListenerAttached = true;
      firebase.database().ref('portfolio/projects').on('value', (snapshot) => {
        const val = snapshot.val() || {};
        projectsList = Object.values(val);
        renderProjects(currentPage);
      });
    } else {
      setTimeout(connectProjectsFirebase, 300);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindPaginationEvents();
    connectProjectsFirebase();
  });
})();