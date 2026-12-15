/* ====================================================
   SERVICES PAGINATION & RESPONSIVE GRID (SEPARATE FILE)
   Desktop: 3 cards ("1-3 of X Services")
   Mobile (<= 768px): 1 card ("Service 1 of X")
   ==================================================== */

(function () {
  let allServicesData = [];
  let currentServicePage = 1;
  let lastIsMobileService = window.innerWidth <= 768;
  let serviceFirebaseAttached = false;

  // Responsive grid CSS
  const style = document.createElement('style');
  style.textContent = `
    #servicesGrid.cards-grid {
      display: grid !important;
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      gap: 30px !important;
      width: 100% !important;
    }
    #servicesGrid .service-card {
      width: 100% !important;
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
    }
    @media (max-width: 768px) {
      #servicesGrid.cards-grid {
        grid-template-columns: 1fr !important;
        gap: 20px !important;
      }
    }
  `;
  document.head.appendChild(style);

  function isMobileView() {
    return window.innerWidth <= 768;
  }

  function getServiceLimit() {
    return isMobileView() ? 1 : 3;
  }

  function renderServicesPage(page) {
    const grid = document.getElementById('servicesGrid');
    const prevBtn = document.getElementById('prevServiceBtn');
    const nextBtn = document.getElementById('nextServiceBtn');
    const pageInfo = document.getElementById('servicePageInfo');
    const pagination = document.getElementById('servicesPagination');

    if (!grid) return;

    const total = allServicesData.length;

    if (total === 0) {
      grid.innerHTML = `
        <div class="glass-card service-placeholder full-width">
          <i class="fas fa-plus-circle"></i>
          <h3>No services yet</h3>
          <p><strong>Add from Admin Panel</strong></p>
        </div>
      `;
      if (pagination) pagination.style.display = 'none';
      return;
    }

    const limit = getServiceLimit();
    const totalPages = Math.ceil(total / limit);

    currentServicePage = Math.max(1, Math.min(page, totalPages));

    const start = (currentServicePage - 1) * limit;
    const end = Math.min(start + limit, total);
    const itemsToShow = allServicesData.slice(start, end);

    grid.innerHTML = itemsToShow.map((service) => `
      <div class="glass-card service-card" style="opacity: 1 !important; transform: none !important;">
        <i class="${service.icon || ''} fas fa-cogs service-icon"></i>
        <h3 class="service-title">${service.title || 'Untitled'} Service</h3>
        <p class="service-description">${service.description || ''} Service description</p>
      </div>
    `).join('');

    if (pagination) {
      if (total <= limit) {
        pagination.style.display = 'none';
      } else {
        pagination.style.display = 'flex';

        if (pageInfo) {
          if (isMobileView()) {
            pageInfo.innerHTML = `Service <span class="highlight-num">${start + 1}</span> of ${total}`;
          } else {
            pageInfo.innerHTML = `<span class="highlight-num">${start + 1}-${end}</span> of ${total} Services`;
          }
        }

        if (prevBtn) prevBtn.disabled = currentServicePage <= 1;
        if (nextBtn) nextBtn.disabled = currentServicePage >= totalPages;
      }
    }
  }

  function bindServicePaginationEvents() {
    const prevBtn = document.getElementById('prevServiceBtn');
    const nextBtn = document.getElementById('nextServiceBtn');
    const servicesSection = document.getElementById('services');

    if (prevBtn) {
      prevBtn.onclick = function (e) {
        e.preventDefault();
        if (currentServicePage > 1) {
          renderServicesPage(currentServicePage - 1);
          if (servicesSection) servicesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
    }

    if (nextBtn) {
      nextBtn.onclick = function (e) {
        e.preventDefault();
        const totalPages = Math.ceil(allServicesData.length / getServiceLimit());
        if (currentServicePage < totalPages) {
          renderServicesPage(currentServicePage + 1);
          if (servicesSection) servicesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
    }

    window.addEventListener('resize', () => {
      const nowMobile = isMobileView();
      if (nowMobile !== lastIsMobileService) {
        const firstVisibleIndex = (currentServicePage - 1) * (lastIsMobileService ? 1 : 3);
        lastIsMobileService = nowMobile;
        const targetPage = Math.floor(firstVisibleIndex / getServiceLimit()) + 1;
        if (allServicesData.length > 0) {
          renderServicesPage(targetPage);
        }
      }
    });
  }

  function connectServicesFirebase() {
    if (serviceFirebaseAttached) return;

    if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length > 0) {
      serviceFirebaseAttached = true;
      firebase.database().ref('portfolio/services').on('value', (snapshot) => {
        const services = snapshot.val() || {};
        allServicesData = Object.values(services);
        renderServicesPage(currentServicePage);
      });
    } else {
      setTimeout(connectServicesFirebase, 300);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      bindServicePaginationEvents();
      connectServicesFirebase();
    });
  } else {
    bindServicePaginationEvents();
    connectServicesFirebase();
  }
})();