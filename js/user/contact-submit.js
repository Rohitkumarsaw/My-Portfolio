/* ====================================================
   🔥 CONTACT FORM -> PURE FIREBASE + PREMIUM UI ALERTS
   ==================================================== */
(function () {
  // Inject Premium Glassmorphism Alert & Toast Styles once
  function injectAlertStyles() {
    if (document.getElementById('rk-contact-alert-styles')) return;

    const style = document.createElement('style');
    style.id = 'rk-contact-alert-styles';
    style.textContent = `
      @keyframes rkSlideUp {
        0% { opacity: 0; transform: translateY(14px) scale(0.97); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes rkToastIn {
        0% { opacity: 0; transform: translateX(40px) scale(0.95); }
        100% { opacity: 1; transform: translateX(0) scale(1); }
      }
      @keyframes rkToastOut {
        0% { opacity: 1; transform: translateX(0) scale(1); }
        100% { opacity: 0; transform: translateX(40px) scale(0.95); }
      }
      @keyframes rkProgress {
        0% { width: 100%; }
        100% { width: 0%; }
      }

      /* Inline Form Card Alert */
      .rk-form-alert {
        margin-top: 18px;
        padding: 16px 18px;
        border-radius: 16px;
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        display: flex;
        align-items: flex-start;
        gap: 14px;
        position: relative;
        overflow: hidden;
        animation: rkSlideUp 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        font-family: 'Inter', sans-serif;
      }

      .rk-form-alert--success {
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(0, 243, 255, 0.10));
        border: 1px solid rgba(58, 252, 143, 0.45);
        box-shadow: 0 10px 30px rgba(0, 243, 255, 0.12), inset 0 0 20px rgba(58, 252, 143, 0.06);
      }

      .rk-form-alert--error {
        background: linear-gradient(135deg, rgba(255, 0, 122, 0.15), rgba(220, 38, 38, 0.12));
        border: 1px solid rgba(255, 0, 122, 0.5);
        box-shadow: 0 10px 30px rgba(255, 0, 122, 0.15), inset 0 0 20px rgba(255, 0, 122, 0.06);
      }

      .rk-alert-icon {
        width: 40px;
        height: 40px;
        min-width: 40px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.15rem;
      }

      .rk-form-alert--success .rk-alert-icon {
        background: linear-gradient(135deg, #3afc8f, #00f3ff);
        color: #020617;
        box-shadow: 0 0 18px rgba(58, 252, 143, 0.45);
      }

      .rk-form-alert--error .rk-alert-icon {
        background: linear-gradient(135deg, #ff007a, #ff3b3b);
        color: #ffffff;
        box-shadow: 0 0 18px rgba(255, 0, 122, 0.45);
      }

      .rk-alert-body {
        flex: 1;
      }

      .rk-alert-title {
        font-family: 'Orbitron', sans-serif;
        font-size: 0.85rem;
        font-weight: 700;
        letter-spacing: 0.8px;
        text-transform: uppercase;
        margin: 0 0 4px 0;
      }

      .rk-form-alert--success .rk-alert-title { color: #3afc8f; }
      .rk-form-alert--error .rk-alert-title { color: #ff4d94; }

      .rk-alert-text {
        font-size: 0.86rem;
        line-height: 1.5;
        color: #e2e8f0;
        margin: 0;
      }

      .rk-alert-close {
        background: transparent;
        border: none;
        color: #94a3b8;
        cursor: pointer;
        font-size: 0.95rem;
        padding: 2px 6px;
        transition: color 0.2s ease;
      }
      .rk-alert-close:hover { color: #ffffff; }

      .rk-alert-bar {
        position: absolute;
        bottom: 0;
        left: 0;
        height: 3px;
        animation: rkProgress 5.5s linear forwards;
      }
      .rk-form-alert--success .rk-alert-bar {
        background: linear-gradient(90deg, #3afc8f, #00f3ff);
      }
      .rk-form-alert--error .rk-alert-bar {
        background: linear-gradient(90deg, #ff007a, #ff5e62);
      }

      /* Floating Top-Right Toast */
      .rk-toast-wrap {
        position: fixed;
        top: 22px;
        right: 22px;
        z-index: 999999;
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-width: 360px;
        width: calc(100% - 44px);
        pointer-events: none;
      }

      .rk-toast-card {
        pointer-events: auto;
        padding: 15px 18px;
        border-radius: 16px;
        background: rgba(10, 15, 30, 0.88);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        display: flex;
        align-items: center;
        gap: 14px;
        position: relative;
        overflow: hidden;
        animation: rkToastIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      .rk-toast-card--success {
        border: 1px solid rgba(0, 243, 255, 0.45);
        box-shadow: 0 15px 35px rgba(0, 0, 0, 0.55), 0 0 20px rgba(0, 243, 255, 0.2);
      }

      .rk-toast-card--error {
        border: 1px solid rgba(255, 0, 122, 0.5);
        box-shadow: 0 15px 35px rgba(0, 0, 0, 0.55), 0 0 20px rgba(255, 0, 122, 0.22);
      }
    `;
    document.head.appendChild(style);
  }

  function showFloatingToast(type, title, message) {
    let wrap = document.querySelector('.rk-toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'rk-toast-wrap';
      document.body.appendChild(wrap);
    }

    const isSuccess = type === 'success';
    const toast = document.createElement('div');
    toast.className = `rk-toast-card rk-toast-card--${isSuccess ? 'success' : 'error'}`;
    toast.innerHTML = `
      <div class="rk-alert-icon" style="background:${isSuccess ? 'linear-gradient(135deg,#3afc8f,#00f3ff)' : 'linear-gradient(135deg,#ff007a,#ff3b3b)'}; color:${isSuccess ? '#020617' : '#fff'};">
        <i class="fas ${isSuccess ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i>
      </div>
      <div class="rk-alert-body">
        <h4 class="rk-alert-title" style="color:${isSuccess ? '#00f3ff' : '#ff4d94'};">${title}</h4>
        <p class="rk-alert-text">${message}</p>
      </div>
      <div class="rk-alert-bar" style="background:${isSuccess ? 'linear-gradient(90deg,#3afc8f,#00f3ff)' : 'linear-gradient(90deg,#ff007a,#ff5e62)'};"></div>
    `;

    wrap.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'rkToastOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  }

  function showInlineAlert(statusBox, type, title, message) {
    if (!statusBox) return;
    const isSuccess = type === 'success';

    statusBox.innerHTML = `
      <div class="rk-form-alert rk-form-alert--${isSuccess ? 'success' : 'error'}">
        <div class="rk-alert-icon">
          <i class="fas ${isSuccess ? 'fa-check' : 'fa-times'}"></i>
        </div>
        <div class="rk-alert-body">
          <h4 class="rk-alert-title">${title}</h4>
          <p class="rk-alert-text">${message}</p>
        </div>
        <button type="button" class="rk-alert-close" aria-label="Close">
          <i class="fas fa-times"></i>
        </button>
        <div class="rk-alert-bar"></div>
      </div>
    `;

    const closeBtn = statusBox.querySelector('.rk-alert-close');
    if (closeBtn) {
      closeBtn.onclick = () => {
        statusBox.innerHTML = '';
      };
    }

    clearTimeout(statusBox._hideTimer);
    statusBox._hideTimer = setTimeout(() => {
      statusBox.innerHTML = '';
    }, 5500);
  }

  function initContactSubmission() {
    injectAlertStyles();

    const form = document.getElementById('portfolioContactForm');
    if (!form || form.dataset.fbBound) return;
    form.dataset.fbBound = '1';

    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      const submitBtn = form.querySelector('.submit-btn');
      const statusBox = document.getElementById('formStatusBox');

      const name = document.getElementById('formName')?.value.trim() || '';
      const email = document.getElementById('formEmail')?.value.trim() || '';
      const subject = document.getElementById('formSubject')?.value.trim() || 'General Inquiry';
      const message = document.getElementById('formMessage')?.value.trim() || '';

      // Honeypot check
      const gotcha = form.querySelector('input[name="_gotcha"]')?.value;
      if (gotcha) return;

      if (!name || !email || !message) {
        showInlineAlert(
          statusBox,
          'error',
          'Missing Details',
          'Please enter your Name, Email, and Message before sending.'
        );
        showFloatingToast('error', 'Missing Details', 'Please fill all required fields.');
        return;
      }

      const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending Message...';
      }

      const payload = {
        name,
        email,
        subject,
        message,
        read: false,
        createdAt: Date.now()
      };

      try {
        if (typeof firebase === 'undefined' || !firebase.apps || firebase.apps.length === 0) {
          throw new Error('Server connection not ready. Please refresh and try again.');
        }

        await firebase.database().ref('messages').push(payload);

        form.reset();
        showInlineAlert(
          statusBox,
          'success',
          'Message Delivered',
          `Thank you, ${name}! Your message has been received. I will get back to you shortly.`
        );
        showFloatingToast(
          'success',
          'Message Sent!',
          'Your inquiry has been delivered directly to Rohit.'
        );
      } catch (err) {
        console.error('Contact submit error:', err);
        showInlineAlert(
          statusBox,
          'error',
          'Delivery Failed',
          'Unable to send your message right now. Please check your internet connection and try again.'
        );
        showFloatingToast(
          'error',
          'Send Failed',
          'Something went wrong. Please try again.'
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContactSubmission);
  } else {
    initContactSubmission();
  }
})();