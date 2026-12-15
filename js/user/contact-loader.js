/* ====================================================
   🔥 CONTACT DETAILS LIVE LOADER FROM FIREBASE
   ==================================================== */
(function () {
  let contactListenerAttached = false;

  function renderContactDetails(contact) {
    const container = document.getElementById('contactDetails');
    if (!container) return;

    // Agar admin panel me data save nahi hai to HTML ke default values safe rahenge
    if (!contact || Object.keys(contact).length === 0) return;

    // Agar Admin Panel me custom array/list format me save hai
    if (Array.isArray(contact)) {
      container.innerHTML = contact.map((item) => `
        <div class="contact-item">
          <i class="${item.icon || 'fas fa-info-circle'} contact-icon"></i>
          <div class="contact-label">${item.label || ''}</div>
          <div class="contact-value">${item.value || ''}</div>
        </div>
      `).join('');
      return;
    }

    // Standard object format: { name, email, phone, location }
    const items = [
      {
        icon: 'fas fa-user',
        label: 'Name',
        value: contact.name || 'Rohit Kumar'
      },
      {
        icon: 'fas fa-envelope',
        label: 'Email',
        value: contact.email || 'dellofficial795@gmail.com'
      },
      {
        icon: 'fas fa-phone-alt',
        label: 'Phone',
        value: contact.phone || '+91-8017918011'
      },
      {
        icon: 'fas fa-map-marker-alt',
        label: 'Location',
        value: contact.location || 'Nawada, Bihar'
      }
    ];

    container.innerHTML = items.map((item) => `
      <div class="contact-item">
        <i class="${item.icon} contact-icon"></i>
        <div class="contact-label">${item.label}</div>
        <div class="contact-value">${item.value}</div>
      </div>
    `).join('');
  }

  function connectContactFirebase() {
    if (contactListenerAttached) return;

    if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length > 0) {
      contactListenerAttached = true;
      const db = firebase.database();

      // Primary path: portfolio/contact
      db.ref('portfolio/contact').on('value', (snapshot) => {
        const val = snapshot.val();
        if (val) {
          renderContactDetails(val);
        } else {
          // Fallback agar admin panel 'portfolio/contactDetails' path use kar raha ho
          db.ref('portfolio/contactDetails').once('value', (snap2) => {
            if (snap2.val()) renderContactDetails(snap2.val());
          });
        }
      });
    } else {
      setTimeout(connectContactFirebase, 300);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', connectContactFirebase);
  } else {
    connectContactFirebase();
  }
})();