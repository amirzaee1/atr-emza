'use strict';
const app = document.getElementById('app'), root = document.documentElement, $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, nap = (ms, least = 0) => new Promise(r => setTimeout(r, calm ? least : ms)), fa = n => n.toLocaleString('fa');
const safe = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const EN = {skailer: 'Skailer', dream: 'Dream', glorify: 'Glorify', hira: 'Hira'}, en = k => EN[k] || k[0].toUpperCase() + k.slice(1);
const INK = {shab: {glow: '#B4E3CE66'}, sobh: {ink: ['#101F27', '#20414d', '#467566']}};
let now = {ans: []}, busy = false, token = 0, fitPanel = null, family = null; // token: هر صفحه‌ی تازه، کارهای نیمه‌تمام صفحه‌ی قبل را باطل می‌کند
/* صف دوازده عطر بالای صفحه: هر جواب، شیشه‌های دورتر را زیر آب می‌برد */
const row = document.querySelector('.steps'), LEFT = [12, 6, 5, 4, 3, 3];
row.innerHTML = Object.entries(SHAPE).map(([k, b]) => `<svg data-k="${k}" viewBox="0 0 ${b.w} 100" style="flex:${b.w}"><path d="${b.d}"/></svg>`).join('');
const near = ans => { const on = new Set(match('', ans).slice(0, LEFT[ans.length] || 3).map(o => o[0])); row.childNodes.forEach(b => b.classList.toggle('on', on.has(b.dataset.k))) };
const world = () => now.ans[0] === 'classic' ? 'sobh' : 'shab', pic = p => (world() === 'sobh' ? 's_' : '') + p;

const box = () => document.getElementById('stage').getBoundingClientRect(), px = e => { const b = box(); return [e.clientX - b.left, e.clientY - b.top] }, spot = e => { const b = box(), [x, y] = px(e); return [x / b.width, y / b.height] };

/* هر قدم یک خانه در تاریخچه است: دکمه‌ی برگشت گوشی، قدم قبلی را می‌آورد */
const go = next => { try { history.pushState(next, '') } catch {} render(next, true) }; // بعضی قاب‌ها تاریخچه را می‌بندند؛ تست باید باز هم جلو برود
addEventListener('popstate', e => { // باز و بسته شدن خانواده‌ی عطر هم یک خانه دارد، ولی صفحه را از نو نمی‌سازد
  const s = e.state || {ans: []}, bare = x => JSON.stringify([x.ans, x.who, x.name, x.latin, x.pick]); if (family && bare(s) === bare(now)) { now = s; family(!!s.fam) } else render(s, false) });

function render(state, fresh) {
  now = state; busy = false; token++; fitPanel = family = null; const n = state.ans.length, step = !n ? 'start' : n < Q.length ? 'ask' : state.who ? 'answer' : 'sign';
  root.dataset.world = world(); root.dataset.step = step; document.querySelector('meta[name=theme-color]').content = world() === 'sobh' ? '#F2F6F7' : '#101F27';
  near(state.ans.slice(0, 5)); document.getElementById('card').close?.();
  scrollTo(0, 0); Stage.sleep(false); Stage.panel(0); ({start, ask, sign, answer})[step](fresh);
  const h = $('h1:not([aria-hidden] *),h2'); if (fresh && h) { h.tabIndex = -1; h.focus({preventScroll: true}) }
}

