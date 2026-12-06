/* روان‌یار — راهنمای شروع (اولین اجرا) */
(function () {
  const featureList = `
    <ul class="ob-list">
      <li>آزمون‌های غربالگری PHQ-9 و GAD-7 با نتیجه‌گیری و تاریخچه</li>
      <li>دفترچه‌ی خاطرات مبتنی بر رویکرد شناختی-رفتاری (CBT)</li>
      <li>ابزار EMDR با تحریک دوجهته‌ی تصویری و صوتی</li>
      <li>تمرین تنفس با الگوهای ۴-۷-۸ و جعبه‌ای</li>
      <li>تمرین زمین‌گیری ۵-۴-۳-۲-۱ برای لحظه‌های اضطراب</li>
    </ul>`;

  function disclaimerHtml() {
    return `
      <p>روان‌یار یک ابزار کمکی برای <strong>خودمراقبتی و خودآگاهی</strong> است و به هیچ عنوان جایگزین مشاوره، تشخیص یا درمان تخصصی توسط روان‌شناس، روان‌پزشک یا پزشک نیست.</p>
      <p>آزمون‌های این برنامه فقط <strong>ابزار غربالگری</strong> هستند؛ نتیجه‌ی آن‌ها تشخیص پزشکی محسوب نمی‌شود و صرفاً تصویری اولیه از حال شما می‌دهد.</p>
      <p>تمام اطلاعات شما (نتایج آزمون‌ها و خاطرات) فقط روی همین دستگاه و در مرورگر شما ذخیره می‌شود و هیچ داده‌ای به سرور یا خدمات آنلاین ارسال نمی‌شود.</p>
      <label class="agree-row">
        <input type="checkbox" id="obAgree">
        <span>این نکته‌ها را می‌خوانم و می‌پذیرم.</span>
      </label>`;
  }

  function crisisHtml() {
    return `
      <p>اگر در شرایط بحران، با افکار آسیب به خود یا احساس خطر فوری روبه‌رو هستید، لطفاً منتظر نمانید و همین حالا کمک بگیرید:</p>
      <div class="crisis-num"><span class="num">۱۲۳</span><div><strong>اورژانس اجتماعی ایران</strong><div class="card-sub">مشاوره و مددکاری در شرایط بحران — شبانه‌روزی</div></div></div>
      <div class="crisis-num"><span class="num">۱۱۵</span><div><strong>اورژانس پزشکی</strong><div class="card-sub">در خطر جانی فوری</div></div></div>
      <p>همچنین می‌توانید با یک فرد مورد اعتماد، پزشک یا نزدیک‌ترین مرکز خدمات سلامت روان صحبت کنید. <strong>شما تنها نیستید.</strong></p>`;
  }

  function render(container) {
    const steps = [
      { title: 'به روان‌یار خوش آمدید', html: '<p style="text-align:center;color:var(--muted);margin-top:0">همراه شما در مسیر سلامت روان؛ هر لحظه و هر جا.</p>' + featureList },
      { title: 'چند نکته‌ی مهم پیش از شروع', html: disclaimerHtml(), needsAgree: true },
      { title: 'اگر در بحران هستید', html: crisisHtml() }
    ];
    let idx = 0;
    container.innerHTML = '<div class="screen"><div class="ob-wrap">' +
      '<div class="ob-card" id="obCard"></div>' +
      '<div class="ob-dots" id="obDots"></div>' +
      '</div></div>';
    const card = container.querySelector('#obCard');
    const dots = container.querySelector('#obDots');

    function draw() {
      const s = steps[idx];
      card.innerHTML = `
        ${idx === 0 ? '<img class="ob-logo" src="assets/icon.svg" alt="نشان روان‌یار">' : ''}
        <h2 class="ob-title">${s.title}</h2>
        <div class="ob-body">${s.html}</div>
        <div class="ob-actions">
          ${idx > 0 ? '<button class="btn btn-ghost" id="obPrev">قبلی</button>' : ''}
          <button class="btn btn-primary" id="obNext" ${s.needsAgree ? 'disabled' : ''}>${idx === steps.length - 1 ? 'شروع می‌کنم' : 'ادامه'}</button>
        </div>`;
      dots.innerHTML = steps.map((_, i) => '<span class="ob-dot ' + (i === idx ? 'on' : '') + '"></span>').join('');
      const agree = card.querySelector('#obAgree');
      const next = card.querySelector('#obNext');
      if (agree) {
        agree.addEventListener('change', () => { next.disabled = !agree.checked; });
      }
      next.addEventListener('click', () => {
        if (idx === steps.length - 1) {
          RV.store.set('onboarded', true);
          location.hash = '#/';
        } else {
          idx++;
          draw();
        }
      });
      const prev = card.querySelector('#obPrev');
      if (prev) prev.addEventListener('click', () => { idx--; draw(); });
    }
    draw();
  }

  RV.onboarding = { render };
})();
