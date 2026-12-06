/* روان‌یار — ابزار ذخیره‌سازی محلی و توابع کمکی */
(function () {
  const PREFIX = 'ravanyar_';
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(PREFIX + key);
        if (raw === null) return fallback;
        return JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) {}
    },
    remove(key) {
      try { localStorage.removeItem(PREFIX + key); } catch (e) {}
    },
    clearAll() {
      try {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.indexOf(PREFIX) === 0) keys.push(k);
        }
        keys.forEach((k) => localStorage.removeItem(k));
      } catch (e) {}
    }
  };

  const utils = {
    esc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },
    num(n) {
      try { return Number(n).toLocaleString('fa-IR'); }
      catch (e) { return String(n); }
    },
    numStr(s) {
      return String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
    },
    fmtDate(ts) {
      try {
        return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'full' }).format(new Date(ts));
      } catch (e) {
        try { return new Date(ts).toLocaleDateString('fa-IR'); }
        catch (e2) { return ''; }
      }
    },
    fmtDateTime(ts) {
      try {
        return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ts));
      } catch (e) {
        try { return new Date(ts).toLocaleString('fa-IR'); }
        catch (e2) { return ''; }
      }
    },
    uid() { return Date.now() * 1000 + Math.floor(Math.random() * 1000); }
  };

  window.RV = Object.assign({ store }, utils, {
    cleanupFns: [],
    onCleanup(fn) { if (typeof fn === 'function') this.cleanupFns.push(fn); },
    runCleanup() {
      this.cleanupFns.forEach((fn) => { try { fn(); } catch (e) {} });
      this.cleanupFns = [];
    }
  });
})();