/* ---------- شروع: صبح یا شب ---------- */
function start() {
  const me = token, face = `<h1>${Q[0].q[0]}<b>${Q[0].q[1]}</b></h1><p>دوازده عطر، یکیش مال توئه.</p>`;
  app.innerHTML = `<section class="scene start"><div class="face shab in">${face}</div><div class="face sobh in" aria-hidden="true">${face}</div>
    <button type="button" class="side" data-a="luxury">لاکچری</button><button type="button" class="side" data-a="classic">کلاسیک</button>
    <div class="edge" aria-hidden="true"><i><svg viewBox="0 0 30 22"><path d="M10 5l-6 6 6 6M20 5l6 6-6 6"/></svg></i></div></section>`;
  const el = $('.start'), sides = $$('.side'); let x = .5, held = false, from = null, moved = false, t0 = performance.now(), v = 0, ended = false;
  const set = c => { x = Math.min(1, Math.max(0, c)); el.style.setProperty('--cut', x * 100 + '%'); Stage.split(x); sides[0].style.opacity = Math.min(1, x * 4); sides[1].style.opacity = Math.min(1, (1 - x) * 4) };
  fitPanel = () => { const p = $('.face p'); if (p) Stage.panel(p.offsetTop + p.offsetHeight + 6) }; fitPanel(); document.fonts.ready.then(() => me === token && fitPanel());
  el.classList.add('wait'); Stage.start(.5).then(() => el.classList.remove('wait'), () => {}); set(.5); // تا عکس نرسیده، همه‌ی صفحه شب و خوانا می‌ماند
  Stage.ready(...['', 's_'].flatMap(s => Object.values(Q[1].a).slice(0, 2).map(o => s + o.p)));
  const loop = t => { if (me !== token || ended) return; if (!held && !calm) { const goal = .5 + Math.sin((t - t0) / 1500) * .055; v += (goal - x) * .02; v *= .82; set(x + v) } requestAnimationFrame(loop) }; if (!calm) requestAnimationFrame(loop);
  const at = e => { const b = el.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, e.clientY - b.top, e.clientX - b.left] };
  async function pick(a) {
    if (busy) return; busy = ended = true; Sound.ting(a === 'luxury' ? 0 : 3); const goal = a === 'luxury' ? 1 : 0, s = x, b = performance.now(); el.classList.remove('held');
    await new Promise(r => { const f = t => { const k = calm ? 1 : Math.min(1, (t - b) / 620), e = 1 - (1 - k) ** 3; if (me !== token) return r(); set(s + (goal - s) * e); k < 1 ? requestAnimationFrame(f) : r() }; requestAnimationFrame(f) });
    if (me !== token) return; await nap(160, 380); $$('.face,.edge,.side').forEach(n => n.classList.add('gone')); await nap(220); if (me === token) go({ans: [a]});
  }
  el.addEventListener('pointerdown', e => { if (busy) return; from = at(e); moved = false; held = true; v = 0; Stage.touch(from[2], from[1]) });
  el.addEventListener('pointermove', e => { if (!from || busy) return; const p = at(e); if (!moved && Math.abs(p[2] - from[2]) < 7) return; if (!moved) { moved = true; el.classList.add('held'); try { el.setPointerCapture(e.pointerId) } catch {} from[3] = x } set(from[3] + p[0] - from[0]) });
  const up = () => { if (!from) return; from = null; held = false; el.classList.remove('held'); if (moved && !busy) { if (x > .74) pick('luxury'); else if (x < .26) pick('classic') } t0 = performance.now() };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  sides.forEach(b => b.addEventListener('click', () => { if (!moved) pick(b.dataset.a) }));
}

