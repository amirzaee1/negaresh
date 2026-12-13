"use strict";
document.documentElement.classList.add("js");
const $ = (s, r = document) => r.querySelector(s);
const fa = (n) => Number(n).toLocaleString("fa-IR");
const KEY = "negaresh-v9";
const st = Object.assign({ wish: "", mode: "", plan: "", per: 0, checks: [] }, safeLoad());
function safeLoad() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} updateMsg(); }
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// radio groups: buttons with role=radio inside a container
function radios(el, cur, onPick) {
  const bs = [...el.querySelectorAll('[role="radio"]')];
  const set = (b) => { bs.forEach((x) => x.setAttribute("aria-checked", String(x === b))); };
  bs.forEach((b, i) => {
    if (cur !== "" && (b.dataset.v ?? b.dataset.i) === String(cur)) set(b);
    b.addEventListener("click", () => { set(b); onPick(b.dataset.v ?? b.dataset.i); });
    b.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0;
      if (!d) return; e.preventDefault();
      const n = bs[(i + d + bs.length) % bs.length]; n.focus(); n.click();
    });
  });
}

// count-up for numbers
function count(el, to, { dur = 900, fmt = fa } = {}) {
  if (reduce) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// ۱. wish
radios($("#wish"), st.wish, (v) => { st.wish = v; $("#wish-note").textContent = `«${v}». یادت بمونه؛ آخر صفحه دوباره می‌پرسیم.`; save(); recall(); });
if (st.wish) $("#wish-note").textContent = `«${st.wish}». یادت بمونه؛ آخر صفحه دوباره می‌پرسیم.`;

// ۲. mode
const MODE = { t: "امتحانی بیای، امتحانی نتیجه می‌گیری.", j: "جدی بیای، یه کسب‌وکار واقعی می‌سازی." };
radios($("#mode"), st.mode, (v) => { st.mode = v; $("#mode-out").textContent = MODE[v]; save(); });
if (st.mode) $("#mode-out").textContent = MODE[st.mode];

// ۳. businesses
const BIZ = [
  { t: "مغازه‌ی کوچیک", img: "shop", c: "حدود ۹۰۰ میلیون تا ۱٫۸ میلیارد", lo: 900, hi: 1800,
    m: "فقط رهن یه مغازه‌ی ۱۲ تا ۳۵ متری ۱۰۰ تا ۵۰۰ میلیونه، به‌اضافه‌ی ماهی ۲۰ تا ۵۰ میلیون اجاره. حقوق یه شاگرد ماهی حدود ۲۲ میلیون. خرید یه مغازه‌ی ۱۵ متری؟ حدود ۱۲ میلیارد." },
  { t: "سالن زیبایی", img: "salon", c: "حدود ۷۰۰ میلیون تا ۱٫۵ میلیارد", lo: 700, hi: 1500,
    m: "مغازه‌ی حداقل ۱۲ متری، چند ماه دوره (۸ تا ۱۲ میلیون)، مدرک فنی‌وحرفه‌ای و کارت بهداشت. فقط یه دستگاه سرشور ۲۰ تا ۳۵ میلیونه؛ کل تجهیزات ۳۰۰ تا ۵۰۰ میلیون." },
  { t: "ناخن یا مژه", img: "nail", c: "۸ تا ۲۰ میلیون، ولی بدون مجوز", lo: 8, hi: 20,
    m: "دوره ۳ تا ۱۲ میلیون، کیت ناخن ۵ تا ۸ میلیون. ولی این بدون مغازه و بدون مجوزه. کار قانونی یعنی برگشتن به همون سالن، رهن و اجاره. و چند ماه ارزون کار کردن تا دستت راه بیفته." },
  { t: "کافی‌شاپ", img: "cafe", c: "حدود ۲ تا ۳٫۵ میلیارد", lo: 2000, hi: 3500,
    m: "فقط تجهیزات پایه (اسپرسو، آسیاب، یخچال و یخ‌ساز) حدود یک میلیارده. روزی ۱۰۰ فنجون بفروشی، فقط پول قهوه‌ش ماهی حدود ۲۷۰ میلیون می‌شه." },
  { t: "پیج فروش لباس", img: "home", c: "رهن نداره، ولی ریسک داره", lo: null,
    m: "جنس اول، عکاسی و تبلیغ می‌خواد. تبلیغ با هر اینفلوئنسر ۴٫۴ تا ۲۱ میلیون. هزینه‌ی پست بیش از سه برابر شده. توی قطعی اینترنت، فروش خیلی از پیج‌ها تقریباً صفر شد." },
];
const biz = $("#biz");
BIZ.forEach((b, i) => {
  const el = document.createElement("button");
  el.className = "bcard"; el.setAttribute("aria-expanded", "false");
  el.innerHTML = `<img src="img/${b.img}.webp" alt="" loading="lazy" width="110" height="86"><div><b>${b.t}</b><span class="cost">${b.c}</span></div><div class="more">${b.m}</div>`;
  el.addEventListener("click", () => el.setAttribute("aria-expanded", String(el.getAttribute("aria-expanded") !== "true")));
  biz.append(el);
});
const MAX = 3500;
const bars = $("#bars");
[...BIZ.filter((b) => b.lo !== null), { t: "اینجا", lo: 12, hi: 12, here: true }].forEach((b) => {
  const r = document.createElement("div");
  r.className = "brow" + (b.here ? " here" : "");
  const txt = b.here ? "یه سبد کالا، از حدود ۱۲" : b.lo === b.hi ? fa(b.lo) : `${fa(b.lo)} تا ${fa(b.hi)}`;
  r.innerHTML = `<span>${b.t.replace("‌ی کوچیک", "")}</span><div><div class="btrack"><i class="bfill lo" data-w="${Math.max(0.6, (b.hi / MAX) * 100)}"></i><i class="bfill" data-w="${Math.max(0.6, (b.lo / MAX) * 100)}"></i></div><span class="btxt">${txt}</span></div>`;
  bars.append(r);
});

// ۵. network sales calc
const net = $("#net");
function netCalc() { const v = +net.value; $("#net-o").textContent = `${fa(v)} میلیون تومن`; $("#net-r").innerHTML = `پورسانت کل شبکه: حداکثر <em>${fa(Math.round(v * 0.4))}</em> میلیون`; }
net.addEventListener("input", netCalc); netCalc();

// ۷. plans
const PLANS = [
  { k: "masraf", t: "طرح مصرف", pts: 12000, sale: 12, inc: 6, more: false, h: 96,
    p: "یعنی تقریباً نصف فروشت مال خودته. اونم از همون محصولایی که خودت و خانواده‌ت به‌هرحال هر ماه می‌خرین." },
  { k: "roshd", t: "طرح رشد", pts: 25000, sale: 25, inc: 13, more: true, h: 128,
    p: "فروشت تقریباً دو برابر شد، ولی درآمدت بیشتر از دو برابر. چون هر چی بالاتر می‌ری، درصد لول‌آپت بالاتر می‌ره." },
  { k: "business", t: "طرح بیزنس", pts: 50000, sale: 50, inc: 30, more: true, h: 164,
    p: "سی میلیون، فقط از فروش خودت. هنوز حتی یه نفر هم توی شبکه‌ت نیست." },
];
const plans = $("#plans");
PLANS.forEach((p) => {
  const b = document.createElement("button");
  b.className = "plan"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false"); b.dataset.v = p.k;
  b.style.minHeight = p.h + "px";
  b.innerHTML = `<b>${p.t.replace("طرح ", "")}</b><span>${fa(p.pts)} امتیاز${p.k === "business" ? "+" : ""}</span>`;
  plans.append(b);
});
const planOf = (k) => PLANS.find((p) => p.k === k);
function showPlan(k) {
  const p = planOf(k), o = $("#plan-out");
  if (!p) { o.innerHTML = `<p class="hint" style="margin:0">یکی از سه پله رو بزن.</p>`; return; }
  o.innerHTML = `<h3 style="margin:0 0 10px">${p.t}</h3><div class="row3">
    <div><b id="p1"></b><span>امتیاز</span></div>
    <div><b id="p2"></b><span>میلیون فروش</span></div>
    <div><b id="p3"></b><span>میلیون درآمد${p.more ? " و بیشتر" : ""}</span></div></div>
    <div class="split" aria-hidden="true"><i id="psplit"></i></div>
    <p>${p.p}</p>`;
  count($("#p1"), p.pts); count($("#p2"), p.sale); count($("#p3"), p.inc);
  requestAnimationFrame(() => requestAnimationFrame(() => { $("#psplit").style.width = (p.inc / p.sale) * 100 + "%"; }));
}
radios(plans, st.plan, (v) => { st.plan = v; showPlan(v); netTable(); save(); });
showPlan(st.plan);

// wheat
const cv = $("#field"), cx = cv.getContext("2d");
let raf = 0;
function sow(seeds) {
  cancelAnimationFrame(raf);
  const total = seeds * 70, dots = Math.min(total, 2600);
  $("#harvest").innerHTML = `${fa(seeds)} دونه ← <em>${fa(total)}</em> دونه`;
  const pts = Array.from({ length: dots }, () => [Math.random() * 620 + 10, Math.random() * 200 + 10]);
  let i = 0; const per = reduce ? dots : Math.max(4, Math.ceil(dots / 50));
  cx.clearRect(0, 0, 640, 220);
  const draw = () => {
    cx.fillStyle = "#C98B2E";
    for (const end = Math.min(dots, i + per); i < end; i++) { const [x, y] = pts[i]; cx.beginPath(); cx.ellipse(x, y, 3.2, 5.4, 0.5, 0, 7); cx.fill(); }
    if (i < dots) raf = requestAnimationFrame(draw);
  };
  draw();
}
radios($("#seeds"), "1", (v) => sow(+v));
sow(1);

// ۸. network table
const NET = [[5, 100, 7, 10], [10, 200, 13, 14], [25, 500, 30, 40], [50, 1000, 60, 70]];
const people = $("#people");
for (let i = 0; i < 20; i++) people.append(document.createElement("i"));
function netTable() {
  const [per, all, lo, hi] = NET[st.per] || NET[0];
  [...people.children].forEach((d, i) => { d.style.setProperty("--s", String(0.45 + (st.per + 1) * 0.13)); d.style.transitionDelay = (reduce ? 0 : i * 18) + "ms"; });
  const p = planOf(st.plan) || PLANS[0];
  const planNote = st.plan ? p.t : `${p.t} (طرحت رو توی بخش ۷ انتخاب کن)`;
  $("#net-tbl").innerHTML = `
    <tr><td>فروش هر نفر در ماه</td><td>${fa(per)} م</td></tr>
    <tr><td>فروش کل شبکه (۲۰ نفر)</td><td>${fa(all)} م</td></tr>
    <tr><td>پورسانت شبکه‌ی تو</td><td>${fa(lo)} تا ${fa(hi)} م</td></tr>
    <tr><td>درآمد ${planNote}</td><td>${fa(p.inc)}${p.more ? "+" : ""} م</td></tr>
    <tr class="total"><td>جمع ماهانه‌ی تو</td><td>${fa(lo + p.inc)} تا ${fa(hi + p.inc)} م</td></tr>`;
}
radios($("#per"), String(st.per), (v) => { st.per = +v; netTable(); save(); });
netTable();

// ۹. falcon
const FAL = [
  { img: "falcon-1", alt: "شاهین روی شاخه نشسته", btn: "کشاورز چی کار کرد؟",
    t: "پادشاهی دو شاهین جوون هدیه گرفت. اولی زود اوج گرفت. دومی از روز اول روی یه شاخه نشست و تکون نخورد. بهترین شاهین‌بازها هم نتونستن بلندش کنن." },
  { img: "falcon-2", alt: "کشاورز شاخه رو می‌شکنه", btn: "و بعد؟",
    t: "یه روز صبح، پادشاه دید شاهین دوم بالای باغ پرواز می‌کنه. یه کشاورز ساده گفت: «کار سختی نبود قربان. فقط شاخه‌ای که روش نشسته بود رو شکستم.»" },
  { img: "falcon-3", alt: "شاهین بالای باغ پرواز می‌کنه", btn: "از اول",
    t: "شاهین تا وقتی اون شاخه زیر پاش بود، نمی‌دونست چقدر پر و بال داره. شاخه که شکست، تازه فهمید و پرید. ما هم تا وقتی یه پامون این‌وره و یه پامون اون‌ور، پرواز نمی‌کنیم." },
];
let fi = 0;
$("#falcon-btn").addEventListener("click", () => {
  fi = (fi + 1) % FAL.length; const f = FAL[fi], im = $("#falcon-img");
  im.style.opacity = 0;
  setTimeout(() => { im.src = `img/${f.img}.webp`; im.alt = f.alt; im.onload = () => (im.style.opacity = 1); $("#falcon-txt").textContent = f.t; $("#falcon-btn").textContent = f.btn; }, reduce ? 0 : 300);
});

// ۱۰. objections
const VALI = [
  ["«وقت ندارم»", "اتفاقاً برای همین باید یه کاری بکنی. اگه همین‌جوری ادامه بدی، پنج سال دیگه هم همین‌قدر وقت داری. این کار رو با هفته‌ای چند ساعت کنار زندگیت شروع می‌کنی: توی راه خونه، وقت ناهار، آخر شب."],
  ["«باید با همسرم مشورت کنم»", "خیلی هم خوب؛ یعنی آدم مسئولی هستی. از حامیت بخواه یه وقت بذاره که با هم بشینین و هر سؤالی خانواده‌ت دارن رو جواب بده. تصمیمی که با هم گرفته بشه، محکم‌تره."],
  ["«بلد نیستم بفروشم»", "فیلم خوب که می‌بینی، به دوستات نمی‌گی؟ فروش یعنی تجربه‌ت رو صادقانه تعریف کنی. بقیه‌ش رو قدم‌به‌قدم توی آموزش نِکسا یاد می‌گیری، و توی آزمایشگاه دیالوگ قبل از حرف زدن با کسی تمرینش می‌کنی."],
  ["«خوشم نمیاد دنبال آدما بدوم»", "این کار دویدن دنبال کسی نیست؛ مشاوره‌ست. کسی که الان هم شامپو و کرم می‌خره، فقط یه گزینه‌ی بهتر می‌شنوه. فشار نمیاری؛ اگه نخواست، رفاقتتون سر جاشه. تو قراره آدما خودشون بیان سراغت، چون نتیجه رو توی خودت می‌بینن."],
  ["«هرمی نیست؟»", "سؤال خیلی درستیه. محکش ساده‌ست: پول از کجا میاد؟ اگه از ثبت‌نام آدما، فرار کن. اگه از فروش کالای واقعی به مصرف‌کننده، بازاریابی شبکه‌ای قانونیه. اینجا هیچ پولی بابت ثبت‌نام داده نمی‌شه. از حامیت بخواه مجوز شرکت رو نشونت بده و خودت توی سایت وزارت صمت چکش کن."],
];
const acc = $("#acc");
VALI.forEach(([q, a], i) => {
  const b = document.createElement("button"), p = document.createElement("div");
  b.id = "q" + i; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "a" + i); b.textContent = q;
  p.id = "a" + i; p.className = "pane"; p.hidden = true; p.setAttribute("role", "region"); p.setAttribute("aria-labelledby", b.id); p.textContent = a;
  b.addEventListener("click", () => { const o = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(o)); p.hidden = !o; });
  acc.append(b, p);
});

