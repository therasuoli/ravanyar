/* روان‌یار — دفترچه‌ی خاطرات (CBT) */
(function () {
  const MOOD_LABELS = {
    1: 'بسیار بد', 2: 'خیلی بد', 3: 'بد', 4: 'نسبتاً بد', 5: 'متعادل',
    6: 'نسبتاً خوب', 7: 'خوب', 8: 'خیلی خوب', 9: 'بسیار خوب', 10: 'عالی'
  };

  function moodTone(m) { return m >= 7 ? 'ok' : (m >= 4 ? 'warn' : 'danger'); }

  function chartSvg(entries) {
    const pts = entries.slice(-14);
    if (pts.length < 2) return '';
    const W = 320, H = 100, pad = 12;
    const step = (W - pad * 2) / (pts.length - 1);
    const xy = (e, i) => [
      (pad + i * step).toFixed(1),
      (H - pad - ((e.mood - 1) / 9) * (H - pad * 2)).toFixed(1)
    ];
    const line = pts.map((e, i) => xy(e, i).join(',')).join(' ');
    const dots = pts.map((e, i) => {
      const p = xy(e, i);
      return '<circle class="chart-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="3.2"></circle>';
    }).join('');
    return `<svg class="mood-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="نمودار روند حال">
      <line class="chart-axis" x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}"></line>
      <polyline class="chart-line" points="${line}"></polyline>${dots}</svg>`;
  }

  function renderList(container) {
    const all = RV.store.get('diary', []);
    const entries = all.slice().sort((a, b) => b.ts - a.ts);
    const chrono = all.slice().sort((a, b) => a.ts - b.ts);
    const chart = chartSvg(chrono);
    container.innerHTML = `<div class="screen stack">
      <button class="btn btn-primary btn-block" id="newEntry">ثبت خاطره‌ی جدید</button>
      ${chart
        ? '<div><div class="section-title">روند حال شما</div>' + chart + '<div style="color:var(--muted);font-size:.75rem;margin-top:4px">از قدیمی‌تر (چپ) به جدیدتر (راست) — حداکثر ۱۴ خاطره‌ی آخر</div></div>'
        : '<div class="empty-state">با ثبت دو خاطره، نمودار روند حال شما اینجا نمایش داده می‌شود.</div>'}
      <div class="section-title">خاطرات (${RV.num(entries.length)})</div>
      ${entries.length ? entries.map((e) => `
        <button class="entry-card" data-id="${e.id}">
          <div class="entry-head">
            <span class="pill tone-${moodTone(e.mood)}">حال: ${RV.num(e.mood)} از ۱۰</span>
            <span class="entry-date">${RV.fmtDateTime(e.ts)}</span>
          </div>
          ${e.emotions && e.emotions.length ? '<div class="chips" style="margin-top:8px">' + e.emotions.map((x) => '<span class="chip mini on">' + RV.esc(x) + '</span>').join('') + '</div>' : ''}
          <p class="entry-snip">${RV.esc(e.situation || '')}</p>
        </button>`).join('')
        : '<div class="empty-state">هنوز خاطره‌ای ثبت نشده است. نوشتن احساسات به شناخت الگوهای ذهنی کمک می‌کند.</div>'}
    </div>`;
    container.querySelector('#newEntry').addEventListener('click', () => { location.hash = '#/diary/new'; });
    container.querySelectorAll('.entry-card').forEach((c) => {
      c.addEventListener('click', () => { location.hash = '#/diary/entry/' + c.dataset.id; });
    });
  }

  function renderNew(container) {
    const selected = new Set();
    container.innerHTML = `<div class="screen">
      <form id="diaryForm" novalidate>
        <div class="field">
          <label for="moodRange">حال و احساس کلی شما در این لحظه چگونه است؟</label>
          <div class="mood-value" id="moodVal">۵</div>
          <div class="mood-label" id="moodLbl">متعادل</div>
          <input type="range" id="moodRange" min="1" max="10" step="1" value="5">
        </div>
        <div class="field">
          <label>چه احساساتی را تجربه کردید؟ (اختیاری — چند گزینه)</label>
          <div class="chips" id="emoChips">
            ${RV.emotionList.map((x) => '<button type="button" class="chip" data-emo="' + RV.esc(x) + '">' + RV.esc(x) + '</button>').join('')}
          </div>
        </div>
        <div class="field">
          <label for="intRange">شدت این احساسات</label>
          <div class="mood-value" id="intVal">۵</div>
          <input type="range" id="intRange" min="1" max="10" step="1" value="5">
        </div>
        <div class="field">
          <label for="situation">موقعیت: چه اتفاقی افتاد؟</label>
          <textarea id="situation" placeholder="شرح کوتاه موقعیت؛ مثلاً: از صبح با همکارم بحث شد..."></textarea>
        </div>
        <div class="field">
          <label for="thoughts">افکار خودکار: چه فکرهایی از ذهنتان گذشت؟</label>
          <textarea id="thoughts" placeholder="مثلاً: فکر کردم هیچ‌کس قدرم را نمی‌داند..."></textarea>
          <div class="hint">در CBT دیدن رابطه‌ی «موقعیت، فکر، احساس» قدم اول تغییر است.</div>
        </div>
        <div class="field">
          <label for="behavior">رفتار: چگونه واکنش نشان دادید؟ (اختیاری)</label>
          <textarea id="behavior" placeholder="مثلاً: گوشه‌گیری کردم و سرگرمی‌های بی‌هدف انجام دادم..."></textarea>
        </div>
        <div class="field">
          <label for="alt">فکر جایگزین: راه دیگری برای نگاه به این موقعیت چیست؟ (اختیاری)</label>
          <textarea id="alt" placeholder="مثلاً: یک بحث به معنای بی‌ارزش بودن من نیست..."></textarea>
        </div>
        <div class="err" id="formErr" hidden>لطفاً «موقعیت» و «افکار خودکار» را پر کنید.</div>
        <button class="btn btn-primary btn-block" type="submit">ذخیره‌ی خاطره</button>
        <button class="btn btn-ghost btn-block" type="button" id="cancelBtn" style="margin-top:10px">انصراف</button>
      </form>
    </div>`;
    const mood = container.querySelector('#moodRange');
    const moodVal = container.querySelector('#moodVal');
    const moodLbl = container.querySelector('#moodLbl');
    mood.addEventListener('input', () => {
      moodVal.textContent = RV.num(mood.value);
      moodLbl.textContent = MOOD_LABELS[Number(mood.value)];
    });
    const intR = container.querySelector('#intRange');
    const intVal = container.querySelector('#intVal');
    intR.addEventListener('input', () => { intVal.textContent = RV.num(intR.value); });
    container.querySelectorAll('#emoChips .chip').forEach((ch) => {
      ch.addEventListener('click', () => {
        const v = ch.dataset.emo;
        if (selected.has(v)) { selected.delete(v); ch.classList.remove('on'); }
        else { selected.add(v); ch.classList.add('on'); }
      });
    });
    container.querySelector('#cancelBtn').addEventListener('click', () => { location.hash = '#/diary'; });
    container.querySelector('#diaryForm').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const situation = container.querySelector('#situation').value.trim();
      const thoughts = container.querySelector('#thoughts').value.trim();
      if (!situation || !thoughts) {
        container.querySelector('#formErr').hidden = false;
        return;
      }
      const list = RV.store.get('diary', []);
      list.push({
        id: RV.uid(), ts: Date.now(),
        mood: Number(mood.value), emotions: Array.from(selected), intensity: Number(intR.value),
        situation: situation, thoughts: thoughts,
        behavior: container.querySelector('#behavior').value.trim(),
        alternative: container.querySelector('#alt').value.trim()
      });
      RV.store.set('diary', list);
      location.hash = '#/diary';
    });
  }

  function renderDetail(container, id) {
    const e = RV.store.get('diary', []).find((x) => String(x.id) === String(id));
    if (!e) { location.hash = '#/diary'; return; }
    const sec = (label, text) => text
      ? '<div class="detail-sec"><div class="detail-label">' + label + '</div><div class="detail-text">' + RV.esc(text) + '</div></div>'
      : '';
    container.innerHTML = `<div class="screen stack">
      <div class="entry-head">
        <span class="pill tone-${moodTone(e.mood)}">حال: ${RV.num(e.mood)} از ۱۰ — ${MOOD_LABELS[Number(e.mood)] || ''}</span>
        <span class="entry-date">${RV.fmtDateTime(e.ts)}</span>
      </div>
      ${e.emotions && e.emotions.length
        ? '<div class="chips">' + e.emotions.map((x) => '<span class="chip mini on">' + RV.esc(x) + '</span>').join('') + '</div>' +
          '<div class="detail-label">شدت احساسات: ' + RV.num(e.intensity) + ' از ۱۰</div>'
        : ''}
      ${sec('موقعیت', e.situation)}
      ${sec('افکار خودکار', e.thoughts)}
      ${sec('رفتار', e.behavior)}
      ${sec('فکر جایگزین', e.alternative)}
      <button class="btn btn-danger btn-block" id="delEntry">حذف این خاطره</button>
      <a class="btn btn-ghost btn-block" href="#/diary">بازگشت به فهرست</a>
    </div>`;
    container.querySelector('#delEntry').addEventListener('click', () => {
      if (!confirm('این خاطره برای همیشه حذف شود؟')) return;
      RV.store.set('diary', RV.store.get('diary', []).filter((x) => String(x.id) !== String(id)));
      location.hash = '#/diary';
    });
  }

  RV.diary = { renderList, renderNew, renderDetail };
})();