/* ---------- سؤال ---------- */
function ask() {
  const me = token, i = now.ans.length, q = Q[i], opts = Object.entries(q.a), next = Q[i + 1];
  app.innerHTML = `<section class="scene ask"><h2 class="big in"><span class="unseen">سؤال ${fa(i + 1)} از ${fa(Q.length)}. </span>${q.q[0]} <b>${q.q[1]}</b></h2><div class="rows">${opts.map(([k, o], j) => `<button type="button" class="row in" style="--i:${j + 2}" data-a="${k}" data-p="${o.p}">${o.t}</button>`).join('')}</div></section>`;
  const rows = $$('.row'), wrap = $('.rows'); let on = null, since = 0, down = false, timer = 0;
  const pos = r => { const b = r.getBoundingClientRect(), s = box(); return [.5, (b.top + b.height / 2 - s.top) / s.height] };
  const light = (r, at) => { if (r === on) return; on = r; since = performance.now(); rows.forEach(n => n.classList.toggle('on', n === r)); near([...now.ans, r.dataset.a].slice(0, 5)); Stage.show(pic(r.dataset.p), {at: at || [.5, .5]}) };
  light(rows[0]); Stage.ready(...opts.slice(1).map(([, o]) => pic(o.p)), ...(next ? Object.values(next.a).map(o => pic(o.p)) : ['harir_' + world()]));
  const idle = () => { clearTimeout(timer); if (!calm) timer = setTimeout(() => { if (me !== token || busy || down) return; if (!document.hidden) light(rows[(rows.indexOf(on) + 1) % rows.length]); idle() }, 3600) }; idle();
  async function answer(r, at) {
    if (busy) return; busy = true; clearTimeout(timer); light(r, at || pos(r)); wrap.classList.add('hit'); Sound.ting(rows.indexOf(r) + i % 2); try { navigator.vibrate?.(8) } catch {}
    await nap(Math.max(520, 1050 - (performance.now() - since)), 380); /* کمتر از این، همان ضربه روی سؤال بعدی هم می‌نشیند */ if (me !== token) return; $('.scene').classList.add('gone'); await nap(240); if (me === token) go({ans: [...now.ans, r.dataset.a]});
  }
  const under = e => rows.find(r => { const b = r.getBoundingClientRect(); return e.clientY >= b.top && e.clientY < b.bottom && e.clientX > b.left - 30 && e.clientX < b.right + 30 });
  wrap.addEventListener('pointerdown', e => { if (busy || e.button) return; down = true; clearTimeout(timer); try { wrap.setPointerCapture(e.pointerId) } catch {} const r = under(e); if (r) { if (r === on) Stage.touch(...px(e)); light(r, spot(e)) } });
  wrap.addEventListener('pointermove', e => { if (!down || busy) return; const r = under(e); if (r) light(r, spot(e)) });
  wrap.addEventListener('pointerup', e => { if (!down) return; down = false; const r = under(e); if (r) answer(r, spot(e)); else idle() });
  wrap.addEventListener('pointercancel', () => { down = false; idle() });
  rows.forEach(r => r.addEventListener('click', () => answer(r))); // صفحه‌خوان و صفحه‌کلید
  $('.scene').addEventListener('pointerdown', e => { if (!wrap.contains(e.target)) Stage.touch(...px(e)) });
}

