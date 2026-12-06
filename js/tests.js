/* روان‌یار — آزمون‌های غربالگری */
(function () {
  function findBand(test, score) {
    return test.bands.find((b) => score >= b.min && score <= b.max) || test.bands[test.bands.length - 1];
  }

  function saveResult(test, score, band) {
    const list = RV.store.get('results', []);
    list.unshift({
      id: RV.uid(), test: test.id, name: test.name, short: test.short,
      score: score, max: test.max, band: band.label, tone: band.tone, ts: Date.now()
    });
    RV.store.set('results', list.slice(0, 60));
  }

  function renderList(container) {
    const results = RV.store.get('results', []);
    const lastPhq = results.find((r) => r.test === 'phq9');
    const lastGad = results.find((r) => r.test === 'gad7');
    const lastLine = (r) => r
      ? 'آخرین نتیجه: ' + RV.num(r.score) + ' از ' + RV.num(r.max) + ' — ' + RV.esc(r.band)
      : 'هنوز انجام نشده';
    const cards = ['phq9', 'gad7'].map((id) => {
      const t = RV.testsData[id];
      const r = id === 'phq9' ? lastPhq : lastGad;
      return `
        <button class="card" data-test="${id}">
          <span class="card-icon">${RV.icons.clipboard}</span>
          <span class="card-title" style="display:block">${t.name}</span>
          <span class="card-sub" style="display:block">${t.subtitle} · ${RV.num(t.questions.length)} پرسش</span>
          <span class="card-sub" style="display:block;color:var(--primary-dark)">${lastLine(r)}</span>
        </button>`;
    }).join('');
    container.innerHTML = `
      <div class="screen stack">
        <div class="note">این آزمون‌ها ابزار غربالگری هستند و تشخیص نیستند. پاسخ‌ها بر اساس دو هفته‌ی اخیر داده می‌شود.</div>
        <div class="stack">${cards}</div>
        <button class="card" id="resultsLink">
          <span class="card-icon">${RV.icons.history}</span>
          <span class="card-title" style="display:block">نتایج و تاریخچه</span>
          <span class="card-sub" style="display:block">مرور نتایج پیشین آزمون‌ها</span>
        </button>
      </div>`;
    container.querySelectorAll('[data-test]').forEach((b) => {
      b.addEventListener('click', () => { location.hash = '#/test/' + b.dataset.test; });
    });
    container.querySelector('#resultsLink').addEventListener('click', () => { location.hash = '#/results'; });
  }

  function renderTest(container, id) {
    const test = RV.testsData[id];
    if (!test) { location.hash = '#/tests'; return; }
    let idx = -1;
    const answers = new Array(test.questions.length).fill(null);
    container.innerHTML = '<div class="screen" id="testArea"></div>';
    const area = container.querySelector('#testArea');

    function draw() {
      if (idx === -1) {
        area.innerHTML = `
          <div class="q-card stack">
            <h2 style="margin:0">${test.name}</h2>
            <p style="margin:0;color:var(--muted)">${test.subtitle}</p>
            <p style="margin:0">${test.intro}</p>
            <div class="note">${test.scaleNote}</div>
            <button class="btn btn-primary btn-block" id="startBtn">شروع آزمون</button>
            <button class="btn btn-ghost btn-block" id="backLink">بازگشت</button>
          </div>`;
        area.querySelector('#startBtn').addEventListener('click', () => { idx = 0; draw(); });
        area.querySelector('#backLink').addEventListener('click', () => { location.hash = '#/tests'; });
        return;
      }
      if (idx >= test.questions.length) { drawResult(); return; }
      const q = test.questions[idx];
      const pct = Math.round((idx / test.questions.length) * 100);
      area.innerHTML = `
        <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>
        <div class="q-card">
          <div class="q-count">پرسش ${RV.num(idx + 1)} از ${RV.num(test.questions.length)}</div>
          <div class="q-text">${q}</div>
          <div class="options">
            ${test.options.map((o) => `<button class="option-btn ${answers[idx] === o.value ? 'selected' : ''}" data-v="${o.value}">${o.label}</button>`).join('')}
          </div>
        </div>
        <div class="test-actions">
          <button class="btn btn-ghost" id="prevQ" ${idx === 0 ? 'disabled' : ''}>قبلی</button>
          <button class="btn btn-primary" id="nextQ" ${answers[idx] === null ? 'disabled' : ''}>${idx === test.questions.length - 1 ? 'مشاهده‌ی نتیجه' : 'بعدی'}</button>
        </div>`;
      area.querySelectorAll('.option-btn').forEach((b) => {
        b.addEventListener('click', () => {
          answers[idx] = Number(b.dataset.v);
          area.querySelectorAll('.option-btn').forEach((x) => x.classList.remove('selected'));
          b.classList.add('selected');
          area.querySelector('#nextQ').disabled = false;
        });
      });
      area.querySelector('#nextQ').addEventListener('click', () => {
        if (answers[idx] !== null) { idx++; draw(); }
      });
      area.querySelector('#prevQ').addEventListener('click', () => {
        if (idx > 0) { idx--; draw(); }
      });
    }

    function drawResult() {
      const score = answers.reduce((a, b) => a + b, 0);
      const band = findBand(test, score);
      saveResult(test, score, band);
      const unsafe = test.safetyQuestionIndex != null && answers[test.safetyQuestionIndex] >= 1;
      area.innerHTML = `
        <div class="screen stack">
          <div class="result-card tone-${band.tone}">
            <div style="font-size:.85rem;opacity:.85">نتیجه‌ی ${test.name}</div>
            <div class="score-big">${RV.num(score)} <span style="font-size:1rem;font-weight:400">از ${RV.num(test.max)}</span></div>
            <div class="band-pill">${band.label}</div>
            <p class="result-text">${band.text}</p>
          </div>
          ${unsafe ? '<div class="safety-box"><strong>لطفاً این پیام را جدی بگیرید</strong>' + test.safetyText + '</div>' : ''}
          <div class="note">به یاد داشته باشید: این نتیجه یک غربالگری اولیه است و تشخیص نیست. نتیجه در تاریخچه‌ی دستگاه شما ذخیره شد.</div>
          <div class="stack">
            <a class="btn btn-primary btn-block" href="#/breathing">تمرین تنفس را امتحان کنید</a>
            <a class="btn btn-ghost btn-block" href="#/diary/new">ثبت حال در دفترچه‌ی خاطرات</a>
            <a class="btn btn-ghost btn-block" href="#/">بازگشت به خانه</a>
          </div>
        </div>`;
    }
    draw();
  }

  function renderResults(container) {
    const list = RV.store.get('results', []);
    if (!list.length) {
      container.innerHTML = '<div class="screen"><div class="empty-state">هنوز نتیجه‌ای ثبت نشده است.<br><a href="#/tests">انجام یک آزمون</a></div></div>';
      return;
    }
    container.innerHTML = '<div class="screen">' + list.map((r) => `
      <div class="hist-item">
        <div class="hist-main">
          <div class="hist-title">${RV.esc(r.name)} — <span class="pill tone-${r.tone}">${RV.esc(r.band)}</span></div>
          <div class="hist-meta">امتیاز ${RV.num(r.score)} از ${RV.num(r.max)} · ${RV.fmtDateTime(r.ts)}</div>
        </div>
        <button class="del-btn" data-id="${r.id}" aria-label="حذف">${RV.icons.trash}</button>
      </div>`).join('') + '</div>';
    container.querySelectorAll('.del-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (!confirm('این نتیجه حذف شود؟')) return;
        RV.store.set('results', RV.store.get('results', []).filter((x) => String(x.id) !== b.dataset.id));
        renderResults(container);
      });
    });
  }

  RV.testsApp = { renderList, renderTest, renderResults };
})();