// ۱۱. checklist
const STEPS = [
  ["خودت مصرف کن", "محصولی که خودت نشناسی، نمی‌تونی صادقانه معرفیش کنی."],
  ["یه لیست ۲۰ نفره بنویس", "خانواده، دوستا، همکارا، همسایه‌ها. لازم نیست به کسی زنگ بزنی؛ فقط بنویس."],
  ["لیست رو با حامیت مرور کن", "بعد تجربه‌ت رو برای همین آدما تعریف کن، بدون اصرار."],
  ["یه جلسه‌ی خونگی بذار", "چند تا دوست، یه چایی، و محصولا روی میز."],
  ["هر روز یه کم توی نِکسا", "یه درس از آموزش، یه تمرین توی آزمایشگاه، پیگیری مشتری‌هات."],
];
const checks = $("#checks");
STEPS.forEach(([t, d], i) => {
  const li = document.createElement("li");
  li.innerHTML = `<label><input type="checkbox" ${st.checks.includes(i) ? "checked" : ""}><div><b>${fa(i + 1)}. ${t}</b><span>${d}</span></div></label>`;
  li.querySelector("input").addEventListener("change", (e) => { st.checks = st.checks.filter((x) => x !== i); if (e.target.checked) st.checks.push(i); meter(); save(); });
  checks.append(li);
});
function meter() { $("#meter").style.width = (st.checks.length / STEPS.length) * 100 + "%"; }
meter();

