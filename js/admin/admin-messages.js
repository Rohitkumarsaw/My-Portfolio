/* =====================================================
   🔥 ADMIN INBOX / CLIENT MESSAGES MANAGER (PHP + MYSQL)
   ===================================================== */
(function () {
  let cachedMessages = {};
  let currentFilter = 'all';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(ts) {
    if (!ts) return 'Just now';
    const d = new Date(ts);
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  function notify(msg, type) {
    if (typeof showToast === 'function') showToast(msg, type);
  }

  window.setMessageFilter = function (filter) {
    currentFilter = filter;
    const allBtn = document.getElementById('msgFilterAll');
    const unreadBtn = document.getElementById('msgFilterUnread');
    if (allBtn && unreadBtn) {
      allBtn.style.background = filter === 'all' ? 'linear-gradient(135deg,#00f3ff,#2563eb)' : 'rgba(255,255,255,0.05)';
      allBtn.style.color = filter === 'all' ? '#020617' : '#cbd5e1';
      unreadBtn.style.background = filter === 'unread' ? 'linear-gradient(135deg,#00f3ff,#2563eb)' : 'rgba(255,255,255,0.05)';
      unreadBtn.style.color = filter === 'unread' ? '#020617' : '#cbd5e1';
    }
    renderMessages(cachedMessages);
  };

  function renderMessages(data) {
    const listEl = document.getElementById('adminMessagesList');
    const totalBadge = document.getElementById('totalMessagesBadge');
    const navBadge = document.getElementById('navUnreadBadge');
    if (!listEl) return;

    const allEntries = Object.entries(data || {}).sort(
      (a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0)
    );
    const unreadCount = allEntries.filter(([, m]) => !m.read).length;

    if (totalBadge) {
      totalBadge.innerHTML = `<i class="fas fa-inbox"></i> ${allEntries.length} TOTAL · ${unreadCount} NEW`;
    }

    if (navBadge) {
      if (unreadCount > 0) {
        navBadge.textContent = unreadCount;
        navBadge.style.display = 'inline-block';
      } else {
        navBadge.style.display = 'none';
      }
    }

    const entries = currentFilter === 'unread'
      ? allEntries.filter(([, m]) => !m.read)
      : allEntries;

    if (entries.length === 0) {
      listEl.innerHTML = `
        <div class="admin-empty-state" style="grid-column: 1 / -1;">
          <i class="fas fa-inbox"></i>
          <p>${currentFilter === 'unread' ? 'No unread messages right now!' : 'No messages yet. When someone submits your contact form, it will appear here live!'}</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = entries
      .map(([id, msg]) => {
        const isUnread = !msg.read;
        const mailtoHref = `mailto:${encodeURIComponent(msg.email || '')}?subject=${encodeURIComponent('Re: ' + (msg.subject || 'Portfolio Inquiry'))}`;
        const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(msg.email || '')}&su=${encodeURIComponent('Re: ' + (msg.subject || 'Portfolio Inquiry'))}`;
        return `
        <article class="service-card" style="background:linear-gradient(145deg, rgba(15,23,42,0.85), rgba(2,6,23,0.95)); border:1px solid ${isUnread ? 'rgba(0,243,255,0.55)' : 'rgba(255,255,255,0.1)'}; border-radius:20px; padding:22px; display:flex; flex-direction:column; gap:12px; position:relative; box-shadow:${isUnread ? '0 0 25px rgba(0,243,255,0.12)' : '0 10px 30px rgba(0,0,0,0.4)'};">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
            <div>
              <h4 style="color:#fff; font-family:var(--font-cyber,'Orbitron',sans-serif); font-size:1rem; margin:0 0 4px 0;">
                ${esc(msg.name)}
                ${isUnread ? '<span style="background:#00f3ff; color:#020617; font-size:0.65rem; padding:2px 8px; border-radius:20px; margin-left:6px; vertical-align:middle;">NEW</span>' : ''}
              </h4>
              <a href="${mailtoHref}" style="color:#00f3ff; font-size:0.82rem; text-decoration:none; word-break:break-all;">
                <i class="fas fa-envelope"></i> ${esc(msg.email)}
              </a>
            </div>
            <span style="color:#64748b; font-size:0.72rem; white-space:nowrap;">${formatDate(msg.createdAt)}</span>
          </div>

          <div style="background:rgba(188,19,254,0.1); border:1px solid rgba(188,19,254,0.25); color:#e5ecff; padding:6px 12px; border-radius:10px; font-size:0.8rem; font-weight:600;">
            <i class="fas fa-tag" style="color:#bc13fe; margin-right:6px;"></i> ${esc(msg.subject || 'No Subject')}
          </div>

          <p style="color:#cbd5e1; font-size:0.9rem; line-height:1.6; background:rgba(0,0,0,0.3); padding:14px; border-radius:12px; border:1px solid rgba(255,255,255,0.05); margin:0; white-space:pre-wrap; flex-grow:1;">${esc(msg.message)}</p>

          <div style="display:flex; justify-content:space-between; align-items:center; padding-top:12px; border-top:1px solid rgba(255,255,255,0.06); gap:8px; flex-wrap:wrap;">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <a href="${gmailHref}" target="_blank" rel="noopener" style="background:rgba(0,243,255,0.12); border:1px solid rgba(0,243,255,0.35); color:#00f3ff; padding:7px 12px; border-radius:50px; font-size:0.75rem; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:5px;">
                <i class="fab fa-google"></i> Gmail
              </a>
              <a href="${mailtoHref}" style="background:rgba(188,19,254,0.12); border:1px solid rgba(188,19,254,0.35); color:#e2e8f0; padding:7px 12px; border-radius:50px; font-size:0.75rem; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:5px;">
                <i class="fas fa-reply"></i> Mail
              </a>
            </div>
            <div style="display:flex; gap:8px;">
              <button type="button" onclick="toggleMessageRead('${id}', ${!msg.read})" title="${isUnread ? 'Mark as Read' : 'Mark as Unread'}" style="width:36px; height:36px; border-radius:10px; border:1px solid rgba(58,252,143,0.3); background:rgba(58,252,143,0.1); color:#3afc8f; cursor:pointer;">
                <i class="fas ${isUnread ? 'fa-check-double' : 'fa-envelope'}"></i>
              </button>
              <button type="button" onclick="deleteClientMessage('${id}')" title="Delete Message" style="width:36px; height:36px; border-radius:10px; border:1px solid rgba(255,0,122,0.3); background:rgba(255,0,122,0.1); color:#ff007a; cursor:pointer;">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </article>
      `;
      })
      .join('');
  }

  window.fetchAdminMessages = async function () {
    try {
      const res = await fetch('api/messages.php', { credentials: 'same-origin' });
      if (!res.ok) return;
      cachedMessages = await res.json();
      renderMessages(cachedMessages);
    } catch (e) {
      console.error('Messages fetch error:', e);
    }
  };

  window.toggleMessageRead = async function (id, nextState) {
    try {
      const res = await fetch(`api/messages.php?action=read&id=${encodeURIComponent(id)}&val=${nextState ? 1 : 0}`, {
        method: 'POST',
        credentials: 'same-origin'
      });
      if (!res.ok) throw new Error('Update failed');
      if (cachedMessages[id]) cachedMessages[id].read = nextState;
      renderMessages(cachedMessages);
      notify(nextState ? 'Marked as read' : 'Marked as unread', 'info');
    } catch (e) {
      notify('Update failed: ' + e.message, 'error');
    }
  };

  window.markAllMessagesRead = async function () {
    try {
      const res = await fetch('api/messages.php?action=mark_all_read', {
        method: 'POST',
        credentials: 'same-origin'
      });
      if (!res.ok) throw new Error('Failed');
      Object.values(cachedMessages).forEach(m => { m.read = true; });
      renderMessages(cachedMessages);
      notify('All messages marked as read!', 'success');
    } catch (e) {
      notify('Action failed: ' + e.message, 'error');
    }
  };

  window.deleteClientMessage = function (id) {
    const doDelete = async () => {
      try {
        const res = await fetch(`api/messages.php?action=delete&id=${encodeURIComponent(id)}`, {
          method: 'POST',
          credentials: 'same-origin'
        });
        if (!res.ok) throw new Error('Delete failed');
        delete cachedMessages[id];
        renderMessages(cachedMessages);
        notify('Message deleted!', 'success');
      } catch (e) {
        notify('Delete failed: ' + e.message, 'error');
      }
    };

    if (typeof showConfirm === 'function') {
      showConfirm('This message will be permanently deleted.', doDelete, {
        title: 'Delete Message?',
        icon: 'fa-trash-alt'
      });
    } else if (confirm('Delete this message?')) {
      doDelete();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fetchAdminMessages);
  } else {
    fetchAdminMessages();
  }
})();
