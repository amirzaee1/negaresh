'use strict';
// نگرش فروش · فیلم تعاملی
// The film plays chapter by chapter (media/p1…p12). When a chapter ends, a question card
// sits over its last frame; the answer comes back later (plan → network table → message for the sponsor).
// Nothing is sent anywhere: choices stay in this browser (localStorage).

const FR = [854, 846, 4941, 1184, 3513, 1304, 4398, 3877, 4346, 4095, 1825, 1040]; // chapter lengths, frames @30
const TITLES = ['قلاب', 'امتحانی یا جدی', 'یه کار معمولی چقدر پول می‌خواد؟', 'حالا اینجا', 'پول از کجا میاد؟', 'نگار', 'سه طرح شروع',
  'پورسانت شبکه', 'حرفه‌ای‌ها حرفه‌ای شروع می‌کنن', '«ولی…»', 'سی روز اول', 'جمع‌بندی و قدم اول'];
const ASK = ['wish', 'mode', 'biz', null, 'spend', null, 'plan', 'net', 'branch', 'vali', 'step', 'end'];
let acc = 0;
const PARTS = FR.map((f, i) => { const p = { src: `media/p${i + 1}.mp4`, start: acc / 30, dur: f / 30 }; acc += f; return p; });
const TOTAL = acc / 30;

const $ = (s) => document.querySelector(s);
const vids = [$('#vA'), $('#vB')];
const stage = $('#stage'), shade = $('#shade'), bar = $('#progress'), screenEl = $('#screen');
const loading = $('#loading'), pausedHint = $('#paused'), muteBtn = $('#mute'), menu = $('#menu');
const fa = (n) => Number(n).toLocaleString('fa-IR');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'negaresh-film-1';
const st = Object.assign({ wish: '', mode: '', biz: '', spend: 3, plan: '', per: '', branch: false, vali: '', step: '' }, load());
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode */ } }
let phase = 'intro', part = 0, cur = 0, muted = false;
const video = () => vids[cur];
const other = () => vids[1 - cur];
const prime = (v) => { try { const m = v.muted; v.muted = true; const p = v.play(); if (p && p.then) p.then(() => { if (v !== video() || phase !== 'play') v.pause(); v.muted = muted; }).catch(() => { v.muted = m; }); } catch (e) { /* ignore */ } };

// ---------- data ----------
const WISH = ['درآمدم', 'وقتم', 'اینکه رئیس خودم باشم'];
const BIZ = {
  shop: ['مغازه', 'حدود ۹۰۰ میلیون تا ۱٫۸ میلیارد', 'فقط رهنش ۱۰۰ تا ۵۰۰ میلیونه، به‌اضافه‌ی ماهی ۲۰ تا ۵۰ میلیون اجاره.'],
  salon: ['سالن زیبایی', 'حدود ۷۰۰ میلیون تا ۱٫۵ میلیارد', 'مغازه، دوره، مدرک، و ۳۰۰ تا ۵۰۰ میلیون فقط برای تجهیزات.'],
  cafe: ['کافی‌شاپ', 'حدود ۲ تا ۳٫۵ میلیارد', 'فقط تجهیزات پایه‌ش حدود یک میلیارده.'],
  page: ['پیج لباس', 'رهن نداره، ولی جنس و تبلیغ می‌خواد', 'هر اینفلوئنسر ۴٫۴ تا ۲۱ میلیون، و با قطعی اینترنت فروش به صفر می‌رسه.'],
};
const PLANS = {
  masraf: { t: 'طرح مصرف', pts: 12000, sale: 12, inc: 6, more: false, h: 92, line: 'یعنی تقریباً نصف فروشت مال خودته.' },
  roshd: { t: 'طرح رشد', pts: 25000, sale: 25, inc: 13, more: true, h: 118, line: 'فروش دو برابر، درآمد بیشتر از دو برابر.' },
  business: { t: 'طرح بیزنس', pts: 50000, sale: 50, inc: 30, more: true, h: 148, line: 'فقط از فروش خودت، بدون حتی یه نفر توی شبکه.' },
};
const NET = { 5: [100, 7, 10], 10: [200, 13, 14], 25: [500, 30, 40], 50: [1000, 60, 70] };
const VALI = {
  time: ['وقت ندارم', 'هفته‌ای چند ساعت، کنار زندگیت: توی راه، وقت ناهار، آخر شب. همین‌جوری ادامه بدی، پنج سال دیگه هم همین‌قدر وقت داری.'],
  wife: ['باید مشورت کنم', 'خیلی هم خوب. از حامیت بخواه یه وقت بذاره که با خانواده‌ت بشینین. تصمیمی که با هم گرفته بشه، محکم‌تره.'],
  sell: ['بلد نیستم بفروشم', 'فروش یعنی تجربه‌ت رو صادقانه تعریف کنی. بقیه‌ش توی آموزش نِکسا، و تمرینش توی آزمایشگاه دیالوگ.'],
  run: ['دنبال آدما نمی‌دوم', 'لازم نیست. کار ما مشاوره‌ست، نه اصرار. اگه نخواست، رفاقتتون سر جاشه.'],
  pyramid: ['هرمی نیست؟', 'محکش: پول از کجا میاد؟ اینجا هیچ پولی بابت ثبت‌نام داده نمی‌شه؛ فقط از فروش کالا. مجوز شرکت رو از حامیت بخواه و توی سایت وزارت صمت چکش کن.'],
};
const STEPS = ['خودم مصرف کنم', 'لیست ۲۰ نفره بنویسم', 'لیست رو با حامیم مرور کنم', 'یه جلسه‌ی خونگی بذارم', 'هر روز یه کم توی نِکسا'];

