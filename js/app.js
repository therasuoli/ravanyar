/* روان‌یار — روتر، خانه، درباره و تنظیمات */
(function () {
  const app = document.getElementById('app');
  const header = document.getElementById('appHeader');
  const headerTitle = document.getElementById('headerTitle');
  const backBtn = document.getElementById('backBtn');

  const crisisHtml = `
    <div class="crisis-num"><span class="num">۱۲۳</span><div><strong>اورژانس اجتماعی ایران</strong><div class="card-sub">مشاوره و مددکاری در شرایط بحران — شبانه‌روزی</div></div></div>
    <div class="crisis-num"><span class="num">۱۱۵</span><div><strong>اورژانس پزشکی</strong><div class="card-sub">موارد خطر جانی فوری</div></div></div>`;

  function homeView(c) {
    const results = RV.store.get('results', []);
    const diary = RV.store.get('diary', []);
    const stat = (results.length || diary.length)
      ? RV.num(diary.length) + ' خاطره و ' + RV.num(results.length) + ' نتیجه‌ی آزمون ثبت کرده‌اید'
      : 'امروز نقطه‌ی شروع خوبی است';
    const cards = [
      { hash: '#/tests', icon: RV.icons.clipboard, title: 'آزمون‌های غربالگری', sub: 'PHQ-9 و GAD-7 با تاریخچه' },
      { hash: '#/diary', icon: RV.icons.book, title: 'دفترچه‌ی خاطرات', sub: 'نوشتار CBT و روند حال' },
      { hash: '#/emdr', icon: RV.icons.eye, title: 'ابزار EMDR', sub: 'تحریک دوجهته‌ی تصویری و صوتی' },
      { hash: '#/breathing', icon: RV.icons.wind, title: 'تمرین تنفس', sub: 'الگوهای ۴-۷-۸ و جعبه‌ای' },
      { hash: '#/grounding', icon: RV.icons.layers, title: 'تمرین ۵-۴-۳-۲-۱', sub: 'زمین‌گیری در لحظه‌ی حال' },
      { hash: '#/about', icon: RV.icons.phone, title: 'خطوط بحران و درباره', sub: 'راهنمای دریافت کمک فوری', danger: true }
    ];
    c.innerHTML = `<div class="screen">
      <section class="hero">
        <div class="hero-date">امروز: ${RV.fmtDate(Date.now())}</div>
        <h2 class="hero-title">روان‌یار</h2>
        <p class="hero-sub">همراه شما در مسیر سلامت روان</p>
        <div class="hero-stat">${stat}</div>
      </section>
      <div class="note note-danger" style="margin-top:14px">اگر همین حالا در خطر هستید، با <strong>۱۲۳</strong> (اورژانس اجتماعی) تماس بگیرید.</div>
      <div class="grid">
        ${cards.map((k) => '<button class="card ' + (k.danger ? 'danger' : '') + '" data-h="' + k.hash + '">' +
          '<span class="card-icon">' + k.icon + '</span>' +
          '<span class="card-title" style="display:block">' + k.title + '</span>' +
          '<span class="card-sub" style="display:block">' + k.sub + '</span>' +
          '</button>').join('')}
      </div>
      <div style="text-align:center;margin-top:16px"><a href="#/settings" style="font-size:.85rem;color:var(--muted)">تنظیمات و پاک‌کردن داده‌ها</a></div>
    </div>`;
    c.querySelectorAll('[data-h]').forEach((b) => {
      b.addEventListener('click', () => { location.hash = b.dataset.h; });
    });
  }

  function aboutView(c) {
    c.innerHTML = `<div class="screen stack">
      <div class="q-card stack">
        <h3 style="margin:0">درباره‌ی روان‌یار</h3>
        <p style="margin:0">روان‌یار یک وب‌اپلیکیشن فارسی برای خودمراقبتی و سلامت روان است؛ مجموعه‌ای از آزمون‌های غربالگری، دفترچه‌ی خاطرات مبتنی بر CBT و تمرین‌های آرام‌سازی که همیشه همراه شماست.</p>
        <p style="margin:0;color:var(--muted)">نسخه‌ی ۱٫۰٫۰ — بدون نیاز به ثبت‌نام و با پشتیبانی کامل از اجرای آفلاین.</p>
      </div>
      <div class="q-card stack">
        <h3 style="margin:0">سلب مسئولیت</h3>
        <p style="margin:0">این برنامه جایگزین مشاوره، تشخیص یا درمان تخصصی نیست. آزمون‌های آن فقط ابزار غربالگری هستند و نتیجه‌ی آن‌ها تشخیص پزشکی محسوب نمی‌شود. برای هرگونه ارزیابی و درمان، به روان‌شناس، روان‌پزشک یا پزشک مراجعه کنید.</p>
      </div>
      <div>
        <div class="section-title">خطوط بحران</div>
        ${crisisHtml}
        <div class="note" style="margin-top:10px">اگر در خطر فوری هستید، تأخیر نکنید: همین حالا تماس بگیرید یا به نزدیک‌ترین مرکز درمانی بروید.</div>
      </div>
      <div class="credit">
        <div class="card-sub">طراحی و توسعه</div>
        <div class="credit-name">the.rasuoli</div>
        <div class="ltr">Developer: Hadi Rasouli</div>
      </div>
    </div>`;
  }

  function settingsView(c) {
    c.innerHTML = `<div class="screen stack">
      <div class="q-card">
        <h3 style="margin:0 0 6px">حریم خصوصی</h3>
        <p style="margin:0;color:var(--muted);font-size:.9rem">تمام داده‌ها — نتایج آزمون‌ها، خاطرات و تنظیمات — فقط در حافظه‌ی مرورگر همین دستگاه ذخیره می‌شود و هیچ داده‌ای به سروری ارسال نمی‌شود.</p>
      </div>
      <button class="btn btn-danger btn-block" id="wipeBtn">پاک‌کردن همه‌ی داده‌ها</button>
      <div class="note note-warn" id="wipeMsg" hidden>برای تأیید نهایی، دوباره دکمه را بزنید. این عمل بازگشت‌پذیر نیست و برنامه به حالت اول برمی‌گردد.</div>
      <a class="btn btn-ghost btn-block" href="#/about">درباره‌ی روان‌یار و خطوط بحران</a>
    </div>`;
    const btn = c.querySelector('#wipeBtn');
    const msg = c.querySelector('#wipeMsg');
    let armed = false, to = null;
    btn.addEventListener('click', () => {
      if (!armed) {
        armed = true;
        msg.hidden = false;
        btn.textContent = 'تأیید و پاک‌کردن';
        to = setTimeout(() => {
          armed = false;
          msg.hidden = true;
          btn.textContent = 'پاک‌کردن همه‌ی داده‌ها';
        }, 6000);
        return;
      }
      clearTimeout(to);
      RV.store.clearAll();
      location.hash = '#/onboarding';
    });
  }

  const routes = [
    { re: /^#\/(home)?$/, title: 'روان‌یار', back: null, render: homeView },
    { re: /^#\/onboarding$/, title: 'خوش آمدید', back: null, render: (c) => RV.onboarding.render(c), noGuard: true, hideHeader: true },
    { re: /^#\/tests$/, title: 'آزمون‌های غربالگری', back: '#/', render: RV.testsApp.renderList },
    { re: /^#\/test\/(phq9|gad7)$/, title: 'آزمون غربالگری', back: '#/tests', render: RV.testsApp.renderTest },
    { re: /^#\/results$/, title: 'نتایج و تاریخچه', back: '#/tests', render: RV.testsApp.renderResults },
    { re: /^#\/diary$/, title: 'دفترچه‌ی خاطرات', back: '#/', render: RV.diary.renderList },
    { re: /^#\/diary\/new$/, title: 'ثبت خاطره‌ی جدید', back: '#/diary', render: RV.diary.renderNew },
    { re: /^#\/diary\/entry\/(\d+)$/, title: 'جزئیات خاطره', back: '#/diary', render: RV.diary.renderDetail },
    { re: /^#\/emdr$/, title: 'ابزار EMDR', back: '#/', render: RV.emdr.render },
    { re: /^#\/breathing$/, title: 'تمرین تنفس', back: '#/', render: RV.relax.renderBreathing },
    { re: /^#\/grounding$/, title: 'تمرین ۵-۴-۳-۲-۱', back: '#/', render: RV.relax.renderGrounding },
    { re: /^#\/about$/, title: 'درباره‌ی روان‌یار', back: '#/', render: aboutView },
    { re: /^#\/settings$/, title: 'تنظیمات', back: '#/', render: settingsView }
  ];

  function route() {
    const hash = location.hash || '#/';
    RV.runCleanup();
    const done = RV.store.get('onboarded', false);
    const isOb = hash.indexOf('#/onboarding') === 0;
    if (!done && !isOb) { location.replace('#/onboarding'); return; }
    if (done && isOb) { location.replace('#/'); return; }
    for (const r of routes) {
      const m = hash.match(r.re);
      if (!m) continue;
      headerTitle.textContent = r.title;
      header.style.display = r.hideHeader ? 'none' : '';
      if (r.back) {
        backBtn.style.visibility = 'visible';
        backBtn.onclick = () => { location.hash = r.back; };
      } else {
        backBtn.style.visibility = 'hidden';
      }
      app.innerHTML = '';
      r.render(app, m[1]);
      window.scrollTo(0, 0);
      return;
    }
    header.style.display = '';
    headerTitle.textContent = 'روان‌یار';
    backBtn.style.visibility = 'visible';
    backBtn.onclick = () => { location.hash = '#/'; };
    app.innerHTML = '<div class="screen"><div class="empty-state">این صفحه پیدا نشد.<br><a href="#/">بازگشت به خانه</a></div></div>';
  }

  window.addEventListener('hashchange', route);
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      try { navigator.serviceWorker.register('./sw.js'); } catch (e) {}
    });
  }
  route();
})();
