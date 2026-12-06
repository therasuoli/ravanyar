/* روان‌یار — تمرین تنفس و زمین‌گیری ۵-۴-۳-۲-۱ */
(function () {
  /* ---------- تنفس ---------- */
  const PATTERNS = {
    relax478: {
      name: '۴-۷-۸ آرام‌بخش',
      desc: 'الگوی آرام‌بخش؛ مناسب کاهش تنش و پیش از خواب',
      phases: [
        { k: 'inhale', t: 4, label: 'دم — از بینی نفس بکشید' },
        { k: 'hold', t: 7, label: 'نگه دارید' },
        { k: 'exhale', t: 8, label: 'بازدم — آرام از دهان خارج کنید' }
      ]
    },
    box: {
      name: 'جعبه‌ای ۴-۴-۴-۴',
      desc: 'الگوی متعادل؛ مناسب بازگشت تمرکز و آرامش',
      phases: [
        { k: 'inhale', t: 4, label: 'دم — از بینی' },
        { k: 'hold', t: 4, label: 'نگه دارید' },
        { k: 'exhale', t: 4, label: 'بازدم — از دهان' },
        { k: 'hold', t: 4, label: 'نگه دارید (شش خالی)' }
      ]
    }
  };

  let bTimer = null, bState = null;
  let bCircle = null, bPhase = null, bCount = null, bRound = null, bBtn = null;
  let bPattern = 'relax478', bRounds = 8;

  function bStop(done) {
    if (bTimer) { clearInterval(bTimer); bTimer = null; }
    if (bCircle) { bCircle.style.transitionDuration = '1s'; bCircle.style.transform = 'scale(1)'; }
    if (bPhase) bPhase.textContent = done ? 'تمرین کامل شد؛ خوب بود.' : '';
    if (bCount) bCount.textContent = '';
    if (bRound) bRound.textContent = done ? 'هر وقت لازم شد، دوباره تکرار کنید.' : '';
    if (bBtn) {
      bBtn.textContent = 'شروع تمرین';
      bBtn.classList.remove('btn-danger');
      bBtn.classList.add('btn-primary');
    }
    bState = null;
  }

  function bStep() {
    const pat = PATTERNS[bState.pattern];
    if (bState.phase >= pat.phases.length) { bState.phase = 0; bState.round++; }
    if (bState.round > bState.rounds) { bStop(true); return; }
    const ph = pat.phases[bState.phase];
    bPhase.textContent = ph.label;
    bRound.textContent = 'دور ' + RV.num(bState.round) + ' از ' + RV.num(bState.rounds);
    if (ph.k === 'inhale') {
      bCircle.style.transitionDuration = ph.t + 's';
      bCircle.style.transform = 'scale(1.5)';
    } else if (ph.k === 'exhale') {
      bCircle.style.transitionDuration = ph.t + 's';
      bCircle.style.transform = 'scale(1)';
    }
    let left = ph.t;
    bCount.textContent = RV.num(left);
    bTimer = setInterval(() => {
      left--;
      if (left <= 0) {
        clearInterval(bTimer);
        bTimer = null;
        bState.phase++;
        bStep();
      } else {
        bCount.textContent = RV.num(left);
      }
    }, 1000);
  }

  function renderBreathing(container) {
    container.innerHTML = `<div class="screen stack">
      <div class="note">در جای راحت بنشینید و شانه‌ها را رها کنید. توجه خود را روی حرکت دایره بگذارید و با آن هماهنگ نفس بکشید.</div>
      <div class="q-card">
        <div class="field"><label>الگوی تنفس</label>
          <div class="seg" id="patSeg">
            <button type="button" class="seg-btn on" data-p="relax478">۴-۷-۸ آرام‌بخش</button>
            <button type="button" class="seg-btn" data-p="box">جعبه‌ای ۴-۴-۴-۴</button>
          </div>
          <div class="hint" id="patDesc">${PATTERNS.relax478.desc}</div>
        </div>
        <div class="field"><label>تعداد دور</label>
          <div class="seg" id="roundSeg">
            <button type="button" class="seg-btn" data-r="4">۴ دور</button>
            <button type="button" class="seg-btn on" data-r="8">۸ دور</button>
          </div>
        </div>
      </div>
      <div class="breath-wrap">
        <div class="breath-stage"><div class="breath-circle" id="bCircle"><span class="count-num" id="bCount"></span></div></div>
        <div class="phase-label" id="bPhase"></div>
        <div class="round-info" id="bRound"></div>
      </div>
      <button class="btn btn-primary btn-block" id="bBtn">شروع تمرین</button>
    </div>`;
    bCircle = container.querySelector('#bCircle');
    bPhase = container.querySelector('#bPhase');
    bCount = container.querySelector('#bCount');
    bRound = container.querySelector('#bRound');
    bBtn = container.querySelector('#bBtn');
    container.querySelectorAll('#patSeg .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        container.querySelectorAll('#patSeg .seg-btn').forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
        bPattern = b.dataset.p;
        container.querySelector('#patDesc').textContent = PATTERNS[bPattern].desc;
      });
    });
    container.querySelectorAll('#roundSeg .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        container.querySelectorAll('#roundSeg .seg-btn').forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
        bRounds = Number(b.dataset.r) || 8;
      });
    });
    bBtn.addEventListener('click', () => {
      if (bState) { bStop(false); return; }
      bState = { pattern: bPattern, rounds: bRounds, round: 1, phase: 0 };
      bBtn.textContent = 'توقف تمرین';
      bBtn.classList.add('btn-danger');
      bBtn.classList.remove('btn-primary');
      bStep();
    });
    RV.onCleanup(() => bStop(false));
  }

  /* ---------- زمین‌گیری ۵-۴-۳-۲-۱ ---------- */
  const G_STEPS = [
    { n: 5, title: '۵ چیزی که می‌بینید', hint: 'به اطراف نگاه کنید و نام ۵ چیز را بنویسید؛ رنگ، شکل و جزئیات آن‌ها را ببینید.', ph: 'مثلاً: فنجان آبی روی میز' },
    { n: 4, title: '۴ چیزی که لمس می‌کنید', hint: 'توجه را به حس لامس ببرید؛ سطح، دما و بافت اشیاء اطراف را حس کنید.', ph: 'مثلاً: بافت صندلی زیر دست' },
    { n: 3, title: '۳ صدایی که می‌شنوید', hint: 'برای لحظه‌ای سکوت کنید و به صداهای دور و نزدیک گوش دهید.', ph: 'مثلاً: صدای پرنده پشت پنجره' },
    { n: 2, title: '۲ بویی که استشمام می‌کنید', hint: 'دو بو را در اطراف پیدا کنید یا دو بو را که دوست دارید به یاد بیاورید.', ph: 'مثلاً: عطر یا بوی چای تازه' },
    { n: 1, title: '۱ چیزی که مزه می‌کنید', hint: 'مزه‌ی فعلی دهان یا یک مزه‌ی آشنا را حس کنید.', ph: 'مثلاً: طعم چای یا آبنبات نعنایی' }
  ];

  function renderGrounding(container) {
    let i = 0;
    const answers = G_STEPS.map((s) => new Array(s.n).fill(''));
    container.innerHTML = '<div class="screen" id="gArea"></div>';
    const area = container.querySelector('#gArea');

    function draw() {
      if (i >= G_STEPS.length) {
        area.innerHTML = `<div class="screen stack">
          <div class="result-card tone-ok">
            <div class="score-big">تمرین کامل شد</div>
            <p class="result-text" style="text-align:center">با آوردن توجه به همین لحظه، سیستم عصبی شما آرام‌تر می‌شود. هر وقت اضطراب گرفت، همین مسیر را از نو طی کنید.</p>
          </div>
          <button class="btn btn-primary btn-block" id="gAgain">تمرین مجدد</button>
          <a class="btn btn-ghost btn-block" href="#/">بازگشت به خانه</a>
        </div>`;
        area.querySelector('#gAgain').addEventListener('click', () => { i = 0; draw(); });
        return;
      }
      const s = G_STEPS[i];
      area.innerHTML = `<div class="screen stack">
        <div class="ob-dots">${G_STEPS.map((_, k) => '<span class="ob-dot ' + (k === i ? 'on' : '') + '"></span>').join('')}</div>
        <div class="q-card">
          <div class="g-title">${s.title}</div>
          <div class="g-hint">${s.hint}</div>
          <div style="margin-top:12px">
            ${Array.from({ length: s.n }, (_, k) => '<div class="g-input"><input type="text" placeholder="' + s.ph + '" value="' + RV.esc(answers[i][k]) + '" aria-label="مورد ' + RV.num(k + 1) + '"></div>').join('')}
          </div>
        </div>
        <div class="test-actions">
          <button class="btn btn-ghost" id="gPrev" ${i === 0 ? 'disabled' : ''}>قبلی</button>
          <button class="btn btn-primary" id="gNext">${i === G_STEPS.length - 1 ? 'پایان تمرین' : 'بعدی'}</button>
        </div>
      </div>`;
      area.querySelectorAll('.g-input input').forEach((inp, k) => {
        inp.addEventListener('input', () => { answers[i][k] = inp.value; });
      });
      area.querySelector('#gPrev').addEventListener('click', () => { if (i > 0) { i--; draw(); } });
      area.querySelector('#gNext').addEventListener('click', () => { i++; draw(); });
    }
    draw();
  }

  RV.relax = { renderBreathing, renderGrounding };
})();