/* ---------- امضا ---------- */
async function write(cv, name, who, {ms = 2200, from = 0, to = 1} = {}) { // نوشتن با قلم؛ نوشتن تازه، قبلی را قطع می‌کند
  const id = cv.job = (cv.job || 0) + 1, me = token, look = INK[world()]; try { await document.fonts.load(`40px ${PEN[who].font}`, name) } catch {}
  if (calm) ms = 0; const b = performance.now(); return new Promise(ok => { const f = t => { if (cv.job !== id || me !== token || !cv.isConnected) return ok(false); const k = ms ? Math.min(1, Math.max(0, (t - b) / ms)) : 1; emza(cv, name, who, {...look, t: from + (to - from) * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2)}); k < 1 ? requestAnimationFrame(f) : ok(true) }; f(b) });
}
function sign() {
  const old = {name: now.name || '', latin: now.latin || ''}; let whose = null, mine = false, timer = 0;
  app.innerHTML = `<section class="scene sign"><form autocomplete="on"><h2 class="big in">اسمت رو بنویس، <b>امضاش با من</b></h2>
    <div class="field in" style="--i:2"><input id="name" aria-label="اسمت" placeholder="اسمت" maxlength="26" autocomplete="given-name" enterkeyhint="done" value="${safe(old.name)}"></div>
    <label class="spell off"><span>به انگلیسی:</span><input id="latin" maxlength="30" autocapitalize="words" autocomplete="off" spellcheck="false" enterkeyhint="done" value="${safe(old.latin)}"></label>
    <canvas class="pen" aria-hidden="true"></canvas>
    <fieldset class="who in" style="--i:4"><legend class="unseen">عطر برای کیه؟</legend><label><input type="radio" name="who" value="w">خانم هستم</label><label><input type="radio" name="who" value="m">آقا هستم</label></fieldset>
    <button class="main in" style="--i:5">بدون اسم ادامه بده</button></form></section>`;
  const cv = $('.pen'), nm = $('#name'), la = $('#latin'), who = $('.who'), btn = $('.main'); let typed = !!old.latin && latin(old.name) !== old.latin;
  Stage.show('harir_' + world(), {at: [.5, .7]}); document.fonts.load('40px EmzaM', 'A').catch(() => {}); document.fonts.load('40px EmzaW', 'A').catch(() => {});
  const paint = () => {
    const t = la.value.trim(), w = whose || 'm'; btn.textContent = t ? 'همینه' : 'بدون اسم ادامه بده'; $('.spell').classList.toggle('off', !nm.value.trim()); clearTimeout(timer);
    if (!t) { cv.job = (cv.job || 0) + 1; cv.getContext('2d').clearRect(0, 0, 9999, 9999); return }
    write(cv, t, w, {ms: 0, to: .66}); timer = setTimeout(() => write(cv, t, w, {ms: 900, from: .66}), 420);
  };
  const choose = (w, byHand) => { whose = w; mine = mine || byHand; who.querySelectorAll('input').forEach(i => { i.checked = i.value === w }); who.classList.remove('need') };
  nm.addEventListener('input', () => { if (!nm.value.trim()) typed = false; if (!typed) la.value = latin(nm.value); if (!mine) { const g = guess(nm.value); if (g) choose(g) } paint() });
  la.addEventListener('input', () => { typed = true; paint() });
  who.addEventListener('change', e => { choose(e.target.value, true); Sound.ting(e.target.value === 'w' ? 4 : 2, .7); paint() });
  $('form').addEventListener('submit', e => {
    e.preventDefault(); if (document.activeElement === nm || document.activeElement === la) { const quick = e.submitter && e.submitter !== btn; document.activeElement.blur(); if (quick || !e.submitter) return }
    if (!whose) { who.classList.remove('need'); void who.offsetWidth; who.classList.add('need'); return }
    if (busy) return; busy = true; const me = token; Sound.ting(3); $('.scene').classList.add('gone'); nap(240).then(() => { if (me === token) go({ans: now.ans, who: whose, name: nm.value.trim(), latin: la.value.trim()}) });
  });
  Stage.ready('khali-' + world(), ...['w', 'm'].flatMap(w => ['edp', 'gard', 'pis'].map(d => `${match(w, now.ans)[0][0]}-${d}-${world()}`)), 'bokhar');
  if (old.name) paint();
}