// ---------- screens ----------
function setShade(on) { shade.classList.toggle('on', on); }
function render() {
  screenEl.classList.toggle('is-intro', phase === 'intro');
  screenEl.classList.toggle('is-end', phase === 'ask' && ASK[part] === 'end');
  pausedHint.classList.add('hidden');
  $('#chap').textContent = phase === 'intro' ? '' : `${fa(part + 1)} · ${TITLES[part]}`;
  setShade(phase === 'ask');
  if (phase === 'intro') {
    const back = Object.values(st).some((v) => v && v !== 3);
    stage.innerHTML = `<div class="intro"><div class="panel">
      <div class="brand">نَفیس · نِکسا</div>
      <h1>اگه همین الان می‌تونستی <b>یه چیز</b> رو توی زندگیت عوض کنی… چی بود؟</h1>
      <p>یه فیلم ۱۸ دقیقه‌ای، توی ۱۲ فصل. وسطش، چند جا خودت انتخاب می‌کنی. صدای گوشیت رو روشن کن.</p>
      <button class="primary" id="start" type="button">شروع فیلم ▶</button>
      ${back ? '<button class="ghost" id="restart" type="button">انتخاب‌های قبلیم رو پاک کن</button>' : ''}</div></div>`;
    $('#start').onclick = start;
    if (back) $('#restart').onclick = () => { localStorage.removeItem(KEY); location.reload(); };
  } else if (phase === 'ask') {
    ask(ASK[part]);
  } else {
    stage.innerHTML = '';
  }
}

function card(html) { stage.innerHTML = `<div class="panel">${html}</div>`; }
function choiceBtns(map, key, cls = '') {
  return `<div class="choices ${cls}">${Object.entries(map).map(([k, v]) => `<button class="choice ${st[key] === k ? 'picked' : ''}" data-k="${esc(k)}" type="button">${v}</button>`).join('')}</div>`;
}
function bindChoices(key, after) {
  stage.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => {
    stage.querySelectorAll('.choice').forEach((x) => x.classList.toggle('picked', x === b));
    st[key] = b.dataset.k; save(); prime(other()); after(b.dataset.k);
  }));
}
const goBtn = (label = 'ادامه‌ی فیلم ←') => `<button class="primary go" id="go" type="button">${label}</button>`;
function bindGo() { const g = $('#go'); if (g) g.onclick = () => next(); }
function reply(html) { const r = $('#reply'); r.innerHTML = html; if (!$('#go')) { r.insertAdjacentHTML('afterend', goBtn()); bindGo(); } }

