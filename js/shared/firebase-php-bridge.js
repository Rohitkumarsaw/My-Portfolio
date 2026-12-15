/* ============================================================================
   🔥 FIREBASE-TO-PHP/MYSQL ADAPTER BRIDGE (ZERO-LOOP + SYNC-READY ENGINE)
   ============================================================================ */
(function () {
  if (window.firebase && window.firebase.__IS_PHP_BRIDGE__) return;

  const authListeners = [];
  const dbListeners = [];
  let currentUser = null;
  let dbCache = { portfolio: {}, messages: {}, socials: null };
  const lastSavedJson = {};
  const saveTimers = {};

  function notifyAuth() {
    authListeners.forEach((cb) => {
      try { cb(currentUser); } catch (e) { console.error(e); }
    });
  }

  function getByPath(rootObj, pathStr) {
    if (!pathStr) return rootObj;
    const parts = pathStr.replace(/^\/+|\/+$/g, '').split('/');
    let cur = rootObj;
    for (const p of parts) {
      if (cur == null || typeof cur !== 'object') return null;
      cur = cur[p];
    }
    return cur === undefined ? null : cur;
  }

  function setByPath(rootObj, pathStr, val) {
    const parts = pathStr.replace(/^\/+|\/+$/g, '').split('/');
    let cur = rootObj;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      if (!cur[p] || typeof cur[p] !== 'object') cur[p] = {};
      cur = cur[p];
    }
    const last = parts[parts.length - 1];
    if (val === null) {
      delete cur[last];
    } else {
      cur[last] = val;
    }
    if (rootObj.portfolio && rootObj.portfolio.socials !== undefined) {
      rootObj.socials = rootObj.portfolio.socials;
    }
  }

  function triggerDbListeners(changedPrefix) {
    dbListeners.forEach((entry) => {
      if (
        changedPrefix &&
        entry.path !== changedPrefix &&
        !entry.path.startsWith(changedPrefix + '/') &&
        !changedPrefix.startsWith(entry.path + '/')
      ) {
        return;
      }
      const val = getByPath(dbCache, entry.path);
      const snapStr = JSON.stringify(val ?? null);
      if (entry.lastSnap === snapStr) return;
      entry.lastSnap = snapStr;
      try {
        entry.cb({
          val: () => (val === undefined ? null : val),
          exists: () => val !== null && val !== undefined
        });
      } catch (e) {
        console.error(e);
      }
    });
  }

  async function syncFromServer() {
    try {
      const pRes = await fetch('api/portfolio.php', { credentials: 'same-origin' });
      if (pRes.ok) {
        dbCache.portfolio = (await pRes.json()) || {};
        dbCache.socials = dbCache.portfolio.socials ?? null;
        Object.keys(dbCache.portfolio).forEach((k) => {
          lastSavedJson[k] = JSON.stringify(dbCache.portfolio[k] ?? null);
        });
      }
    } catch (_) {}

    if (currentUser) {
      try {
        const mRes = await fetch('api/messages.php', { credentials: 'same-origin' });
        if (mRes.ok) {
          dbCache.messages = (await mRes.json()) || {};
        }
      } catch (_) {}
    }

    triggerDbListeners('');
  }

  async function initSessionAndData() {
    try {
      const res = await fetch('api/auth.php?action=check', { credentials: 'same-origin' });
      const data = await res.json();
      currentUser = data.user || null;
    } catch (_) {
      currentUser = null;
    }
    notifyAuth();
    await syncFromServer();
  }

  let initialReadyPromise = initSessionAndData();

  function schedulePortfolioSave(topKey) {
    clearTimeout(saveTimers[topKey]);
    saveTimers[topKey] = setTimeout(async () => {
      const topVal = dbCache.portfolio[topKey] ?? null;
      const serialized = JSON.stringify(topVal);
      if (lastSavedJson[topKey] === serialized) return;
      lastSavedJson[topKey] = serialized;

      try {
        await fetch('api/portfolio.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ key: topKey, value: topVal })
        });
      } catch (e) {
        console.error('Save failed:', e);
      }
    }, 300);
  }

  function makeRef(rawPath) {
    const cleanPath = String(rawPath || '').replace(/^\/+|\/+$/g, '');

    return {
      on(eventType, cb) {
        if (eventType !== 'value') return;
        const val = getByPath(dbCache, cleanPath);
        const entry = { path: cleanPath, cb, lastSnap: JSON.stringify(val ?? null) };
        dbListeners.push(entry);
        cb({
          val: () => (val === undefined ? null : val),
          exists: () => val !== null && val !== undefined
        });
        return cb;
      },

      off(eventType, cb) {
        for (let i = dbListeners.length - 1; i >= 0; i--) {
          if (dbListeners[i].path === cleanPath && (!cb || dbListeners[i].cb === cb)) {
            dbListeners.splice(i, 1);
          }
        }
      },

      async once() {
        await initialReadyPromise;
        const val = getByPath(dbCache, cleanPath);
        return {
          val: () => (val === undefined ? null : val),
          exists: () => val !== null && val !== undefined
        };
      },

      async set(value) {
        const prevStr = JSON.stringify(getByPath(dbCache, cleanPath) ?? null);
        const nextStr = JSON.stringify(value ?? null);
        if (prevStr === nextStr) return;

        setByPath(dbCache, cleanPath, value);
        triggerDbListeners(cleanPath);

        if (cleanPath.startsWith('messages/')) {
          const parts = cleanPath.split('/');
          const rawId = String(parts[1] || '').replace(/^msg_/, '');
          if (value === null) {
            await fetch(`api/messages.php?action=delete&id=${encodeURIComponent(rawId)}`, {
              method: 'POST',
              credentials: 'same-origin'
            });
          } else if (parts[2] === 'read') {
            const flag = value ? 1 : 0;
            await fetch(`api/messages.php?action=read&id=${encodeURIComponent(rawId)}&val=${flag}`, {
              method: 'POST',
              credentials: 'same-origin'
            });
          }
          return;
        }

        if (cleanPath.startsWith('portfolio/')) {
          const topKey = cleanPath.split('/')[1];
          schedulePortfolioSave(topKey);
        }
      },

      async update(obj) {
        const current = getByPath(dbCache, cleanPath) || {};
        const merged = { ...current, ...obj };
        await this.set(merged);
      },

      async push(value) {
        const id = 'item_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        if (cleanPath === 'messages') {
          const res = await fetch('api/messages.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(value)
          });
          if (!res.ok) throw new Error('Message submit failed');
          return { key: id };
        }

        const childRef = makeRef(`${cleanPath}/${id}`);
        if (value !== undefined) await childRef.set(value);
        return { key: id, set: childRef.set.bind(childRef) };
      },

      async remove() {
        await this.set(null);
      }
    };
  }

  window.firebase = {
    __IS_PHP_BRIDGE__: true,
    apps: [{ name: '[DEFAULT]' }],
    initializeApp() { return this.apps[0]; },
    app() { return this.apps[0]; },

    auth() {
      return {
        get currentUser() { return currentUser; },
        onAuthStateChanged(cb) {
          authListeners.push(cb);
          cb(currentUser);
          return () => {};
        },
        async signInWithEmailAndPassword(email, password) {
          const res = await fetch('api/auth.php?action=login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ email, password })
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            const err = new Error(data.error || 'Invalid credentials');
            err.code = 'auth/invalid-credential';
            throw err;
          }
          currentUser = data.user;
          notifyAuth();
          initialReadyPromise = syncFromServer();
          await initialReadyPromise;
          return { user: currentUser };
        },
        async signOut() {
          await fetch('api/auth.php?action=logout', { credentials: 'same-origin' });
          currentUser = null;
          notifyAuth();
        }
      };
    },

    database() {
      return {
        ref(path) {
          return makeRef(path);
        }
      };
    }
  };
})();