/* ---------- نتیجه ---------- */
const SHORT = {edp: 'عطر', cream: 'مام', stick: 'استیک', splash: 'اسپلش', spray: 'اسپری'};
const FOR = {w: 'زنانه', m: 'مردانه', u: 'زنانه و مردانه'}, DAY = '۸ دی ۱۴۰۵';
function answer(fresh) {
  const {who, ans, pick, name} = now, me = token, order = match(who, ans), first = order[0][0], key = pick || first, s = S[key], w = world(), kinds = shelf(key), has = !!s.buy.edp, shot = (k, d = 'edp') => `${k}-${d}-${w}`, text = now.latin || en(key), k0 = kinds[0], all = line(key), rest = Object.keys(SHORT).filter(d => d !== 'edp' && all.includes(d)), set = all.filter(d => d !== 'edp'), GONE = 'فعلاً ناموجوده.';
  const next = order.find(o => o[0] !== key && (has || S[o[0]].buy.edp)), other = pick ? first : next[0], t = S[other], also = match(who, ans, Object.keys(S).filter(k => !S[k].id))[0][0], extra = shelf(also);
  const facts = [['نوع رایحه', s.kind], ['نت آغازین', s.notes[0]], ['نت میانی', s.notes[1]], ['نت پایانی', s.notes[2]], ['برای', {w: 'خانم‌ها', m: 'آقایون', u: 'خانم‌ها و آقایون'}[s.for]], ['شخصیت', s.soul], ['فصل', s.sea.map(k => Q[1].a[k].t).join('، ')], ['موقعیت', s.place], ['معنی اسم', s.mean], ['حجم', 'ادوپرفیوم، ۱۰۰ میل']];
  const item = (k, d) => `<li><i data-bg="${shot(k, d)}"></i><span><b>${KIND[d].fa} ${S[k].fa}، ${KIND[d].size}</b>${S[k].buy[d] ? '' : GONE + ' '}${KIND[d].use}</span></li>`;
  app.innerHTML = `<section class="scene answer"><p class="kicker in">${pick ? 'امضای دوم تو' : name ? `${safe(name)}، این امضای توست` : 'این امضای توست'}</p>
    <div class="air" aria-hidden="true">${['اولش', 'وسطش', 'آخرش'].map((t, i) => `<p style="--n:${i}"><small>${t}</small>${s.notes[i].replace(/، /g, '<br>')}</p>`).join('')}</div>
    <div class="panel"><div class="ink"><canvas class="pen" aria-hidden="true"></canvas><div class="kin" style="max-width:${(rest.length + 1) * 84}px" role="group" aria-label="محصول‌های ${s.fa}">${['edp', ...rest].map(d => `<button type="button" data-d="${d}" aria-pressed="false">${SHORT[d]}</button>`).join('')}</div></div>
    <div class="name in" style="--i:22"><h1>عطر ${s.fa}</h1><button type="button" class="more-of" aria-expanded="false"><span>مام و اسپلشش</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div><p class="best in" style="--i:24">${FOR[s.for]}، ${s.kind}${has ? '' : `<br><span>عطرش ناموجوده؛ ${KIND[k0].fa} ${s.fa} هست.</span>`}</p>
    <div class="foot in" style="--i:26"><button type="button" class="main send">عکس امضات رو بفرست</button><button type="button" class="down" aria-label="شناسنامه‌ی عطر"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button></div></div></section>
  <section class="more" id="why"><p class="say">نفیس ${s.fa} رو برای آدم‌های <b>${s.soul}</b> ساخته.</p>
    <h2>چرا این به تو خورد؟</h2>${reasons(key, ans).map(r => `<p class="why">${r}</p>`).join('')}
    <h2>شناسنامه‌ی عطر ${s.fa}</h2><dl class="notes">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="src">همه از صفحه‌ی خود عطر ${s.fa} توی نفیس‌لایف، ${DAY}.</p>
    <h2>همه‌ی محصول‌های ${s.fa}</h2><ul class="set">${all.map(k => item(key, k)).join('')}</ul>
    <button type="button" class="two" style="--y:${Math.max(0, Math.round(SHAPE[other].top * 761 - 56))}px" data-bg="${shot(other)}"><span>${pick ? 'برگرد به امضای اولت' : has ? 'امضای دومت' : 'نزدیک‌ترین عطر موجود به تو'}</span><b>عطر ${t.fa}</b><span>${t.kind}؛ ${t.soul}</span></button>
    <h2>اگه اسپلش و اسپری دوست داری</h2><ul class="set">${item(also, extra[0])}</ul>
    <div class="acts"><button type="button" class="main send">عکس امضات رو بفرست</button><button type="button" class="quiet" id="again">دوباره امتحان کن</button></div>
    <p class="small">بوی هر عطر روی پوست هر کسی کمی فرق می‌کنه. این تست برای انتخاب بوئه، نه آزمون روان‌شناسی. مام رو روی پوست زخمی یا ملتهب نزن. محصول‌ها از روی بسته‌ی واقعی خودشون سه‌بعدی ساخته شدن و عکس صحنه‌ها کار هوش مصنوعیه.</p></section>`;
  let sprayed = false; const cv = $('.pen'), sc = $('.answer'), panel = () => Stage.panel($('.panel').offsetTop + 4);
  panel(); const shown = Stage.show(shot(key), {at: [.5, .6], up: fresh});
  if (fresh) nap(1900).then(() => me === token && write(cv, text, who, {ms: 2400})).then(ok => { if (ok && !sprayed) Sound.ting(5, .8) }); else write(cv, text, who, {ms: 0});
  /* خانواده: مام، اسپلش و اسپریِ همین عطر از بالا می‌آیند؛ روی هر کدام بزند، اسم و کاربردش می‌آید */
  const h1 = $('.name h1'), best = $('.best'), more = $('.more-of'), first0 = [h1.innerHTML, best.innerHTML], tag = $('.more-of span').textContent; let wait = 0, chosen = '', round = 0, quiet = false; // quiet: همه روی آب‌اند و امضا هم پیداست، هنوز روی هیچ کدام نزده
  const say = d => { const own = !d || d === 'edp'; h1.innerHTML = own ? first0[0] : KIND[d].fa; best.innerHTML = own ? first0[1] : `${s.fa}، ${KIND[d].size}. ${s.buy[d] ? KIND[d].use : GONE}`;
    $$('.kin button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === d)); Stage.panel($('.panel').offsetTop + 4, !calm) };
  const choose = d => { clearTimeout(wait); chosen = d; say(d); Stage.pick(d); Sound.ting(Object.keys(SHORT).indexOf(d), .7) };
  // دکمه ممکن است زودتر از عکس عطر یا وقت قطعی خط زده شود: صبر کن تا عکس برسد، اگر برگه نیامد دوباره بگیر
  const bring = async () => { const my = ++round, still = () => me === token && my === round && sc.classList.contains('fam'); chosen = ''; sc.classList.add('wait'); await shown;
    for (let i = 0; i < 6 && still(); i++) try { const here = quiet; await Stage.family(set); quiet = true; if (!still()) return; sc.classList.remove('wait'); clearTimeout(wait); wait = setTimeout(() => still() && Stage.pick(chosen || rest[0]), calm || chosen || here ? 0 : 1900 + rest.length * 220); return } catch { await nap(900 + i * 900, 900) } };
  family = on => { clearTimeout(wait); hush(); sc.classList.toggle('fam', on); more.setAttribute('aria-expanded', on); more.setAttribute('aria-label', on ? 'برگشت به امضا' : tag);
    if (on) { Stage.pick(null); bring(); say(rest[0]) } else { round++; sc.classList.remove('wait'); Stage.pick(null); say(null); if (!quiet) gather(0) } };
  // آخر تست، بعد از «پیس»، عطر و مام و اسپلش و اسپری خودشان کنار هم روی آب می‌نشینند و می‌مانند
  const gather = async ms => { await nap(ms); if (!Stage.gl) return; while (me === token && (Stage.lid || soon || air.classList.contains('on'))) await nap(250, 250);
    for (let i = 0; i < 6 && me === token && !quiet && !now.fam; i++) try { await Stage.family(set); if (me !== token) return; quiet = true; tip.classList.add('swap'); await nap(420); if (me === token) { tip.textContent = 'روی هر کدوم بزن'; tip.classList.remove('swap') } } catch { await nap(900 + i * 900, 900) } };
  const show1 = d => { now = {...now, fam: true}; try { history.pushState(now, '') } catch {} family(true); choose(d) };
  more.addEventListener('click', () => { const on = !sc.classList.contains('fam'); Sound.ting(on ? 1 : 0, .7); if (!on && history.state?.fam && !window.claude) return history.back(); now = {...now, fam: on || undefined}; if (on) try { history.pushState(now, '') } catch {} family(on) });
  $('.kin').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(b.dataset.d) });
  /* بو: روی شیشه که بزند، بوی اول و وسط و آخر در مه نوشته می‌شود */
  const air = $('.air'), tip = $('.kicker'); let calmDown = 0, tried = false, soon = false; const hush = () => { clearTimeout(calmDown); air.classList.remove('on'); Stage.breath(false) };
  const smell = () => { if (air.classList.contains('on')) return hush(); if (soon) return; if (Stage.spray(() => { soon = false; if (me === token && !now.fam) { Sound.pis(); rising() } })) { soon = tried = true; setTimeout(() => soon = false, 1500) } else if (!Stage.lid) { if (!tried) Sound.ting(2, .8); rising() } };
  const rising = () => { if (!Stage.breath(true)) return; tried = true; air.style.top = ($('.panel').offsetTop + 58) / 2 + 'px'; void air.offsetWidth; air.classList.add('on'); calmDown = setTimeout(hush, 7600) };
  if (!calm && Stage.gl) nap(fresh ? 7000 : 3200).then(async () => { if (me !== token || tried || now.fam || quiet) return; tip.classList.add('swap'); await nap(420); if (me === token && !quiet) { tip.textContent = 'روی شیشه بزن، بوش بلند می‌شه'; tip.classList.remove('swap') } });
  // یک ثانیه بعد از این که شیشه ایستاد، خودش یک بار می‌زند
  shown.then(async () => { if (fresh && !calm) for (let i = 0; i < 10 && !sprayed; i++) { await nap(i ? 400 : 3000); if (me !== token || tried || now.fam || scrollY > 60) break; sprayed = Stage.spray(() => me === token && Sound.pis()) } gather(fresh ? 700 : 500) });
  const poke = (x, y) => { const d = Stage.hit(x, y); if (!d) return; if (now.fam) choose(d); else if (!quiet) smell(); else if (d !== 'edp') show1(d); else { quiet = false; Stage.family(null); (async () => { for (let i = 0; i < 40 && Stage.kin; i++) await nap(50, 50); if (me !== token || now.fam) return; smell(); gather(1700) })() } };
  // شیشه زیر انگشت می‌چرخد؛ رها که شد آرام برمی‌گردد
  let from = null, turning = false; const drop = () => { if (turning) Stage.turn(null); from = null; turning = false; sc.classList.remove('held') };
  sc.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; from = [e.clientX, e.clientY]; Stage.touch(...px(e)) });
  sc.addEventListener('pointermove', e => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (!turning && Math.abs(x) > 6 && Math.abs(x) > Math.abs(y)) { turning = true; sc.classList.add('held'); try { sc.setPointerCapture(e.pointerId) } catch {} } if (turning) Stage.turn(x * .2) });
  sc.addEventListener('pointerup', e => { const tap = from && !turning && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 9; drop(); if (tap) poke(...px(e)) }); sc.addEventListener('pointercancel', drop);
  $('.down').addEventListener('click', () => $('#why').scrollIntoView({behavior: calm ? 'auto' : 'smooth'}));
  $('.two').addEventListener('click', () => { const n = {ans, who, name, latin: now.latin}; if (other !== first) n.pick = other; go(n) });
  $('#again').addEventListener('click', () => go({ans: []})); $$('.send').forEach(b => b.addEventListener('click', () => send(key, text, who)));
  const seen = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { e.target.style.backgroundImage = `url(img/m/${e.target.dataset.bg}.webp)`; seen.unobserve(e.target) } }), {rootMargin: '300px'}); $$('[data-bg]').forEach(n => seen.observe(n));
  fitPanel = panel; if (rest.length) Stage.ready(`${key}-khan-${w}`); if (now.fam) shown.then(() => me === token && now.fam && family(true));
}
if (!CSS.supports('height:100svh')) { const h = () => root.style.setProperty('--h', innerHeight + 'px'); h(); addEventListener('resize', h) } // مرورگرهای قدیمی اندروید و آیفون: بلندی واقعی، نه با نوار آدرس
/* قفل مثل اپلیکیشن: چپ و راست و بزرگ‌نمایی را touch-action در style.css بسته؛ سافاریِ آیفون از لبه‌ی گوشی صفحه را ورق می‌زند و دو انگشتی بزرگ می‌کند، این‌جا بسته می‌شود */
if (/iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) { const stop = e => { if (e.cancelable) e.preventDefault() }, hard = {passive: false};
  addEventListener('gesturestart', stop, hard); addEventListener('touchstart', e => { const x = e.touches[0].clientX; if (e.touches.length > 1 || (x < 20 || x > innerWidth - 20) && !e.target.closest('button,a,input,label')) stop(e) }, hard) }
