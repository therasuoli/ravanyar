/* روان‌یار — ابزار EMDR (تحریک دوجهته) */
(function () {
  const SPEEDS = { slow: 2200, medium: 1400, fast: 850 };
  let raf = null, audio = null, timer = null;
  let running = false, startT = 0, side = 0, endAt = null;
  let stage = null, dot = null, glowL = null, glowR = null, statusEl = null, btn = null;
  let opts = { sound: true, vib: false, minutes: 0, period: SPEEDS.medium };

  function beep(pan) {
    try {
      if (!opts.sound) return;
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const t = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = 480;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      if (audio.createStereoPanner) {
        const p = audio.createStereoPanner();
        p.pan.value = pan;
        osc.connect(gain);
        gain.connect(p);
        p.connect(audio.destination);
      } else {
        osc.connect(gain);
        gain.connect(audio.destination);
      }
      osc.start(t);
      osc.stop(t + 0.32);
    } catch (e) {}
  }

  function vibrate() {
    try {
      if (opts.vib && navigator.vibrate) navigator.vibrate(45);
    } catch (e) {}
  }

  function frame(now) {
    if (!running) return;
    const t = now - startT;
    const p = (t % (opts.period * 2)) / opts.period;
    const tri = p <= 1 ? p : 2 - p;
    const w = stage.clientWidth;
    const amp = Math.max(40, w / 2 - 34);
    const x = Math.round(-amp + 2 * amp * tri);
    dot.style.transform = 'translateX(' + x + 'px)';
    const newSide = p <= 1 ? -1 : 1;
    if (newSide !== side) {
      side = newSide;
      beep(side);
      vibrate();
      if (glowL && glowR) {
        glowL.style.opacity = side < 0 ? '1' : '0';
        glowR.style.opacity = side > 0 ? '1' : '0';
      }
    }
    if (endAt && now >= endAt) { stop(true); return; }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    running = true;
    side = 0;
    startT = performance.now();
    endAt = opts.minutes ? startT + opts.minutes * 60000 : null;
    btn.textContent = 'توقف تمرین';
    btn.classList.add('btn-danger');
    btn.classList.remove('btn-primary');
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      if (!endAt) return;
      const s = Math.ceil(Math.max(0, endAt - performance.now()) / 1000);
      const mm = Math.floor(s / 60);
      const ss = RV.numStr(String(s % 60).padStart(2, '0'));
      statusEl.textContent = 'زمان باقی‌مانده: ' + RV.num(mm) + ':' + ss;
    }, 500);
    raf = requestAnimationFrame(frame);
  }

  function stop(finished) {
    running = false;
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    if (timer) { clearInterval(timer); timer = null; }
    if (dot) dot.style.transform = 'translateX(0)';
    if (glowL && glowR) { glowL.style.opacity = '0'; glowR.style.opacity = '0'; }
    if (audio) { try { audio.close(); } catch (e) {} audio = null; }
    if (btn) {
      btn.textContent = 'شروع تمرین';
      btn.classList.remove('btn-danger');
      btn.classList.add('btn-primary');
    }
    if (statusEl) statusEl.textContent = finished ? 'تمرین به پایان رسید. چند نفس عمیق بکشید.' : '';
  }

  function render(container) {
    container.innerHTML = `<div class="screen stack">
      <div class="note">این ابزار با حرکت نقطه‌ی نوری به چپ و راست و صدای دوجهته به آرام‌سازی و پردازش افکار کمک می‌کند. برای بهترین نتیجه از هدفون استفاده کنید و در جای راحت بنشینید.</div>
      <div class="note note-warn">این یک ابزار خودمراقبتی است، نه درمان تخصصی. اگر خاطره‌ی آزاردهنده‌ای قدرتمند شد، تمرین را متوقف کنید و با متخصص سلامت روان صحبت کنید.</div>
      <div class="q-card">
        <div class="field"><label>سرعت</label>
          <div class="seg" id="speedSeg">
            <button type="button" class="seg-btn" data-s="slow">آهسته</button>
            <button type="button" class="seg-btn on" data-s="medium">متوسط</button>
            <button type="button" class="seg-btn" data-s="fast">سریع</button>
          </div>
        </div>
        <div class="field"><label>مدت</label>
          <div class="seg" id="durSeg">
            <button type="button" class="seg-btn" data-m="2">۲ دقیقه</button>
            <button type="button" class="seg-btn" data-m="5">۵ دقیقه</button>
            <button type="button" class="seg-btn on" data-m="0">بدون محدودیت</button>
          </div>
        </div>
        <div class="toggle-row"><label for="sndChk">صدای دوجهته (هدفون)</label>
          <label class="switch"><input type="checkbox" id="sndChk" checked><span></span></label>
        </div>
        ${navigator.vibrate ? '<div class="toggle-row"><label for="vibChk">لرزش در هر جهت</label><label class="switch"><input type="checkbox" id="vibChk"><span></span></label></div>' : ''}
      </div>
      <div class="emdr-stage" id="emdrStage">
        <div class="emdr-glow l" id="glowL"></div>
        <div class="emdr-glow r" id="glowR"></div>
        <div class="emdr-dot" id="emdrDot"></div>
      </div>
      <div style="text-align:center;color:var(--muted);font-size:.85rem;min-height:24px" id="emdrStatus"></div>
      <button class="btn btn-primary btn-block" id="emdrBtn">شروع تمرین</button>
    </div>`;
    stage = container.querySelector('#emdrStage');
    dot = container.querySelector('#emdrDot');
    glowL = container.querySelector('#glowL');
    glowR = container.querySelector('#glowR');
    statusEl = container.querySelector('#emdrStatus');
    btn = container.querySelector('#emdrBtn');
    container.querySelectorAll('#speedSeg .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        container.querySelectorAll('#speedSeg .seg-btn').forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
        opts.period = SPEEDS[b.dataset.s];
      });
    });
    container.querySelectorAll('#durSeg .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        container.querySelectorAll('#durSeg .seg-btn').forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
        opts.minutes = Number(b.dataset.m) || 0;
      });
    });
    container.querySelector('#sndChk').addEventListener('change', (e) => { opts.sound = e.target.checked; });
    const vib = container.querySelector('#vibChk');
    if (vib) vib.addEventListener('change', (e) => { opts.vib = e.target.checked; });
    btn.addEventListener('click', () => { running ? stop(false) : start(); });
    RV.onCleanup(() => stop(false));
  }

  RV.emdr = { render };
})();