function ask(k) {
  if (k === 'wish') {
    card(`<span class="eyebrow">قبل از اینکه ادامه بدیم…</span><h1>اگه یه چیز رو می‌تونستی عوض کنی، <b>چی بود؟</b></h1>
      ${choiceBtns(Object.fromEntries(WISH.map((w) => [w, w])), 'wish', 'one')}<div class="reply" id="reply"></div>`);
    bindChoices('wish', (v) => reply(`<b>«${esc(v)}»</b><span class="soft">تا آخر فیلم نگهش دار. آخرش دوباره ازت می‌پرسیم.</span>`));
  } else if (k === 'mode') {
    card(`<span class="eyebrow">روراست جواب بده</span><h1>تو چطوری میای؟</h1>
      ${choiceBtns({ t: 'امتحانی', j: 'جدی' }, 'mode')}<div class="reply" id="reply"></div>`);
    bindChoices('mode', (v) => reply(v === 'j'
      ? '<b>جدی بیای،</b> یه کسب‌وکار واقعی می‌سازی.'
      : '<b>امتحانی بیای،</b> امتحانی نتیجه می‌گیری.<span class="soft">ادامه‌ی فیلم رو ببین؛ شاید نظرت عوض شد.</span>'));
  } else if (k === 'biz') {
    card(`<span class="eyebrow">تا حالا به کدومش فکر کرده بودی؟</span><h1>اگه می‌خواستی <b>کار خودت</b> رو راه بندازی…</h1>
      ${choiceBtns(Object.fromEntries(Object.entries(BIZ).map(([k2, v]) => [k2, v[0]])), 'biz')}<div class="reply" id="reply"></div>`);
    bindChoices('biz', (v) => { const b = BIZ[v]; reply(`${esc(b[0])}: <b>${esc(b[1])}</b><span class="soft">${esc(b[2])} و درآمدش هم تضمینی نیست.</span>`); });
  } else if (k === 'spend') {
    card(`<span class="eyebrow">یه حساب کوچیک</span><h1>ماهی چقدر برای <b>شامپو، کرم و بهداشتی</b> خرج می‌کنی؟</h1>
      <div class="count"><b id="cnt"></b><span>میلیون تومن در ماه</span></div>
      <input id="range" type="range" min="1" max="20" step="1" value="${st.spend * 2}" aria-label="خرج ماهانه">
      <button class="primary" id="calc" type="button">حساب کن</button><div class="reply" id="reply"></div>`);
    const r = $('#range');
    const upd = () => { st.spend = +r.value / 2; $('#cnt').textContent = fa(st.spend); r.style.setProperty('--p', `${100 - ((r.value - 1) / 19) * 100}%`); };
    r.oninput = upd; upd();
    $('#calc').onclick = () => {
      save(); prime(other()); $('#calc').remove();
      const y = st.spend * 12;
      reply(`سالی <b>${fa(y)} میلیون</b> می‌دی و برنمی‌گرده.<span class="soft">اینجا همین خرید حدود ۳۰٪ ارزون‌تره (سالی حدود ${fa(Math.round(y * 0.3 * 10) / 10)} میلیون کمتر)، و تازه می‌شه سرمایه‌ی کارت.</span>`);
    };
  } else if (k === 'plan') {
    card(`<span class="eyebrow">فقط از فروش خودت · بدون شبکه</span><h1>تو با کدوم طرح <b>شروع می‌کنی؟</b></h1>
      <div class="plans">${Object.entries(PLANS).map(([k2, p]) => `<button class="plan ${st.plan === k2 ? 'picked' : ''}" data-k="${k2}" type="button" style="min-height:${p.h}px"><b>${p.t.replace('طرح ', '')}</b><span>${fa(p.pts)} امتیاز${k2 === 'business' ? '+' : ''}</span></button>`).join('')}</div>
      <div id="reply" class="reply"></div>`);
    const show = (k2) => {
      const p = PLANS[k2];
      reply(`<div class="nums"><div><b>${fa(p.pts)}</b><span>امتیاز</span></div><div><b>${fa(p.sale)}</b><span>میلیون فروش</span></div><div><b>${fa(p.inc)}${p.more ? '+' : ''}</b><span>میلیون درآمد</span></div></div>
        <span class="soft" style="text-align:center">${p.line} حساب نمونه‌ست، نه قول.</span>`);
    };
    stage.querySelectorAll('.plan').forEach((b) => b.addEventListener('click', () => {
      stage.querySelectorAll('.plan').forEach((x) => x.classList.toggle('picked', x === b));
      st.plan = b.dataset.k; save(); prime(other()); show(st.plan);
    }));
    if (st.plan) show(st.plan);
  } else if (k === 'net') {
    card(`<span class="eyebrow">+ علاوه بر درآمد طرحت</span><h1>شبکه‌ی ۲۰ نفره‌ت، هر نفر ماهی <b>چقدر</b> بفروشه؟</h1>
      ${choiceBtns({ 5: '۵ میلیون', 10: '۱۰ میلیون', 25: '۲۵ میلیون', 50: '۵۰ میلیون' }, 'per')}<div class="reply" id="reply"></div>`);
    const show = (v) => {
      const [all, lo, hi] = NET[v]; const p = PLANS[st.plan] || PLANS.masraf;
      reply(`<table class="tbl"><tbody>
        <tr><td>فروش کل شبکه</td><td>${fa(all)} م</td></tr>
        <tr><td>پورسانت شبکه‌ی تو</td><td>${fa(lo)} تا ${fa(hi)} م</td></tr>
        <tr><td>درآمد ${p.t}${st.plan ? '' : ' (فرض)'}</td><td>${fa(p.inc)}${p.more ? '+' : ''} م</td></tr>
        <tr class="t"><td>جمع ماهانه‌ی تو</td><td>${fa(lo + p.inc)} تا ${fa(hi + p.inc)} م</td></tr></tbody></table>
        <span class="soft">حساب نمونه، نه قول. خیلی‌ها به این عددها نمی‌رسن؛ کار و زمان می‌خواد.</span>`);
    };
    bindChoices('per', show);
    if (st.per) show(st.per);
  } else if (k === 'branch') {
    card(`<span class="eyebrow">مثل اون کشاورز</span><h1>تو هم شاخه‌ت رو <b>می‌شکنی؟</b></h1>
      <div class="hold" id="hold" role="button" tabindex="0" aria-label="برای شکستن شاخه، نگه دار">
        <svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="64" fill="none" stroke="rgba(251,246,238,.15)" stroke-width="6"/>
        <circle id="ring" cx="75" cy="75" r="64" fill="none" stroke="#E5602A" stroke-width="6" stroke-linecap="round" stroke-dasharray="402" stroke-dashoffset="402" transform="rotate(-90 75 75)"/>
        <g class="beat"><text x="75" y="88" text-anchor="middle" font-size="40">🪽</text></g></svg>
        <p id="holdTxt">انگشتت رو نگه دار…</p></div><div class="reply" id="reply"></div>`);
    setupHold(() => { st.branch = true; save(); $('#holdTxt').textContent = 'شکست.'; reply('<b>حالا تازه بال‌هات رو پیدا می‌کنی.</b><span class="soft">حرفه‌ای‌ها از همون اول، حرفه‌ای شروع می‌کنن.</span>'); });
  } else if (k === 'vali') {
    card(`<span class="eyebrow">کدوم «ولی» مال تو بود؟</span><h1>هنوز یه <b>ولی</b> داری؟</h1>
      ${choiceBtns(Object.fromEntries(Object.entries(VALI).map(([k2, v]) => [k2, v[0]])), 'vali')}<div class="reply" id="reply"></div>`);
    bindChoices('vali', (v) => reply(`<span style="font-size:15px">${esc(VALI[v][1])}</span>`));
  } else if (k === 'step') {
    card(`<span class="eyebrow">سی روز اول</span><h1>از فردا، <b>اولین قدمت</b> کدومه؟</h1>
      ${choiceBtns(Object.fromEntries(STEPS.map((s, i) => [String(i), `${fa(i + 1)}. ${s}`])), 'step', 'one')}<div class="reply" id="reply"></div>`);
    bindChoices('step', () => reply('<b>قبول.</b><span class="soft">یادت باشه: زیر قیمت نفروش، توی سایت‌ها نذار، ادعای درمانی نکن.</span>'));
  } else if (k === 'end') {
    endCard();
  }
}