addEventListener('scroll', () => { root.classList.toggle('deep', scrollY > 60); Stage.sleep(root.dataset.step === 'answer' && scrollY > innerHeight * .96) }, {passive: true});

/* عکسِ فرستادنی: عطر، امضا و اسم، اندازه‌ی استوری */
async function draw(key, text, who) {
  const W = 1080, H = 1920, w = world(), dark = w === 'shab', cv = Object.assign(document.createElement('canvas'), {width: W, height: H}), c = cv.getContext('2d'), i = await Stage.picture(`${key}-edp-${w}`);
  const h = Math.min(1040 / (.607 - SHAPE[key].top), W * .8 / SHAPE[key].wide * i.height / i.width), iw = h * i.width / i.height, x = (W - iw) / 2, y = 1300 - h * .607; // کنار و بالای عکس با آینه و کشیدن همان رنگ پر می‌شود
  for (const d of [-1, 1, 0]) { c.save(); c.translate(x + iw / 2 + d * iw, 0); if (d) c.scale(-1, 1); if (y > 0) c.drawImage(i, 0, 0, i.width, 2, -iw / 2 - 1, 0, iw + 2, y + 2); c.drawImage(i, -iw / 2 - (d ? 1 : 0), y, iw + (d ? 2 : 0), h); c.restore() }
  const g = c.createLinearGradient(0, H * .56, 0, H); g.addColorStop(0, dark ? '#101F2700' : '#F2F6F700'); g.addColorStop(1, dark ? '#101F27f2' : '#F2F6F7f2'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const p = Object.assign(document.createElement('canvas'), {width: 1080, height: 480}); emza(p, text, who, {...INK[w], W: 390, H: 173}); c.drawImage(p, 0, H * .675);
  await document.fonts.load('300 60px Vazirmatn', 'عطر'); c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = dark ? '#F2F6F7' : '#101F27'; c.font = '200 66px Vazirmatn'; c.fillText('عطر تو، امضای توست', W / 2, 190); c.font = '300 84px Vazirmatn'; c.fillText('عطر ' + S[key].fa, W / 2, H * .938);
  c.fillStyle = dark ? '#B5C4CB' : '#3A5561'; c.font = '300 38px Vazirmatn'; c.fillText(`لاو تایم؛ ${S[key].kind}`, W / 2, H * .972); return new Promise(r => cv.toBlob(r, 'image/jpeg', .92));
}
async function send(key, text, who) {
  if (busy) return; busy = true; const url = location.href.split('#')[0], say = `امضای من ${S[key].fa} شد. امضای تو چیه؟`, dlg = document.getElementById('card'), p = dlg.querySelector('p');
  try {
    const b = await draw(key, text, who), f = new File([b], 'emza.jpg', {type: 'image/jpeg'});
    if (navigator.canShare?.({files: [f]})) try { return await navigator.share({files: [f], text: `${say}\n${url}`}) } catch (e) { if (e.name === 'AbortError') return }
    const i = dlg.querySelector('img'); if (i.src) URL.revokeObjectURL(i.src); i.src = URL.createObjectURL(b); p.textContent = 'انگشتت رو روی عکس نگه دار و ذخیره‌ش کن.'; dlg.showModal();
    try { await navigator.clipboard.writeText(`${say}\n${url}`); p.textContent += ' متن و لینکش هم کپی شد.' } catch {}
  } catch (e) { console.warn(e) } finally { busy = false }
}
{ const d = document.getElementById('card'); d.addEventListener('click', e => { if (e.target === d || e.target.closest('button')) d.close() }) }

document.getElementById('back').addEventListener('click', () => { if (now.fam && (window.claude || !history.state?.fam)) { now = {...now, fam: undefined}; return family(false) } if (history.state?.ans?.length && !window.claude) return history.back(); const a = now.ans; go(now.pick ? {ans: a, who: now.who, name: now.name, latin: now.latin} : now.who ? {ans: a, name: now.name, latin: now.latin} : {ans: a.slice(0, -1)}) });
const column = () => document.getElementById('stage').clientWidth; let wide = column(); addEventListener('resize', () => { fitPanel?.(); if (column() !== wide) { wide = column(); if (root.dataset.step === 'answer') write($('.pen'), now.latin || en(now.pick || match(now.who, now.ans)[0][0]), now.who, {ms: 0}) } });
const boot = s => render(s?.ans ? s : history.state?.ans ? history.state : {ans: []}, false), hot = window.claude?.hot; hot?.snapshot?.(() => ({ans: now.ans, who: now.who, name: now.name, latin: now.latin, pick: now.pick}));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