// ۱۲. recall + message
function recall() { $("#recall").textContent = st.wish ? `اول صفحه گفتی می‌خوای «${st.wish}» رو عوض کنی. هنوز یادته؟ اولین قدمش همین امروزه.` : ""; }
recall();
let edited = false;
const msg = $("#msg");
msg.addEventListener("input", () => (edited = true));
function updateMsg() {
  if (edited) return;
  const p = planOf(st.plan);
  const lines = ["سلام، «نگرش فروش» رو دیدم."];
  if (st.wish) lines.push(`چیزی که می‌خوام عوض کنم: ${st.wish}.`);
  if (p) lines.push(`برای شروع به ${p.t} فکر می‌کنم.`);
  if (st.mode === "j") lines.push("می‌خوام جدی شروع کنم.");
  if (st.checks.length) lines.push(`از قدم‌های سی روز اول، ${fa(st.checks.length)} تاش رو انجام دادم.`);
  lines.push("کی وقت داری فرم مشاوره رو با هم پر کنیم؟");
  msg.value = lines.join("\n");
}
updateMsg();
async function copyMsg() {
  try { await navigator.clipboard.writeText(msg.value); $("#copied").textContent = "کپی شد. حالا توی پیام‌رسانت برای حامیت بفرست."; }
  catch { msg.select(); $("#copied").textContent = "متن انتخاب شد؛ کپیش کن."; }
}
$("#copy").addEventListener("click", copyMsg);
$("#share").addEventListener("click", async () => {
  if (navigator.share) { try { await navigator.share({ text: msg.value }); return; } catch (e) { if (e.name === "AbortError") return; } }
  copyMsg();
});

// reveal + bars + progress
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  e.target.querySelectorAll?.(".bfill").forEach((f) => (f.style.width = f.dataset.w + "%"));
  io.unobserve(e.target);
}), { threshold: 0.12 });
document.querySelectorAll(".sec > *, .card").forEach((el) => { el.classList.add("rv"); io.observe(el); });
const prog = $("#prog");
addEventListener("scroll", () => { const h = document.documentElement; prog.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`; }, { passive: true });