function message() {
  const p = PLANS[st.plan];
  const L = ['سلام، فیلم «نگرش فروش» رو دیدم.'];
  if (st.wish) L.push(`چیزی که می‌خوام عوض کنم: ${st.wish}.`);
  if (p) L.push(`برای شروع به ${p.t} فکر می‌کنم.`);
  if (st.mode === 'j') L.push('می‌خوام جدی شروع کنم.');
  if (st.vali) L.push(`هنوز یه سؤال دارم: «${VALI[st.vali][0]}».`);
  if (st.step !== '') L.push(`قدم اولم: ${STEPS[+st.step]}.`);
  L.push('کی وقت داری فرم مشاوره رو با هم پر کنیم؟');
  return L.join('\n');
}
function endCard() {
  const p = PLANS[st.plan];
  stage.innerHTML = `<div class="panel end">
    <span class="eyebrow">اولین قدمش همین امروزه</span>
    ${st.wish ? `<div class="recall">اول فیلم گفتی می‌خوای <b>«${esc(st.wish)}»</b> رو عوض کنی. هنوز یادته؟</div>` : ''}
    <h1>پیامت برای <b>حامیت</b> آماده‌ست</h1>
    <ul class="sum">
      ${p ? `<li>طرح: <b>${p.t}</b> · حدود ${fa(p.inc)}${p.more ? '+' : ''} میلیون از فروش خودت</li>` : ''}
      ${st.per ? `<li>با شبکه‌ی ۲۰ نفره، هر نفر ${fa(st.per)} میلیون: پورسانت ${fa(NET[st.per][1])} تا ${fa(NET[st.per][2])} میلیون</li>` : ''}
      ${st.step !== '' ? `<li>قدم اول: <b>${STEPS[+st.step]}</b></li>` : ''}
    </ul>
    <textarea id="msg" rows="6" aria-label="پیام برای حامی">${esc(message())}</textarea>
    <div class="row"><button class="primary" id="share" type="button">بفرست برای حامیم</button><button class="ghost" id="copy" type="button">کپی</button></div>
    <div class="reply" id="copied" style="text-align:center;min-height:0"></div>
    <button class="ghost" id="again" type="button">دوباره از اول ببینم</button>
    <span class="note">همه‌ی عددها حساب نمونه‌ست، نه قول. هیچ اطلاعاتی از این صفحه جایی فرستاده نمی‌شه.</span></div>`;
  const copy = async () => {
    try { await navigator.clipboard.writeText($('#msg').value); $('#copied').textContent = 'کپی شد. توی پیام‌رسانت برای حامیت بفرست.'; }
    catch (e) { $('#msg').select(); $('#copied').textContent = 'متن انتخاب شد؛ کپیش کن.'; }
  };
  $('#copy').onclick = copy;
  $('#share').onclick = async () => {
    if (navigator.share) { try { await navigator.share({ text: $('#msg').value }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    copy();
  };
  $('#again').onclick = () => { cur = 1 - cur; playPart(0); };
}

function setupHold(done) {
  const el = $('#hold'), ring = $('#ring'), NEED = 1500;
  let t0 = 0, raf = 0, prog = 0, fin = false, holding = false;
  const draw = () => ring.setAttribute('stroke-dashoffset', String(402 * (1 - prog)));
  const step = () => {
    if (fin || !holding) return;
    prog = Math.min(1, (performance.now() - t0) / NEED); draw();
    if (prog >= 1) { fin = true; try { navigator.vibrate && navigator.vibrate(180); } catch (e) { /* no vibration */ } prime(other()); done(); return; }
    raf = requestAnimationFrame(step);
  };
  const down = (e) => { e.preventDefault(); if (fin) return; holding = true; t0 = performance.now() - prog * NEED; raf = requestAnimationFrame(step); };
  const up = () => {
    if (fin) return; holding = false; cancelAnimationFrame(raf);
    const from = prog, t1 = performance.now();
    const back = () => { if (holding || fin) return; prog = Math.max(0, from - (performance.now() - t1) / 600); draw(); if (prog > 0) requestAnimationFrame(back); };
    requestAnimationFrame(back);
  };
  el.addEventListener('pointerdown', down);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => el.addEventListener(n, up));
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
  el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
}

// ---------- film ----------
function loadPart(el, i) {
  if (!PARTS[i] || el.dataset.part === String(i)) return;
  el.dataset.part = String(i); el.src = PARTS[i].src; el.preload = 'auto'; el.muted = muted; el.load();
}
function playPart(i) {
  part = i;
  const v = video();
  loadPart(v, i);
  if (v.currentTime > 0.5 && v.dataset.part === String(i)) v.currentTime = 0;
  const old = vids.find((x) => x !== v);
  v.classList.remove('hidden'); v.style.zIndex = '2'; old.style.zIndex = '1';
  const hideOld = () => { if (video() === v) { old.pause(); old.classList.add('hidden'); } };
  if (v.readyState >= 2) hideOld(); else v.addEventListener('playing', hideOld, { once: true });
  setTimeout(hideOld, 1500);
  phase = 'play'; menu.classList.add('hidden');
  render();
  v.play().catch(() => pausedHint.classList.remove('hidden'));
}
function next() {
  if (part + 1 >= PARTS.length) return;
  cur = 1 - cur; playPart(part + 1);
}
function partEnded() {
  if (ASK[part]) { phase = 'ask'; render(); loadPart(other(), part + 1); }
  else next();
}
vids.forEach((v) => {
  v.addEventListener('ended', () => { if (v === video() && phase === 'play') partEnded(); });
  v.addEventListener('timeupdate', () => {
    if (v !== video()) return;
    const t = PARTS[part].start + (v.currentTime || 0);
    bar.style.width = `${Math.min(100, (t / TOTAL) * 100)}%`;
    if (v.currentTime > 2) loadPart(other(), part + 1);
  });
  v.addEventListener('waiting', () => { if (v === video() && phase === 'play') loading.classList.remove('hidden'); });
  v.addEventListener('playing', () => { loading.classList.add('hidden'); pausedHint.classList.add('hidden'); });
  v.addEventListener('error', () => { if (v === video() && phase === 'play') { loading.classList.add('hidden'); toast('بارگذاری ویدیو کامل نشد. بزن تا دوباره امتحان کنه.'); } });
});
screenEl.addEventListener('click', (e) => {
  if (phase !== 'play' || e.target.closest('button, nav')) return;
  const v = video();
  if (v.paused) { v.play().catch(() => {}); pausedHint.classList.add('hidden'); }
  else { v.pause(); pausedHint.textContent = '▶ ادامه'; pausedHint.classList.remove('hidden'); }
});
function toast(msg) { pausedHint.textContent = msg; pausedHint.classList.remove('hidden'); setTimeout(() => { pausedHint.textContent = '▶ ادامه'; }, 4000); }
function start() { loadPart(other(), 1); prime(other()); playPart(0); }

// ---------- chapters menu ----------
$('#menuBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  if (!menu.classList.contains('hidden')) { menu.classList.add('hidden'); return; }
  if (phase === 'play') video().pause();
  menu.innerHTML = `<h2>فصل‌ها</h2>${TITLES.map((t, i) => `<button type="button" data-i="${i}" class="${i === part && phase !== 'intro' ? 'cur' : ''}"><i>${fa(i + 1)}</i><span>${t}</span><small>${fa(Math.round(PARTS[i].dur / 60) || 1)} دقیقه</small></button>`).join('')}
    <button type="button" id="closeMenu" style="justify-content:center;border:0;margin-top:8px">بستن</button>`;
  menu.classList.remove('hidden');
  menu.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { cur = 1 - cur; playPart(+b.dataset.i); }));
  $('#closeMenu').onclick = () => { menu.classList.add('hidden'); if (phase === 'play') video().play().catch(() => {}); };
});
muteBtn.addEventListener('click', (e) => {
  e.stopPropagation(); muted = !muted;
  vids.forEach((v) => (v.muted = muted)); muteBtn.textContent = muted ? '🔇' : '🔊';
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && phase === 'play') { video().pause(); pausedHint.classList.remove('hidden'); }
});

render();
loadPart(vids[0], 0); // buffer the first chapter while the intro is read
